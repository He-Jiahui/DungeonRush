import test from 'node:test';
import assert from 'node:assert/strict';
import { AdditiveBlending, Color, Group, Mesh, MeshBasicMaterial, NormalBlending, PlaneGeometry, Points, ShaderMaterial, Vector3 } from 'three';
import { emitter } from '../../src/objects/catalog';
import { AuthoredParticles } from '../../src/objects/render';
import { EffectMasks } from '../../src/view/vfx/materialMasks';
import { ResidueFootprints } from '../../src/view/vfx/groundResidue';

test('a recycled emitter preserves its buffers but samples the new seed and palette',()=>{
  const masks=new EffectMasks(),e={...emitter(),texture:'builtin:cinder'};
  const slot=new AuthoredParticles(e,11,masks),white=new Color(1,1,1);
  const mesh=slot.group.children[0] as Points;
  const positions=mesh.geometry.attributes.position;
  const next={...e,curve:[{t:0,color:'#23c991',size:.2,alpha:.8}]};
  const fresh=new AuthoredParticles(next,27,masks);
  const sample=(p:AuthoredParticles)=>p.draw(.2,.6,white,1,()=>-1,white);
  sample(slot);
  assert.ok(!slot.restart({...e,texture:'builtin:wisp'},23));
  assert.ok(!slot.restart({...e,burst:e.burst+1},23));
  assert.ok(slot.restart(next,27));
  assert.equal(mesh.geometry.drawRange.count,0);
  sample(slot);sample(fresh);
  assert.equal(positions,mesh.geometry.attributes.position);
  const reference=(fresh.group.children[0] as Points).geometry;
  assert.equal(mesh.geometry.drawRange.count,reference.drawRange.count);
  for(const name of ['position','shade','diameter'])assert.deepEqual(mesh.geometry.attributes[name].array,reference.attributes[name].array);
  fresh.dispose();slot.dispose();masks.dispose();
});

test('a scaled and rotated emitter fades into its local floor while only pigment picks up ground colour',()=>{
  const masks=new EffectMasks(), white=new Color(1,1,1), bounce=new Color(.6,.7,.9);
  const floor=(x:number,z:number)=>.25*x+.2*z;
  for(const [texture,pigment] of [['builtin:splinter',true],['builtin:cinder',false]] as const){
    const e=emitter();
    Object.assign(e,{texture,rate:0,burst:1,life:1,velocity:[1,0,0],spread:0,gravity:0,
      curve:[{t:0,color:'#ffffff',size:.4,alpha:1}]});
    const fx=new AuthoredParticles(e,23,masks);
    fx.group.rotation.y=Math.PI/2;fx.group.scale.setScalar(2);
    const parent=new Group(); parent.position.set(-20,0,18);parent.add(fx.group);
    // After .5 seconds the particle is one metre north of the origin in dungeon space.
    const height=floor(4,6-1);
    const mesh=fx.group.children[0] as Points<PlaneGeometry,ShaderMaterial>;
    const alphas=[-.3,.12,.6].map(clearance=>{
      fx.group.position.set(4,height+clearance,6);
      fx.draw(.5,1,white,1,floor,bounce);
      return mesh.geometry.attributes.shade.getW(0);
    });
    assert.equal(mesh.material.blending,pigment?NormalBlending:AdditiveBlending);
    assert.ok(Math.abs(mesh.geometry.attributes.shade.getX(0)-(pigment?bounce.r:1))<1e-5);
    assert.equal(alphas[0],0);assert.ok(alphas[1]>0 && alphas[1]<1);assert.equal(alphas[2],1);
    fx.dispose();
  }
  masks.dispose();
});

test('a reused residue follows a curved floor as it grows, breaks at a ledge, and returns to a flat quad',()=>{
  const flat=new PlaneGeometry(1,1).rotateX(-Math.PI/2),mesh=new Mesh(flat,new MeshBasicMaterial()), parent=new Group();parent.add(mesh);
  const ground=(x:number,z:number)=>x<0?.08*x*x+.10*z*z:x<10?0:2;
  const footprints=new ResidueFootprints(flat,ground), v=new Vector3();
  mesh.position.set(-4,0,2);mesh.rotation.y=.7;mesh.scale.setScalar(2);
  footprints.place(mesh,.3);
  const patch=mesh.geometry;assert.notEqual(patch,flat);
  for(const size of [2,2.6]){
    mesh.scale.setScalar(size);footprints.update();mesh.updateMatrix();
    const p=mesh.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);
      assert.ok(Math.abs(v.y-ground(v.x,v.z)-.024)<1e-5);
    }
  }
  mesh.position.set(10,0,0);mesh.rotation.y=0;
  footprints.place(mesh,0);assert.equal(mesh.geometry,patch);
  assert.ok(patch.drawRange.count>0 && patch.drawRange.count<patch.index!.count);
  const iy=patch.attributes.position;
  for(let i=0;i<patch.drawRange.count;i+=3){
    const heights=[0,1,2].map(k=>iy.getY(patch.index!.getX(i+k)));
    assert.ok(Math.max(...heights)-Math.min(...heights)<1e-5);
  }
  mesh.position.set(5,0,0);footprints.place(mesh,.2);assert.equal(mesh.geometry,flat);
  let freed=0;patch.addEventListener('dispose',()=>freed++);footprints.dispose();assert.equal(freed,1);
  flat.dispose();mesh.material.dispose();
});
