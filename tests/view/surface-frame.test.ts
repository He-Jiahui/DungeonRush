import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, DirectionalLight, HalfFloatType, PerspectiveCamera, PointLight, RGFormat, Scene, SpotLight, WebGLRenderTarget } from 'three';
import { DecalPool, DK, DS } from '../../src/view/decals';
import { scopeSurfaceOutputs } from '../../src/view/renderCanvas';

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

test('an auxiliary draw during an async world compile cannot inherit the surface MRT',async()=>{
  const {frame,renderer}=await setup();
  scopeSurfaceOutputs(renderer as unknown as Parameters<typeof scopeSurfaceOutputs>[0]);
  const scene=new Scene(), camera=new PerspectiveCamera();
  const targets: unknown[]=[];
  renderer.render=()=>{targets.push(renderer.getMRT());};
  let finish!:()=>void;
  const pending=new Promise<void>(resolve=>{finish=resolve;});
  Object.assign(renderer,{compileAsync:()=>pending});
  const ready=frame.prepare(scene,camera);
  const graph=renderer.getMRT();
  assert.ok(graph);
  frame.drawHeight(scene,camera,{textures:[{name:''}]});
  assert.deepEqual(targets,[null]);
  assert.equal(renderer.getMRT(),graph);
  finish();
  await ready;
  assert.equal(renderer.getMRT(),null);
  assert.equal(renderer.getRenderTarget(),null);
  frame.dispose();
});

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
  const mrt=frame.world.textures;
  let pending:unknown;
  assert.throws(()=>frame.draw(scene,camera,()=>{
    pending=frame.world.textures;
    throw Error('interrupted');
  }),/interrupted/);
  assert.equal(frame.world.textures,mrt);
  assert.deepEqual(pending,[frame.world.texture]);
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

test('stage surfaces exclude reflections, restore on interruption and release on tier change',async()=>{
  const {frame,renderer}=await setup();
  const scene=new Scene(),camera=new PerspectiveCamera(),background=scene.background=new Color(0x141413);
  const target=new WebGLRenderTarget(48,32,{type:HalfFloatType}),reflection=target.clone();
  const original=target.textures,draws:unknown[]=[];
  const draw=renderer.render=()=>draws.push([renderer.target===target,!!renderer.mrt,renderer.opaque,renderer.transparent]);
  assert.throws(()=>frame.drawStage(target,()=>{
    const r=frame.renderer;
    r.setRenderTarget(reflection);r.render(scene,camera);
    r.setRenderTarget(target);r.render(scene,camera);
    frame.drawOverlay(target,null,new Scene(),camera,()=>{
      assert.equal(target.textures.length,1);
      assert.equal(frame.surfaceTextures.length,3);
      throw Error('interrupted');
    });
  }),/interrupted/);
  assert.deepEqual(draws.slice(0,3),[[false,false,true,true],[true,true,true,false],[true,false,false,true]]);
  assert.equal(renderer.render,draw);
  assert.equal(scene.background,background);
  assert.equal(renderer.mrt,null);
  assert.equal(target.textures.length,4);
  assert.equal(reflection.textures.length,1);
  frame.setSurfaces(false);
  assert.equal(target.textures,original);
  assert.equal(target.texture.name,'');
  assert.equal(frame.stageSource,undefined);
  frame.dispose();target.dispose();reflection.dispose();
});

test('warning shadows stay behind all cues, test actor depth and leave intentional gaps alone',async()=>{
  const {frame,renderer}=await setup();
  const scene=new Scene(), pool=new DecalPool(scene,6,{value:0});
  const ink=new Color(),camera=new PerspectiveCamera();
  frame.pipeline={dispose(){},render(){}};
  pool.begin();
  const cues=(['avoid','frontal','interrupt','hide','brace','avoid'] as const).map((verb,i)=>
    pool.next()!.look(i===5?DS.teleFriendly:DS.teleHostile,ink,ink,.4,1,{verb,urgent:i===1})
      .shape(DK.circle,1,2,0,1.3).mesh);
  pool.end();
  let seen=0;
  const inspect=()=>{
    for(const [i,cue] of cues.entries()){
      const edge=cue.children[0] as import('three').Mesh<import('three').BufferGeometry,import('three').Material>;
      if(i>=2){assert.equal(edge,undefined);continue;}
      assert.equal(edge.geometry,cue.geometry);
      assert.ok(edge.renderOrder<cues[0].renderOrder);
      assert.ok(edge.material.depthTest && !edge.material.depthWrite);
      seen++;
    }
  };
  for(const defer of [false,true]){
    seen=0;
    frame.hasVisibleSpells=()=>defer;
    renderer.render=(pass?:Scene)=>{
      if(defer ? pass!==scene : !renderer.opaque)inspect();
    };
    frame.draw(scene,camera,()=>{});
    assert.equal(seen,2);
    for(const cue of cues)assert.equal(cue.children.length,0);
  }
  frame.setSurfaces(false);
  renderer.render=()=>{for(const cue of cues)assert.equal(cue.children.length,0);};
  frame.draw(scene,camera,()=>{});
  pool.dispose();frame.dispose();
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
