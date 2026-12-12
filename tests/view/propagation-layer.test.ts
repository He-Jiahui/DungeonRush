import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Mesh,MeshBasicMaterial,PerspectiveCamera,Vector3} from 'three';
import type {SimEvent} from '../../src/core/types';
import {PropagationLayer} from '../../src/view/vfx/propagationLayer';

const link:Extract<SimEvent,{type:'skillLink'}>={
  type:'skillLink',id:1,abilityId:'heal.pw.refract',fromId:1,toId:2,
  from:{x:0,z:0},to:{x:6,z:0},index:0,duration:.1,style:'prism',
};

test('the ribbon ends at its head and a pooled link resets its path, bounds and colour',()=>{
  const scene=new Group(),fx=new PropagationLayer(scene,()=>0);
  fx.handle(link,false);
  const group=scene.children[0];
  const [tube,,head]=group.children as Mesh[];
  const geometry=tube.geometry;
  fx.update(.05);
  // Read the two vertices at the actual drawn tip, also between path samples.
  const tip=()=>{
    const {start,count}=geometry.drawRange, indices=geometry.index!, vertices=geometry.attributes.position;
    const ids=Array.from(indices.array.slice(start+count-6,start+count));
    const [a,b]=[...new Set(ids)].sort((a,b)=>b-a);
    const centre=new Vector3().fromBufferAttribute(vertices,a).add(new Vector3().fromBufferAttribute(vertices,b)).multiplyScalar(.5);
    assert.ok(centre.distanceTo(head.position)<1e-5);
  };
  tip();
  fx.update(.001);
  tip();
  fx.update(.4);
  assert.equal(scene.children.length,0);
  fx.handle({...link,from:{x:30,z:0},to:{x:34,z:1},style:'mend'},true);
  assert.equal(scene.children[0],group);
  assert.equal((group.children[0] as Mesh).geometry,geometry);
  assert.ok(geometry.boundingSphere!.center.x>30);
  assert.equal((head.material as MeshBasicMaterial).color.getHex(),0xd6ffe9);
  assert.equal(head.position.x,30);
  fx.update(.1);
  assert.ok(Math.abs(head.position.x-34)<1e-10 && Math.abs(head.position.z-1)<1e-10);
  let freed=0;
  geometry.addEventListener('dispose',()=>freed++);
  fx.dispose();
  assert.equal(freed,1);
  assert.equal(scene.children.length,0);
});

test('an end-on view keeps finite ribbon width while the front crosses a partial segment',()=>{
  const camera=new PerspectiveCamera(), group=new Group(), fx=new PropagationLayer(group,()=>0,camera);
  camera.position.set(16,1.02,0);
  fx.handle(link,false);fx.update(.061);
  const ribbon=group.children[0].children[1] as Mesh;
  const {position}=ribbon.geometry.attributes;
  const a=new Vector3(),b=new Vector3();
  const {start,count}=ribbon.geometry.drawRange;
  for(const i of ribbon.geometry.index!.array.slice(start,start+count)){
    a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,i^1);
    assert.ok(a.distanceTo(b)>.01 && a.distanceTo(b)<.32);
  }
  fx.dispose();
});

test('overlapping wavefronts retain independent terrain vertices across reuse',()=>{
  const scene=new Group(),fx=new PropagationLayer(scene,(x,z)=>.1*x+.2*z);
  const wave:Extract<SimEvent,{type:'skillWave'}>={
    type:'skillWave',id:1,abilityId:'test.wave',pos:{x:0,z:0},radius:4,speed:8,style:'radiance',
  };
  fx.handle(wave,false);
  fx.handle({...wave,pos:{x:9,z:1}},true);
  fx.update(.25);
  const positions=scene.children.map(g=>(g.children[0] as Mesh).geometry.attributes.position);
  assert.notEqual(positions[0],positions[1]);
  assert.deepEqual(positions.map(p=>[p.getX(0),p.getZ(0)]),[[0,2],[9,3]]);
  // The ring tracks the slope with a small depth bias on both its wet wash and its lip.
  for(const group of scene.children)for(const part of group.children as Mesh[]){
    const pos=part.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const clearance=pos.getY(i)-(.1*pos.getX(i)+.2*pos.getZ(i));
      assert.ok(clearance>0 && clearance<.04);
    }
  }
  for(const group of scene.children) {
    const [edge,body,echo]=group.children as Mesh[];
    assert.ok(body.renderOrder<edge.renderOrder && edge.renderOrder<echo.renderOrder);
    for(const mesh of [edge,body,echo]){
      assert.ok(mesh.frustumCulled);
      const vertices=mesh.geometry.getAttribute('position'),sphere=mesh.geometry.boundingSphere!;
      for(let i=0;i<vertices.count;i++) assert.ok(sphere.containsPoint(new Vector3().fromBufferAttribute(vertices,i)));
    }
  }
  fx.reset();
  assert.equal(scene.children.length,0);
  fx.dispose();
});
