import { Mesh, Vector3, type Object3D } from 'three';
import type { ActorManager } from '../actors';
import { createVolleyGeometry } from './upstream/linear-extended/assets/CascadeGeometry.js';
import { createCascadeBladeState, createCascadeVolleyMaterial, syncCascadeBlades } from './upstream/linear-extended/materials/CascadeBladeMaterial.js';
import { patchOnBeforeCompile } from './upstream/linear-extended/utils/shaderPatch.js';

const capacity=32;

/** One instanced draw of the donor's faceted volley, from confirmed marks to the casting hand. */
export class RecallBlades {
  private readonly geometry=createVolleyGeometry({shots:capacity});
  private readonly state=createCascadeBladeState();
  private readonly material=createCascadeVolleyMaterial({registerShadowCasterWithPatch:patchOnBeforeCompile},this.state);
  readonly mesh=new Mesh(this.geometry,this.material);
  private readonly active:{from:Vector3;to:Vector3;caster:number;age:number;life:number;seed:number}[]=[];
  private readonly hand=new Vector3();

  constructor(private parent:Object3D){
    syncCascadeBlades(this.state);
    this.state.uCharge.value=.85;
    this.state.uWidth.value=.13;
    const u=this.material.userData.uniforms;
    u.uOverrun.value=0;
    u.uStrike.value=.80;
    u.uHold.value=.80;
    u.uLength.value=1.95;
    this.mesh.name='Returning Cascade blades';
    this.mesh.frustumCulled=false;
    this.geometry.instanceCount=0;
  }

  launch(from:Vector3,to:Vector3,caster:number,seed:number){
    if(this.active.length===capacity)this.active.shift();
    this.active.push({from:from.clone(),to:to.clone(),caster,age:0,life:Math.min(.52,.31+from.distanceTo(to)*.018),
      seed:((Math.imul(seed,2654435761)>>>0)%65536)/65536});
    if(!this.mesh.parent)this.parent.add(this.mesh);
  }

  update(dt:number,actors:ActorManager,reduced:boolean){
    if(!this.active.length)return;
    const {aFrom,aTo,aState}=this.geometry.attributes;
    let count=0;
    for(const blade of this.active){
      blade.age+=dt;
      if(blade.age>=blade.life)continue;
      const hand=actors.get(blade.caster)?.socket('handR',this.hand);
      if(hand)blade.to.copy(hand);
      aFrom.setXYZ(count,blade.from.x,blade.from.y,blade.from.z);
      aTo.setXYZ(count,blade.to.x,blade.to.y,blade.to.z);
      aState.setXYZW(count,blade.age/blade.life,blade.seed,blade.seed*2-1,1);
      this.active[count++]=blade;
    }
    this.active.length=count;
    this.geometry.instanceCount=count;
    this.state.uGlow.value=reduced?.35:1;
    if(count){aFrom.needsUpdate=true;aTo.needsUpdate=true;aState.needsUpdate=true;}
    else this.mesh.removeFromParent();
  }
  clear(){this.active.length=0;this.geometry.instanceCount=0;this.mesh.removeFromParent();}
  dispose(){this.clear();this.geometry.dispose();this.material.userData.depth.dispose();this.material.dispose();}
}
