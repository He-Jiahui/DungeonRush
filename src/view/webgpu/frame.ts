import { ACESFilmicToneMapping, Camera, Color, DepthTexture, Group, HalfFloatType, Material, Mesh, Object3D, PerspectiveCamera, RenderTarget, Scene, ShaderMaterial, Vector2 } from 'three';
import { type PostProcessing, WebGPURenderer, NodeMaterial, PMREMGenerator, QuadMesh } from 'three/webgpu';
import { texture, uniform, vec4 } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { particleMaterial } from './particles';
import { prepareSceneObject, RenderPipeline } from './sceneObjects';
import { greywolfMaterial } from './greywolf-materials';
import { combatMaterial, syncPipelineState } from './combat-materials';

/** The scene pass owns the HDR color and depth attachments. Transparent combat
 * draws run after opaque geometry on the same device, before grading the HDR result. */
export class NativeFrame {
  readonly particles = new WeakMap<Material, Material>();
  readonly pendingMaterials = new Set<string>();
  private readonly hidden = new Material();
  private pipeline?: PostProcessing;
  readonly world = new RenderTarget(1,1,{type:HalfFloatType,depthTexture:new DepthTexture(1,1),samples:0});
  private readonly before = new RenderTarget(1,1,{type:HalfFloatType,depthBuffer:false});
  private readonly after = this.before.clone();
  private readonly tint = uniform(new Color());
  private readonly composite = new QuadMesh(new NodeMaterial());
  private readonly size = new Vector2();
  private glow?: ReturnType<typeof bloom>;
  private readonly owned = new Set<Material>();
  private sceneMaterials = new WeakMap<Material,Material | undefined>();
  private readonly releaseMaterials = new Set<()=>void>();
  private pmrem?:PMREMGenerator;
  get maxTextureSize() { return this.device.limits.maxTextureDimension2D; }

  constructor(readonly renderer: WebGPURenderer, private readonly device: GPUDevice) {
    this.hidden.visible = false;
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

  bind(strength: number) {
    this.unbind();
    const color = texture(this.world.texture);
    this.glow = bloom(color,strength,.4,1);
    this.pipeline = new RenderPipeline(this.renderer,color.add(this.glow));
  }
  setBloom(strength: number) {
    if (this.glow) this.glow.strength.value = strength;
  }

  private material(source:Material,object:Mesh) {
    const native = this.particles.get(source);
    if (native) return native;
    if(!this.sceneMaterials.has(source)){
      const mapped=greywolfMaterial(source,object) ?? combatMaterial(source);
      this.sceneMaterials.set(source,mapped);
      if(mapped){
        const release=()=>{
          mapped.dispose();
          this.sceneMaterials.delete(source);
          this.releaseMaterials.delete(release);
          source.removeEventListener('dispose',release);
        };
        source.addEventListener('dispose',release);
        this.releaseMaterials.add(release);
      }
    }
    const mapped=this.sceneMaterials.get(source);
    if(mapped){
      syncPipelineState(mapped,source);
      return mapped;
    }
    if (!(source as ShaderMaterial).isShaderMaterial) return source;
    this.pendingMaterials.add(source.name || source.type);
    return this.hidden;
  }

  // Existing controllers update the original material's uniform boxes every tick.
  // Substitute draw materials only while building/submitting the native render list.
  private submit<T>(scene: Scene, fn: () => T) {
    const restore: [Mesh, Mesh['material']][] = [];
    try {
      scene.traverseVisible(object => {
        prepareSceneObject(this.renderer,object);
        const mesh = object as Mesh;
        const source = mesh.material;
        if (!source) return;
        const materials = Array.isArray(source) ? source.map(m=>this.material(m,mesh)) : this.material(source,mesh);
        if (materials === source) return;
        restore.push([mesh,source]);
        mesh.material = materials;
      });
      return fn();
    } finally {
      for (const [mesh,source] of restore) mesh.material = source;
    }
  }
  async prepare(scene: Scene, camera: PerspectiveCamera, samples:readonly Object3D[] = []) {
    const target = this.world;
    this.resizeTarget(target);
    const previous = this.renderer.getRenderTarget();
    const warm=new Group();
    for(const root of samples)root.traverse(object=>{
      const mesh=object as Mesh;
      if(!mesh.isMesh || !mesh.material || Array.isArray(mesh.material))return;
      const material=this.material(mesh.material,mesh);
      if(material===this.hidden || material===mesh.material)return;
      const proxy=mesh.clone(false);
      proxy.material=material;
      proxy.visible=true;
      proxy.frustumCulled=false;
      proxy.layers.mask=camera.layers.mask;
      warm.add(proxy);
    });
    let ready;
    try {
      scene.add(warm);
      this.renderer.setRenderTarget(target);
      ready = this.submit(scene,()=>this.renderer.compileAsync(scene,camera));
    } finally { warm.removeFromParent();this.renderer.setRenderTarget(previous); }
    await ready;
  }
  private resizeTarget(target:RenderTarget) {
    this.renderer.getDrawingBufferSize(this.size);
    target.setSize(this.size.x,this.size.y);
  }
  /** Runs inside the world target. Both source and grading draw after opaque depth is stored. */
  spell(draw:()=>void,tint?:Color,gain=1) {
    const r=this.renderer;
    this.resizeTarget(this.before);
    this.resizeTarget(this.after);
    r.copyTextureToTexture(this.world.texture,this.before.texture);
    const clear=r.autoClear;
    try {
      r.autoClear=false;
      draw();
      r.setRenderTarget(this.world);
      r.copyTextureToTexture(this.world.texture,this.after.texture);
      this.tint.value.setRGB(1,1,1);
      if(tint)this.tint.value.copy(tint);
      this.tint.value.multiplyScalar(.2*gain);
      this.composite.render(r);
    } finally {r.autoClear=clear;r.setRenderTarget(this.world);}
  }
  draw(scene: Scene,camera:PerspectiveCamera,effects:()=>void) {
    if (!this.pipeline) return;
    const r=this.renderer, previous=r.getRenderTarget();
    this.resizeTarget(this.world);
    try {
      r.setRenderTarget(this.world);
      this.submit(scene,()=>r.render(scene,camera));
      effects();
    } finally { r.setRenderTarget(previous); }
    this.pipeline.render();
  }
  drawHeight(scene:Scene,camera:Camera,target:RenderTarget) {
    const previous=this.renderer.getRenderTarget();
    try {
      this.renderer.setRenderTarget(target);
      this.submit(scene,()=>this.renderer.render(scene,camera));
    } finally {this.renderer.setRenderTarget(previous);}
  }
  environment(scene:Scene,size:number) {
    const generator=this.pmrem??=new PMREMGenerator(this.renderer);
    return this.submit(scene,()=>generator.fromScene(scene,0,.1,100,{size}));
  }
  unbind() {
    for(const release of this.releaseMaterials)release();
    this.sceneMaterials=new WeakMap();
    this.pipeline?.dispose();
    this.glow?.dispose();
    this.pipeline = this.glow = undefined;
    this.pendingMaterials.clear();
  }
  dispose() {
    this.unbind();
    for (const material of this.owned) material.dispose();
    this.owned.clear();
    this.hidden.dispose();
    this.pmrem?.dispose();
    this.world.dispose();
    this.before.dispose();
    this.after.dispose();
    (this.composite.material as Material).dispose();
    this.renderer.dispose();
    this.device.destroy();
  }
}

export async function openNativeFrame(canvas: HTMLCanvasElement) {
  const adapter = await navigator.gpu?.requestAdapter({powerPreference:'high-performance'});
  if (!adapter) throw new Error('No WebGPU adapter available');
  const context = canvas.getContext('webgpu');
  if (!context) throw new Error('WebGPU canvas unavailable');
  const device = await adapter.requestDevice({requiredFeatures:[...adapter.features] as GPUFeatureName[]});
  const renderer = new WebGPURenderer({canvas,context,device,antialias:false,alpha:true});
  try {
    await renderer.init();
    if (!('isWebGPUBackend' in renderer.backend)) throw new Error('Native WebGPU backend unavailable');
    renderer.setClearColor(new Color(0x050507),1);
    canvas.dataset.renderer = 'webgpu';
    return new NativeFrame(renderer,device);
  } catch(error) {
    device.destroy();
    throw error;
  }
}
