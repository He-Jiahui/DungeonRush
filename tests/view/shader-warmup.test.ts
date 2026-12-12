import assert from 'node:assert/strict';
import test from 'node:test';
import { DirectionalLight, InstancedMesh, Mesh, MeshBasicMaterial, NoBlending, PerspectiveCamera, Scene, ShaderMaterial, type WebGLRenderer } from 'three';
import { linkNativeBatch, NativeShaderCache, PostShaderCache, prepareShadowTargets, warmShaderPasses } from '../../src/view/shaderWarmup';
import { GreyWolfScene } from '../../src/view/scenes/greywolf';

test('shadow depth is allocated as an attachment before binding, including a late first spell cast', () => {
  const calls: string[] = [];
  const targets = new Set<object>();
  const textures = {
    has: (target: object) => targets.has(target),
    updateTexture(texture: {name: string}, options?: {sampleCount: number}) {
      assert.equal(this, textures);
      calls.push(texture.name + ':' + (options?.sampleCount ?? 'sample'));
    },
    updateRenderTarget(target: {depthTexture: {name: string}}) {
      targets.add(target);
      this.updateTexture(target.depthTexture, {sampleCount: 1});
    },
  };
  prepareShadowTargets({_textures: textures});
  textures.updateTexture({name: 'regular'}, {sampleCount: 4});
  for (const name of ['sun', 'spell']) {
    const target = {name};
    const texture = {name: 'ShadowDepthTexture', isDepthTexture: true, renderTarget: target};
    Object.assign(target, {depthTexture: texture});
    textures.updateTexture(texture);
    textures.updateTexture(texture);
  }
  assert.deepEqual(calls, ['regular:4', 'ShadowDepthTexture:1', 'ShadowDepthTexture:sample',
    'ShadowDepthTexture:1', 'ShadowDepthTexture:sample']);
});

test('native links drain in bounded batches and restore the backend on failure', async () => {
  const done: number[] = [];
  class Backend {
    isWebGPUBackend = true;
    createRenderPipeline(id: number, links: Promise<void>[] | null) {
      assert.equal(this, backend);
      if (links) links.push(Promise.resolve().then(() => { done.push(id); }));
      else done.push(id);
    }
  }
  const backend = new Backend();
  const waits: number[] = [];
  const linked: number[] = [];
  await linkNativeBatch({backend}, async () => {
    backend.createRenderPipeline(-1, null);
    assert.deepEqual(done, [-1]);
    for (let i = 0; i < 19; i++) {
      const links: Promise<void>[] = [];
      backend.createRenderPipeline(i, links);
      if (links.length) { waits.push(links.length); await Promise.all(links); }
    }
  }, count => linked.push(count));
  assert.deepEqual(waits, [8, 8]);
  assert.equal(done.length, 20);
  assert.deepEqual(linked, Array.from({length: 19}, (_, i) => i + 1));
  assert.equal(Object.hasOwn(backend, 'createRenderPipeline'), false);
  await assert.rejects(linkNativeBatch({backend}, async () => {
    backend.createRenderPipeline(20, []);
    throw Error('compile failed');
  }), /compile failed/);
  assert.equal(done.at(-1), 20);
  assert.equal(backend.createRenderPipeline, Backend.prototype.createRenderPipeline);
});

test('a live quality change waits for world compilation and only applies the latest settings', async () => {
  let finish!: () => void;
  const active = new Promise<void>(resolve => { finish = resolve; });
  const scene: GreyWolfScene = Object.assign(Object.create(GreyWolfScene.prototype), {
    generation: 0, gfx: {}, materials: {ready: () => Promise.resolve()},
    native: {
      prepare: () => active,
      enqueueWarm: (work: () => Promise<void>) => work(),
    },
  });
  const applied: string[] = [];
  const ready = scene.prepare();
  assert.equal(scene.deferSettings(() => applied.push('medium')), true);
  assert.equal(scene.deferSettings(() => applied.push('low')), true);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(applied.length, 0);
  finish();
  await ready;
  assert.deepEqual(applied, ['low']);
  assert.equal(scene.deferSettings(() => applied.push('high')), false);
  await scene.prepare();
  assert.deepEqual(applied, ['low']);
});

test('native dungeon queues behind active spells when textures arrive and waits for the loadout before drawing', async () => {
  const calls: string[] = [];
  let finishTextures!: () => void, finishSpells!: () => void, finishActive!: () => void;
  const active = new Promise<void>(resolve => { finishActive = resolve; });
  const textures = new Promise<void>(resolve => { finishTextures = resolve; });
  const spells = new Promise<void>(resolve => { finishSpells = resolve; });
  const scene = {
    generation: 0, gfx: {}, materials: {ready: () => textures},
    native: {
      prepare() { calls.push('world'); },
      enqueueWarm(work: () => Promise<void>) { calls.push('queue'); return active.then(work); },
    },
  };
  const prepare = (editor = false) => GreyWolfScene.prototype.prepare.call(scene as unknown as GreyWolfScene, spells, editor);
  const stale = prepare(), entry = prepare().then(() => calls.push('ready'));
  assert.deepEqual(calls, []);
  finishTextures();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['queue']);
  finishActive();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(calls, ['queue', 'world']);
  finishSpells();
  await Promise.all([stale, entry]);
  assert.deepEqual(calls, ['queue', 'world', 'ready']);
  await prepare(true);
  assert.deepEqual(calls, ['queue', 'world', 'ready', 'queue', 'world']);
});

test('native entries retain only linked render pipelines and release shared stages on rotation', () => {
  const cache = new NativeShaderCache();
  const vertexProgram = {usedTimes: 0};
  const make = (key: string) => {
    vertexProgram.usedTimes++;
    return {key, usedTimes: 1, vertexProgram, fragmentProgram: {usedTimes: 1}};
  };
  const first = make('first'), shared = make('shared'), pending = make('pending'), failed = make('failed');
  type Pipeline = typeof first;
  const caches = new Map([first, shared, pending, failed].map(p => [p.key, p]));
  const owners = new Map<object, {pipeline?: Pipeline}>();
  const release = (p: Pipeline) => {
    if (--p.usedTimes === 0) caches.delete(p.key);
    p.vertexProgram.usedTimes--;
    p.fragmentProgram.usedTimes--;
  };
  const renderer = {_pipelines: {
    caches,
    backend: {get: (p: Pipeline) => ({pipeline: p === pending ? undefined : {}, error: p === failed})},
    get(owner: object) { owners.set(owner, {}); return owners.get(owner)!; },
    delete(owner: object) { release(owners.get(owner)!.pipeline!); owners.delete(owner); },
  }};
  cache.remember(renderer);
  assert.equal(owners.size, 2);
  release(first);
  assert.equal(first.usedTimes, 1);
  assert.equal(vertexProgram.usedTimes, 5);
  cache.remember(renderer);
  assert.equal(caches.has(first.key), false);
  assert.equal(shared.usedTimes, 2);
  assert.equal(shared.fragmentProgram.usedTimes, 2);
  assert.equal(vertexProgram.usedTimes, 4);
  for (let i = 0; i < 300; i++) caches.set(String(i), make(String(i)));
  cache.remember(renderer);
  assert.equal(owners.size, 256);
  cache.remember({}); // A renderer with a different pipeline API uses its normal cache.
  cache.clear();
  assert.equal(owners.size, 0);
  assert.equal(vertexProgram.usedTimes, caches.size);
});

test('native entry collects Grey Wolf surface variants and restores culling before linking finishes', async () => {
  const modulePath = '../../public/hd/fx-native/frame.mjs';
  const {NativeFrame} = await import(modulePath);
  const scene = new Scene(), camera = new PerspectiveCamera();
  const surface = new ShaderMaterial();
  surface.userData.gw = {uniforms: {gwT0: {}, gwT1: {}}};
  const wall = new Mesh(undefined, [new ShaderMaterial(), surface]), plain = new Mesh(), hidden = new Mesh();
  const wagon = new Mesh();
  const cast = new Mesh(undefined, new MeshBasicMaterial({transparent:true}));
  cast.visible = false;
  wagon.userData.prewarmOnEntry = true;
  hidden.material = wall.material;
  hidden.visible = false;
  scene.add(wall, plain, hidden, wagon);
  let finish!: () => void;
  const linking = new Promise<void>(resolve => { finish = resolve; });
  let activeTarget = 'canvas';
  const frame = {
    material: (source: unknown) => source,
    renderer: {
      getRenderTarget: () => activeTarget,
      setRenderTarget: (target:string) => { activeTarget=target; },
      compileAsync: () => {
        assert.equal(activeTarget, 'world');
        assert.equal(wall.frustumCulled, false);
        assert.equal(wagon.frustumCulled, false);
        assert.ok(plain.frustumCulled && hidden.frustumCulled);
        const proxy = scene.getObjectByProperty('material', cast.material);
        assert.ok(proxy?.visible && !proxy.frustumCulled);
        assert.notEqual(proxy, cast);
        return linking;
      },
    },
    submit: (_scene:Scene, draw:()=>Promise<void>) => draw(),
  };
  const ready = NativeFrame.prototype.prepare.call(frame, scene, camera, [cast], 'world');
  assert.ok(!cast.visible && !cast.parent);
  assert.ok(wall.frustumCulled && wagon.frustumCulled);
  assert.equal(activeTarget, 'canvas');
  assert.equal(scene.children.length, 4);
  finish();
  await ready;
});

test('native entry links transparent contacts on beauty alone and restores even on failure', async () => {
  const modulePath = '../../public/hd/fx-native/frame.mjs';
  const { NativeFrame } = await import(modulePath);
  const textures = ['beauty', 'velocity'], world = {textures};
  const surfaces = {graph: 'MRT', beauty: ['beauty']};
  let target:unknown = 'screen', mrt:string|null = 'original';
  const calls:unknown[] = [];
  const renderer = {
    getRenderTarget: () => target, setRenderTarget: (t:unknown) => {target=t;},
    getMRT: () => mrt, setMRT: (m:string|null) => {mrt=m;},
    opaque: true, transparent: true,
    async compileAsync() {
      assert.equal(target, world);
      calls.push([mrt,renderer.opaque,renderer.transparent,world.textures]);
      if (!mrt) throw Error('failed link');
    },
  };
  const frame = {world, surfaces, renderer, shaftFrame:{quality:'medium'}, syncShadows(){}, resizeTarget(){},
    submit: (_scene:Scene, fn:()=>Promise<void>) => fn()};
  await assert.rejects(NativeFrame.prototype.prepare.call(frame,new Scene(),new PerspectiveCamera()),/failed link/);
  assert.deepEqual(calls,[['MRT',true,false,textures],[null,false,true,surfaces.beauty]]);
  assert.equal(world.textures,textures);
  assert.deepEqual([target,mrt,renderer.opaque,renderer.transparent],['screen','original',true,true]);
});

test('native entry reserves bounded spell scratch only on high with shared surfaces', async () => {
  const modulePath = '../../public/hd/fx-native/frame.mjs';
  const {NativeFrame} = await import(modulePath);
  const sizes:number[][]=[];
  const frame = {surfaces:{}, shaftFrame:{quality:'high'},
    packedDepth:{setSize:(w:number,h:number)=>sizes.push([w,h])},
    initTarget(){},resizeTarget(){},submit:(_scene:Scene,fn:()=>Promise<void>)=>fn(),
    renderer:{getRenderTarget(){},setRenderTarget(){},async compileAsync(){}}};
  const prepare=(width:number,height:number)=>NativeFrame.prototype.prepare.call(frame,new Scene(),new PerspectiveCamera(),[],{width,height});
  await prepare(2560,1440);
  await prepare(3840,2160);
  frame.shaftFrame.quality='medium';
  await prepare(1280,720);
  assert.deepEqual(sizes,[[2560,1440]]);
});

test('every linked variant is reflected once, with the real camera mask and target restored between polls', async () => {
  const scene = new Scene(), camera = new PerspectiveCamera(), mesh = new Mesh();
  mesh.visible = false;
  mesh.layers.set(1);
  scene.add(mesh);
  let target = 'canvas', polls = 0, reflections = 0;
  const program = {usedTimes: 1, isReady: () => ++polls > 1, getUniforms() {
    assert.equal(target, 'canvas');
    assert.equal(camera.layers.mask, 1);
    reflections++;
  }};
  const dead = {usedTimes: 0, isReady: () => assert.fail('polled a deleted program')};
  const renderer = {
    getContext: () => ({isContextLost: () => false, flush() {}}),
    setRenderTarget(t: string) { target = t; },
    getRenderTarget: () => target,
    compile(group: Scene) {
      assert.equal(target, null);
      assert.equal(camera.layers.mask, 2);
      group.traverse(node => assert.equal(node, mesh));
      return [mesh.material, mesh.material];
    },
    properties: {get: () => ({programs: new Map(Object.entries({front: program, back: dead}))})},
  };
  await warmShaderPasses(renderer as unknown as WebGLRenderer, [{scene, camera, root: scene, target: () => null, layer: 1}], () => false);
  assert.equal(reflections, 1);
  assert.equal(mesh.parent, scene);
  assert.equal(mesh.visible, false);
});

test('compile batches share visible lights and deduplicate only equivalent geometry/material draws', async () => {
  const scene=new Scene(), camera=new PerspectiveCamera(), first=new Mesh(), sun=new DirectionalLight();
  const instance=new InstancedMesh(first.geometry,first.material,1), other=new Mesh(undefined,first.material);
  const hidden=sun.clone(); hidden.visible=false;
  scene.add(sun,hidden,first,first.clone(),instance,other);
  const submitted:unknown[]=[];
  const renderer={
    getContext:()=>({isContextLost:()=>false,flush(){}}),
    getRenderTarget:()=>null, setRenderTarget(){},
    compile(batch:Scene,_camera:PerspectiveCamera,lighting:Scene) {
      const lights:unknown[]=[];
      lighting.traverseVisible(node=>lights.push(node));
      assert.deepEqual(lights,[sun]);
      batch.traverse(node=>submitted.push(node));
      return [];
    },
  };
  await warmShaderPasses(renderer as unknown as WebGLRenderer,[{root:scene,scene,camera,target:()=>null}],()=>false);
  assert.deepEqual(submitted,[first,instance,other]);
});

test('fullscreen programs survive session uniforms, distinguish quality defines, and release on reset', () => {
  const cache = new PostShaderCache();
  const m = new ShaderMaterial({defines: {AO_TAPS: 8}, uniforms: {image: {value: 1}}, blending: NoBlending});
  const first = cache.keep(m);
  assert.equal(first.blending, NoBlending);
  assert.deepEqual(first.uniforms, {});
  assert.equal(cache.keep(m.clone()), first);
  m.defines.AO_TAPS = 12;
  assert.notEqual(cache.keep(m), first);
  let disposed = false;
  first.addEventListener('dispose', () => { disposed = true; });
  cache.clear();
  assert.equal(disposed, true);
});

test('WebGL world pins share built-in links once and ignore expired custom shader IDs', () => {
  const cache = new PostShaderCache();
  const make = (cacheKey: string) => ({cacheKey, usedTimes: 1});
  const wall = make('physical,highp,stone'), custom = make('41,57,highp');
  const programs = new Map<string, typeof wall>();
  let lost = true;
  const renderer = {
    getContext: () => ({isContextLost: () => lost}),
    info: {programs: [wall, custom]},
    properties: {get: (material: unknown) => {
      assert.equal(material, cache.world.material);
      return {programs};
    }},
  };
  const remember = () => cache.rememberWorld(renderer as unknown as WebGLRenderer);
  remember();
  assert.equal(programs.size, 0);
  lost = false;
  remember();
  remember();
  assert.equal(wall.usedTimes, 2);
  assert.equal(custom.usedTimes, 1);
  renderer.info.programs.push(...Array.from({length:120}, (_,i) => make('depth,' + i)));
  remember();
  assert.equal(programs.size, 96);
  cache.world.material.addEventListener('dispose', () => {
    for (const program of programs.values()) program.usedTimes--;
  });
  cache.clear();
  assert.equal(wall.usedTimes, 1);
});
