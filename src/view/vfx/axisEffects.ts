import * as THREE from 'three';
import { axes, type AxisClip } from '../../timeline/axis';
import { parts, spells } from '../../timeline/assets';
import { arcPool, beamPool, pillarPool, ringPool, shellPool, type MeshPool } from '../fxpools';
import type { FxDeps } from '../fx';
import type { SimEvent, WorldView, Vec2 } from '../../core/types';
import type { ReferenceCasts } from './referenceCasts';

interface Cue {
  clip: AxisClip;
  id: string;
  actor: number;
  target?: number;
  shot?: number;
  cast?: number;
  point: Vec2;
  yaw: number;
  age: number;
  launched: boolean;
  color: number;
}
export class AxisEffects {
  private cues: Cue[] = [];
  private pools?: Record<keyof typeof parts, MeshPool>;
  private restored?: WorldView['restoredCasts'];
  private readonly pos = new THREE.Vector3();
  constructor(
    private d: FxDeps,
    private source: ReferenceCasts,
    private floor: (x: number, z: number) => number,
  ) {}
  handle(e: SimEvent, w: WorldView, age = 0, only?: string) {
    if (e.type === 'wipe') {
      this.reset();
      return;
    }
    if (e.type === 'death' || e.type === 'despawn' || e.type === 'interrupted' || e.type === 'abilityEnd') {
      this.cues = this.cues.filter(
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
    const axis = axes.get(id);
    if (!axis?.clips.length) return;
    const trigger =
      e.type === 'abilityStart'
        ? 'start'
        : e.type === 'abilityRelease'
          ? 'release'
          : e.type === 'abilityPulse'
            ? 'pulse'
            : e.type === 'damage' || e.type === 'heal'
              ? 'hit'
              : shot
                ? 'projectile'
                : null;
    if (!trigger) return;
    const actor = shot?.ownerId ?? ('srcId' in e ? e.srcId : 'id' in e ? e.id : null);
    if (typeof actor !== 'number') return;
    const entity = w.getEntity(actor);
    if (!entity) return;
    const target = ('targetId' in e ? e.targetId : (entity.action?.targetId ?? entity.targetId)) ?? undefined;
    const point = ('aimPoint' in e ? e.aimPoint : 'pos' in e ? e.pos : entity.action?.aimPoint) ?? entity.pos;
    for (const clip of axis.clips) {
      if (
        (only && clip.key !== only) ||
        clip.kind !== 'fx' ||
        clip.trigger !== trigger ||
        (clip.event && clip.event !== e.timelineKey)
      )
        continue;
      const t = age - clip.at;
      if (t >= clip.duration) continue;
      this.cues.push({
        id,
        actor,
        target,
        cast: e.castId,
        shot: shot?.id,
        point: { ...point },
        yaw: 'yaw' in e && typeof e.yaw === 'number' ? e.yaw : entity.yaw,
        age: t,
        clip,
        launched: false,
        color: axis.visual.color ?? this.d.looks.ability(id).color,
      });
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
    if (w.restoredCasts && this.restored !== w.restoredCasts) {
      this.cues=[];
      this.source.clearAuthoredLayers();
      this.restored = w.restoredCasts;
      for (const r of this.restored) if (r.clipKey) this.handle(r.event, w, r.age, r.clipKey);
    }
    for (const pool of Object.values(this.pools ?? {})) pool.begin();
    for (const q of this.cues) {
      const { clip } = q;
      if (q.shot !== undefined && !w.projectiles.some((p) => p.id === q.shot)) {
        q.age = clip.duration;
        continue;
      }
      if (q.age >= 0 && q.age < clip.duration) {
        this.position(q, w, this.pos);
        const yaw = q.yaw + (clip.yaw * Math.PI) / 180;
        const source = spells.get(clip.asset);
        if (source && !q.launched) {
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
              duration: clip.duration,
              speed: clip.speed,
              age: clip.trim,
              scale: clip.scale,
              place: (g) => {
                this.position(q, w, g.position);
                g.rotation.y = yaw;
              },
            },
          );
        } else if (clip.asset in parts) this.draw(q, yaw);
      }
      q.age += dt;
    }
    this.cues = this.cues.filter((q) => q.age < q.clip.duration);
    for (const pool of Object.values(this.pools ?? {})) pool.end();
  }
  private draw(q: Cue, yaw: number) {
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
    u.uColor.value.setHex(q.color);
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
  }
  reset() {
    this.cues = [];
    this.restored = undefined;
    for (const pool of Object.values(this.pools ?? {})) {
      pool.begin();
      pool.end();
    }
  }
  dispose() {
    for (const pool of Object.values(this.pools ?? {})) pool.dispose();
  }
}
