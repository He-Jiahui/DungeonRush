import { Group, ShaderMaterial, type Camera, type Mesh, type Object3D, type Scene, type WebGLRenderer, type WebGLRenderTarget } from 'three';

/** One material holds each linked fullscreen variant across dungeon changes.
 * Pass uniforms and their textures remain owned by the active compositor. */
export class PostShaderCache {
  private readonly pins = new Map<string, ShaderMaterial>();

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
    const objects: Object3D[] = [];
    const collect = (node: Object3D) => {
      // Hidden pools and off-camera actors keep their actual geometry and material variants.
      if ((node as Mesh).material && (pass.layer === undefined || node.layers.isEnabled(pass.layer))) objects.push(node);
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
        for (const material of renderer.compile(submission, pass.camera, pass.scene)) {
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
