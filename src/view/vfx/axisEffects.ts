import type {ClarityGovernor} from '../clarity';
import {PropagationLayer} from './propagationLayer';
import {EffectMasks} from './materialMasks';
import { AuthoredParticles, authoredSourceClip, emitterPoints, expandFx, impactClip, placeLeaf, type Leaf } from '../../objects/render';
import { fxObject } from '../../objects/catalog';
import {envelopeGain} from '../../objects/render';
import * as THREE from 'three';
import { axes, clipTrigger, liveClips, windupClipRate, type AxisClip } from '../../timeline/axis';
import { parts, spells } from '../../timeline/assets';
import { arcPool, beamPool, pillarPool, ringPool, shellPool, type MeshPool } from '../fxpools';
import type { FxDeps } from '../fx';
import type { SimEvent, WorldView, Vec2 } from '../../core/types';
import type { ReferenceCasts } from './referenceCasts';

interface Cue {
  leaf: Leaf;
  particles?: AuthoredParticles;
  tint: THREE.Color;
  gain: number;
  clip: AxisClip;
  id: string;
  actor: number;
  target?: number;
  shot?: number;
  cast?: number;
  point: Vec2;
  yaw: number;
  age: number;
  rate: number;
  launched: boolean;
  color: number;
}
export class AxisEffects {
  private readonly masks=new EffectMasks();
  private readonly bounce=new THREE.Color();
  private readonly groundTint=new THREE.Color();
  readonly emitterSample=emitterPoints(1,this.masks.get('glint'));
  private readonly pigmentSample=emitterPoints(1,this.masks.get('splinter'));
  private propagation:PropagationLayer;
  private cues: Cue[] = [];
  private pools?: Record<keyof typeof parts, MeshPool>;
  private restored?: WorldView['restoredCasts'];
  private readonly pos = new THREE.Vector3();
  constructor(
    private d: FxDeps,
    private source: ReferenceCasts,
    private floor: (x: number, z: number) => number,
    private clarity?:ClarityGovernor,
  ) {
    this.propagation=new PropagationLayer(d.parent,floor,d.camera?.camera);
    // Native pipelines include blend state. Warm the pigment and light draws at entry.
    this.pigmentSample.material.blending=THREE.NormalBlending;
    this.emitterSample.add(this.pigmentSample);
  }
  handle(e: SimEvent, w: WorldView, age = 0, only?: string, preview?: AxisClip[], resolve = fxObject) {
    if(e.type==='skillLink'||e.type==='skillWave'){this.propagation.handle(e,!!this.d.settings().reduceFlash);return;}
    if (e.type === 'objectFx') {
      const clip = impactClip(e.asset);
      this.handle(
        {
          type: 'abilityRelease',
          id: e.id,
          castId: e.castId,
          abilityId: e.abilityId,
          pos: e.point,
          aimPoint: e.point,
          yaw: e.yaw,
          feel: 'small',
        },
        w,
        age,
        undefined,
        [clip],
      );
      return;
    }
    if (e.type === 'wipe') {
      this.reset();
      return;
    }
    if (e.type === 'death' || e.type === 'despawn' || e.type === 'interrupted' || e.type === 'abilityEnd') {
      this.filterCues(
        (q) =>
          q.actor !== e.id ||
          ('castId' in e && e.castId !== undefined && e.castId !== q.cast) ||
          q.shot !== undefined ||
          q.clip.trigger === 'hit' ||
          (e.type === 'abilityEnd' && q.age >= 0),
      );
      return;
    }
    const shot = e.type === 'projectileSpawn' ? w.projectiles.find((p) => p.id === e.id) : undefined;
    const id = 'abilityId' in e ? e.abilityId : shot?.abilityId;
    if (!id) return;
    const trigger = clipTrigger(e);
    if (!trigger) return;
    const axis = axes.get(id);
    let clips = preview ?? (axis && liveClips(axis));
    if (!preview && axis && e.type === 'abilityRelease') {
      const source = authoredSourceClip(axis);
      if (source) clips = [...(clips ?? []), source];
    }
    if (!clips?.length) return;
    const actor = shot?.ownerId ?? ('srcId' in e ? e.srcId : 'id' in e ? e.id : null);
    if (typeof actor !== 'number') return;
    const entity = w.getEntity(actor);
    if (!entity) return;
    const target = ('targetId' in e ? e.targetId : (entity.action?.targetId ?? entity.targetId)) ?? undefined;
    const point = ('aimPoint' in e ? e.aimPoint : 'pos' in e ? e.pos : entity.action?.aimPoint) ?? entity.pos;
    for (const entry of clips) {
      // Nested emitters inherit the root trigger, event and key. Avoid resolving
      // their assets and compiling their curves for unrelated combat events.
      if (entry.kind !== 'fx' || entry.trigger !== trigger ||
          (entry.event && entry.event !== e.timelineKey) || (only && entry.key !== only)) continue;
      const rate = windupClipRate(entry, axis, e);
      if (!rate) continue;
      for (const leaf of expandFx(entry, resolve)) {
        const clip = leaf.clip;
        const t = age * rate - clip.at;
        if (t >= clip.duration) continue;
        this.cues.push({
          leaf,
          tint: leaf.nodes.reduce(
            (color, n) => color.multiply(new THREE.Color(n.fx.tint)),
            new THREE.Color(0xffffff),
          ),
          gain: leaf.nodes.reduce((k, n) => k * n.fx.brightness * n.fx.opacity, 1),
          id,
          actor,
          target,
          cast: e.castId,
          shot: shot?.id,
          point: { ...point },
          yaw: 'yaw' in e && typeof e.yaw === 'number' ? e.yaw : entity.yaw,
          age: t,
          rate,
          clip,
          launched: false,
          color: axis?.visual.color ?? this.d.looks.ability(id).color,
        });
      }
    }
  }
  private position(q: Cue, w: WorldView, out: THREE.Vector3) {
    const { anchor, offset } = q.clip,
      body = this.d.actors.get(q.actor);
    const target = q.target === undefined ? undefined : this.d.actors.get(q.target);
    const shot = q.shot === undefined ? undefined : w.projectiles.find((p) => p.id === q.shot);
    const point = anchor === 'projectile' && shot ? shot.pos : anchor === 'caster' && body ? body : q.point;
    out.set(point.x, this.floor(point.x, point.z) + (anchor === 'projectile' ? 1 : 0.06), point.z);
    if (body && (anchor === 'handL' || anchor === 'handR')) body.socket(anchor, out);
    else if (body && anchor === 'weapon') body.castPoint(out);
    else if (anchor === 'target' && target) out.set(target.x, target.chestY(), target.z);
    const c = Math.cos(q.yaw),
      s = Math.sin(q.yaw);
    out.x += offset[0] * c + offset[2] * s;
    out.y += offset[1];
    out.z += offset[2] * c - offset[0] * s;
  }
  update(dt: number, w: WorldView, player: number) {
    this.propagation.update(dt);
    if (w.restoredCasts && this.restored !== w.restoredCasts) {
      this.filterCues(() => false);
      this.source.clearAuthoredLayers();
      this.restored = w.restoredCasts;
      for (const r of this.restored) if (r.clipKey) this.handle(r.event, w, r.age, r.clipKey);
    }
    for (const pool of Object.values(this.pools ?? {})) pool.begin();
    const settings=this.d.settings(),quota=settings.fxDensity==='essential'?8:settings.quality==='low'?14:30;
    // Keep school hues recognizable. Pigment borrows a little sky and ground colour;
    // luminous cores keep the caster's palette. The object editor uses a neutral stage.
    const theme=w.layout?.theme;
    if(theme)this.bounce.setHex(theme.key).lerp(this.groundTint.setHex(theme.floor),.35).multiplyScalar(.46).addScalar(.54);
    else this.bounce.setRGB(1,1,1);
    let emitted=0;
    for (const q of this.cues) {
      const { clip } = q;
      if (q.shot !== undefined && !w.projectiles.some((p) => p.id === q.shot)) {
        q.age = clip.duration;
        continue;
      }
      if (q.age >= 0 && q.age < clip.duration) {
        this.position(q, w, this.pos);
        const ally=q.actor!==player&&w.getEntity(q.actor)?.team==='party';
        const warning=this.clarity?.overlap(this.pos,.5)??2;
        const secondary=clip.key==='afterglow'||clip.key==='settle';
        const attenuation=(warning===0?.34:warning===1?.65:1)*(ally?.65:1)*(settings.reduceFlash?.55:1);
        if((secondary && (warning===0||settings.fxDensity==='essential')) || (q.leaf.emitter&&emitted>=quota)){
          if(q.particles)q.particles.group.visible=false;q.age+=dt*q.rate;continue;
        }
        const yaw = q.yaw + (clip.yaw * Math.PI) / 180;
        const source = spells.get(clip.asset);
        if (q.leaf.emitter) {
          if (!q.particles) {
            q.particles = new AuthoredParticles(q.leaf.emitter, q.cast ?? q.actor, this.masks);
            this.d.parent.add(q.particles.group);
          }
          emitted++;
          const g = q.particles.group;g.visible=true;
          g.position.copy(this.pos);
          g.rotation.set(0, yaw, 0);
          g.scale.setScalar(clip.scale);
          placeLeaf(q.leaf, q.age, g);
          q.particles.draw(
            q.age * clip.speed + clip.trim,
            Math.max(0, clip.duration * clip.speed + clip.trim - q.leaf.emitter.life),
            q.tint,
            q.gain*attenuation*envelopeGain(q.leaf,q.age), this.floor, this.bounce,
          );
        } else if (source && !q.launched) {
          q.launched = true;
          this.source.handle(
            {
              type: 'abilityRelease',
              id: q.actor,
              abilityId: q.id,
              castId: q.cast,
              yaw,
              pos: { ...q.point },
              aimPoint: { ...q.point },
              feel: 'small',
            },
            w,
            player,
            this.d.settings(),
            q.age,
            {
              source,
              tint: q.tint,
              get gain(){return q.gain*envelopeGain(q.leaf,q.age);},
              duration: clip.duration,
              speed: clip.speed,
              age: clip.trim,
              scale: clip.scale,
              place: (g) => {
                this.position(q, w, g.position);
                g.rotation.set(0, yaw, 0);
                placeLeaf(q.leaf, q.age, g);
              },
            },
          );
        } else if (clip.asset in parts) this.draw(q, yaw,attenuation*envelopeGain(q.leaf,q.age));
      }
      q.age += dt * q.rate;
    }
    this.filterCues((q) => q.age < q.clip.duration);
    for (const pool of Object.values(this.pools ?? {})) pool.end();
  }
  private draw(q: Cue, yaw: number,gain:number) {
    const { parent, time } = this.d;
    this.pools ??= {
      slash: arcPool(parent, 12, time),
      beam: beamPool(parent, 12, time),
      ring: ringPool(parent, 12, time),
      charge: shellPool(parent, 8, time),
      burst: shellPool(parent, 12, time),
      pillar: pillarPool(parent, 8, time),
    };
    const mesh = this.pools[q.clip.asset as keyof typeof parts].next();
    if (!mesh) return;
    const u = mesh.material.uniforms,
      k = q.clip.scale,
      t = Math.min(1, (q.age * q.clip.speed + q.clip.trim) / q.clip.duration);
    mesh.position.copy(this.pos);
    mesh.rotation.set(0, yaw, 0);
    mesh.scale.setScalar(k);
    u.uColor.value.setHex(q.color).multiply(q.tint).multiplyScalar(q.gain*gain);
    if (u.uAlpha) u.uAlpha.value = (1 - t * 0.8) * (this.d.settings().reduceFlash ? 0.4 : 0.9);
    switch (q.clip.asset) {
      case 'slash':
        u.uHead.value = t;
        u.uFade.value = 1 - t * 0.6;
        u.uHalf.value = 1.25;
        break;
      case 'beam':
        mesh.scale.set(0.1 * k, 0.1 * k, 3 * k);
        break;
      case 'ring':
        mesh.scale.setScalar(k * (0.5 + t));
        break;
      case 'burst':
        mesh.scale.setScalar(k * (0.15 + t));
        break;
      case 'charge':
        mesh.scale.setScalar(k * (0.18 + 0.22 * t));
        break;
      case 'pillar':
        mesh.scale.set(0.4 * k, 2 * k, 0.4 * k);
        break;
    }
    placeLeaf(q.leaf, q.age, mesh);
  }
  private filterCues(keep: (q: Cue) => boolean) {
    this.cues = this.cues.filter((q) => {
      if (keep(q)) return true;
      q.particles?.dispose();
      return false;
    });
  }
  reset() {
    this.propagation.reset();
    this.filterCues(() => false);
    this.restored = undefined;
    for (const pool of Object.values(this.pools ?? {})) {
      pool.begin();
      pool.end();
    }
  }
  dispose() {
    this.reset();
    this.pigmentSample.geometry.dispose();
    this.pigmentSample.material.dispose();
    this.masks.dispose();
    this.emitterSample.geometry.dispose();
    this.emitterSample.material.dispose();
    this.propagation.dispose();
    for (const pool of Object.values(this.pools ?? {})) pool.dispose();
  }
}
