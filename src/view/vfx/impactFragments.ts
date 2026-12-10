import * as THREE from 'three';
import type {GroundFn} from '../ground';

/** Solid, depth-tested chips and crystal splinters. Each rests briefly at the terrain height. */
export class ImpactFragments {
  private readonly mesh:THREE.InstancedMesh;
  private readonly transform=new THREE.Object3D();
  private readonly color=new THREE.Color();
  private readonly pieces=Array.from({length:128},()=>({x:0,y:0,z:0,dx:0,dy:0,dz:0,floor:0,
    age:0,life:0,size:0,stretch:1,angle:0,color:0}));
  private cursor=0;
  constructor(parent:THREE.Object3D){
    this.mesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),
      new THREE.MeshStandardMaterial({roughness:.59,metalness:.18,flatShading:true,emissive:0x202026}),this.pieces.length);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Three selects the instanced-colour shader during entry warmup, before the first hit.
    this.mesh.setColorAt(0,this.color);
    this.mesh.instanceColor!.setUsage(THREE.DynamicDrawUsage);
    this.mesh.count=0;this.mesh.frustumCulled=false;this.mesh.name='Contact fragments';parent.add(this.mesh);
  }
  burst(x:number,y:number,z:number,yaw:number,stone:boolean,tint:number,count:number,seed:number,ground:GroundFn){
    for(let i=0;i<count;i++){
      const p=this.pieces[this.cursor++%this.pieces.length];
      const a=yaw+(stone?i*2.39996:(i%2?1:-1)*(.23+i*.118)), bias=(i*17+seed*3)%11/10;
      const speed=(stone?2.3:3.1)+bias*1.8;
      p.x=x;p.y=y;p.z=z;p.dx=Math.sin(a)*speed;p.dz=Math.cos(a)*speed;
      p.dy=2.2+bias*2;p.size=(stone?.08:.055)+bias*.05;p.stretch=stone?1.4:2.6;
      p.life=.09+bias*.06;p.age=0;p.angle=i+seed*.31;p.color=tint;
      p.floor=ground(x+p.dx*p.life,z+p.dz*p.life)+p.size*.38;
    }
  }
  update(dt:number){
    let n=0;
    for(const p of this.pieces){
      if(p.age>=p.life)continue;
      const t=p.age, u=t/p.life;
      p.age+=dt;
      const travel=Math.min(t,.43);
      this.transform.position.set(p.x+p.dx*travel,Math.max(p.floor,p.y+p.dy*t-10*t*t),p.z+p.dz*travel);
      this.transform.rotation.set(p.angle+t*6,p.angle-t*3,p.angle+t*4);
      const size=p.size*Math.min(1,(1-u)*4);
      this.transform.scale.set(size,size*p.stretch,size*.7);this.transform.updateMatrix();
      this.mesh.setMatrixAt(n,this.transform.matrix);
      this.mesh.setColorAt(n++,this.color.setHex(p.color).multiplyScalar(.72+(n%4)*.15));
    }
    this.mesh.count=n;
    if(n){this.mesh.instanceMatrix.needsUpdate=true;this.mesh.instanceColor!.needsUpdate=true;}
  }
  reset(){this.mesh.count=0;for(const p of this.pieces)p.life=0;}
  dispose(){this.mesh.removeFromParent();this.mesh.geometry.dispose();(this.mesh.material as THREE.Material).dispose();this.mesh.dispose();}
}
