import { Group, Mesh, MeshBasicMaterial, Scene, ShaderMaterial, type Camera, type Object3D, type WebGLRenderer, type WebGLRenderTarget } from 'three';

interface PipelineBackend {
  isWebGPUBackend: boolean;
  createRenderPipeline(object: unknown, links?: Promise<void>[] | null): void;
}

interface TargetTextures {
  has(target: object): boolean;
  updateRenderTarget(target: object): void;
  updateTexture(texture: {name: string; isDepthTexture?: boolean; renderTarget?: object}, options?: unknown): void;
}

// r185 may bind shadow depth before drawing its first shadow pass. This also
// happens *after* compileAsync for the idle spell light on the first cast.
// Register both attachments together or the first draw replaces the GPUTexture
// while earlier bind groups still reference it. Scope this to one renderer.
export function prepareShadowTargets(renderer: object) {
  const textures = (renderer as {_textures?: TargetTextures})._textures;
  if (!textures) return;
  const update = textures.updateTexture;
  textures.updateTexture = (texture, options) => {
    if (texture.isDepthTexture && texture.name === 'ShadowDepthTexture' &&
        texture.renderTarget && !textures.has(texture.renderTarget)) {
      // updateRenderTarget registers the target before updating both attachments.
      return textures.updateRenderTarget(texture.renderTarget);
    }
    return update.call(textures, texture, options);
  };
}

/** Only inside NativeFrame.enqueueWarm, for one isolated compileAsync call.
 * The shipped r185 renderer waits after every render object. Let the backend
 * link up to eight independent pipelines before the next wait. Synchronous
 * draws still use Three's normal path, including during LAN and preview. */
export async function linkNativeBatch(renderer: object, compile: () => Promise<unknown>, onLinked?: (count: number) => void) {
  const backend = (renderer as {backend?: PipelineBackend})?.backend;
  if (!backend?.isWebGPUBackend || typeof backend.createRenderPipeline !== 'function') return compile();
  const create = backend.createRenderPipeline;
  const own = Object.hasOwn(backend, 'createRenderPipeline');
  const pending: Promise<void>[] = [];
  let linked = 0;
  const submit: PipelineBackend['createRenderPipeline'] = (object, links) => {
    if (!links) return create.call(backend, object, links);
    const start = pending.length;
    create.call(backend, object, pending);
    if (onLinked) {
      for (let i = start; i < pending.length; i++)
        pending[i] = pending[i].then(() => onLinked(++linked));
    }
    if (pending.length >= 8) links.push(...pending.splice(0));
  };
  backend.createRenderPipeline = submit;
  try {
    await compile();
  } finally {
    if (backend.createRenderPipeline === submit) {
      if (own) backend.createRenderPipeline = create;
      else Reflect.deleteProperty(backend, 'createRenderPipeline');
    }
    await Promise.all(pending);
  }
}

interface NativePipeline {
  usedTimes: number;
  vertexProgram?: {usedTimes: number};
  fragmentProgram?: {usedTimes: number};
}

// The shipped r185 renderer releases a pipeline and both shader stages when its
// last render object goes away. Keep one extra owner, with no scene resources.
interface NativePipelines {
  caches: Map<string, NativePipeline>;
  get(owner: object): {pipeline?: NativePipeline};
  delete(owner: object): void;
  backend: {get(pipeline: NativePipeline): {pipeline?: unknown; error?: boolean}};
}

export class NativeShaderCache {
  private readonly owners: object[] = [];
  private pipelines?: NativePipelines;

  /** Rotate after a successful entry draw. Drop old pins first so variants
   * unused by the new scene cannot be pinned again just by being cached. */
  remember(renderer: object) {
    this.clear();
    const pipelines = (renderer as {_pipelines?: NativePipelines})._pipelines;
    if (!(pipelines?.caches instanceof Map) || !pipelines.backend?.get || !pipelines.get || !pipelines.delete) return;
    this.pipelines = pipelines;
    // Prefer recent world and post passes over already resident spell samples.
    for (const pipeline of Array.from(pipelines.caches.values()).reverse()) {
      const {vertexProgram, fragmentProgram} = pipeline;
      if (!vertexProgram || !fragmentProgram || !(pipeline.usedTimes > 0)) continue;
      const linked = pipelines.backend.get(pipeline);
      if (!linked.pipeline || linked.error) continue;
      const owner = {};
      pipelines.get(owner).pipeline = pipeline;
      pipeline.usedTimes++;
      vertexProgram.usedTimes++;
      fragmentProgram.usedTimes++;
      this.owners.push(owner);
      if (this.owners.length === 256) break;
    }
  }

  clear() {
    // Use Three's normal release path, including shared-stage reference counts.
    for (const owner of this.owners) this.pipelines!.delete(owner);
    this.owners.length = 0;
    this.pipelines = undefined;
  }
}

/** One material holds each linked fullscreen variant across dungeon changes.
 * Pass uniforms and their textures remain owned by the active compositor. */
export class PostShaderCache {
  private readonly pins = new Map<string, ShaderMaterial>();
  // Compile this empty mesh with the world so Three registers the normal
  // material disposal listener. It never enters a render list.
  readonly world = new Mesh(undefined, new MeshBasicMaterial({fog: false}));

  rememberWorld(renderer: WebGLRenderer) {
    if (renderer.getContext().isContextLost()) return;
    const {programs} = renderer.properties.get(this.world.material) as {programs?: Map<string, unknown>};
    if (!programs) return;
    // r180 releases every program in the material's table on dispose. Only
    // pin built-in keys. Custom shader IDs expire with their source materials.
    for (const program of renderer.info.programs ?? []) {
      if (programs.size >= 96) break;
      if (!/^(physical|lambert|basic|depth|phong),/.test(program.cacheKey) ||
          !program.usedTimes || programs.has(program.cacheKey)) continue;
      programs.set(program.cacheKey, program);
      program.usedTimes++;
    }
  }

  readonly keep = (source: ShaderMaterial) => {
    const key = JSON.stringify([source.vertexShader, source.fragmentShader, source.defines, source.toneMapped, source.fog, source.blending]);
    let pin = this.pins.get(key);
    if (pin) this.pins.delete(key);
    else pin = new ShaderMaterial({
      vertexShader: source.vertexShader, fragmentShader: source.fragmentShader, defines: {...source.defines},
      toneMapped: source.toneMapped, fog: source.fog, blending: source.blending,
    });
    this.pins.set(key, pin);
    if (this.pins.size > 32) {
      const [oldest, material] = this.pins.entries().next().value!;
      material.dispose();
      this.pins.delete(oldest);
    }
    return pin;
  };

  clear() {
    this.world.material.dispose();
    this.world.geometry.dispose();
    for (const material of this.pins.values()) material.dispose();
    this.pins.clear();
  }
}

export interface ShaderPass {
  root: Object3D;
  detached?: readonly Object3D[];
  scene: Scene;
  camera: Camera;
  target: () => WebGLRenderTarget | null;
  layer?: number;
}

interface Program {
  usedTimes: number;
  isReady(): boolean;
  getUniforms(): unknown;
}

const yieldTask = (ms = 0) => new Promise<void>(resolve => setTimeout(resolve, ms));

/** Submit on the renderer that owns the programs. Three r180 uses
 * KHR_parallel_shader_compile in isReady() and reflects uniforms/attributes on first use. */
export async function warmShaderPasses(renderer: WebGLRenderer, passes: ShaderPass[], cancelled: () => boolean) {
  const gl = renderer.getContext();
  const stopped = () => cancelled() || gl.isContextLost();
  const programs = new Set<Program>();
  const submission = new Group();
  let slice = performance.now();
  for (const pass of passes) {
    // r180 scans the entire target scene for lights for every compile() call.
    // Preserve their identities and the target environment for all batches in this pass.
    const lighting = new Scene();
    lighting.environment = pass.scene.environment;
    lighting.environmentRotation.copy(pass.scene.environmentRotation);
    lighting.fog = pass.scene.fog;
    const lights: Object3D[] = [];
    pass.scene.traverseVisible(node => { if ('isLight' in node) lights.push(node); });
    lighting.traverseVisible = visit => lights.forEach(visit);
    const objects: Object3D[] = [];
    const seen = new Map<Mesh['material'], Set<string>>();
    const collect = (node: Object3D) => {
      const mesh = node as Mesh;
      if (!mesh.material || (pass.layer !== undefined && !node.layers.isEnabled(pass.layer))) return;
      // Geometry identity includes UV, tangent, vertex-colour and morph layouts.
      // Instances with per-instance colours/morphs and skinned/batched draws have distinct programs.
      if ('isInstancedMesh' in mesh || 'isBatchedMesh' in mesh) { objects.push(mesh); return; }
      const key = `${mesh.type}/${mesh.geometry.id}/${'isSkinnedMesh' in mesh}`;
      const variants = seen.get(mesh.material);
      if (variants?.has(key)) return;
      if (variants) variants.add(key);
      else seen.set(mesh.material, new Set([key]));
      objects.push(mesh);
    };
    pass.root.traverse(collect);
    for (const root of pass.detached ?? []) if (!root.parent) root.traverse(collect);
    for (let i = 0; i < objects.length; i += 64) {
      if (stopped()) return;
      const batch = objects.slice(i, i + 64);
      submission.traverse = visit => batch.forEach(visit);
      const previous = renderer.getRenderTarget(), mask = pass.camera.layers.mask;
      try {
        if (pass.layer !== undefined) pass.camera.layers.set(pass.layer);
        renderer.setRenderTarget(pass.target());
        for (const material of renderer.compile(submission, pass.camera, lighting)) {
          // Double-sided transparent and shared materials can own multiple programs.
          const props = renderer.properties.get(material) as { programs: Map<string, Program> };
          for (const program of props.programs.values()) programs.add(program);
        }
      } finally {
        pass.camera.layers.mask = mask;
        renderer.setRenderTarget(previous);
      }
      if (performance.now() - slice >= 6) {
        await yieldTask();
        slice = performance.now();
      }
    }
  }
  if (stopped()) return;
  gl.flush();
  while (programs.size) {
    if (stopped()) return;
    slice = performance.now();
    let progressed = false;
    for (const program of programs) {
      if (program.usedTimes === 0) {
        programs.delete(program); // A streamed or despawned mesh released its material while we yielded.
        continue;
      }
      if (!program.isReady()) continue;
      program.getUniforms();
      programs.delete(program);
      progressed = true;
      // Without KHR, isReady() is immediate and reflection may block on linking.
      if (performance.now() - slice >= 6) break;
    }
    if (programs.size) await yieldTask(progressed ? 0 : 10);
  }
}
