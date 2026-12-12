import * as T from 'three';
import type { GroundFn } from '../ground';

const limit=48, sides=8, stride=sides+1;
const rim=Array.from({length:sides},(_,i)=>new T.Vector2(Math.cos(2*Math.PI*i/sides),Math.sin(2*Math.PI*i/sides)));

/** Sub-shadow-texel grounding for nearby stone. One small fan per chip, fading
 * wider as it lifts. A cliff or stair through the footprint rejects the fan. */
export class ChipContacts {
  private readonly geometry=new T.BufferGeometry();
  private readonly positions=new T.Float32BufferAttribute(limit*stride*3,3).setUsage(T.DynamicDrawUsage);
  private readonly colors=new T.Float32BufferAttribute(limit*stride*4,4).setUsage(T.DynamicDrawUsage);
  private readonly mesh=new T.Mesh(this.geometry,new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,vertexColors:true,fog:false,toneMapped:false,
  }));
  private count=0;

  constructor(parent:T.Object3D,private ground:GroundFn){
    const indices:number[]=[];
    for(let a=0;a<limit*stride;a+=stride){
      for(let i=0;i<sides;i++)indices.push(a,a+1+(i+1)%sides,a+1+i);
    }
    this.geometry.setAttribute('position',this.positions).setAttribute('color',this.colors).setIndex(indices);
    this.mesh.name='Stone contact shade';this.mesh.frustumCulled=false;
    this.reset();parent.add(this.mesh);
  }
  reset(){this.count=0;this.mesh.visible=false;}
  add(x:number,y:number,z:number,size:number){
    if(this.count>=limit)return;
    const floor=this.ground(x,z), gap=Math.max(0,y-floor-size*.33);
    if(gap>=.22)return;
    const radius=size*1.65+.48*gap, a=this.count*stride;
    this.positions.setXYZ(a,x,floor+.009,z);
    this.colors.setW(a,.55*(1-T.MathUtils.smoothstep(gap,0,.22)));
    for(let i=0;i<sides;i++){
      const px=x+radius*rim[i].x,pz=z+radius*rim[i].y,py=this.ground(px,pz);
      if(Math.abs(py-floor)>radius*.85)return;
      this.positions.setXYZ(a+1+i,px,py+.009,pz);
    }
    this.count++;
  }
  end(){
    this.geometry.setDrawRange(0,this.count*sides*3);
    if(!this.count)return;
    this.positions.needsUpdate=this.colors.needsUpdate=true;this.mesh.visible=true;
  }
  dispose(){this.mesh.removeFromParent();this.geometry.dispose();this.mesh.material.dispose();}
}
