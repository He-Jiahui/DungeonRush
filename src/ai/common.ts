/**
 * Shared helpers for every brain: intent hygiene, target facts, ability introspection and range checks.
 * Sim-side: no three.js, no DOM, no Math.random.
 */
import { vdist } from '../core/math';
import type { AbilityDef, AbilityState, EffectDef, Entity, IWorld, Shape, Vec2 } from '../core/types';

/** attack-cadence multiplier written by the run director (Entity.custom.aggression, default 1) */
export function aggressionOf(e: Entity): number {
  const a = e.custom.aggression;
  return typeof a === 'number' && Number.isFinite(a) && a > 0.1 ? Math.min(a, 5) : 1;
}

/** zero movement and clear this tick's ability requests (brains own the whole intent every tick) */
export function resetIntent(self: Entity): void {
  self.intent.move = { x: 0, z: 0 };
  if (self.intent.use.length > 0) self.intent.use.length = 0;
}

export function face(self: Entity, p: Vec2): void {
  const dx = p.x - self.pos.x;
  const dz = p.z - self.pos.z;
  if (dx * dx + dz * dz > 1e-8) self.intent.aimYaw = Math.atan2(dx, dz);
}

export function setMove(self: Entity, x: number, z: number): void {
  self.intent.move = Number.isFinite(x) && Number.isFinite(z) ? { x, z } : { x: 0, z: 0 };
}

export function hpPct(e: Entity): number {
  const m = e.stats.maxHp;
  return m > 0 && Number.isFinite(e.hp) ? Math.max(0, Math.min(1, e.hp / m)) : 0;
}

export function nearest(list: readonly Entity[], p: Vec2, filter?: (e: Entity) => boolean): Entity | null {
  let best: Entity | null = null;
  let bestD = Infinity;
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    if (filter && !filter(e)) continue;
    const d = (e.pos.x - p.x) ** 2 + (e.pos.z - p.z) ** 2;
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  return best;
}

export function livingEntity(world: IWorld, id: number | null | undefined): Entity | null {
  if (id === null || id === undefined) return null;
  const e = world.getEntity(id);
  return e && e.alive && !e.downed ? e : null;
}

export function findAbility(self: Entity, id: string | undefined | null): AbilityState | null {
  if (!id) return null;
  for (let i = 0; i < self.abilities.length; i++) if (self.abilities[i].def.id === id) return self.abilities[i];
  return null;
}

/** visit every effect, including nested ones (onHit, onExpire, onTick, onArrive, detonate bonus) */
export function forEachEffect(list: readonly EffectDef[] | undefined, fn: (e: EffectDef) => void): void {
  if (!list) return;
  for (const e of list) {
    fn(e);
    switch (e.type) {
      case 'damage':
        forEachEffect(e.onHit, fn);
        break;
      case 'projectile':
        forEachEffect(e.onHit, fn);
        forEachEffect(e.onExpire, fn);
        break;
      case 'chain':case 'pulseWave':forEachEffect(e.effects,fn);break;
      case 'zone':
        forEachEffect(e.onTick, fn);
        break;
      case 'dash':
        forEachEffect(e.onArrive, fn);
        break;
      case 'detonate':
        forEachEffect(e.bonus, fn);
        break;
      default:
        break;
    }
  }
}

export function allEffectsOf(def: AbilityDef, fn: (e: EffectDef) => void): void {
  forEachEffect(def.effects, fn);
  forEachEffect(def.channelEffects, fn);
  if(def.timedEffects)forEachEffect(def.timedEffects.map(key=>key.effect),fn);
}

/** outer reach of a shape from its anchor (m) */
export function shapeReach(s: Shape): number {
  switch (s.kind) {
    case 'circle':
      return s.radius;
    case 'ring':
      return s.outer;
    case 'cone':
      return s.range;
    case 'line':
      return s.length;
    case 'target':
      return Infinity;
  }
}

/** the first top-level shape that hits something (damage / interrupt / taunt / displace / detonate), if any */
export function primaryShape(def: AbilityDef): Shape | null {
  for (const e of def.effects) {
    if (e.type === 'damage' || e.type === 'interrupt' || e.type === 'taunt' || e.type === 'displace' || e.type === 'detonate') return e.shape;
  }
  return null;
}

/**
 * Would using this ability now reach the target? Mirrors how the sim resolves range (centre distance against
 * AbilityDef.range, body radius counted) with a small safety margin, and also checks that a self-centred
 * hit shape actually covers the target.
 */
export function abilityReaches(self: Entity, target: Entity | null, def: AbilityDef, margin = 0.9): boolean {
  if (def.targeting === 'ally') return true;
  if (!target) return def.targeting === 'none';
  const d = vdist(self.pos, target.pos);
  const gap = d - target.radius;
  if (def.targeting !== 'none' && gap > def.range * margin) return false;
  const shape = primaryShape(def);
  if (!shape || shape.kind === 'target') return def.targeting !== 'none' || d <= def.range + target.radius;
  const at = 'at' in shape ? shape.at : undefined;
  if (at === 'aim' || at === 'target') return true;
  if (shape.kind === 'ring') return d + target.radius * 0.5 >= shape.inner && gap <= shape.outer * margin;
  return gap <= shapeReach(shape) * margin;
}

/** total damage scaling (power coefficient) of an ability, nested effects included — a rough value metric */
export function powerCoefficient(def: AbilityDef): number {
  let sum = 0;
  allEffectsOf(def, (e) => {
    if (e.type === 'damage') sum += e.amount.power ?? 0;
  });
  if (def.channel && def.channelEffects) {
    let per = 0;
    forEachEffect(def.channelEffects, (e) => {
      if (e.type === 'damage') per += e.amount.power ?? 0;
    });
    sum += per * Math.max(0, Math.floor(def.channel.duration / Math.max(0.05, def.channel.interval)) - 1);
  }
  return sum;
}
