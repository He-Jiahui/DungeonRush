import * as T from 'three';
import { hash2, type Disposer } from '../util';
import { picture } from './assets';
import { archCurve, M, type MeshBuilder } from './vale-builder.js';

// A shattered tide vault above the existing 8 m nave. Its missing courses admit the same
// moon that lights the floor; they are holes in both the visible shell and its shadow.
const spring=4.92, radius=4.34, rise=3.12, rows=16, length=45, start=19;
const point=(x:number,a:number,inset:number):[number,number,number]=>[x,spring+(rise-inset)*Math.sin(a),16+(radius-inset)*Math.cos(a)];
export function naveRoof():T.BufferGeometry {
  const positions:number[]=[],colors:number[]=[],tex:number[]=[],index:number[]=[];
  type P=[number,number,number];
  const quad=(a:P,b:P,c:P,d:P,tone:number)=>{
    const n=positions.length/3;positions.push(...a,...b,...c,...d);index.push(n,n+1,n+2,n,n+2,n+3);
    for(const [x,y,z] of [a,b,c,d]){
      colors.push(tone*.69,tone*.75,tone*.77);
      tex.push(x*.52,Math.atan2((y-spring)/rise,(z-16)/radius)*radius*.52);
    }
  };
  function stone(x0:number,x1:number,a0:number,a1:number,inset:number,tone:number,trim:boolean){
    const bevel=trim?.033:.022, dx=bevel, da=bevel/radius;
    const a=point(x0+dx,a0+da,inset),b=point(x1-dx,a0+da,inset),c=point(x1-dx,a1-da,inset),d=point(x0+dx,a1-da,inset);
    const e=point(x0,a0,inset-bevel*1.3),f=point(x1,a0,inset-bevel*1.3),g=point(x1,a1,inset-bevel*1.3),h=point(x0,a1,inset-bevel*1.3);
    // CCW from the hall. The outside is culled for an overhead gameplay camera.
    quad(a,d,c,b,tone);quad(e,h,d,a,tone*.81);quad(d,h,g,c,tone*.85);
    quad(c,g,f,b,tone*.78);quad(b,f,e,a,tone*.91);
    if(trim){
      // The ribs retain their full section even where the infill has fallen away.
      const p=point(x0,a0,-.10),q=point(x1,a0,-.10),r=point(x1,a1,-.10),s=point(x0,a1,-.10);
      quad(p,s,h,e,tone*.68);quad(f,g,r,q,tone*.68);
    }else{
      // A recessed mortar bed closes fine joints; only the broken bays see open sky.
      const p=point(x0-.012,a0-.0029,-.10),q=point(x1+.012,a0-.0029,-.10),r=point(x1+.012,a1+.0029,-.10),s=point(x0-.012,a1+.0029,-.10);
      quad(p,s,r,q,.33);
    }
  }
  for(let row=0;row<rows;row++){
    const a0=row*Math.PI/rows,a1=(row+1)*Math.PI/rows,offset=(row%2)*.72;
    for(let j=0;j<33;j++){
      const x0=Math.max(start,start+j*1.44-offset),x1=Math.min(start+length,start+(j+1)*1.44-offset);
      if(x1-x0<.12)continue;
      const x=(x0+x1)*.5; // collapsed roof above three bays; keep the intact transverse ribs
      if([[26.6,7.1,2.8,2.4],[42.2,8.8,3.35,3.3],[56.8,6.4,2.5,2.0]].some(([cx,cr,w,h])=>((x-cx)/w)**2+((row-cr)/h)**2<1.0+.31*hash2(row,j)))continue;
      const jitter=hash2(row+25,j+41);
      stone(x0+.009,x1-.009,a0+.002,a1-.002,.014+jitter*.028,.70+jitter*.26,false);
    }
  }
  for(const x of [22,26,30,33,37,41,44,48,52,55,59,63])for(let row=0;row<13;row++){
    const cap=row===6,half=cap?.235:.155;
    stone(x-half,x+half,row*Math.PI/13+.001,(row+1)*Math.PI/13-.001,cap?.28:.19,.90+.12*hash2(x,row),true);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
/** Dressed wedge stones stand proud of the existing pointed opening. Reuse the arcade
 * draw and let the lamp pick out each bevel and the recess around its keystone. */
export function dressNaveArches(b:MeshBuilder){
  const inner=archCurve(3.10,.85,12),outer=archCurve(3.64,.85,12);
  for(const x of [2,6])for(const side of [-1,1])b.at(x,2.85,side*.45,side<0?Math.PI:0,(q:MeshBuilder)=>{
    for(let i=0;i<inner.length-1;i++){
      const depth=i===5||i===6?.184:.13+.018*hash2(i,x);
      const at=(ring:number[][],t:number,z:number)=>[ring[i][0]+(ring[i+1][0]-ring[i][0])*t,ring[i][1]+(ring[i+1][1]-ring[i][1])*t,z];
      const a=at(inner,.026,depth-.019),c=at(inner,.974,depth-.019),e=at(outer,.974,depth),f=at(outer,.026,depth);
      q.mat_(i===5||i===6?M.MARBLE:M.ASHLAR);
      q.quad(a,c,e,f);q.quad(at(inner,.018,.006),at(inner,.982,.006),c,a);
      q.quad(f,e,at(outer,.982,.006),at(outer,.018,.006));
      q.quad(at(outer,.018,.006),at(inner,.018,.006),a,f);q.quad(c,at(inner,.982,.006),at(outer,.982,.006),e);
    }
  });
}
/** Only remove the ceiling from the camera pass if the line from the party's chest to
 * the lens exits through the vault's inner surface. Retain it at ordinary room height. */
export function vaultInSight(eye:{x:number;y:number;z:number},focus:{x:number;z:number},cut=false){
  const chest=1.45,dy=eye.y-chest,dz=eye.z-focus.z;
  if(eye.y<spring-.3 || dy<=0)return false;
  const rz=radius-(cut?.58:.45),ry=rise-(cut?.58:.45),z0=focus.z-16,y0=chest-spring;
  const a=(dz/rz)**2+(dy/ry)**2,b=2*(z0*dz/(rz*rz)+y0*dy/(ry*ry));
  const c=(z0/rz)**2+(y0/ry)**2-1,disc=b*b-4*a*c;
  if(disc<0)return false;
  const root=Math.sqrt(disc);
  for(const t of [(-b-root)/(2*a),(-b+root)/(2*a)]){
    const x=focus.x+t*(eye.x-focus.x);
    if(t>=0&&t<=1.02 && chest+t*dy>=spring-.3 && x>=start-.3 && x<=start+length+.3)return true;
  }
  return false;
}

export function addNaveRoof(root:T.Group,d:Disposer){
  const map=picture(d,'golden-ashlar'),normalMap=picture(d,'golden-ashlar-normal',true);
  for(const t of [map,normalMap])t.wrapS=t.wrapT=T.RepeatWrapping;
  const material=d.add(new T.MeshStandardMaterial({map,normalMap,vertexColors:true,roughness:.84,normalScale:new T.Vector2(.50,.50)}));
  material.shadowSide=T.DoubleSide;
  const cutaway=d.add(new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));cutaway.shadowSide=T.DoubleSide;
  const roof=new T.Mesh<T.BufferGeometry,T.Material>(d.add(naveRoof()),material);
  roof.name='Broken tide vault';roof.castShadow=roof.receiveShadow=true;root.add(roof);
  return (camera:T.Vector3,focus:{x:number;z:number})=>{
    roof.material=vaultInSight(camera,focus,roof.material===cutaway)?cutaway:material;
  };
}
