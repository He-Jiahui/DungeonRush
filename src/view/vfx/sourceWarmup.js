import { Group, PerspectiveCamera, PointLight, Scene } from 'three';
import { SourceSpell } from './sourceSpellRuntime';

const yieldFrame = () => new Promise(resolve=>setTimeout(resolve,16));
export const sourceWarmupKey = (source, distance) => source.family+'/'+source.key+(distance>0?'/line':'/point');

/** Keep one material reference per compiled variant for this encounter. The
 * renderer can reuse a linked program even after the cast that needed it ends. */
export class SourceWarmup {
  constructor(pass) {
    this.pass = pass;
    this.keys = new Set();
    this.pins = new Set();
    this.requested = new Map();
    this.completed = new Map();
    // Two samples can link on the driver while the main thread constructs the next one.
    this.lanes = Array.from({length:Math.min(2, globalThis.navigator?.hardwareConcurrency || 2)}, () => Promise.resolve());
    this.nextLane = 0;
    this.generation = 0;
    this.scene = new Scene();
    for(let i=0;i<6;i++) this.scene.add(new PointLight(0xffffff,0));
    this.camera = new PerspectiveCamera(45,1,.1,200);
    this.camera.position.set(0,3,8);
    this.camera.lookAt(0,1,0);
    this.camera.layers.enable(1);
    this.camera.updateMatrixWorld();
  }
  request(host, source, distance) {
    if(source.nodeRenderer)return;
    const key=sourceWarmupKey(source,distance);
    if(this.requested.has(key))return this.requested.get(key);
    const generation=this.generation;
    const lane=this.nextLane++ % this.lanes.length;
    const job=this.lanes[lane].then(async()=>{
      if(generation!==this.generation)return;
      await yieldFrame();
      if(generation!==this.generation || host.getContext().isContextLost())return;
      this.pass.init(host,source.engine.WebGLRenderer);
      await this.pass.initializing;
      if(generation!==this.generation || !this.pass.renderer)return;
      // The original modules initialize texture and geometry singletons on first
      // construction. Priming those inside a dummy cast changes the random stream
      // of the first live cast. Use a separate module instance for sample objects.
      const url=new URL(`hd/fx-native/${source.family}.mjs?prepare`,document.baseURI);
      const lib=await import(/* @vite-ignore */ url.href);
      if(generation!==this.generation)return;
      if(lib.frame.uEnvMap)lib.frame.uEnvMap.value=source.environment;
      const keys=await this.prepare(this.pass.renderer,{...source,lib},distance,generation);
      if(keys && generation===this.generation)this.completed.set(key,keys);
    });
    this.requested.set(key,job);
    this.lanes[lane]=job.catch(()=>{
      if(this.requested.get(key)===job)this.requested.delete(key);
    });
    return job;
  }
  get queue() { return Promise.all(this.lanes); }
  compileSamples(renderer, source, distance, copies) {
    const stage=new SourceSpell(source,new Group(),0x71a9);
    const variants=new Map();
    const frame=source.lib.frame;
    // All casts in a source family use the same uniforms. Restore the live
    // clock and camera synchronously before the compiler yields to the game.
    const restoreUniforms=[];
    for(const name of ['uTime','uDelta','uCameraNear','uCameraFar','uSceneDepth','uResolution']){
      const uniform=frame[name];
      if(!uniform)continue;
      if(uniform.value?.isVector2){
        const value=uniform.value.clone();
        restoreUniforms.push(()=>uniform.value.copy(value));
      }else{
        const value=uniform.value;
        restoreUniforms.push(()=>{uniform.value=value;});
      }
    }
    const clone=material=>{
      let copy=copies.get(material);
      if(!copy){
        copy=material.clone();
        copy.onBeforeCompile=material.onBeforeCompile;
        copy.customProgramCacheKey=material.customProgramCacheKey;
        if(material.isShaderMaterial)copy.uniforms=material.uniforms;
        copies.set(material,copy);
      }
      return copy;
    };
    try {
      stage.view(this.camera,256,256);
      stage.start(distance);
      // The source constructs secondary meshes lazily during charge and impact.
      for(const seconds of [0,.3,1.1]){
        while(stage.elapsed+1e-6<seconds)stage.advance(Math.min(1/60,seconds-stage.elapsed),stage.elapsed);
        const replaced=[];
        const emitters=stage.lights.lights.map(({light})=>light);
        for(const light of emitters)light.visible=false;
        stage.root.traverse(node=>{
          if(!node.material)return;
          replaced.push([node,node.material]);
          node.material=Array.isArray(node.material)?node.material.map(clone):clone(node.material);
        });
        try{
          for(const mat of renderer.compile(stage.root,this.camera,this.scene)){
            for(const [key,program] of renderer.properties.get(mat).programs)variants.set(key,program);
          }
        }finally{
          for(const [node,material] of replaced)node.material=material;
          for(const light of emitters)light.visible=true;
        }
      }
      return variants;
    }finally{
      stage.dispose();
      for(const restore of restoreUniforms)restore();
    }
  }
  async prepare(renderer,source,distance,generation) {
    const copies=new Map();
    try{
      const variants=this.compileSamples(renderer,source,distance,copies);
      // Poll KHR_parallel_shader_compile before asking for uniform locations:
      // the first getUniforms also checks the shader logs on this Three revision.
      while(generation===this.generation && !renderer.getContext().isContextLost() &&
        [...variants.values()].some(program=>!program.isReady()))await yieldFrame();
      if(generation!==this.generation || renderer.getContext().isContextLost())return;
      let slice=performance.now();
      for(const [key,program] of variants){
        if(this.keys.has(key))continue;
        program.getUniforms();
        if(performance.now()-slice>8){
          await yieldFrame();
          if(generation!==this.generation || renderer.getContext().isContextLost())return;
          slice=performance.now();
        }
      }
      for(const mat of copies.values()){
        const programs=renderer.properties.get(mat).programs;
        if(!programs || ![...programs.keys()].some(key=>!this.keys.has(key)))continue;
        this.pins.add(mat);
        for(const key of programs.keys())this.keys.add(key);
      }
      return new Set(variants.keys());
    }finally{
      for(const mat of copies.values())if(!this.pins.has(mat))mat.dispose();
    }
  }
  retain(sources) {
    this.generation++;
    this.requested.clear();
    const keep = new Set();
    for(const [source,keys] of this.completed){
      if(!sources.has(source)){this.completed.delete(source);continue;}
      this.requested.set(source,Promise.resolve());
      for(const key of keys)keep.add(key);
    }
    this.keys.clear();
    for(const mat of this.pins){
      const keys=this.pass.renderer?.properties.get(mat).programs?.keys();
      const owned=keys ? [...keys] : [];
      if(owned.some(key=>keep.has(key))){
        for(const key of owned)this.keys.add(key);
      }else{
        mat.dispose();
        this.pins.delete(mat);
      }
    }
  }
  reset() { this.retain(new Set()); }
  dispose() {this.reset();for(const light of this.scene.children)light.dispose();}
}
