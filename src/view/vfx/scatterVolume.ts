import * as T from 'three';
import type {DungeonLayout,Settings} from '../../core/types';
import type {GroundFn} from '../ground';

const layers=9, side=11, vertexCap=layers*side*side;
const smooth=T.MathUtils.smoothstep;
const noise=new Float32Array(16**3);
let bits=834;for(let i=0;i<noise.length;i++){bits=(Math.imul(bits,1664525)+1013904223)>>>0;noise[i]=bits/4294967296;}
function dust(x:number,y:number,z:number){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
  const u=x-ix,v=y-iy,w=z-iz,a=u*u*(3-2*u),b=v*v*(3-2*v),c=w*w*(3-2*w);
  let val=0;for(let k=0;k<2;k++)for(let j=0;j<2;j++)for(let i=0;i<2;i++)
    val+=noise[((ix+i)&15)+(((iy+j)&15)<<4)+(((iz+k)&15)<<8)]*(i?a:1-a)*(j?b:1-b)*(k?c:1-c);
  return val;
}

/** Intervals through the actual floor grid. Doors read live solid bits; a low parapet
 * only blocks below its top. The GPU also depth-tests every slice against visible art. */
export function clearScatterRay(w:DungeonLayout,a:T.Vector3,b:T.Vector3){
  const size=w.cell,dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y, ox=(a.x-w.origin.x)/size,oz=(a.z-w.origin.z)/size;
  let col=Math.floor(ox),row=Math.floor(oz);
  const sx=Math.sign(dx),sz=Math.sign(dz),tx=dx?size/Math.abs(dx):Infinity,tz=dz?size/Math.abs(dz):Infinity;
  let nx=dx?(sx>0?col+1-ox:ox-col)*tx:Infinity,nz=dz?(sz>0?row+1-oz:oz-row)*tz:Infinity;
  let enter=0;
  while(enter<1){
    const exit=Math.min(1,nx,nz);
    if(exit>enter && col>=0&&row>=0&&col<w.cols&&row<w.rows){
      const i=row*w.cols+col,t=w.tiles[i],floor=w.elevation?.[i]??0;
      const low=a.y+dy*(dy<0?exit:enter);
      if(t===2 || (t===1&&w.solid[i])){if(low<floor+w.theme.wallHeight)return false;}
      else if(t===3 && low<floor+(w.theme.ledgeHeight??1.1))return false;
    }
    if(exit===1)break;
    if(nx<=exit){col+=sx;nx+=tx;}if(nz<=exit){row+=sz;nz+=tz;}enter=exit;
  }
  return true;
}

/** One finite volume, integrated back to front in one depth-tested draw. The lit
 * slices sample the scene lights and their actual shadows in both renderers. There
 * is no copy of the scene colour, previous frame or fullscreen render target. */
export class ScatterVolume {
  readonly geometry=new T.BufferGeometry();
  readonly material=new T.MeshLambertMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,
    depthTest:true,depthWrite:false,fog:false,side:T.FrontSide});
  readonly mesh=new T.Mesh(this.geometry,this.material);
  private readonly positions=this.attribute('position',3);
  private readonly normals=this.attribute('normal',3);
  private readonly colors=this.attribute('color',4);
  private readonly indices=new T.BufferAttribute(new Uint16Array(layers*(side-1)**2*6),1).setUsage(T.DynamicDrawUsage);
  private readonly frustum=new T.Frustum();
  private readonly clip=new T.Matrix4();
  private readonly eye=new T.Vector3();private readonly right=new T.Vector3();private readonly up=new T.Vector3();
  private readonly axis=new T.Vector3();private readonly mid=new T.Vector3();private readonly p=new T.Vector3();
  private readonly bounce=new T.Color();private readonly patch=new T.Vector3();private readonly tint=new T.Color();
  private time=0;
  constructor(parent:T.Object3D){
    this.geometry.setIndex(this.indices);this.mesh.name='Spell-lit dust';this.mesh.receiveShadow=true;
    this.mesh.renderOrder=3;this.mesh.frustumCulled=true;this.geometry.boundingSphere=new T.Sphere();
    this.mesh.visible=false;parent.add(this.mesh);
  }
  private attribute(name:string,n:number){const a=new T.Float32BufferAttribute(vertexCap*n,n).setUsage(T.DynamicDrawUsage);
    this.geometry.setAttribute(name,a);return a;}
  update(dt:number,light:T.SpotLight,w:DungeonLayout|undefined,camera:T.Camera,ground:GroundFn,settings:Settings){
    const {mesh}=this;
    mesh.visible=false;
    if(!w||settings.quality==='low'||settings.reduceFlash||settings.fxDensity==='essential'||settings.postEffects==='off'||
        !light.visible || light.intensity<=.32 || light.distance<=0)return;
    if(!settings.reduceMotion)this.time=(this.time+dt)%2048;
    const high=settings.quality==='high', count=high?layers:5;
    const power=light.intensity,L=light.position,r=Math.min(1.80,light.distance*(high?.416:.35));
    this.axis.subVectors(light.target.position,L).normalize();this.mid.copy(L).addScaledVector(this.axis,r*.22);
    this.eye.subVectors(camera.position,this.mid);const dist=this.eye.length();
    if(dist<1.1 || dist>22)return;
    const bounds=this.geometry.boundingSphere!.set(this.mid,r*(1+2*Math.SQRT2/(side-1)));
    this.frustum.setFromProjectionMatrix(this.clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem);
    if(!this.frustum.intersectsSphere(bounds))return;
    this.eye.multiplyScalar(1/dist);this.right.set(0,1,0).cross(this.eye);
    if(this.right.lengthSq()<.001)this.right.set(1,0,0);else this.right.normalize();this.up.crossVectors(this.eye,this.right);
    // A local surface sample gives the low mist the colour of the stone that the
    // spell reaches. Albedo and return distance bound the single diffuse bounce;
    // it persists when that patch falls outside the camera, unlike screen-space GI.
    this.patch.set(L.x,ground(L.x,L.z)+.045,L.z);
    const col=Math.floor((L.x-w.origin.x)/w.cell), row=Math.floor((L.z-w.origin.z)/w.cell);
    const height=L.y-this.patch.y,patchLit=height>0 && height<2.8 && col>=0 && col<w.cols && row>=0 && row<w.rows &&
      w.tiles[row*w.cols+col]===1 && clearScatterRay(w,L,this.patch);
    this.bounce.setHex(w.theme.floor);
    const returnPower=patchLit ? Math.max(0,-this.axis.y)/(1+height*height)*.64 : 0;
    this.tint.copy(light.color);
    const density=Math.max(0,w.theme.fogDensity),mist=Math.min(.12,.057+.8*density);
    const step=2*r/count, cameraFade=smooth(dist,1.1,3.3)*(1-smooth(dist,14,22))*Math.exp(-density*density*dist*dist);
    const cone=Math.cos(light.angle), inner=Math.cos(light.angle*(1-light.penumbra));
    // Energy per slice is proportional to path length; changing quality does not
    // multiply the total brightness. Fading the source also removes ambient leakage.
    const gain=step*mist*cameraFade*smooth(power,.32,4.5),drift=this.time*.13;
    let n=0,used=0;
    for(let l=0;l<count;l++)for(let j=0;j<side;j++)for(let i=0;i<side;i++,n++){
      const u=i/(side-1)*2-1,v=j/(side-1)*2-1,k=(l+.5)/count*2-1;
      const p=this.p.copy(this.mid).addScaledVector(this.eye,k*r).addScaledVector(this.right,u*r).addScaledVector(this.up,v*r);
      this.positions.setXYZ(n,p.x,p.y,p.z);
      const dx=p.x-L.x,dy=p.y-L.y,dz=p.z-L.z,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(Math.max(d2,.0001));
      this.normals.setXYZ(n,-dx/d,-dy/d,-dz/d);
      const sphere=u*u+v*v+k*k,angle=(dx*this.axis.x+dy*this.axis.y+dz*this.axis.z)/d;
      let alpha=0,returned=0;
      if(sphere<1 && angle>cone){
        const above=p.y-ground(p.x,p.z);
        if(above>.025 && clearScatterRay(w,L,p)){
          const eddy=dust(p.x*2.7+drift,p.y*2.7,p.z*2.7-drift),grain=dust(p.x*7,p.y*7+drift,p.z*7);
          // The bright central path and the softer penumbra share one volume.
          // A finite emitter softens the inverse-square spike at the hand.
          const core=smooth(angle,inner,1), falloff=d2/(d2+.18);
          alpha=gain*(1-smooth(sphere,.08,1))*smooth(angle,cone,inner)*smooth(above,.025,.22)
            *(.28+1.35*eddy*eddy+.30*grain)*falloff*(.56+.68*core);
          if(returnPower && above<1.5 && clearScatterRay(w,this.patch,p))
            returned=returnPower*(1-smooth(above,.05,1.5))/(1+this.patch.distanceToSquared(p));
        }
      }
      this.colors.setXYZW(n,.48+.52*this.tint.r+returned*this.bounce.r,
        .48+.52*this.tint.g+returned*this.bounce.g,.48+.52*this.tint.b+returned*this.bounce.b,alpha);
      // Only rasterise triangles touched by the lit path. Empty corners would
      // otherwise still evaluate the entire lighting and shadow shader per pixel.
      if(i && j){
        const a=n-side-1,b=n-side,c=n-1,shared=this.colors.getW(b)+this.colors.getW(c);
        const idx=this.indices.array;
        if(shared || this.colors.getW(a)){idx[used++]=a;idx[used++]=b;idx[used++]=c;}
        if(shared || alpha){idx[used++]=b;idx[used++]=n;idx[used++]=c;}
      }
    }
    this.geometry.setDrawRange(0,used);
    if(!used)return;
    for(const a of [this.positions,this.normals,this.colors,this.indices]){
      a.clearUpdateRanges();a.addUpdateRange(0,a===this.indices?used:n*a.itemSize);a.needsUpdate=true;
    }
    mesh.visible=true;
  }
  clear(){this.mesh.visible=false;this.time=0;}
  dispose(){this.mesh.removeFromParent();this.geometry.dispose();this.material.dispose();}
}
