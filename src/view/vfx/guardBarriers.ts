import {CylinderGeometry, DoubleSide, Mesh, type Object3D, type Texture} from 'three';
import {createWardBarrierMaterial} from './upstream/linear-extended/materials/WardBarrierMaterial.js';
import type {StatusDef} from '../../core/types';

type Guard=NonNullable<StatusDef['guardSurface']>;

/** The original Ward membrane wraps an open unit cylinder. Front guard occupies only its protected side. */
export class GuardBarriers {
  private readonly front=new CylinderGeometry(1,1,1,28,5,true,-Math.PI/2,Math.PI).translate(0,.5,0);
  private readonly surround=new CylinderGeometry(1,1,1,40,5,true).translate(0,.5,0);
  private readonly material=createWardBarrierMaterial();
  readonly sample=new Mesh(this.front,this.material);
  private readonly pool:Mesh[]=[];
  private count=0;

  constructor(private parent:Object3D,farDepth:Texture){
    const u=this.material.uniforms;
    u.uSceneDepth={value:farDepth};
    u.uColorMembrane.value.setHex(0x62410f);u.uColorFlow.value.setHex(0xf6bc4e);
    u.uColorRim.value.setHex(0xffe9a5);u.uColorDeep.value.setHex(0x382415);
    u.uSpin.value=0;u.uSwirl.value=.06;u.uWobble.value=.015;u.uBulge.value=.20;
    u.uDensity.value=.26;u.uGlow.value=.88;
    this.material.side=DoubleSide;
    this.material.forceSinglePass=true;
    this.sample.name='Ward guard membrane';
    this.sample.renderOrder=3;
  }
  begin(){this.count=0;}
  add(kind:Guard,x:number,y:number,z:number,yaw:number,radius:number,height:number,remaining:number,reduced:boolean){
    const i=this.count++;
    const mesh=this.pool[i]??(this.pool[i]=this.sample.clone());
    const full=kind==='sanctuary',covered=kind==='covered';
    mesh.geometry=full?this.surround:this.front;
    const size=radius*(full?1.8:covered?1.45:2.05);
    const fade=Math.min(1,remaining/.12);
    mesh.position.set(x,y+.03,z);
    mesh.rotation.y=yaw;
    mesh.scale.set(size,height*(covered?.65:full?.98:1.05)*fade,size);
    this.material.uniforms.uOpacity.value=reduced?.40:.76;
    if(!mesh.parent)this.parent.add(mesh);
  }
  end(){
    for(let i=this.count;i<this.pool.length && this.pool[i].parent;i++)this.pool[i].removeFromParent();
  }
  clear(){this.begin();this.end();}
  dispose(){this.clear();this.front.dispose();this.surround.dispose();this.material.dispose();}
}
