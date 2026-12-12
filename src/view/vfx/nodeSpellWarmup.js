import { Group, HalfFloatType, PerspectiveCamera, Scene, WebGLRenderTarget } from 'three';
import { SourceSpell } from './sourceSpellRuntime';
import { sourceWarmupKey } from './sourceWarmup';
import { hostRasterSnapshot } from './hostRasterState';
import { linkNativeBatch } from '../shaderWarmup';

const libraries = new Map();
function sampleLibrary(family) {
  if (!libraries.has(family)) {
    const url = new URL(`hd/fx-native/${family}.mjs?prepare`,document.baseURI);
    libraries.set(family, import(url.href).then(async lib=>{
      await lib.preloadModels?.();
      return lib;
    }).catch(error=>{libraries.delete(family);throw error;}));
  }
  return libraries.get(family);
}

/** The node backend owns a different pipeline cache from the host WebGLRenderer.
 * Keep the sampled materials alive for as long as their spell is equipped. */
export class NodeSpellWarmup {
  constructor(pass) {
    this.pass = pass;
    this.entries = new Map();
    this.queue = Promise.resolve();
  }
  retain(keys) {
    for (const [key,entry] of this.entries) {
      if (keys.has(key)) continue;
      this.entries.delete(key);
      entry.stage?.dispose();
    }
  }
  /** @param {import('../webgpu/frame').NativeFrame} [native] */
  request(host, source, distance, native) {
    const key = sourceWarmupKey(source,distance);
    const existing = this.entries.get(key);
    const samples=native?.spellSamples??0;
    if (existing?.samples===samples) return existing.ready;
    existing?.stage?.dispose();
    const entry = {samples,stage:undefined,ready:undefined};
    const active = () => this.entries.get(key) === entry && (native || !host.getContext().isContextLost());
    this.entries.set(key,entry);
    const prepare = async () => {
      if (!active()) return;
      if (!native) {
        this.pass.init(host, source.nodeRenderer);
        await this.pass.initializing;
      }
      const renderer=native ? host : this.pass.renderer;
      if (!active() || !renderer) return;
      // Sample in a separate module instance so advancing the preview clock cannot
      // replace a live spell's camera, shared uniforms or deterministic particle seed.
      const lib = await sampleLibrary(source.family);
      if (!active()) return;
      if (lib.frame.uEnvMap) lib.frame.uEnvMap.value = source.environment;
      if(native && source.nodeRenderer && lib.frame.uSceneDepth)lib.frame.uSceneDepth.value=native.softDepthTexture(source.family);
      const scene = new Scene(), root = new Group();
      // Match the live pass: node spells light their scene with the donor HDR;
      // GLSL spells use it through their authored uniforms.
      scene.environment = source.nodeRenderer ? source.environment : this.pass.scene.environment;
      scene.add(root);
      const stage = new SourceSpell({...source,lib},root,0x71a9);
      const scratch = new WebGLRenderTarget(64,64,{type:HalfFloatType,samples});
      try {
        const camera = new PerspectiveCamera(48,1,.1,200);
        camera.position.set(0,3,8);
        camera.lookAt(0,1,0);
        camera.layers.enable(1);
        camera.updateMatrixWorld();
        stage.view(camera,256,256);
        stage.start(distance);
        this.pass.setupLights(stage);
        const compiled=new WeakMap();
        for (const time of [0,.3,1.1]) {
          while (stage.elapsed+1e-6 < time) stage.advance(Math.min(1/60,time-stage.elapsed),stage.elapsed);
          const emitters = stage.lights.lights.map(({light})=>light).filter(light=>light.visible);
          for (const light of emitters) light.visible=false;
          const skipped=[];
          let needsCompile=false;
          root.traverseVisible(o=>{
            o.frustumCulled=false;
            // The native spell pass tests the world depth and keeps it read-only.
            if(native)for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)m.depthWrite=false;
            if(!o.material || !o.layers.test(camera.layers))return;
            // A static mesh sharing both geometry and material uses the same vertex layout and program.
            // Skinned, instanced and morphing meshes retain their object-specific variants.
            if(!native || Array.isArray(o.material)){needsCompile=true;return;}
            const identity=o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh &&
              !o.morphTargetInfluences && !o.geometry?.isInstancedBufferGeometry ? o.geometry : o;
            let materials=compiled.get(identity);
            if(!materials){materials=new WeakMap();compiled.set(identity,materials);}
            const previous=materials.get(o.material);
            if(previous?.version===o.material.version && previous.geometry===o.geometry){
              skipped.push([o,o.layers.mask]);
              o.layers.mask=0;
            } else {
              materials.set(o.material,{version:o.material.version,geometry:o.geometry});
              needsCompile=true;
            }
          });
          scene.updateMatrixWorld(true);
          try {
            const previous=renderer.getRenderTarget();
            let ready;
            try {
              if(native)renderer.setRenderTarget(scratch);
              if(needsCompile){
                const compile=()=>native && !source.nodeRenderer
                  ? native.compileSource(scene,camera,this.pass.scene)
                  : renderer.compileAsync(scene,camera,this.pass.scene);
                ready=native ? linkNativeBatch(renderer,compile) : compile();
              }
            } finally {if(native)renderer.setRenderTarget(previous);}
            await ready;
          }
          finally {
            for(const [o,mask] of skipped)o.layers.mask=mask;
            for(const light of emitters)light.visible=true;
          }
          if (!active()) return;
          // Node environment conversion, transmission and material uploads run on draw.
          // Exercise them on the same backend while keeping its live spells out of this pass.
          const target=host.getRenderTarget(),face=host.getActiveCubeFace(),level=host.getActiveMipmapLevel();
          const liveScene=this.pass.scene, environment=liveScene.environment;
          const hidden=liveScene.children.filter(o=>!o.isLight && o.visible);
          try {
            for(const o of hidden)o.visible=false;
            liveScene.environment=scene.environment;
            liveScene.add(root);
            host.setRenderTarget(scratch);
            host.clear();
            if(native)this.pass.drawStages(host,camera,[stage],native);
            else this.pass.render(host,camera,[stage],{...hostRasterSnapshot(host.getContext()),target:scratch,face:0,level:0});
          } finally {
            for(const o of hidden)o.visible=true;
            liveScene.environment=environment;
            scene.add(root);
            host.setRenderTarget(target,face,level);
          }
        }
        entry.stage = stage;
      } finally {
        scratch.dispose();
        if (!entry.stage) stage.dispose();
      }
    };
    entry.ready = native ? native.enqueueWarm(prepare) : this.queue.then(prepare);
    this.queue = entry.ready.catch(()=>{
      if (this.entries.get(key)===entry) this.entries.delete(key);
    });
    return entry.ready;
  }
}
