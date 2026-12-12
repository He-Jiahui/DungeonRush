import * as THREE from 'three';
import type {GroundFn} from '../ground';

function fragmentBatch(parent: THREE.Object3D, name: string, capacity: number, stone: boolean) {
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  const position = geometry.getAttribute('position');
  // Break the regular crystal silhouette into a sheared, chipped bit of paving.
  if (stone) {
    for (let i=0; i<position.count; i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i);
      position.setXYZ(i,x+.23*y,.70*y+.12*z,z*(.88+.18*x));
    }
    geometry.computeVertexNormals();
  }
  const material = new THREE.MeshStandardMaterial({roughness:stone ? .91 : .32,
    metalness:stone ? 0 : .08,flatShading:true});
  const mesh = new THREE.InstancedMesh(geometry,material,capacity);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.setColorAt(0,new THREE.Color());
  mesh.instanceColor!.setUsage(THREE.DynamicDrawUsage);
  mesh.count=0;mesh.frustumCulled=false;
  mesh.castShadow=false;mesh.receiveShadow=true;
  mesh.name=name;parent.add(mesh);
  return mesh;
}

/** Short crystal glints and rough stone chips share one bounded piece budget. Only the
 * opaque fragments cast shadows; their colour and specular response come from scene lights. */
export class ImpactFragments {
  private readonly shards: ReturnType<typeof fragmentBatch>;
  private readonly stone: ReturnType<typeof fragmentBatch>;
  private readonly transform=new THREE.Object3D();
  private readonly color=new THREE.Color();
  private readonly batches: readonly ReturnType<typeof fragmentBatch>[];
  private readonly pieces=Array.from({length:128},()=>({x:0,y:0,z:0,dx:0,dy:0,dz:0,
    age:0,life:0,size:0,stretch:1,angle:0,color:0,stone:false,resting:false}));
  private cursor=0;
  constructor(parent:THREE.Object3D,private ground:GroundFn){
    this.shards=fragmentBatch(parent,'Contact fragments',this.pieces.length,false);
    this.stone=fragmentBatch(parent,'Stone chips',this.pieces.length,true);
    this.batches=[this.shards,this.stone];
  }
  burst(x:number,y:number,z:number,yaw:number,stone:boolean,tint:number,count:number,seed:number){
    for(let i=0;i<count;i++){
      const p=this.pieces[this.cursor++%this.pieces.length];
      const a=yaw+(stone?i*2.39996:(i%2?1:-1)*(.23+i*.118)), bias=Math.abs(i*17+seed*3)%11/10;
      const speed=(stone?2.3:3.1)+bias*1.8;
      p.x=x;p.y=y;p.z=z;p.dx=Math.sin(a)*speed;p.dz=Math.cos(a)*speed;
      p.dy=stone?1.65+bias*1.35:2.2+bias*2;
      p.size=(stone?.077:.055)+bias*.045;p.stretch=stone?.48:2.6;
      p.life=stone?.48+.08*bias:.09+bias*.06;p.age=0;p.angle=i+seed*.31;
      p.color=this.color.setHex(tint).multiplyScalar(.72+.30*bias).getHex();
      p.stone=stone;p.resting=false;
    }
  }
  update(dt:number){
    this.stone.count=this.shards.count=0;
    for(const p of this.pieces){
      if(p.age>=p.life)continue;
      p.age+=dt;if(p.age>=p.life)continue;
      const t=p.age, dt2=dt*dt, u=t/p.life;
      const size=p.size*Math.min(1,(1-u)*(p.stone?6:4));
      if(!p.resting){
        const x=p.x+p.dx*dt,z=p.z+p.dz*dt;
        const contact=this.ground(x,z);
        // A high ledge is an obstruction, not a surface onto which a chip can teleport.
        if(p.stone && contact>p.y+.12){p.dx=p.dz=0;}
        else {p.x=x;p.z=z;}
        p.y+=p.dy*dt-10*dt2;p.dy-=20*dt;
        const floor=(x===p.x && z===p.z ? contact : this.ground(p.x,p.z)) + size*.33;
        if(p.dy<=0 && p.y<=floor){p.y=floor;p.resting=true;}
      }
      if(p.resting && p.stone){
        p.y=this.ground(p.x,p.z)+size*.33;
        this.transform.rotation.set(.06,p.angle,.03);
      } else this.transform.rotation.set(p.angle+t*6,p.angle-t*3,p.angle+t*4);
      this.transform.position.set(p.x,p.y,p.z);
      this.transform.scale.set(size,size*p.stretch,size*.74);this.transform.updateMatrix();
      const mesh=p.stone?this.stone:this.shards,index=mesh.count++;
      mesh.setMatrixAt(index,this.transform.matrix);
      mesh.setColorAt(index,this.color.setHex(p.color));
    }
    for(const mesh of this.batches){
      mesh.castShadow=mesh.count>0;
      if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor!.needsUpdate=true;}
    }
  }
  reset(){for(const m of this.batches){m.count=0;m.castShadow=false;}for(const p of this.pieces)p.life=0;}
  dispose(){for(const m of this.batches){m.removeFromParent();m.geometry.dispose();m.material.dispose();m.dispose();}}
}
