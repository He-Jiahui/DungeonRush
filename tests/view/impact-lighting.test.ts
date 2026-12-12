import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import type { Settings } from '../../src/core/types';
import { defaultSettings } from '../../src/meta/profile';
import { makeTestLayout } from '../../src/sim/testing';
import { ChipContacts } from '../../src/view/vfx/chipContacts';
import { fractureLOD } from '../../src/view/vfx/fractureMaterial';
import { ImpactFragments } from '../../src/view/vfx/impactFragments';
import { clearScatterRay, ScatterVolume } from '../../src/view/vfx/scatterVolume';

const high:Settings={...defaultSettings(),quality:'high'};

test('scatter traverses real grid intervals, including live doors, raised parapets and descending rays',()=>{
  const layout=makeTestLayout(10,10,{origin:{x:-5,z:-5},door:{c0:5,c1:5,r0:5,r1:5}});
  const a=new T.Vector3(-1.5,1,.5),b=new T.Vector3(2.5,1,.5);
  assert.equal(clearScatterRay(layout,a,b),false);
  assert.equal(clearScatterRay(layout,b,a),false);
  layout.solid[55]=0;
  assert.ok(clearScatterRay(layout,a,b));
  layout.tiles[55]=3;layout.elevation=new Float32Array(100);layout.elevation[55]=.6;
  a.y=b.y=1.5;assert.equal(clearScatterRay(layout,a,b),false);
  a.y=b.y=2;assert.ok(clearScatterRay(layout,a,b));
  layout.tiles[55]=2;
  a.set(.5,4,.5);b.set(.5,3,.5);
  assert.equal(clearScatterRay(layout,a,b),false);
  b.y=3.7;assert.ok(clearScatterRay(layout,a,b));
  a.set(0,.8,.5);b.set(-1,.8,.5);
  assert.ok(clearScatterRay(layout,a,b),'zero-length interval on a wall boundary');
});

function room(){
  const layout=makeTestLayout(16,16),root=new T.Group(),volume=new ScatterVolume(root);
  const light=new T.SpotLight(0x62c8ff,10,4,1.38,.55);
  light.position.set(7.7,1.45,8);light.target.position.set(8.2,0,8);
  const camera=new T.PerspectiveCamera(55,1,.1,50);
  camera.position.set(8,2,13);camera.lookAt(light.position);camera.updateMatrixWorld();
  const draw=(settings=high,dt=1/60)=>volume.update(dt,light,layout,camera,()=>0,settings);
  return {root,volume,layout,light,camera,draw};
}

test('the bounded single-draw volume skips unlit triangles and the ground, and the closed wall cuts its paths',()=>{
  const {root,volume,layout,draw}=room();
  const g=volume.geometry, color=g.getAttribute('color'), p=g.getAttribute('position');
  draw();
  assert.equal(root.children.length,1);assert.ok(volume.mesh.visible && volume.mesh.receiveShadow);
  assert.ok(volume.material.depthTest && !volume.material.depthWrite && !volume.material.fog);
  const full=g.drawRange.count;
  assert.ok(full>0 && full<1800*3);
  for(let i=0;i<full;i+=3){
    const indices=[0,1,2].map(k=>g.index!.getX(i+k));
    assert.equal(new Set(indices).size,3);
    assert.ok(indices.some(n=>color.getW(n)>0));
    for(const n of indices)assert.ok(g.boundingSphere!.containsPoint(new T.Vector3().fromBufferAttribute(p,n)));
  }
  const across=()=>Array.from({length:p.count},(_,i)=>i).filter(i=>p.getX(i)>8 && color.getW(i)>0);
  assert.ok(across().length>0);
  for(let i=0;i<p.count;i++)if(p.getY(i)<=.025)assert.equal(color.getW(i),0);
  for(let r=1;r<15;r++)layout.tiles[r*16+8]=2;
  draw();assert.equal(across().length,0);assert.ok(g.drawRange.count<full);
  volume.clear();assert.ok(!volume.mesh.visible);volume.dispose();assert.equal(root.children.length,0);
});

test('paused and reduced-motion dust stays fixed; cheaper, suppressed, off-camera and expired casts withdraw the draw',()=>{
  const {volume,draw,light,camera}=room();
  draw();const g=volume.geometry, full=g.drawRange.count, colors=g.getAttribute('color').array;
  const prev=colors.slice();draw(high,0);assert.deepEqual(colors,prev);
  draw({...high,reduceMotion:true});assert.deepEqual(colors,prev);
  draw({...high,quality:'medium'});assert.ok(volume.mesh.visible && g.drawRange.count<full);
  for(const options of [{quality:'low'},{reduceFlash:true},{postEffects:'off'},{fxDensity:'essential'}] as const){
    draw(high);assert.ok(volume.mesh.visible);
    draw({...high,...options});assert.equal(volume.mesh.visible,false);
  }
  camera.lookAt(8,2,20);camera.updateMatrixWorld();draw();assert.equal(volume.mesh.visible,false);
  camera.lookAt(light.position);camera.updateMatrixWorld();light.intensity=0;draw();assert.equal(volume.mesh.visible,false);
  volume.dispose();
});

test('near impacts resolve finer relief within the same batch, with hysteresis and a crowd cap',()=>{
  assert.equal(fractureLOD(8,true,1),true);assert.equal(fractureLOD(8,false,1),false);
  assert.equal(fractureLOD(50,true,49),false);
  const root=new T.Group(),fx=new ImpactFragments(root,()=>0),camera=new T.PerspectiveCamera(60,1,.1,100);
  const stone=root.getObjectByName('Stone chips') as T.InstancedMesh;
  const crystal=root.getObjectByName('Contact fragments') as T.InstancedMesh;
  const contacts=root.getObjectByName('Stone contact shade') as T.Mesh;
  fx.burst(0,.03,-4,0,true,0xffffff,1,12);fx.burst(0,1,-4,0,false,0xffffff,1,12);
  fx.update(0,camera,720);
  assert.equal(stone.geometry.attributes.position.count,180*3);
  assert.equal(crystal.geometry.attributes.position.count,80*3);
  assert.equal(contacts.visible,true);
  fx.update(0,camera,720,false);assert.equal(contacts.visible,false);
  camera.position.z=70;camera.updateMatrixWorld();fx.update(0,camera,720);
  assert.equal(stone.geometry.attributes.position.count,60);assert.equal(crystal.geometry.attributes.position.count,60);
  assert.equal(contacts.visible,false);assert.equal(stone.count,1);assert.equal(crystal.count,1);
  fx.dispose();assert.equal(root.children.length,0);
});

test('contact shade follows a slope, skips cliffs and fades out above the floor',()=>{
  const root=new T.Group(),ground=(x:number,z:number)=>x<0?-.9:.2*x+.1*z;
  const shade=new ChipContacts(root,ground),mesh=root.children[0] as T.Mesh;
  shade.add(.01,.03,0,.1);shade.add(1,.56,0,.1);shade.end();assert.ok(!mesh.visible);
  shade.add(1,.23,0,.1);shade.add(1,.33,0,.1);shade.end();
  assert.ok(mesh.visible);assert.equal(mesh.geometry.drawRange.count,48);
  const {position:p,color:c}=mesh.geometry.attributes;
  for(let i=0;i<18;i++)assert.ok(Math.abs(p.getY(i)-ground(p.getX(i),p.getZ(i))-.009)<1e-5);
  assert.ok(c.getW(0)>c.getW(9) && c.getW(9)>0);assert.equal(c.getW(1),0);
  shade.dispose();assert.equal(root.children.length,0);
});

test('optional maps load once, keep linear data separate, and cannot resurrect after compact mode or teardown',async t=>{
  const root=new T.Group(),fx=new ImpactFragments(root,()=>0);
  const material=(root.getObjectByName('Stone chips') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material;
  const paths:string[]=[];
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'Image');
  Object.defineProperty(globalThis,'Image',{configurable:true,value:class {
    src='';
    async decode(){paths.push(this.src);if(this.src.includes('crystal-surface'))throw Error('missing map');}
  }});
  t.after(()=>{if(descriptor)Object.defineProperty(globalThis,'Image',descriptor);else Reflect.deleteProperty(globalThis,'Image');});
  const entries=['stone','crystal'].flatMap(k=>['color','normal','surface'].map(role=>({path:`${k}-${role}.webp`,sha256:'a'.repeat(64)})));
  t.mock.method(globalThis,'fetch',async()=>Response.json({version:1,packs:{'fx-fractures':entries}}));
  await fx.setDetail({...high,quality:'low'});await fx.setDetail({...high,fxDensity:'essential'});
  assert.equal(paths.length,0);
  const job=fx.setDetail(high);assert.equal(job,fx.setDetail(high));await job;
  assert.equal(paths.length,6);assert.ok(paths.every(path=>path.startsWith('./hd/fx-fractures/') && path.includes('?v=')));
  assert.equal(material.map?.colorSpace,T.SRGBColorSpace);assert.equal(material.normalMap?.colorSpace,T.NoColorSpace);
  assert.ok(material.roughnessMap && material.roughnessMap===material.aoMap);
  const fallback=(root.getObjectByName('Contact fragments') as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>).material;
  assert.ok(fallback.normalMap && !fallback.roughnessMap);assert.equal(fallback.roughness,.32);
  let releases=0;material.roughnessMap.addEventListener('dispose',()=>releases++);
  fx.setDetail({...high,textureDetail:'compact'});assert.equal(releases,1);assert.equal(material.map,null);
  const second=fx.setDetail(high);fx.dispose();await second;
  assert.equal(material.map,null);assert.equal(material.normalMap,null);assert.equal(root.children.length,0);
});
