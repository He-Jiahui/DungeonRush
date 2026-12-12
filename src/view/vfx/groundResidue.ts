import * as THREE from 'three';
import type { GroundFn } from '../ground';

const divisions = 8, lift = .024;
type Patch = { geometry: THREE.PlaneGeometry; size: number };

/** Most contacts sit on a flat floor and share one quad. A pooled impact on a slope
 * gets its own small patch. Refit it as it expands so the colour stays on the stone. */
export class ResidueFootprints {
  private readonly patches = new Map<THREE.Mesh, Patch>();
  private readonly growing = new Set<THREE.Mesh>();
  constructor(private readonly flat: THREE.BufferGeometry, private readonly ground: GroundFn) {}

  place(mesh: THREE.Mesh, growth: number) {
    const {x,z}=mesh.position, height=this.ground(x,z), reach=mesh.scale.x*(1+Math.max(0,growth))*.5;
    mesh.position.y=height+lift;
    this.growing.delete(mesh);
    const uneven=[[-1,0],[1,0],[0,-1],[0,1],[-.7,-.7],[-.7,.7],[.7,-.7],[.7,.7]].some(([dx,dz])=>
      Math.abs(this.ground(x+dx*reach,z+dz*reach)-height)>.012);
    if(!uneven) { mesh.geometry=this.flat; return; }
    let patch=this.patches.get(mesh);
    if(!patch) {
      const geometry=new THREE.PlaneGeometry(1,1,divisions,divisions).rotateX(-Math.PI/2);
      (geometry.attributes.position as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
      geometry.index!.setUsage(THREE.DynamicDrawUsage);
      patch={geometry,size:0};
      this.patches.set(mesh,patch);
    }
    mesh.geometry=patch.geometry;
    this.fit(mesh,patch);
    if(growth)this.growing.add(mesh);
  }
  private fit(mesh: THREE.Mesh, patch: Patch) {
    const g=patch.geometry, pos=g.attributes.position, idx=g.index!, {x,y,z}=mesh.position;
    const size=patch.size=mesh.scale.x, c=Math.cos(mesh.rotation.y), s=Math.sin(mesh.rotation.y);
    for(let i=0;i<pos.count;i++) {
      const dx=pos.getX(i)*size,dz=pos.getZ(i)*size;
      pos.setY(i,(this.ground(x+c*dx+s*dz,z-s*dx+c*dz)+lift-y)/size);
    }
    // Never draw a bright vertical sheet across a ledge. Ordinary stairs and slopes stay connected.
    const limit=Math.max(.65,size/divisions*.6)/size;
    let used=0;
    const triangle=(a:number,b:number,c:number)=>{
      const h=pos.getY(a),j=pos.getY(b),k=pos.getY(c);
      if(Math.max(h,j,k)-Math.min(h,j,k)>limit)return;
      idx.setX(used++,a);idx.setX(used++,b);idx.setX(used++,c);
    };
    for(let j=0;j<divisions;j++)for(let i=0;i<divisions;i++) {
      const a=j*(divisions+1)+i,b=a+divisions+1;
      triangle(a,b,a+1);triangle(b,b+1,a+1);
    }
    g.setDrawRange(0,used);
    pos.needsUpdate=idx.needsUpdate=true;
  }
  update() {
    for(const mesh of this.growing) {
      if(!mesh.parent || !mesh.visible) { this.growing.delete(mesh); continue; }
      const patch=this.patches.get(mesh)!;
      if(mesh.scale.x!==patch.size)this.fit(mesh,patch);
    }
  }
  clear() { this.growing.clear(); }
  dispose() {
    this.clear();
    for(const {geometry} of this.patches.values())geometry.dispose();
    this.patches.clear();
  }
}
