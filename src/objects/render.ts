import * as THREE from 'three';
import { fxObject, sourceDuration, transformAt, type FxObject, type Emitter } from './catalog';
import type { AxisClip, SkillAxis } from '../timeline/axis';
import { sampleCurve } from './curve';
import { sampleChannel } from '../timeline/automation';
import {compileModule} from './particleGraph';
import {evaluateStack} from './emitterStack';
import { EffectMasks, isPigment, particleMask } from '../view/vfx/materialMasks';
import type { GroundFn } from '../view/ground';
export type Leaf = {
  instanceStart?: number;
  emissionEnd?:number;
  clip: AxisClip;
  nodes: { fx: FxObject; origin: number; rate: number }[];
  emitter?: Emitter;
};
export function impactClip(asset: string): AxisClip {
  return {
    key: 'impact', kind: 'fx', asset, trigger: 'release', at: 0, duration: sourceDuration(asset),
    anchor: 'ground', offset: [0,.05,0], yaw: 0, scale: 1, speed: 1, trim: 0, blend: 0,
  };
}
/** A replaced source spell plays the authored layers under its catalogue ID. */
export function authoredSourceClip(axis: SkillAxis): AxisClip | undefined {
  const source = axis.source;
  if (!source || axis.sourceGain === 0) return;
  const asset = source.family + '/' + source.key;
  if (!fxObject(asset)) return;
  return {
    key:'native-source', kind:'fx', asset, trigger:'release', at:0, duration:sourceDuration(asset),
    trim:0, speed:1, scale:1, yaw:0, offset:[0,0,0], blend:0,
    anchor:source.placement === 'ground' || source.placement === 'target' ? 'ground' : 'caster',
  };
}
/** Intersect child playback windows with the parent trim and convert back into cast seconds. */
export function expandFx(clip: AxisClip, resolve = fxObject): Leaf[] {
  const out: Leaf[] = [];
  function visit(c: AxisClip, nodes: Leaf['nodes'], seen: Set<string>, raw = false, emitter?: Emitter,emissionEnd?:number) {
    const fx = raw ? undefined : resolve(c.asset);
    if (!fx || emitter) {
      out.push({ clip: c, nodes, emitter, instanceStart: clip.at,emissionEnd });
      return;
    }
    if (seen.has(fx.id) || fx.duration <= 0) return;
    const path = new Set(seen).add(fx.id),
      end = c.trim + c.duration * c.speed;
    const first = fx.loop ? Math.floor(c.trim / fx.duration) : 0,
      last = fx.loop ? Math.ceil(end / fx.duration) : 1;
    for (let cycle = first; cycle < last; cycle++)
      for (const l of fx.layers) {
        if(l.muted)continue;
        const attribute=(id?:string)=>id?(c.attributes?.[id]??fx.attributes?.find(p=>p.id===id)?.value):undefined;
        if(attribute(l.enabledParameter)===false)continue;
        const emitter=l.emitter && {...l.emitter};
        if(emitter){
          const color=attribute(l.colorParameter),velocity=attribute(l.velocityParameter);
          if(typeof color==='string')emitter.curve=emitter.curve.map(k=>({...k,color}));
          if(Array.isArray(velocity))emitter.velocity=velocity;
        }
        if(emitter?.modules){
          const params=Object.fromEntries((fx.parameters??[]).map(p=>[p.id,Math.max(p.min,Math.min(p.max,c.parameters?.[p.id]??p.value))]));
          emitter.envelopes={...emitter.envelopes};
          for(const [field,id] of Object.entries(emitter.modules)){
            const module=fx.modules?.find(m=>m.id===id);if(!module)continue;
            const sample=compileModule(module,params);
            emitter.envelopes[field as 'size'|'alpha'|'speed']=Array.from({length:61},(_,i)=>({x:i/60,y:Math.max(0,sample(i/60))}));
          }
        }
        if(emitter)for(const [field,id] of Object.entries(emitter.bindings??{})){
          const p=fx.parameters?.find(p=>p.id===id);
          if(p)emitter[field as keyof NonNullable<Emitter['bindings']>]=Math.max(p.min,Math.min(p.max,c.parameters?.[id]??p.value));
        }
        const begin = cycle * fx.duration + l.at;
        const left = Math.max(c.trim, begin),
          right = Math.min(end, begin + l.duration + (emitter?.life ?? 0)/l.speed);
        if (right <= left) continue;
        const origin = c.at + (cycle * fx.duration - c.trim) / c.speed;
        visit(
          {
            ...c,
            asset: l.asset.replace(/^native:/, ''),
            at: c.at + (left - c.trim) / c.speed,
            duration: (right - left) / c.speed,
            trim: l.trim + (left - begin) * l.speed,
            speed: c.speed * l.speed,
          },
          [...nodes, { fx, origin, rate: c.speed }],
          path,
          l.asset.startsWith('native:'),
          emitter && evaluateStack(emitter),
          emitter?l.trim+l.duration*l.speed:undefined,
        );
      }
  }
  visit(clip, [], new Set());
  return out;
}
export function placeLeaf(leaf: Leaf, age: number, g: THREE.Object3D) {
  const c = leaf.clip, at = c.at + age - (leaf.instanceStart ?? c.at);
  g.scale.multiplyScalar(Math.max(0, sampleChannel(c,'scale',at)));
  if (c.pitch || c.curves?.pitch) g.rotateX(sampleChannel(c,'pitch',at)*Math.PI/180);
  if (c.roll || c.curves?.roll) g.rotateZ(sampleChannel(c,'roll',at)*Math.PI/180);
  for (const n of leaf.nodes) {
    const time=(leaf.clip.at+age-n.origin)*n.rate;
    const f = transformAt(n.fx.frames,time);
    const v = new THREE.Vector3(...f.position).multiply(g.scale).applyQuaternion(g.quaternion);
    g.position.add(v);
    g.rotateY((f.rotation[1] * Math.PI) / 180);
    g.rotateX((f.rotation[0] * Math.PI) / 180);
    g.rotateZ((f.rotation[2] * Math.PI) / 180);
    g.scale.multiplyScalar(f.scale*(n.fx.envelopes?.scale?Math.max(0,sampleCurve(n.fx.envelopes.scale,time)):1));
  }
}
export function envelopeGain(leaf:Leaf,age:number){
  const c = leaf.clip, at = c.at + age - (leaf.instanceStart ?? c.at);
  let gain = Math.max(0,sampleChannel(c,'gain',at)) * Math.min(1,Math.max(0,sampleChannel(c,'opacity',at)));
  for(const n of leaf.nodes)if(n.fx.envelopes?.gain)gain*=Math.max(0,sampleCurve(n.fx.envelopes.gain,(leaf.clip.at+age-n.origin)*n.rate));
  return gain;
}
function noise(i: number) {
  const a = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return a - Math.floor(a);
}
const textures = new Map<string, THREE.Texture>();
export function emitterPoints(count: number, texture: THREE.Texture | null = null) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3),3));
  g.setAttribute('shade', new THREE.BufferAttribute(new Float32Array(count * 4),4));
  g.setAttribute('diameter', new THREE.BufferAttribute(new Float32Array(count),1));
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { map: { value: texture }, textured: { value: Number(!!texture) } },
    vertexShader: `attribute vec4 shade;attribute float diameter;varying vec4 v;void main(){v=shade;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(diameter*length(modelMatrix[0].xyz)*420./max(.1,-p.z),1.,160.);}`,
    fragmentShader: `varying vec4 v;uniform sampler2D map;uniform float textured;void main(){float a=1.-smoothstep(.1,.5,length(gl_PointCoord-.5));gl_FragColor=v*(textured>.5?texture2D(map,gl_PointCoord):vec4(1.,1.,1.,a));}`,
  });
  const points = new THREE.Points(g,m);
  points.frustumCulled = false;
  return points;
}
const particleCount = (e: Emitter) => Math.min(8192, Math.ceil(e.rate * e.life) + e.burst + 1);

export class AuthoredParticles {
  readonly group = new THREE.Group();
  private mesh: THREE.Points;
  private pos: THREE.BufferAttribute;
  private colors: THREE.BufferAttribute;
  private sizes: THREE.BufferAttribute;
  private color = new THREE.Color();
  private readonly palette: THREE.Color[] = [];
  private count: number;
  private readonly local = new THREE.Vector3();
  private readonly pigment: boolean;
  constructor(
    private e: Emitter,
    private seed: number,
    masks: EffectMasks,
  ) {
    this.count = particleCount(e);
    const mask = particleMask(e.texture);
    this.pigment = !!mask && isPigment(mask);
    if (!mask && e.texture && !textures.has(e.texture))
      textures.set(e.texture, new THREE.TextureLoader().load(e.texture));
    const points = emitterPoints(this.count, mask ? masks.get(mask) : textures.get(e.texture) ?? null);
    if (this.pigment) points.material.blending = THREE.NormalBlending;
    this.mesh = points;
    this.pos = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    this.colors = this.mesh.geometry.attributes.shade as THREE.BufferAttribute;
    this.sizes = this.mesh.geometry.attributes.diameter as THREE.BufferAttribute;
    this.group.add(this.mesh);
    this.restart(e, seed);
  }
  restart(e: Emitter, seed: number) {
    // The native material captures its mask and the quad proxy owns fixed-size attributes.
    if (this.e.texture !== e.texture || this.count !== particleCount(e)) return false;
    this.e = e;
    this.seed = seed;
    this.mesh.geometry.setDrawRange(0, 0);
    for (let i=0; i<e.curve.length; i++) (this.palette[i] ??= new THREE.Color()).set(e.curve[i].color);
    return true;
  }
  draw(t: number, stop: number, tint: THREE.Color, gain: number, floor: GroundFn, bounce: THREE.Color) {
    // Anchor and leaf transforms use dungeon coordinates. The scene may translate the
    // entire dungeon into donor coordinates at draw time; its floor lookup does not.
    this.group.updateMatrix();
    const scale = Math.max(Math.abs(this.group.scale.x), Math.abs(this.group.scale.y), Math.abs(this.group.scale.z));
    const e = this.e;
    let used = 0;
    const last = e.burst + Math.floor(Math.min(t, stop) * e.rate);
    const first = Math.max(0, e.burst + Math.floor((t - e.life) * e.rate));
    const emit = (id: number, born: number) => {
      const age = t - born;
      if (age < 0 || age >= e.life || used >= this.count) return;
      const f = age / e.life;
      let k = 0;
      while (k + 1 < e.curve.length && e.curve[k + 1].t <= f) k++;
      const a = e.curve[k],
        b = e.curve[k + 1] ?? a,
        ratio = Math.max(0, Math.min(1, (f - a.t) / (b.t - a.t || 1)));
      this.color.copy(this.palette[k]).lerp(this.palette[b === a ? k : k+1], ratio).multiply(tint);
      const n = id * 3 + this.seed;
      const travel = age*(e.envelopes?.speed?sampleCurve(e.envelopes.speed,f):1);
      this.local.set(
        (e.velocity[0] + (noise(n) - 0.5) * e.spread) * travel,
        (e.velocity[1] + (noise(n + 1) - 0.5) * e.spread) * travel + (e.gravity * age * age) / 2,
        (e.velocity[2] + (noise(n + 2) - 0.5) * e.spread) * travel,
      );
      this.pos.setXYZ(used, this.local.x, this.local.y, this.local.z);
      this.local.applyMatrix4(this.group.matrix);
      const size = e.envelopes?.size ? sampleCurve(e.envelopes.size,f) : a.size + (b.size-a.size)*ratio;
      const radius = Math.max(.014, size*scale*.54);
      const clearance = this.local.y-floor(this.local.x,this.local.z);
      const contact = THREE.MathUtils.smoothstep(clearance, -.12*radius, radius);
      if (this.pigment) this.color.multiply(bounce);
      this.colors.setXYZW(
        used,
        this.color.r,
        this.color.g,
        this.color.b,
        (e.envelopes?.alpha?sampleCurve(e.envelopes.alpha,f):a.alpha + (b.alpha - a.alpha) * ratio) * gain * contact,
      );
      this.sizes.setX(used++, size);
    };
    if (t < e.life) for (let i = 0; i < e.burst; i++) emit(i, 0);
    if (e.rate > 0) for (let i = Math.max(e.burst, first); i < last; i++) emit(i, (i - e.burst + 1) / e.rate);
    this.mesh.geometry.setDrawRange(0, used);
    this.pos.needsUpdate = this.colors.needsUpdate = this.sizes.needsUpdate = true;
  }
  dispose() {
    this.group.removeFromParent();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}
