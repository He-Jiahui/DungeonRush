import * as THREE from 'three';
import { SourceLights } from './sourceLights';
import { rasterParameter } from './hostRasterState';

const jobs = new Map();
const url = file => new URL(`hd/fx-native/${file}`, document.baseURI).href;
const load = file => import(/* @vite-ignore */ url(file + '.mjs'));
function once(key, factory) {
  if (!jobs.has(key)) jobs.set(key, factory().catch(error => { jobs.delete(key); throw error; }));
  return jobs.get(key);
}

async function model(engine, file) {
  return once(file, () => new engine.GLTFLoader().loadAsync(url(file)));
}
/** @returns {Promise<{engine:any,lib:any,models:object,environment:any,nodeRenderer:any,family:string,key:string}>} */
export function loadSourceSpell(family, key) {
  return once(`${family}/${key}`, async () => {
    const engineReady=load('engine'), libReady=load(family);
    const environmentReady=once('source environment',async()=>{
      const engine=await engineReady;
      const texture=await new engine.HDRLoader().loadAsync(url('sunrise.bin'));
      texture.mapping=engine.EquirectangularReflectionMapping;
      return texture;
    });
    const [engine,lib,environment,nodeRenderer] = await Promise.all([
      engineReady,libReady,environmentReady,
      family.startsWith('shots') ? load('nodes').then(module=>module.WebGPURenderer) : null,
      family==='shots' ? once('shot models',async()=>(await libReady).preloadModels()) : null,
    ]);
    const models = {};
    if (key === 'cyber') models.serpent = lib.buildSerpentGeometry((await model(engine,'snake.glb')).scene,{ghosts:8});
    if (key === 'drone') models.drone = lib.buildDroneRig((await model(engine,'drone.glb')).scene,{span:lib.settings.drone.size});
    if (key === 'monowheel') models.monowheel = lib.buildMonowheelRig((await model(engine,'monowheelarmybot.glb')).scene,{height:lib.settings.monowheel.size});
    if (key === 'phoenix') models.phoenix = lib.buildPhoenixRig(await model(engine,'phoenix_bird.glb'),{wingspan:lib.settings.phoenix.wingspan});
    if (lib.frame.uEnvMap) lib.frame.uEnvMap.value = environment;
    return {engine, lib, models, environment, nodeRenderer, family, key};
  });
}

const silent = () => {};
const far = new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
far.needsUpdate = true;

// Cryo paints these static masks at 2K independently of the baked frost image.
// Keep the shared texture and sampler, but shrink its backing before the first upload.
function fitFrostMask(texture) {
  const image = texture?.image;
  if (!texture?.isCanvasTexture || !image?.ownerDocument || image.width <= 1024 || !image.height) return;
  const canvas = image.ownerDocument.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.max(1, Math.round(image.height * canvas.width / image.width));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  texture.image = canvas;
  texture.needsUpdate = true;
}

// The source modules use Math.random for geometry and particle emission. Run their synchronous
// work with a cast-local stream so other players' casts and asynchronous loading don't advance it.
export class SpellRandom {
  constructor(seed) { this.seed = seed|0; }
  random = () => {
    this.seed = (Math.imul(this.seed,1664525)+1013904223) >>> 0;
    return this.seed/4294967296;
  };
  run(fn) {
    const previous = Math.random;
    try { Math.random=this.random; return fn(); }
    finally { Math.random=previous; }
  }
}

// One reusable source stage per overlapping cast. Its local origin is the spell's point on the floor.
// Source code that explicitly sets y=0 therefore also works on bridges and elevated combat rooms.
export class SourceSpell {
  elapsed = 0;
  glow = 1;
  constructor(source, group, seed) {
    const {engine, lib, models, family, key} = source;
    this.source = source;
    this.root = group;
    this.camera = new THREE.PerspectiveCamera();
    this.rng = new SpellRandom(seed);
    this.rng.run(()=>this.createSystems(lib,group,models));
    this.origin = new engine.Vector3();
    this.forward = new engine.Vector3(0,0,1);
    this.family = family; this.key = key;
    this.inverse = new THREE.Matrix4();
    this.placement = new THREE.Matrix4();
  }
  createSystems(lib,group,models) {
    this.particles = new lib.ParticleEngine(group);
    this.lights = new lib.LightPool(group);
    this.decals = new lib.DecalSystem(group);
    this.bursts = new lib.BurstSystem(group);
    this.fissures = lib.FissureSystem ? new lib.FissureSystem(group) : null;
    const environment = {
      registerShadowCaster: material => material,
      registerShadowCasterWithPatch(material, patch) {
        material.onBeforeCompile = patch;
        material.customProgramCacheKey = () => patch.toString();
        return material;
      },
    };
    this.manager = new lib.AbilityManager({scene:group,camera:this.camera,environment,models,
      particles:this.particles,lights:this.lights,decals:this.decals,bursts:this.bursts,fissures:this.fissures,
      shake:{add:silent,rumble:silent},flash:{trigger:silent},isShowcase:()=>true});
  }
  start(distance) {
    this.rng.run(()=>this.spawn(distance));
  }
  spawn(distance) {
    const {engine} = this.source;
    if (this.family === 'avatar') {
      const curve = new engine.CatmullRomCurve3([this.origin.clone(), new engine.Vector3(0,0,distance/2),new engine.Vector3(0,0,distance)]);
      this.effect = this.manager.cast(curve,this.key);
      if (this.key === 'earth' && this.effect?.plates?.isInstancedMesh && this.effect.rocks?.isInstancedMesh) {
        this.effect.plates.userData.spellInstanceDraw = 'EarthPlates';
        this.effect.rocks.userData.spellInstanceDraw = 'EarthBoulders';
      }
    } else {
      this.effect = this.manager.cast(this.origin,this.forward,distance,this.key);
      if (this.family === 'shots' && this.key === 'cryo') {
        fitFrostMask(this.effect?._textures?.dendriteMap);
        fitFrostMask(this.effect?._textures?.domeFernMap);
      }
      if (this.family === 'linear' && this.key === 'meteor' && this.effect?.rock?.isInstancedMesh) {
        this.effect.rock.userData.spellInstanceDraw = 'MeteorDebris';
      }
    }
    this.elapsed = 0;
  }
  dismiss() {
    this.rng.run(()=>{
      if(this.effect?.recall) this.effect.recall();
      else this.effect?.dismiss?.();
    });
  }
  view(camera,width,height) {
    this.root.updateWorldMatrix(true,false);
    this.placement.copy(this.root.matrixWorld);
    this.camera.copy(camera,false);
    this.camera.matrixAutoUpdate=false;
    this.inverse.copy(this.root.matrixWorld).invert();
    this.camera.matrix.copy(this.inverse).multiply(camera.matrixWorld);
    this.camera.matrix.decompose(this.camera.position,this.camera.quaternion,this.camera.scale);
    this.camera.updateMatrixWorld(true);
    const {frame} = this.source.lib;
    frame.uResolution?.value.set(width,height);
    if (frame.uCameraNear) frame.uCameraNear.value = camera.near;
    if (frame.uCameraFar) frame.uCameraFar.value = camera.far;
  }
  advance(dt,time) {
    return this.rng.run(()=>this.step(dt,time));
  }
  step(dt,time) {
    const {frame} = this.source.lib;
    frame.uTime.value = time;
    if (frame.uDelta) frame.uDelta.value = dt;
    if (!this.source.nodeRenderer && frame.uSceneDepth && !frame.uSceneDepth.value) frame.uSceneDepth.value = far;
    this.manager.update(dt);
    // The donor refreshes its live ray-march setting each tick. Cap only the visible
    // combat cloud after that refresh, including when a cached spell is used again.
    if(this.glow<1 && this.effect?.nebula?.visible){
      const steps=this.effect.nebulaMaterial.uniforms.uSteps;
      const cap=this.glow<=.17?9:12;
      steps.value=Math.min(steps.value,cap);
    }
    this.particles.flush();
    this.decals.update(dt);
    this.fissures?.update(dt);
    this.bursts.update(dt);
    this.lights.update(dt);
    this.elapsed += dt;
    return this.manager.active.length > 0 || this.bursts.active.length > 0 || this.decals.active.length > 0
      || this.fissures?.active.length > 0 || this.particles.countLive(time) > 0;
  }
  dispose() {
    this.manager.dispose(); this.particles.dispose(); this.decals.dispose(); this.bursts.dispose();
    this.fissures?.dispose(); this.lights.dispose();
    this.root.traverse(o => {
      o.geometry?.dispose();
      if (Array.isArray(o.material)) o.material.forEach(m => m.dispose()); else o.material?.dispose();
    });
    this.root.clear();
  }
}

// TSL materials use Three's WebGL2 node backend. It draws directly into the colour and depth
// attachments already populated by the dungeon renderer. Map the backend's screen framebuffer
// to the current dungeon target while leaving the spell's own offscreen passes untouched.
export class SourceNodePass {
  constructor(nodes=true) {
    this.nodes = nodes;
    this.spellFrame = 0;
    this.scene = new THREE.Scene();
    this.viewport = new THREE.Vector4();
    this.scissor = new THREE.Vector4();
    this.camera = new THREE.PerspectiveCamera();
  }
  init(host, Renderer) {
    if (this.initializing || this.renderer) return;
    const gl = host.getContext();
    const methods = new Map();
    const maxTextures = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
    let mainTarget = true, requestedDepthWrite = true;
    const context = new Proxy(gl,{set:(target,key,value)=>Reflect.set(target,key,value,target),get:(target,key) => {
      // The parent renderer owns this context and may outlive many dungeon sessions.
      if (key === 'getExtension') return name => name === 'WEBGL_lose_context' ? null : gl.getExtension(name);
      if (key === 'getParameter') return name => name === gl.MAX_TEXTURE_IMAGE_UNITS ? maxTextures :
        name === gl.SCISSOR_BOX || name === gl.VIEWPORT ? rasterParameter(gl,name) : gl.getParameter(name);
      if (key === 'bindFramebuffer') return (point, fb) => {
        gl.bindFramebuffer(point,fb ?? this.framebuffer ?? null);
        if (point !== gl.READ_FRAMEBUFFER) {
          mainTarget = !fb;
          gl.depthMask(!mainTarget && requestedDepthWrite);
        }
      };
      if (key === 'depthMask') return write => {
        requestedDepthWrite = write;
        gl.depthMask(!mainTarget && write);
      };
      if (key === 'texImage3D' || key === 'texSubImage3D') return (...args) => {
        const flip = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL), premultiply = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
        try { gl[key](...args); } finally {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premultiply);
        }
      };
      if (key === 'drawBuffers') return buffers => gl.drawBuffers(
        this.framebuffer && buffers.includes(gl.BACK) ? buffers.map(b=>b===gl.BACK?gl.COLOR_ATTACHMENT0:b) : buffers);
      if (key === 'readBuffer') return buffer => gl.readBuffer(this.framebuffer && buffer===gl.BACK ? gl.COLOR_ATTACHMENT0 : buffer);
      const value = Reflect.get(target,key,target);
      if (typeof value !== 'function') return value;
      if (!methods.has(key)) methods.set(key,value.bind(target));
      return methods.get(key);
    }});
    const renderer = new Renderer({canvas:document.createElement('canvas'),context,forceWebGL:true,antialias:false,alpha:false});
    renderer.autoClear = false;
    renderer.setClearColor(0x000000,1);
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    this.initializing = Promise.resolve(renderer.init?.()).then(() => {
      if (this.disposed) { renderer.dispose(); return; }
      if (this.nodes) renderer._animation.stop();
      this.renderer = renderer;
    }).catch(error => { this.error = error; console.error('Source spell node renderer',error); });
  }
  setupLights(stage) {
    if(!this.lights) {
      const engine=stage.source.engine;
      // r185's node library registers light classes by constructor identity.
      if(this.nodes){
        this.scene.add(new engine.HemisphereLight(0xefefff,0x635978,1.4));
        const sun=new engine.DirectionalLight(0xffeacf,2);
        sun.position.set(7,12,5);this.scene.add(sun);
      }
      this.lights=new SourceLights(this.scene,stage.lights.lights[0].light.constructor);
    }
  }
  render(host, camera, stages, hostState) {
    if (!stages.length || this.error) return;
    this.setupLights(stages[0]);
    this.init(host,this.nodes ? stages[0].source.nodeRenderer : stages[0].source.engine.WebGLRenderer);
    const renderer = this.renderer;
    if (!renderer) return;
    const gl = host.getContext();
    const {bounds,clear,scissorBox,scissor:scissorsOn,source,previousRead,target,face,level} = hostState;
    const viewport = this.viewport.fromArray(bounds);
    const scissor = this.scissor.fromArray(scissorBox);
    this.framebuffer = source;
    try {
      // Both renderers cache WebGL state. Reset the host and renew the r185 backend state at the boundary.
      // The element-array binding belongs to the bound VAO. Resetting GL while
      // another renderer's VAO is bound erases that renderer's index buffer.
      gl.bindVertexArray(null);
      host.resetState();
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.framebuffer);
      if(this.nodes) {
        const backend = renderer.backend;
        backend.state = new backend.state.constructor(backend);
      } else renderer.resetState();
      if (renderer.domElement.width !== bounds[2] || renderer.domElement.height !== bounds[3])
        renderer.setSize(bounds[2],bounds[3],false);
      // resetState clears the context's alpha to zero. The transmission prepass reads its
      // own background alpha, so put the source clear colour back before it renders glass.
      gl.clearColor(0,0,0,1);
      this.drawStages(renderer,camera,stages);
    } finally {
      this.framebuffer = null;
      gl.bindVertexArray(null);
      host.resetState();
      host.setRenderTarget(target,face,level);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,source);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,previousRead);
      // Restore device pixels for the active target. setViewport uses the
      // canvas's logical pixels, which differ on the low-quality HDR target.
      host.state.viewport(viewport); host.state.scissor(scissor); host.state.setScissorTest(scissorsOn);
      gl.clearColor(clear[0],clear[1],clear[2],clear[3]);
    }
  }
  drawStages(renderer,camera,stages,nativeFrame) {
    const sharedFrame=nativeFrame && this.nodes ? renderer._nodes.nodeFrame : null;
    const hostFrame=sharedFrame && [sharedFrame.frameId,sharedFrame.time,sharedFrame.deltaTime,renderer.info.frame];
    try {
      this.lights.collect(stages,camera);
      const slots=this.lights.slots;
      this.worldLights??=slots.map(()=>new THREE.Vector3());
      slots.forEach((slot,i)=>this.worldLights[i].copy(slot.position));
      for(const stage of stages)stage.root.visible=false;
      for(const stage of stages) {
        // Some donor shaders emit world-space vertices and intentionally ignore modelMatrix.
        // Put the camera and the shared lights into their original stage coordinates.
        stage.root.visible=true;
        stage.root.matrix.identity();stage.root.matrixWorldNeedsUpdate=true;
        slots.forEach((slot,i)=>slot.position.copy(this.worldLights[i]).applyMatrix4(stage.inverse));
        stage.camera.layers.enable(1);
        // Families share their uniform bank. Apply the gain immediately before this cast draws.
        const glow=stage.source.lib.frame.uGlobalGlow;
        if(glow) glow.value=stage.glow;
        if(this.nodes){
          // The host drives this subpass. Update FRAME-frequency lighting for the instant
          // and coordinate system being drawn, including after a LAN replay seek.
          const frame=renderer._nodes.nodeFrame;
          // The enclosing scene pass and temporal post effects use the host frame ID.
          // Give each spell its own lighting update without advancing the town's clock.
          if(sharedFrame)frame.frameId=--this.spellFrame;
          else frame.update();
          frame.time=stage.source.lib.frame.uTime.value;
          frame.deltaTime=stage.source.lib.frame.uDelta.value;
          renderer.info.frame=frame.frameId;
        }
        stage.manager.preRender?.(renderer,stage.camera,stage.camera);
        if(nativeFrame && !this.nodes)nativeFrame.drawSource(this.scene,stage.camera);
        else renderer.render(this.scene,stage.camera);
        stage.root.visible=false;
      }
    } finally {
      if(sharedFrame)[sharedFrame.frameId,sharedFrame.time,sharedFrame.deltaTime,renderer.info.frame]=hostFrame;
      for(const stage of stages){
        stage.root.visible=true;
        stage.root.matrix.copy(stage.placement);stage.root.matrixWorldNeedsUpdate=true;
      }
      this.lights.restore();
    }
  }
  dispose() { this.disposed = true; this.lights?.dispose(); this.renderer?.dispose(); }
}
