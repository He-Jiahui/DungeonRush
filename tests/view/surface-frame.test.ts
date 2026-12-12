import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, DirectionalLight, HalfFloatType, PerspectiveCamera, PointLight, RGFormat, Scene, SpotLight } from 'three';

// Always exercise the actual module loaded by openRenderCanvas, not the host Three copy.
async function setup() {
  const path='../../public/hd/fx-native/frame.mjs';
  const { NativeFrame }=await import(path);
  const renderer={info:{},opaque:true,transparent:true,autoClear:true,shadowMap:{},
    mrt:null as unknown,getMRT(){return this.mrt;},setMRT(m:unknown){this.mrt=m;},
    target:null as unknown,getRenderTarget(){return this.target;},setRenderTarget(t:unknown){this.target=t;},
    getDrawingBufferSize:(size:{set(x:number,y:number):void})=>size.set(128,96),
    render:()=>{},dispose:()=>{}};
  const frame=new NativeFrame(renderer,{destroy(){},features:new Set(['texture-compression-bc'])});
  frame.setSurfaces(true);
  return {frame,renderer};
}

test('surface attachments track the HDR target and release when switching tiers',async()=>{
  const {frame}=await setup();
  const [normal,emission,motion]=frame.surfaceTextures;
  assert.equal(motion.format,RGFormat);
  frame.world.setSize(188,114);
  for(const t of [normal,emission,motion]){
    assert.equal(t.type,HalfFloatType);
    assert.equal(t.image.width,188);
    assert.equal(t.image.height,114);
    assert.equal(t.renderTarget,frame.world);
  }
  frame.setSurfaces(true);
  assert.equal(frame.world.textures.length,4);
  frame.setSurfaces(false);
  assert.equal(frame.world.textures.length,1);
  assert.equal(frame.surfaceTextures,undefined);
  frame.dispose();
});

test('transparent continuation cannot clear color or write opaque history, even on interruption',async()=>{
  const {frame,renderer}=await setup();
  const scene=new Scene(), sky=scene.background=new Color(0x708080);
  frame.pipeline={dispose(){},render(){}};
  const draws:unknown[]=[];
  const camera=new PerspectiveCamera(), original=camera.projectionMatrix.clone();
  frame.internalScale=.75;
  frame.jitter=()=>{camera.projectionMatrix.elements[8]=.2;};
  renderer.render=()=>{draws.push([renderer.opaque,renderer.transparent,renderer.autoClear,!!renderer.mrt,
    frame.world.textures.length,scene.background===sky]);};
  assert.throws(()=>frame.draw(scene,camera,()=>{throw Error('interrupted');}),/interrupted/);
  assert.deepEqual(camera.projectionMatrix,original);
  assert.equal(frame.world.width,96);
  assert.equal(frame.world.height,72);
  assert.deepEqual(draws,[[true,false,true,true,4,true],[false,true,false,false,1,false]]);
  assert.equal(renderer.target,null);
  assert.equal(renderer.mrt,null);
  assert.equal(scene.background,sky);
  assert.equal(frame.world.textures.length,4);
  assert.ok(renderer.opaque && renderer.transparent && renderer.autoClear);
  frame.dispose();
});

test('near shadows conserve lamp power and retire both maps on tier change',async()=>{
  const {frame}=await setup();
  frame.graphics.shadows=true;
  const scene=new Scene(), sun=new DirectionalLight(), fire=new PointLight(0xffffff,60,9);
  sun.name='sun';fire.name='fire0';scene.add(sun,fire);
  frame.syncShadows(scene);
  const spot=scene.getObjectByName('Brazier pool') as SpotLight;
  assert.equal(spot.shadow.mapSize.x,384);
  frame.shadows.update(new PerspectiveCamera());
  assert.equal(spot.intensity+fire.intensity,60);
  assert.ok(spot.intensity>0 && 'shadowNode' in sun.shadow);
  frame.shadows.restore();
  assert.equal(fire.intensity,60);
  frame.setSurfaces(false);
  frame.syncShadows(scene);
  assert.equal(scene.children.length,2);
  assert.ok(!('shadowNode' in sun.shadow));
  assert.ok(sun.shadow.needsUpdate);
  frame.dispose();
});

test('late optional compressed detail cannot repopulate a retired session',async()=>{
  const {frame}=await setup();
  let releases=0;
  frame.setGrain(async()=>({dispose(){releases++;}}));
  const job=frame.grainReady;
  frame.unbind();
  await job;
  assert.equal(frame.grain,undefined);
  assert.equal(releases,1);
  frame.device.features.clear();
  frame.setGrain(()=>assert.fail('BC5 is not supported'));
  assert.equal(frame.grainReady,undefined);
  frame.dispose();
});
