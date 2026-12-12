import { ACESFilmicToneMapping, AlwaysDepth, Camera, Color, DepthTexture, Group, HalfFloatType, LinearFilter, Material, Mesh, NearestFilter, Object3D, PerspectiveCamera, RedFormat, RenderTarget, Scene, ShaderMaterial, Vector2 } from 'three';
import { type PostProcessing, WebGPURenderer, NodeMaterial, PMREMGenerator, QuadMesh } from 'three/webgpu';
import type { Texture } from 'three';
import { ivec2, outputStruct, screenCoordinate, screenSize, texture, textureLoad, uniform, vec4, wgslFn } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { particleMaterial } from './particles';
import { prepareSceneObject, RenderPipeline } from './sceneObjects';
import { greywolfMaterial } from './greywolf-materials';
import { steppeMaterial } from './steppe-materials';
import { cragsTerrainMaterial } from './crags-ground';
import { finishValeStone } from './tidal-stone';
import { combatMaterial, loadSourcePrograms, syncPipelineState } from './combat-materials';
import { particleGeometry } from './particle-geometry';
import { pointSpriteMesh } from './point-sprites';
import { SpellInstanceDraws } from './spell-instance-draws';
import { SpellGrade } from './spell-grade';
import { dungeonOutput } from './dungeon-output';
import { motionSkin, stageSurfaces, surfaceFrame, surfaceFragment } from './surfaceFrame';
import { nearShadows } from './nearShadows';
import { warningEdge } from './warningEdge';
import type { DirectionalLight } from 'three';
import type { ShaftFrame } from '../lighting-t840u/shaftBudget';

function depthPacker(depthTexture:DepthTexture){
  const packMaterial=new NodeMaterial();
  const input=textureLoad(depthTexture,ivec2(screenCoordinate.x,screenSize.y.sub(1).sub(screenCoordinate.y)));
  // The authored volume shaders consume packed GL window depth with a bottom-left origin.
  const depth=input.r;
  const packed=wgslFn(`fn packSpellDepth(d:f32)->vec4f {
    if(d<=0.){return vec4f(0.);} if(d>=1.){return vec4f(1.);}
    let scaled=d*16777216.; let bits=floor(scaled);
    return vec4f(floor(bits/65536.)/255., fract(floor(bits/256.)/256.)*256./255.,
                 fract(bits/256.)*256./255., fract(scaled));
  }`)({d:depth});
  // Node spells sample WebGPU window depth with a top-left origin.
  const raw=textureLoad(depthTexture,ivec2(screenCoordinate.xy));
  const near=uniform(.1),far=uniform(1000);
  const distance=near.mul(far).div(raw.r.oneMinus().mul(far.sub(near)).add(near));
  packMaterial.fragmentNode=outputStruct(packed,raw.r.greaterThanEqual(1).select(1000,distance.min(65504)));
  packMaterial.depthNode=raw.r;
  packMaterial.depthFunc=AlwaysDepth;
  packMaterial.depthTest=packMaterial.depthWrite=true;
  packMaterial.toneMapped=false;
  return {mesh:new QuadMesh(packMaterial),material:packMaterial,input,raw,near,far};
}

/** The scene pass owns the HDR color and depth attachments. Transparent combat
 * draws run after opaque geometry on the same device, before grading the HDR result. */
export class NativeFrame {
  readonly particles = new WeakMap<Material, Material>();
  readonly pendingMaterials = new Set<string>();
  private readonly hidden = new Material();
  private readonly cueScene = new Scene();
  hasVisibleSpells?: () => boolean;
  private readonly spellInstanceDraws = new SpellInstanceDraws();
  private pipeline?: PostProcessing;
  private output?: ReturnType<typeof dungeonOutput>;
  shaftSun?: DirectionalLight;
  readonly shaftFrame:ShaftFrame={quality:'low',postEffects:false,reduceFlash:false,attention:'calm',warningActive:false};
  private readonly worldTarget = new RenderTarget(1,1,{type:HalfFloatType,depthTexture:new DepthTexture(1,1),samples:0});
  private sceneTarget?:RenderTarget;
  get world(){return this.sceneTarget ?? this.worldTarget;}
  internalScale=1;
  jitter?: (frame:NativeFrame,camera:PerspectiveCamera)=>void;
  private surfaces?:ReturnType<typeof surfaceFrame>;
  private grain?:import('three').CompressedTexture;
  private grainReady?:Promise<void>;
  setGrain(load?:()=>Promise<import('three').CompressedTexture|undefined>){
    if(load && this.device.features.has('texture-compression-bc')){
      if(this.grainReady)return;
      const job=load().then(texture=>{
        if(this.grainReady!==job){texture?.dispose();return;}
        if(!texture){this.grainReady=undefined;return;}
        this.grain=texture;
        for(const release of this.releaseMaterials)release();
      });
      this.grainReady=job;
    }else{
      this.grainReady=undefined;
      if(this.grain){
        for(const release of this.releaseMaterials)release();
        this.grain.dispose();this.grain=undefined;
      }
    }
  }
  private shadows?:ReturnType<typeof nearShadows>;
  private syncShadows(scene?:Scene){
    const sun=this.surfaces && this.graphics.shadows ? scene?.getObjectByName('sun') as DirectionalLight|undefined : undefined;
    if(this.shadows?.sun===sun)return;
    this.shadows?.dispose();
    this.shadows=scene && sun?.isDirectionalLight ? nearShadows(scene,sun) : undefined;
  }
  private stage?:ReturnType<typeof stageSurfaces>;
  get stageSource(){return this.stage?.active;}
  get surfaceTextures(){return this.sceneTarget ? this.stageSource?.attachments : this.surfaces?.attachments;}
  drawStage(target:RenderTarget|undefined,draw:()=>void){
    if(!this.surfaces)return draw();
    this.stage??=stageSurfaces(this.renderer);
    this.stage.draw(target,draw);
  }
  private paintedFinish=false;
  setSurfaces(enabled:boolean,paintedFinish=enabled) {
    if(enabled===!!this.surfaces && paintedFinish===this.paintedFinish)return;
    this.paintedFinish=paintedFinish;
    this.stage?.release();this.stage=undefined;
    for(const release of this.releaseMaterials)release();
    this.worldTarget.dispose();
    this.worldTarget.textures=[this.worldTarget.texture];
    this.surfaces=enabled ? surfaceFrame(this.worldTarget) : undefined;
  }
  private readonly before = new RenderTarget(1,1,{type:HalfFloatType,depthBuffer:false});
  private readonly after = this.before.clone();
  private readonly tint = uniform(new Color());
  private readonly composite = new QuadMesh(new NodeMaterial());
  private grade?:SpellGrade;
  private readonly packedDepth = new RenderTarget(1,1,{count:2,depthTexture:new DepthTexture(1,1),magFilter:NearestFilter,minFilter:NearestFilter});
  softDepthTexture(family:string){return family==='shots2'?this.packedDepth.textures[1]:this.packedDepth.depthTexture!;}
  private readonly pack = depthPacker(this.worldTarget.depthTexture!);
  private multisamplePack?:ReturnType<typeof depthPacker>;
  spellSamples=0;
  readonly graphics: {shadows?:boolean;postEffects?:boolean;edgeAA?:'auto'|'off'|'fxaa'} = {};
  private depthReady = false;
  private readonly size = new Vector2();
  private glow?: ReturnType<typeof bloom>;
  private readonly owned = new Set<Material>();
  private sceneMaterials = new WeakMap<Material,Material | undefined>();
  private readonly releaseMaterials = new Set<()=>void>();
  private readonly spellMaterials = new WeakMap<Material,Material | undefined>();
  private readonly releaseSpellMaterials = new Set<()=>void>();
  private pmrem?:PMREMGenerator;
  private warmQueue:Promise<unknown>=Promise.resolve();
  get maxTextureSize() { return this.device.limits.maxTextureDimension2D; }
  readonly loadSourcePrograms=loadSourcePrograms;

  waitForSubmittedWork() { return this.device.queue.onSubmittedWorkDone(); }

  constructor(readonly renderer: WebGPURenderer, private readonly device: GPUDevice) {
    this.hidden.visible = false;
    this.cueScene.matrixWorldAutoUpdate=false;
    const linear=this.packedDepth.textures[1];
    linear.format=RedFormat;
    linear.type=HalfFloatType;
    linear.minFilter=linear.magFilter=LinearFilter;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.info.autoReset = false;
    const base = texture(this.before.texture);
    const result = texture(this.after.texture);
    const material = this.composite.material as NodeMaterial;
    material.fragmentNode = vec4(base.rgb.add(result.rgb.sub(base.rgb).mul(this.tint)),base.a);
    material.depthWrite = material.depthTest = material.toneMapped = false;

  }

  bindParticles(source: ShaderMaterial) {
    const material = particleMaterial(source);
    this.particles.set(source, material);
    this.owned.add(material);
  }

  private packFor(target:RenderTarget,camera?:PerspectiveCamera){
    const pack=target.samples>1 ? this.multisamplePack??=depthPacker(target.depthTexture!) : this.pack;
    pack.input.value=pack.raw.value=target.depthTexture!;
    if(camera){pack.near.value=camera.near;pack.far.value=camera.far;}
    return pack.mesh;
  }

  async prepareSpellPasses(target:RenderTarget=this.worldTarget) {
    const r=this.renderer,previous=r.getRenderTarget();
    try {
      this.grade??=await SpellGrade.prepare(this.device);
      this.initTarget(this.before);
      this.initTarget(this.after);
      r.setRenderTarget(target);
      await r.compileAsync(this.composite,this.composite.camera);
      r.setRenderTarget(this.packedDepth);
      const pack=this.packFor(target);
      await r.compileAsync(pack,pack.camera);
    } finally {r.setRenderTarget(previous);}
  }

  bind(strength: number) {
    this.unbind();
    const color = texture(this.world.texture);
    this.glow = bloom(color,strength,.4,1);
    this.pipeline = new RenderPipeline(this.renderer,color.add(this.glow));
    this.output=dungeonOutput(this.pipeline,color,texture(this.world.depthTexture!),this.glow,this.graphics);
  }
  setBloom(strength: number) {
    if (this.glow) this.glow.strength.value = strength;
  }

  private material(source:Material,object:Mesh,spell=false) {
    const native = this.particles.get(source);
    if (native) return native;
    const cache=spell?this.spellMaterials:this.sceneMaterials;
    const disposers=spell?this.releaseSpellMaterials:this.releaseMaterials;
    if(!cache.has(source)){
      const mapped=source.userData.cragsTerrain ? cragsTerrainMaterial(source,!!this.surfaces) :
        source.userData.steppe ? steppeMaterial(source,!!this.surfaces) : greywolfMaterial(source,object,
          source.userData.paintedActor ? this.paintedFinish : !!this.surfaces,this.grain) ?? combatMaterial(source,object);
      cache.set(source,mapped);
      if(mapped){
        if(this.surfaces && !spell && !source.transparent && mapped.fragmentNode)surfaceFragment(mapped);
        // The mapped nave material must retain the floor's baked damp and contact tint.
        if(source.userData.masonryWear)mapped.vertexColors=true;
        if(source.userData.valeInterior)finishValeStone(source,mapped);
        const release=()=>{
          mapped.dispose();
          cache.delete(source);
          disposers.delete(release);
          source.removeEventListener('dispose',release);
        };
        source.addEventListener('dispose',release);
        disposers.add(release);
      }
    }
    const mapped=cache.get(source);
    if(mapped){
      syncPipelineState(mapped,source);
      if(spell){
        mapped.depthWrite=false;
        // These flares disable testing to see through the donor's own column.
        // Our spell pass writes no depth, so testing here only clips them at world geometry.
        if(source.name==='RendStar' || source.name==='RendHalo')mapped.depthTest=true;
      }
      return mapped;
    }
    if (!(source as ShaderMaterial).isShaderMaterial) return source;
    this.pendingMaterials.add(source.name || source.type);
    return this.hidden;
  }

  // Existing controllers update the original material's uniform boxes every tick.
  // Substitute draw materials only while building/submitting the native render list.
  private submit<T>(scene: Scene, fn: () => T, holdUntilCompiled=false, spell=false, deferCues=false, camera?:PerspectiveCamera) {
    const restore: [Mesh, Mesh['material']][] = [];
    const geometries:[Mesh,Mesh['geometry']][]=[];
    const proxies:Mesh[]=[];
    const release=()=>{
      for(const proxy of proxies)proxy.removeFromParent();
      for(const [mesh,source] of restore)mesh.material=source;
      for(const [mesh,geometry] of geometries)mesh.geometry=geometry;
    };
    let deferred=false;
    try {
      scene.traverseVisible(object => {
        prepareSceneObject(this.renderer,object,!!camera);
        const mesh = object as Mesh;
        if(!spell)motionSkin(mesh,!!this.surfaces);
        const source = mesh.material;
        if (!source) return;
        if(deferCues && mesh.userData.afterSourceSpells){
          // Borrow the original meshes so instancing, terrain geometry and world matrices match
          // the world pass. The owner keeps its parent and updates the transforms as usual.
          if((mesh.geometry as {instanceCount?:number}).instanceCount!==0)this.cueScene.children.push(mesh);
          restore.push([mesh,source]);
          mesh.material=this.hidden;
          return;
        }
        const instanceDraw = spell && this.spellInstanceDraws.acquire(mesh);
        if (instanceDraw) {
          object.add(instanceDraw);
          proxies.push(instanceDraw);
          restore.push([mesh, source]);
          mesh.material = this.hidden;
          return;
        }
        if('isPoints' in object && !Array.isArray(source) && (source as ShaderMaterial).vertexShader?.includes('gl_PointSize')){
          const material=this.material(source,mesh,spell);
          if(material!==this.hidden){
            const proxy=pointSpriteMesh(object,material);
            object.add(proxy);proxies.push(proxy);
            restore.push([mesh,source]);mesh.material=this.hidden;
            return;
          }
        }
        if(mesh.geometry?.isBufferGeometry){
          const geometry=this.surfaces && mesh.userData.earthTile ? mesh.userData.earthTile(camera?.position) : particleGeometry(mesh.geometry);
          if(geometry!==mesh.geometry){geometries.push([mesh,mesh.geometry]);mesh.geometry=geometry;}
        }
        const materials = Array.isArray(source) ? source.map(m=>this.material(m,mesh,spell)) : this.material(source,mesh,spell);
        if(this.surfaces && !spell && mesh.userData.afterSourceSpells){
          const edge=warningEdge(mesh,source,materials);
          if(edge){mesh.add(edge);proxies.push(edge);}
        }
        if (materials === source) return;
        restore.push([mesh,source]);
        mesh.material = materials;
      });
      const result=fn();
      if(holdUntilCompiled && result instanceof Promise){
        // r185 revisits object.geometry after awaiting node builds. This scene
        // contains only the sampled spell and may stay adapted until linking finishes.
        deferred=true;
        return result.finally(release) as T;
      }
      return result;
    } finally {
      if(!deferred)release();
    }
  }
  async prepare(scene: Scene, camera: PerspectiveCamera, samples:readonly Object3D[] = [],scenePass?:RenderTarget) {
    if(this.grainReady)await this.grainReady;
    if(!scenePass)this.syncShadows(scene);
    const target = scenePass??this.world;
    if(!scenePass)this.resizeTarget(target);
    // A 1x1 program sample doesn't reserve the copy or packed-depth attachments.
    // Limit speculative allocation (RGBA16F + RGBA8 + R16F + depth) to 64 MiB.
    if(this.surfaces && this.shaftFrame.quality==='high' && target.width*target.height*18<=64*1024*1024){
      this.resizeTarget(this.before,target);
      this.packedDepth.setSize(target.width,target.height);
      this.initTarget(this.packedDepth);
    }
    const previous = this.renderer.getRenderTarget();
    const warm=new Group();
    const hiddenSamples:Mesh[]=[];
    for(const root of samples)root.traverse(object=>{
      const mesh=object as Mesh;
      const points='isPoints' in object && (mesh.material as ShaderMaterial)?.vertexShader?.includes('gl_PointSize');
      if((!mesh.isMesh && !points && !('isSprite' in object)) || !mesh.material || Array.isArray(mesh.material))return;
      const material=this.material(mesh.material,mesh);
      // Detached timeline surfaces already use native materials. Their first
      // cast still needs a pipeline even when there is no shader conversion.
      if(material===this.hidden)return;
      // Bind detached timeline surfaces themselves: cloning primes the pipeline
      // but leaves the object-specific uniform buffers cold until contact.
      if(mesh.isMesh && !mesh.parent && !mesh.frustumCulled && !mesh.children.length && mesh.layers.test(camera.layers)){
        if(!mesh.visible){hiddenSamples.push(mesh);mesh.visible=true;}
        warm.add(mesh);
        return;
      }
      const proxy=points ? pointSpriteMesh(object,material) : mesh.clone(false);
      proxy.material=material;
      proxy.visible=true;
      proxy.frustumCulled=false;
      proxy.layers.mask=camera.layers.mask;
      warm.add(proxy);
      if(this.surfaces){
        const edge=warningEdge(proxy,mesh.material,material,true);
        if(edge)warm.add(edge);
      }
    });
    let ready;
    const offscreenSurfaces:Mesh[]=[];
    try {
      // r185 builds the compile list from the camera frustum. Include the
      // donor's textured architecture and scenery marked for first-use stalls.
      scene.traverseVisible(object=>{
        const mesh=object as Mesh;
        if(!mesh.isMesh || !mesh.frustumCulled)return;
        const surfaces=Array.isArray(mesh.material)?mesh.material:[mesh.material];
        if(mesh.userData.prewarmOnEntry || surfaces.some(material=>material.userData.gw?.uniforms?.gwT0 && material.userData.gw.uniforms.gwT1)){
          offscreenSurfaces.push(mesh);
          mesh.frustumCulled=false;
        }
      });
      scene.add(warm);
      this.renderer.setRenderTarget(target);
      const r=this.renderer, compile=()=>this.submit(scene,()=>r.compileAsync(scene,camera));
      if(!scenePass && this.surfaces){
        const original=r.getMRT(), transparent=r.transparent, opaque=r.opaque;
        const textures=target.textures;
        r.setMRT(this.surfaces.graph);r.transparent=false;
        // Match draw(): transparent hits, labels and emitters use beauty alone.
        // r185 consults the live MRT and target after yielding between programs.
        try {
          await compile();
          r.setMRT(null);target.textures=this.surfaces.beauty;
          r.opaque=false;r.transparent=transparent;
          await compile();
        } finally {
          target.textures=textures;r.setMRT(original);r.transparent=transparent;r.opaque=opaque;
        }
      } else ready=compile();
    } finally {
      for(const mesh of offscreenSurfaces)mesh.frustumCulled=true;
      warm.removeFromParent();
      for(const mesh of hiddenSamples)if(mesh.parent===warm)mesh.visible=false;
      warm.clear();
      this.renderer.setRenderTarget(previous);
    }
    await ready;
  }
  private resizeTarget(target:RenderTarget,source?:RenderTarget) {
    if(source)this.size.set(source.width,source.height);else this.renderer.getDrawingBufferSize(this.size);
    if(target===this.worldTarget && this.surfaces)this.size.multiplyScalar(this.internalScale).round();
    this.size.set(Math.max(1,this.size.x), Math.max(1,this.size.y));
    if(target.width===this.size.x && target.height===this.size.y)return;
    target.setSize(this.size.x,this.size.y);
    if(target===this.before || target===this.after)this.initTarget(target);
  }
  private initTarget(target:RenderTarget) {
    // Register copy-only attachments with the r185 backend so resize releases the old GPU allocation.
    (this.renderer as WebGPURenderer & {initRenderTarget(target:RenderTarget):void}).initRenderTarget(target);
  }
  spellDepth(camera:PerspectiveCamera) {
    if(!this.depthReady){
      const r=this.renderer,previous=r.getRenderTarget();
      try {
        this.packedDepth.setSize(this.world.width,this.world.height);
        r.setRenderTarget(this.packedDepth);
        this.packFor(this.world,camera).render(r);
        this.depthReady=true;
      } finally {r.setRenderTarget(previous);}
    }
    return this.packedDepth.texture;
  }
  /** Runs inside the world target. Both source and grading draw after opaque depth is stored. */
  spell(draw:()=>void,tint?:Color,gain=1) {
    const r=this.renderer;
    this.resizeTarget(this.before,this.world);
    r.copyTextureToTexture(this.world.texture,this.before.texture);
    const clear=r.autoClear;
    try {
      r.autoClear=false;
      draw();
      r.setRenderTarget(this.world);
      this.tint.value.setRGB(1,1,1);
      if(tint)this.tint.value.copy(tint);
      this.tint.value.multiplyScalar(.2*gain);
      const color=this.tint.value;
      const backend=r.backend as typeof r.backend & {get(texture:Texture):{texture:GPUTexture}};
      const target=backend.get(this.world.texture).texture;
      const viewport=this.world.viewport;
      const fullFrame=viewport.x===0 && viewport.y===0 && viewport.z===target.width && viewport.w===target.height;
      if(this.grade && !this.world.samples && target.format==='rgba16float' && target.depthOrArrayLayers===1 &&
          target.mipLevelCount===1 && fullFrame && !this.world.scissorTest && !r.getScissorTest() &&
          Math.min(color.r,color.g,color.b)>=0 && Math.max(color.r,color.g,color.b)<=1){
        this.grade.draw(backend.get(this.before.texture).texture,target,color);
        r.info.update(this.composite,3,1);
      }else{
        this.resizeTarget(this.after,this.world);
        r.copyTextureToTexture(this.world.texture,this.after.texture);
        this.composite.render(r);
      }
    } finally {r.autoClear=clear;r.setRenderTarget(this.world);}
  }
  private drawCues(camera:PerspectiveCamera) {
    if(!this.cueScene.children.length)return;
    const r=this.renderer,clear=r.autoClear;
    try{
      r.autoClear=false;
      this.submit(this.cueScene,()=>r.render(this.cueScene,camera));
    }finally{r.autoClear=clear;}
  }

  draw(scene: Scene,camera:PerspectiveCamera,effects:()=>void) {
    if (!this.pipeline) return;
    const r=this.renderer, previous=r.getRenderTarget();
    this.resizeTarget(this.world);
    const surfaces=this.surfaces, original=r.getMRT(), opaque=r.opaque, transparent=r.transparent, clear=r.autoClear;
    const background=scene.background, attachments=this.world.textures;
    const projection=camera.projectionMatrix.elements,x=projection[8],y=projection[9];
    try {
      this.jitter?.(this,camera);
      this.syncShadows(scene);
      this.shadows?.update(camera);
      r.setRenderTarget(this.world);
      this.submit(scene,()=>{
        if(surfaces){
          r.setMRT(surfaces.graph);
          r.transparent=false;
          r.render(scene,camera);
          surfaces.advance(camera);
          r.setMRT(null);
          // r185 retains the attachment array while spell programs link asynchronously.
          // Restoring the MRT must not grow their single-output render context.
          this.world.textures=surfaces.beauty;
          // A color background forces a clear even with autoClear disabled.
          scene.background=null;
          r.transparent=transparent;r.opaque=false;r.autoClear=false;
        }
        r.render(scene,camera);
      },false,false,this.hasVisibleSpells?.()!==false,camera);
      r.opaque=opaque;r.autoClear=clear;
      this.depthReady=false;
      effects();
      this.drawCues(camera);
    } finally {
      if(this.jitter){
        projection[8]=x;projection[9]=y;
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      }
      this.shadows?.restore();
      if(surfaces){
        scene.background=background;
        this.world.textures=attachments;
        r.setMRT(original);r.opaque=opaque;r.transparent=transparent;r.autoClear=clear;
      }
      this.cueScene.children.length=0;r.setRenderTarget(previous);
    }
    this.output?.update(this.shaftSun,camera,this.shaftFrame);
    this.pipeline.render();
  }
  drawHeight(scene:Scene,camera:Camera,target:RenderTarget) {
    const previous=this.renderer.getRenderTarget();
    try {
      this.renderer.setRenderTarget(target);
      this.submit(scene,()=>this.renderer.render(scene,camera));
    } finally {this.renderer.setRenderTarget(previous);}
  }
  /** Continue an authored scene pass, retaining its HDR color and opaque depth.
   * Keep the town-only wetness and motion attachments out of combat pipelines. */
  drawOverlay(target:RenderTarget, sceneMRT:ReturnType<WebGPURenderer['getMRT']>, scene:Scene, camera:PerspectiveCamera, effects:()=>void,afterOpaque?:()=>void) {
    const r=this.renderer, previous=r.getRenderTarget(), mrt=r.getMRT();
    const clear=r.autoClear, background=scene.background;
    const opaque=r.opaque,transparent=r.transparent;
    const full=target.textures,pass=this.stageSource;
    const opaqueMRT=pass?.graph??sceneMRT;
    this.sceneTarget=target;
    try {
      r.setRenderTarget(target);
      r.autoClear=false;
      scene.background=null;
      this.submit(scene,()=>{
        if(opaqueMRT || afterOpaque){
          // Opaque actors replace the street's wetness and velocity at the pixels they cover.
          r.setMRT(opaqueMRT);
          r.transparent=false;
          r.render(scene,camera);
          r.transparent=transparent;
        }
        target.textures=pass?.beauty??[target.texture];
        r.setMRT(null);
        afterOpaque?.();
        if(opaqueMRT || afterOpaque)r.opaque=false;
        r.render(scene,camera);
      },false,false,this.hasVisibleSpells?.()!==false,camera);
      r.opaque=opaque;
      this.depthReady=false;
      effects();
      this.drawCues(camera);
    } finally {
      this.cueScene.children.length=0;
      this.sceneTarget=undefined;
      this.depthReady=false;
      target.textures=full;
      scene.background=background;
      r.autoClear=clear;
      r.opaque=opaque;
      r.transparent=transparent;
      r.setRenderTarget(previous);
      r.setMRT(mrt);
    }
  }
  compileSource(scene:Scene,camera:Camera,lights:Scene) {
    return this.submit(scene,()=>this.renderer.compileAsync(scene,camera,lights),true,true);
  }
  enqueueWarm<T>(work:()=>Promise<T>):Promise<T> {
    const next=this.warmQueue.then(work);
    this.warmQueue=next.catch(()=>undefined);
    return next;
  }
  drawSource(scene:Scene,camera:Camera) {
    this.submit(scene,()=>this.renderer.render(scene,camera),false,true);
  }
  environment(scene:Scene,size:number) {
    const generator=this.pmrem??=new PMREMGenerator(this.renderer);
    return this.submit(scene,()=>generator.fromScene(scene,0,.1,100,{size}));
  }
  unbind() {
    this.setGrain();
    this.syncShadows();
    this.setSurfaces(false);
    this.multisamplePack?.material.dispose();
    this.multisamplePack=undefined;
    this.pack.input.value=this.pack.raw.value=this.worldTarget.depthTexture!;
    for(const release of this.releaseMaterials)release();
    this.sceneMaterials=new WeakMap();
    this.output?.dispose();
    this.output=undefined;
    this.shaftSun=undefined;
    this.pipeline?.dispose();
    this.glow?.dispose();
    this.pipeline = this.glow = undefined;
    this.pendingMaterials.clear();
  }
  dispose() {
    this.unbind();
    for(const release of this.releaseSpellMaterials)release();
    for (const material of this.owned) material.dispose();
    this.owned.clear();
    this.spellInstanceDraws.dispose();
    this.hidden.dispose();
    this.pmrem?.dispose();
    this.world.dispose();
    this.packedDepth.dispose();
    this.pack.material.dispose();
    this.before.dispose();
    this.after.dispose();
    (this.composite.material as Material).dispose();
    this.renderer.dispose();
    this.device.destroy();
  }
}

export async function openNativeFrame(canvas: HTMLCanvasElement, onClaim?: () => void) {
  const options: GPURequestAdapterOptions | undefined = navigator.userAgent.includes('Windows')
    ? undefined : {powerPreference:'high-performance'};
  const adapter = await navigator.gpu?.requestAdapter(options);
  if (!adapter) throw new Error('No WebGPU adapter available');
  const device = await adapter.requestDevice({requiredFeatures:[...adapter.features] as GPUFeatureName[]});
  let initialized: WebGPURenderer | undefined;
  let frame: NativeFrame | undefined;
  try {
    // A collapsed canvas or fractional device scale can leave its backing store empty.
    if (!canvas.width) canvas.width = 1;
    if (!canvas.height) canvas.height = 1;
    const context = canvas.getContext('webgpu');
    if (!context) throw new Error('WebGPU canvas unavailable');
    onClaim?.();
    const renderer = new WebGPURenderer({canvas,context,device,antialias:false,alpha:true});
    await renderer.init();
    initialized = renderer;
    if (!('isWebGPUBackend' in renderer.backend)) throw new Error('Native WebGPU backend unavailable');
    renderer.setClearColor(new Color(0x050507),1);
    frame=new NativeFrame(renderer,device);
    await frame.prepareSpellPasses();
    canvas.dataset.renderer = 'webgpu';
    return frame;
  } catch(error) {
    if (frame) frame.dispose();
    else {
      try { initialized?.dispose(); } finally { device.destroy(); }
    }
    throw error;
  }
}
