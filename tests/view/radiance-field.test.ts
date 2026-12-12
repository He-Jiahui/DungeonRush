import assert from 'node:assert/strict';
import test from 'node:test';
import { DepthTexture, DirectionalLight, Group, PerspectiveCamera, PointLight, Scene, SpotLight, WebGLRenderTarget } from 'three';
import { FieldSources } from '../../src/view/webgpu/radianceField';

test('stage lamps follow a moving source origin without translating party lights',()=>{
  const root=new Scene(),camera=new PerspectiveCamera(),p=new Float32Array(148),field=new FieldSources();
  const stage={scene:new Scene(),camera:new PerspectiveCamera()};
  camera.position.set(5,3,7);camera.updateMatrixWorld();
  stage.camera.position.set(15,3,57);stage.camera.updateMatrixWorld();
  const fixture=new PointLight(0xffffff,12,8);
  fixture.position.set(14,1,59);stage.scene.add(fixture);stage.scene.updateMatrixWorld();
  root.add(new PointLight(0xffffff,4,2));
  field.update(p,camera,root,undefined,stage);
  assert.deepEqual([...p.slice(60,63)],[0,0,0]);
  assert.deepEqual([...p.slice(68,71)],[4,1,9]);
  stage.camera.position.z+=3;stage.camera.updateMatrixWorld();
  field.update(p,camera,root,undefined,stage);
  assert.equal(p[70],6);
  field.update(p,camera,root);
  assert.equal(p[55],1);
});

test('the volume scrolls in whole cells and injects offscreen lights in world space',()=>{
  const root=new Scene(), offset=new Group(), fire=new PointLight(0xff0000,32,6), spell=new SpotLight(0x0000ff,0,4);
  root.add(offset);offset.position.set(2,0,4);offset.add(fire,spell);fire.position.set(1,2,3);
  spell.position.set(0,0,0);root.updateMatrixWorld();
  const camera=new PerspectiveCamera(), field=new FieldSources(), p=new Float32Array(128);
  field.update(p,camera,root);
  assert.deepEqual([...p.slice(52,56)],[-16,-8,-23,1]);
  assert.deepEqual([...p.slice(60,67)],[3,2,7,6,32,0,0]);
  camera.position.set(1.2,0,.3);camera.updateMatrixWorld();
  spell.intensity=8;fire.visible=false;
  field.update(p,camera,root);
  assert.deepEqual([...p.slice(52,59)],[-15,-8,-23,1,-16,-8,-23]);
  assert.deepEqual([...p.slice(60,67)],[2,0,4,4,0,0,8]);
  spell.removeFromParent();field.update(p,camera,root);
  assert.equal(p[55],0);
});

test('sun contact uses a direction in eye space and follows the live shadow toggle',()=>{
  const root=new Scene(), sun=new DirectionalLight(), field=new FieldSources(), p=new Float32Array(148);
  sun.name='sun';sun.castShadow=true;root.add(sun);
  const camera=new PerspectiveCamera();camera.rotateZ(Math.PI/2);camera.updateMatrixWorld();
  field.update(p,camera,root);
  assert.equal(p[127],1);
  assert.ok(p[124]>.99);
  assert.equal(p[147],0);
  sun.shadow.map=new WebGLRenderTarget(32,32,{depthTexture:new DepthTexture(32,32)});
  field.update(p,camera,root);
  assert.equal(p[147],1);
  sun.castShadow=false;field.update(p,camera,root);
  assert.equal(p[127],0);
  assert.equal(p[147],0);
  sun.shadow.dispose();
});
