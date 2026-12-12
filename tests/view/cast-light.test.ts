import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, Group, Matrix4, Object3D, PerspectiveCamera, SpotLight, Vector3, WebGLCoordinateSystem, WebGPUCoordinateSystem } from 'three';
import type { InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial } from 'three';
import { defaultSettings } from '../../src/meta/profile';
import { CastLight } from '../../src/view/vfx/castLight';
import { CastSurfaces, type SurfaceStyle } from '../../src/view/vfx/castSurfaces';
import { makeTestLayout } from '../../src/sim/testing';
import { ImpactFragments } from '../../src/view/vfx/impactFragments';

const style:SurfaceStyle={school:'frost',color:new Color(0x60b5ff),phase:.7,gain:1,seed:3,
  grounded:false,faceHit:false,reverse:false,reducedMotion:false,simple:false,spill:true};
function room() {
  const root=new Group(), cam=new PerspectiveCamera(), pose=new Object3D(), settings={...defaultSettings(),quality:'high' as const};
  const env={clear:true,refreshes:0,pad:0};
  cam.position.set(0,2,5);pose.position.y=1;
  const rig=new CastLight(root,cam,settings,(_,pad)=>{env.pad=pad;return env.clear;},()=>env.refreshes++);
  const frame=(dt:number,s:SurfaceStyle|undefined=style)=>{rig.begin(dt,settings);if(s)rig.offer('charge',pose,s,0);rig.end();};
  return {root,pose,rig,l:rig.light,settings,env,frame};
}

test('light stays with the strongest nearby core across draw order; weaker simultaneous casts do not add lights',()=>{
  const {root,rig,l,pose,settings,frame}=room();
  frame(1/30);
  const second=new Object3D();second.position.set(1,1,0);
  const other={...style,seed:10,gain:1.05,color:new Color(0xff7c32)};
  for(let i=0;i<10;i++){
    rig.begin(1/60,settings);
    for(const first of i%2?[true,false]:[false,true])rig.offer('charge',first?pose:second,first?style:other,0);
    rig.end();assert.equal(l.position.x,0);
  }
  assert.equal(root.children.filter(n=>n instanceof SpotLight).length,1);
  rig.begin(1/60,settings);rig.offer('impact',second,other,0);rig.end();
  assert.equal(l.position.x,1);assert.ok(l.position.z<0 && l.target.position.z>0);
  assert.ok(l.color.r>l.color.b && l.decay===2 && l.distance<5 && l.intensity>0);
  rig.dispose();assert.equal(root.children.length,0);
});

test('paused frames hold energy, warnings extinguish the whole light footprint, and an idle caster does not refresh shadows',()=>{
  const {rig,l,pose,settings,env,frame}=room();frame(1/60);
  const intensity=l.intensity;assert.ok(intensity>0 && env.refreshes===1 && env.pad>=l.distance);
  l.shadow.needsUpdate=false;
  for(let i=0;i<6;i++)frame(0);
  assert.equal(l.intensity,intensity);assert.equal(env.refreshes,1);assert.equal(l.shadow.needsUpdate,false);
  for(let i=0;i<60;i++)frame(1/60);
  assert.equal(env.refreshes,31);
  env.clear=false;frame(1/60);assert.equal(l.intensity,0);
  env.clear=true;frame(1/60);const before=l.intensity;
  rig.begin(1/60,settings);rig.end();assert.ok(l.intensity>0 && l.intensity<before);
  for(let i=0;i<24;i++){rig.begin(1/60,settings);rig.end();}
  const refreshes=env.refreshes;assert.equal(l.intensity,0);assert.equal(l.shadow.needsUpdate,false);
  pose.position.x=150;frame(1/30);assert.equal(l.intensity,0);assert.equal(env.refreshes,refreshes);
  rig.dispose();
});

test('reduced flash, Essential, physical hits and buried emitters never light the room; Medium or disabled shadows keep direct light only',()=>{
  const {rig,l,pose,settings,frame}=room();
  for(const opts of [{quality:'low' as const},{fxDensity:'essential' as const},{reduceFlash:true}]){
    frame(.1);rig.begin(1/60,{...settings,...opts});rig.offer('impact',pose,style,0);rig.end();
    assert.equal(l.intensity,0);assert.equal(l.visible,false);assert.equal(l.castShadow,false);
  }
  for(const opts of [{quality:'medium' as const},{dynamicShadows:'off' as const}]){
    rig.begin(.1,{...settings,...opts});rig.offer('charge',pose,style,0);rig.end();
    assert.ok(l.intensity>0 && l.visible && !l.castShadow);rig.clear();
  }
  rig.begin(.1,settings);rig.offer('impact',pose,{...style,school:'physical'},0);rig.offer('charge',pose,style,1.8);rig.end();
  assert.equal(l.intensity,0);rig.dispose();
});

test('the same translated caster and receiver project to hardware depth on both backends',()=>{
  const {root,rig,l,frame}=room();frame(1/30);root.position.set(-23,.3,77);root.updateMatrixWorld(true);
  const probe=l.target.getWorldPosition(new Vector3());
  for(const coordinates of [WebGLCoordinateSystem,WebGPUCoordinateSystem]){
    const c=l.shadow.camera;c.coordinateSystem=coordinates;c.updateProjectionMatrix();l.shadow.updateMatrices(l);
    const ndc=probe.clone().project(c), uv=probe.clone().applyMatrix4(l.shadow.matrix);
    assert.ok(Math.abs(uv.x-.5)<1e-7 && Math.abs(uv.y-.5)<1e-7);
    assert.ok(Math.abs(uv.z-(coordinates===WebGPUCoordinateSystem ? ndc.z : ndc.z*.5+.5))<1e-7);
  }
  rig.dispose();
});

test('stone settles on the sloped floor with its shadow attached; crystal slivers have a separate finish and retire sooner',()=>{
  const root=new Group(),floor=(x:number,z:number)=>.09*x+.12*z;
  const fx=new ImpactFragments(root,floor),stone=root.getObjectByName('Stone chips') as InstancedMesh,
    shard=root.getObjectByName('Contact fragments') as InstancedMesh;
  fx.burst(0,.20,0,0,true,0x918376,12,11);fx.burst(0,1.1,0,0,false,0xafebff,6,12);
  fx.update(1/60);assert.equal(stone.count,12);assert.equal(shard.count,6);
  assert.ok(stone.castShadow && stone.receiveShadow && shard.castShadow && shard.receiveShadow);
  assert.ok((stone.material as MeshStandardMaterial).roughness>(shard.material as MeshStandardMaterial).roughness);
  const pos=new Vector3(),m=new Matrix4();
  for(let i=0;i<24;i++)fx.update(1/60);
  assert.equal(shard.count,0);assert.equal(stone.count,12);
  for(let n=0;n<stone.count;n++){
    stone.getMatrixAt(n,m);pos.setFromMatrixPosition(m);const clearance=pos.y-floor(pos.x,pos.z);
    assert.ok(clearance>0 && clearance<.05);const {x,z}=pos;
    fx.update(.0001);stone.getMatrixAt(n,m);pos.setFromMatrixPosition(m);assert.equal(pos.x,x);assert.equal(pos.z,z);
  }
  fx.reset();assert.equal(stone.count,0);assert.equal(stone.castShadow,false);
  fx.dispose();assert.equal(root.children.length,0);
});


test('an additive core loses light through dungeon air without painting distant fog; a new clear theme restores it',()=>{
  const parent=new Group(),cam=new PerspectiveCamera(),pose=new Object3D(),fx=new CastSurfaces(parent,()=>0,cam);
  const clear={...makeTestLayout(4,4).theme,id:'test-clear',style:'dungeon' as const,fogDensity:0}, mist={...clear,fogDensity:.09};
  const draw=(z:number,theme:typeof clear)=>{pose.position.set(0,1,-z);pose.updateMatrix();fx.begin(.016,defaultSettings(),theme);
    fx.draw('charge',pose,style);fx.end();const material=(parent.children[0] as Mesh).material as MeshBasicMaterial;
    assert.equal(material.fog,false);return material.opacity;};
  assert.ok(draw(2,mist)>.95);assert.ok(draw(20,mist)<.05);assert.equal(draw(20,clear),1);fx.dispose();
});
