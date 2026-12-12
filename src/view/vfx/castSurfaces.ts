import * as T from 'three';
import type { School, Settings, ThemeDef } from '../../core/types';
import { atmosphereLook, atmosphereOpacity } from '../atmosphere';
import type { GroundFn } from '../ground';
import { beadRow, castFilm, filmRow, filmV, fleckRow } from './castFilm';
import type { FlightWake } from './flightWake';
import type { CastLight } from './castLight';

export type SurfaceKind = 'slash'|'ring'|'charge';
type DrawKind=SurfaceKind|'impact';
export function isCastSurface(asset:string):asset is SurfaceKind { return asset==='slash'||asset==='ring'||asset==='charge'; }
export interface SurfaceStyle {
  school:School; color:T.Color; phase:number; gain:number; seed:number;
  grounded:boolean; faceHit:boolean; reverse:boolean; reducedMotion:boolean; simple:boolean; spill:boolean;
  wake?:FlightWake;
}
const tau=2*Math.PI, maxVertices=176, maxIndices=576, smooth=T.MathUtils.smoothstep;
const localUp=new T.Vector3(0,1,0);

/** One draw for a clip, including its feathered film, light core and (when near ground)
 * spill. Positions are in dungeon coordinates; the host scene may translate the whole dungeon. */
class Surface {
  readonly geometry=new T.BufferGeometry();
  readonly mesh:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial|T.MeshLambertMaterial>;
  private readonly positions=this.attribute('position',3);
  private readonly colors=this.attribute('color',4);
  private readonly uv=this.attribute('uv',2);
  private readonly normals=this.attribute('normal',3);
  private readonly indices=new T.BufferAttribute(new Uint16Array(maxIndices),1).setUsage(T.StreamDrawUsage);
  private verts=0;
  private faces=0;
  private peak=1;
  private cameraPosition?:T.Vector3;
  private readonly right=new T.Vector3();
  private readonly up=new T.Vector3();
  private readonly eye=new T.Vector3();
  private readonly v=new T.Vector3();
  private readonly a=new T.Vector3();
  private readonly b=new T.Vector3();
  private readonly side=new T.Vector3();
  constructor(readonly kind:DrawKind, map:T.Texture, private readonly ground:GroundFn){
    this.geometry.setIndex(this.indices);this.geometry.setDrawRange(0,0);
    const options={map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true};
    const material=kind==='ring'?new T.MeshLambertMaterial({...options,emissiveMap:map}):new T.MeshBasicMaterial(options);
    if(kind==='charge'){
      material.blending=T.AdditiveBlending;
      // Additive emission loses energy in haze. Adding the scene's fog colour to
      // each overlapping filament would instead make the haze itself brighter.
      material.fog=false;
    }
    this.mesh=new T.Mesh(this.geometry,material);
    this.mesh.name='Timeline '+kind+' surface';this.mesh.renderOrder=kind==='slash'?30:kind==='ring'?33:32;
    this.mesh.receiveShadow=kind==='ring';this.mesh.frustumCulled=false;
  }
  private attribute(name:string,size:number){
    const attr=new T.Float32BufferAttribute(new Float32Array(maxVertices*size),size).setUsage(T.StreamDrawUsage);
    this.geometry.setAttribute(name,attr);return attr;
  }
  private vertex(p:T.Vector3,u:number,v:number,row:number,s:SurfaceStyle,gain:number,pearl:number,alpha:number){
    const i=this.verts++, c=s.color, light=this.peak*pearl, k=1-pearl;
    this.positions.setXYZ(i,p.x,p.y,p.z);this.uv.setXY(i,u,filmV(row,v));
    // Let the floor and silhouettes win when a camera-facing film reaches the lens.
    const near=this.cameraPosition?smooth(p.distanceTo(this.cameraPosition),1.1,3.7):1;
    this.colors.setXYZW(i,(c.r*k+light)*gain,(c.g*k+light)*gain,(c.b*k+light)*gain,alpha*near);
    this.normals.setXYZ(i,0,1,0);
  }
  private tri(a:number,b:number,c:number,ground=false){
    if(ground){
      const p=this.positions,h=p.getY(a),j=p.getY(b),k=p.getY(c);
      if(Math.max(h,j,k)-Math.min(h,j,k)>.65)return;
    }
    this.indices.setX(this.faces++,a);this.indices.setX(this.faces++,b);this.indices.setX(this.faces++,c);
  }
  private strip(base:number,sections:number,rows:number,ground=false){
    for(let i=0;i<sections;i++)for(let j=0;j<rows-1;j++){
      const a=base+i*rows+j,b=a+rows;
      this.tri(a,a+1,b,ground);this.tri(a+1,b+1,b,ground);
    }
  }
  private slash(pose:T.Object3D,s:SurfaceStyle,row:number){
    const end=.035+.965*s.phase, direction=s.reverse?-1:1;
    const start=Math.max(0,end-.62+.25*smooth(s.phase,.68,1));
    const n=s.simple?16:28;
    for(let i=0;i<=n;i++){
      const u=i/n, arc=start+(end-start)*u, ang=direction*(arc-.5)*2.5;
      const taper=Math.sin(Math.PI*u)**.68;
      const outer=1.82+.13*u, width=(.10+.74*taper)*(.68+.32*s.phase);
      const alpha=smooth(u,0,.23)*(1-smooth(u,.93,1))*(1-smooth(s.phase,.68,1));
      for(let j=0;j<3;j++){
        const v=j/2,r=outer-width*(1-v);
        // The cutting edge leads the cupped foil and the wrist carries it through a diagonal.
        this.v.set(r*Math.sin(ang),direction*.31*Math.sin(ang)+.13*(v-.5)*taper,r*Math.cos(ang)+.08*v).applyMatrix4(pose.matrix);
        this.vertex(this.v,u,v,row,s,.58+.81*v+.22*u,.19*v+.17*u,.94*alpha);
      }
    }
    this.strip(0,n,3);
    if (s.simple || s.reducedMotion) return;
    // A narrow glint rides the outside of the stroke. Use the same film and draw
    // call as the broad ribbon so the core never separates during a fast turn.
    const base=this.verts;
    for(let i=0;i<=n;i++){
      const u=i/n, ang=direction*(start+(end-start)*u-.5)*2.5;
      const taper=Math.sin(Math.PI*u);
      const gleam=smooth(u,.12,.78)*(1-smooth(u,.85,1))*(1-smooth(s.phase,.78,1));
      for(let j=0;j<2;j++){
        const r=1.82+.13*u+(.012+(j-.5)*.088)*taper;
        this.v.set(r*Math.sin(ang),direction*.31*Math.sin(ang)+.065*taper,r*Math.cos(ang)+.08).applyMatrix4(pose.matrix);
        this.vertex(this.v,u,.32+.36*j,row,s,1.62,.68,.84*gleam);
      }
    }
    this.strip(base,n,2);
  }
  private ring(pose:T.Object3D,s:SurfaceStyle,row:number){
    const n=s.simple?24:40, radius=.5+s.phase, floor=this.ground(pose.position.x,pose.position.z);
    const seed=(s.seed%19)/19, reach=(s.grounded ? .58 : .48)*radius;
    for(let i=0;i<=n;i++){
      const u=i/n,theta=tau*u, sin=Math.sin(theta),cos=Math.cos(theta);
      const wave=Math.sin(5*theta+tau*seed), fork=.5+.5*Math.cos(9*theta+1.4*wave);
      for(let j=0;j<3;j++){
        const v=j/2, r=radius-reach*(1-v)*(.76+.17*wave+.07*fork);
        if(s.faceHit)this.v.set(r*sin, r*cos*.79, -.20+.13*r*(1-v));
        else this.v.set(r*sin,.025*Math.sin(v*Math.PI)*radius,r*cos);
        this.v.applyMatrix4(pose.matrix);
        if(s.grounded)this.v.y+=this.ground(this.v.x,this.v.z)-floor;
        const alpha=(.79+.21*fork)*(1-.65*s.phase)*(1-smooth(s.phase,.87,1));
        this.vertex(this.v,u,v,row,s,.63+.65*v,.10+.24*v,alpha);
      }
    }
    // Differentiate the actual strip: the wash shares the slope's normal, even across its UV seam.
    for(let i=0;i<=n;i++){
      const prev=((i+n-1)%n)*3,next=((i+1)%n)*3,base=i*3,p=this.positions;
      this.a.fromBufferAttribute(p,next+1).sub(this.b.fromBufferAttribute(p,prev+1));
      this.b.fromBufferAttribute(p,base+2).sub(this.v.fromBufferAttribute(p,base));
      this.v.crossVectors(this.b,this.a).normalize();
      if(s.grounded&&this.v.y<0)this.v.negate();
      for(let j=0;j<3;j++)this.normals.setXYZ(base+j,this.v.x,this.v.y,this.v.z);
    }
    this.strip(0,n,3,s.grounded);
    if(s.grounded&&!s.simple&&!s.reducedMotion){
      // Tiny deposits inside the wave catch the key light. Their outer tips never
      // become a second perimeter, and a ridge cannot bridge two different floor levels.
      for(let i=0;i<6;i++){
        const a=seed*tau+i*2.39996,bias=.5+.5*Math.sin(a*8),r=radius*(.58+.21*bias);
        const len=radius*(.103+.085*bias),w=len*(s.school==='physical' ? .32 : .23),base=this.verts;
        const normal=3*(Math.round(a/tau*n)%n);
        for(let j=0;j<4;j++){
          const along=(j&1?1:-1)*len,across=(j&2?1:-1)*w;
          this.v.set(Math.sin(a)*(r+along)+Math.cos(a)*across,.008,Math.cos(a)*(r+along)-Math.sin(a)*across).applyMatrix4(pose.matrix);
          this.v.y+=this.ground(this.v.x,this.v.z)-floor;
          this.vertex(this.v,j&1,j>>1,fleckRow,s,1.5,.36,(.7+.23*bias)*(1-s.phase));
          this.normals.setXYZ(this.verts-1,this.normals.getX(normal),this.normals.getY(normal),this.normals.getZ(normal));
        }
        this.tri(base,base+1,base+2,true);this.tri(base+1,base+3,base+2,true);
      }
    }
  }
  private wake(pose:T.Object3D,s:SurfaceStyle,row:number){
    const path=s.wake!; if(path.length<.045)return;
    const n=s.simple?6:12, scale=Math.abs(pose.scale.x);
    const span=Math.min(path.length,scale*(s.simple?2:4.8));
    for(let i=0;i<=n;i++){
      const u=i/n,d=span*(1-u);
      path.sample(d,this.a);path.sample(d+span/n*.5,this.b);path.sample(d-span/n*.5,this.side);
      this.side.sub(this.b).cross(this.eye);
      if(this.side.lengthSq()<.00001)this.side.copy(this.up);else this.side.normalize();
      const width=scale*(.025+.38*u**.8)*(1-.42*smooth(u,.80,1));
      for(let j=0;j<2;j++){
        this.v.copy(this.a).addScaledVector(this.side,(j*2-1)*width);
        this.vertex(this.v,u,j,row,s,.62+.90*u,.24*u,(.26+.74*u)*smooth(u,0,.24));
      }
    }
    this.strip(0,n,2);
  }
  private charge(pose:T.Object3D,s:SurfaceStyle,row:number,previewWash:boolean){
    const center=pose.position,k=Math.abs(pose.scale.x), t=s.phase;
    const gather=s.reducedMotion?0:smooth(t,.72,1);
    const radius=k*(s.wake ? .36 : .22+.31*smooth(t,0,.76)-.14*gather);
    const floor=this.ground(center.x,center.z), height=center.y-floor;
    const motion=s.reducedMotion?0:t,seed=(s.seed%17)*.37;
    if(s.wake)this.wake(pose,s,row);
    else {
      const n=s.simple?8:15,wraps=s.simple?1:2;
      for(let band=0;band<wraps;band++){
        const base=this.verts;
        for(let i=0;i<=n;i++){
          const u=i/n, a=seed+band*2.8+motion*2.4+u*4.8, r=radius*(1.05-.55*u);
          for(let j=0;j<2;j++){
            const w=r+(j-.5)*radius*.31*Math.sin(u*Math.PI);
            this.v.copy(center).addScaledVector(this.right,Math.cos(a)*w)
              .addScaledVector(this.up,Math.sin(a)*w*.68+(u-.5)*radius*.49)
              .addScaledVector(this.eye,Math.sin(a+.7)*w*.47);
            const contact=height>radius?1:smooth(this.v.y-floor,-.03*radius,.38*radius);
            this.vertex(this.v,u,j,row,s,1.4,.12+.25*u,Math.sin(Math.PI*u)*contact);
          }
        }
        this.strip(base,n,2);
      }
    }
    if(!s.wake&&!s.simple&&!s.reducedMotion&&height>radius*.6){
      // Stagger the approach of the motes so there is always a readable flow
      // into the cast point, even when a long preparation is being held.
      const count=s.school==='physical'?3:6;
      for(let i=0;i<count;i++){
        const age=(t*1.7+i/count)%1;
        const angle=seed+i*2.39996+age*.88;
        const reach=radius*(.43+1.16*(1-age))*(1-.38*gather);
        const alpha=Math.sin(Math.PI*age);
        const x=Math.cos(angle)*reach,y=Math.sin(angle)*reach*.76;
        const size=radius*(.038+.047*alpha),base=this.verts;
        for(let j=0;j<4;j++){
          this.v.copy(center).addScaledVector(this.right,x+((j&1)*2-1)*size)
            .addScaledVector(this.up,y+((j>>1)*2-1)*size);
          this.vertex(this.v,j&1,j>>1,beadRow,s,1.56,.52,alpha*.76);
        }
        this.tri(base,base+1,base+2);this.tri(base+1,base+3,base+2);
      }
    }
    const base=this.verts;
    for(let y=0;y<2;y++)for(let x=0;x<2;x++){
      this.v.copy(center).addScaledVector(this.right,(2*x-1)*radius).addScaledVector(this.up,(2*y-1)*radius);
      const contact=height>radius?1:smooth(this.v.y-floor,-.03*radius,.45*radius);
      this.vertex(this.v,x,y,beadRow,s,1.78,.30,contact);
    }
    this.tri(base,base+1,base+2); this.tri(base+1,base+3,base+2);
    // The isolated object preview has an unlit grid in place of game receivers.
    if(previewWash&&s.spill&&height>=-.03&&height<1.65&&s.school!=='physical'){
      const base=this.verts, r=Math.min(1.05,.28+.38*height+radius), gain=.21*(1-smooth(height,.25,1.65));
      for(let y=0;y<3;y++)for(let x=0;x<3;x++){
        this.v.set(center.x+(x-1)*r,0,center.z+(y-1)*r);
        this.v.y=this.ground(this.v.x,this.v.z)+.023;
        this.vertex(this.v,x*.5,y*.5,beadRow,s,.80,0,gain);
      }
      this.strip(base,2,3,true);
    }
  }
  private impact(pose:T.Object3D,s:SurfaceStyle,row:number){
    const t=s.phase,travel=1-(1-t)**2, count=s.simple?3:6, k=Math.abs(pose.scale.x);
    const seed=(s.seed%73)*.31, fade=1-smooth(t,.45,1);
    for(let i=0;i<count;i++){
      const a=seed+i*2.39996,bias=.5+.5*Math.sin(a*8),len=(.63+.47*bias)*(.26+.74*travel);
      const base=this.verts,n=5;
      for(let j=0;j<=n;j++){
        const u=j/n, d=len*(.09+u*.91)+t*t*(.18+.20*bias);
        // Slivers skid out of the incoming cut's plane. Magic can curl; stone
        // skips horizontally from the point on the floor instead of covering the torso.
        const bend=(s.school==='physical'||s.school==='frost'||s.reducedMotion?0:.10)*Math.sin(Math.PI*u+a)*u;
        this.a.set(Math.cos(a)*d+bend,
          s.grounded ? .16*d+.12*Math.sin(Math.PI*u) : (.24+.72*Math.sin(a))*d-.10*t*t,
          s.grounded?Math.sin(a)*d:-(.24+.32*bias)*d).applyMatrix4(pose.matrix);
        this.side.subVectors(this.a,pose.position).cross(this.eye);
        if(this.side.lengthSq()<.00001)this.side.copy(this.up);else this.side.normalize();
        const width=k*(.024+.052*bias)*(.24+.76*Math.sin(Math.PI*u));
        for(let edge=0;edge<2;edge++){
          this.v.copy(this.a).addScaledVector(this.side,(2*edge-1)*width);
          const contact=s.grounded?smooth(this.v.y-this.ground(this.v.x,this.v.z),-.015,.12):1;
          this.vertex(this.v,u,edge,row,s,1.30+.55*(1-u),.20+.30*(1-u),fade*contact);
        }
      }
      this.strip(base,n,2);
    }
    const base=this.verts,r=k*(.30-.17*t);
    for(let j=0;j<4;j++){
      this.v.copy(pose.position).addScaledVector(this.right,((j&1)*2-1)*r).addScaledVector(this.up,((j>>1)*2-1)*r);
      this.vertex(this.v,j&1,j>>1,beadRow,s,1.55,.38,fade*(1-t));
    }
    this.tri(base,base+1,base+2);this.tri(base+1,base+3,base+2);
  }
  draw(pose:T.Object3D,style:SurfaceStyle,camera?:T.Camera,previewWash=false,transmission=1){
    this.verts=this.faces=0;this.cameraPosition=camera?.position;
    this.peak=Math.max(style.color.r,style.color.g,style.color.b);
    const row=filmRow(style.school),m=this.mesh.material;
    m.opacity=Math.min(1,Math.max(0,style.gain))*transmission;
    if(m instanceof T.MeshLambertMaterial)m.emissive.copy(style.color).multiplyScalar(.26);
    if(this.kind==='ring')this.ring(pose,style,row);
    else if(this.kind==='slash')this.slash(pose,style,row);
    else {
      if(camera){this.right.setFromMatrixColumn(camera.matrixWorld,0);this.up.setFromMatrixColumn(camera.matrixWorld,1);this.eye.subVectors(camera.position,pose.position).normalize();}
      else{this.right.set(1,0,0);this.up.copy(localUp);this.eye.set(0,0,1);}
      if(this.kind==='impact')this.impact(pose,style,row);else this.charge(pose,style,row,previewWash);
    }
    this.geometry.setDrawRange(0,this.faces);
    for(const attr of [this.positions,this.colors,this.uv,this.normals,this.indices]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,attr===this.indices?this.faces:this.verts*attr.itemSize);attr.needsUpdate=true;
    }
  }
  dispose(){this.mesh.removeFromParent();this.geometry.dispose();this.mesh.material.dispose();}
}

const capacities={slash:12,ring:12,charge:8,impact:12};
interface Hit { pose:T.Object3D; style:SurfaceStyle; age:number; life:number }
/** Keep the same per-frame limits as the legacy timeline primitives. Slot order is
 * independent of trail history; that history belongs to its cue, not its pooled mesh. */
export class CastSurfaces {
  private readonly slots:Record<DrawKind,Surface[]>={slash:[],ring:[],charge:[],impact:[]};
  private readonly used={slash:0,ring:0,charge:0,impact:0};
  private readonly hits:Hit[]=[];
  private film?:T.DataTexture;
  private theme?:ThemeDef;
  private air?:ReturnType<typeof atmosphereLook>;
  constructor(private parent:T.Object3D, private floor:GroundFn,private camera?:T.Camera, private light?:CastLight){}
  hit(x:number,y:number,z:number,yaw:number,school:School,color:number,size:number,gain:number,stone:boolean,life:number,seed:number){
    const old=this.hits.find(h=>h.age>=h.life);
    if(!old && this.hits.length>=capacities.impact)return;
    const h=old??{pose:new T.Object3D(),age:0,life:0,style:{school,color:new T.Color(),phase:0,gain:0,seed:0,
      grounded:false,faceHit:false,reverse:false,reducedMotion:false,simple:false,spill:false}};
    if(!old)this.hits.push(h);
    h.age=0;h.life=life;h.pose.position.set(x,y,z);h.pose.rotation.y=yaw;h.pose.scale.setScalar(size);h.pose.updateMatrix();
    h.style.color.setHex(color);Object.assign(h.style,{school,gain,grounded:stone,seed});
  }
  begin(dt=0,settings?:Settings,theme?:ThemeDef){
    if(this.theme!==theme){this.theme=theme;this.air=theme?atmosphereLook(theme):undefined;}
    if(settings)this.light?.begin(dt,settings);else this.light?.clear();
    this.used.slash=this.used.ring=this.used.charge=this.used.impact=0;
    for(const h of this.hits){
      if(h.age>=h.life)continue;
      h.age+=dt;if(h.age>=h.life)continue;
      h.style.phase=h.age/h.life;h.style.simple=settings?.fxDensity==='essential'||settings?.quality==='low';
      h.style.reducedMotion=!!settings?.reduceMotion;
      this.draw('impact',h.pose,h.style);
    }
  }
  private slot(kind:DrawKind,i:number){
    return this.slots[kind][i]??(this.slots[kind][i]=new Surface(kind,this.film??=castFilm(),this.floor));
  }
  /** A WebGPU draw owns its geometry buffers, even when its pipeline is shared. */
  shaderSamples(full=false){
    return (['ring','charge','slash','impact'] as const).flatMap(kind=>
      Array.from({length:full ? capacities[kind] : 1},(_,i)=>this.slot(kind,i).mesh));
  }
  full(kind:DrawKind){return this.used[kind]>=capacities[kind];}
  draw(kind:DrawKind,pose:T.Object3D,style:SurfaceStyle){
    const i=this.used[kind];if(this.full(kind)||style.gain<=0||Math.abs(pose.scale.x)<1e-5)return false;
    const surface=this.slot(kind,i);
    this.used[kind]++;if(!surface.mesh.parent)this.parent.add(surface.mesh);
    let transmission=1;
    if(kind==='charge'||kind==='impact'){
      const p=pose.position, floor=this.floor(p.x,p.z);
      this.light?.offer(kind,pose,style,floor);
      if(kind==='charge'&&this.air&&this.camera){
        const eye=this.camera.position;
        transmission=1-atmosphereOpacity(this.air,floor+this.air.heightBase,eye.y,p.y,eye.distanceTo(p)).opacity;
      }
    }
    surface.draw(pose,style,this.camera,!this.light,transmission);
    return true;
  }
  end(){this.light?.end();for(const kind of ['slash','ring','charge','impact'] as const){const slots=this.slots[kind];
    for(let i=this.used[kind];i<slots.length&&slots[i].mesh.parent;i++)slots[i].mesh.removeFromParent();}}
  clear(){for(const hit of this.hits)hit.age=hit.life;this.begin();this.end();}
  dispose(){this.light?.dispose();for(const slots of Object.values(this.slots))for(const slot of slots)slot.dispose();this.film?.dispose();}
}
