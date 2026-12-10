import { DynamicDrawUsage, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import { createCrystalGeometry } from './upstream/hand-cast/assets/ProceduralGeometry.js';

/** Replicated status duration drives the crown on both native and painted character rigs. */
export class FrozenCrystals {
  readonly mesh=new InstancedMesh(
    createCrystalGeometry({seed:3.3,sides:6,taper:.1,roughness:.32,bend:.18}),
    new MeshStandardMaterial({color:0x81caef,emissive:0x143c54,roughness:.37,metalness:.12}),160,
  );
  private readonly crystal=new Object3D();

  constructor(private parent:Object3D){
    this.mesh.name='Glacial Prison crystals';
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    this.mesh.frustumCulled=false;
    this.mesh.count=0;
  }
  begin(){this.mesh.count=0;}
  add(id:number,x:number,y:number,z:number,radius:number,height:number,age:number,remaining:number){
    if(this.mesh.count+5>this.mesh.instanceMatrix.count)return;
    const growth=Math.max(.12,Math.min(1,age/.14,remaining/.22));
    for(let i=0;i<5;i++){
      const angle=id*2.4+i*Math.PI*2/5;
      const dx=Math.cos(angle),dz=Math.sin(angle);
      this.crystal.position.set(x+dx*radius*.7,y,z+dz*radius*.7);
      this.crystal.rotation.set(0,Math.PI/2-angle,-.24,'YXZ');
      this.crystal.scale.set(radius*.9,height*(i%2?.55:.84)*growth,radius*.7);
      this.crystal.updateMatrix();
      this.mesh.setMatrixAt(this.mesh.count++,this.crystal.matrix);
    }
  }
  end(){
    if(this.mesh.count){
      if(!this.mesh.parent)this.parent.add(this.mesh);
      this.mesh.instanceMatrix.needsUpdate=true;
    }else this.mesh.removeFromParent();
  }
  clear(){this.mesh.count=0;this.mesh.removeFromParent();}
  dispose(){this.clear();this.mesh.geometry.dispose();this.mesh.material.dispose();this.mesh.dispose();}
}
