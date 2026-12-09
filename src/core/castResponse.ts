import { pointInShape } from './math';
import { getStatus } from './registry';
import type { AbilityDef, DamageEffect, EffectDef, ReplicatedEntity, StatusDef } from './types';

const marked = (e: EffectDef): e is DamageEffect => e.type === 'damage' && !!e.unavoidable;

/** Only explicit, top-level damage delivered by the wind-up or its channel can be guaranteed. */
export function pressureHit(def?: AbilityDef): DamageEffect | undefined {
  return def?.effects.find(marked) ?? def?.channelEffects?.find(marked);
}

export function liveCast(e: ReplicatedEntity): AbilityDef | undefined {
  if (e.alive && e.action && e.action.phase !== 'recovery')
    return e.abilities.find(a => a.def.id === e.action!.abilityId)?.def;
}

/** Next impact and last useful stop. Channel tails after the final pulse are not interrupt duties. */
export function castBeats(caster: ReplicatedEntity, def: AbilityDef) {
  const a = caster.action!, ch = def.channel;
  const left = Math.max(0, a.duration - a.t);
  if (!ch || ch.duration <= 0 || ch.interval <= 0) return { next: left, last: left, interval: 0, pulses: 0 };
  const windupTempo = a.warnedIds ? 1 : def.castTime > 0 ? a.duration / def.castTime : 1 / (1 + caster.stats.haste + (caster.stats.brisk ?? 0));
  const tempo = a.phase === 'channel' ? a.duration / ch.duration : windupTempo;
  const interval = Math.max(.001, ch.interval * tempo);
  const next = a.phase === 'channel' ? Math.max(0, a.tickLeft) : left + interval;
  const pulses = a.phase === 'channel'
    ? Math.max(0, 1 + Math.floor((left - next + 1e-6) / interval))
    : Math.floor((ch.duration + 1e-6) / ch.interval);
  return { next, last: pulses ? next + (pulses - 1) * interval : 0, interval, pulses };
}

/** Individual, already warned blows in a forecast horizon. Includes the release separately from any channel. */
export function warnedBeats(caster: ReplicatedEntity, def: AbilityDef, horizon: number) {
  const result: { inSeconds: number; hit: DamageEffect }[] = [];
  const a = caster.action;
  if (!a?.warnedIds?.length || a.phase === 'recovery') return result;
  if (a.phase === 'windup' && a.duration - a.t <= horizon + 1e-6) {
    for (const hit of def.effects) if (marked(hit)) result.push({ inSeconds: Math.max(0, a.duration - a.t), hit });
  }
  if (def.channelEffects) {
    const { next, interval, pulses } = castBeats(caster, def);
    for (let i = 0; i < pulses && next + i * interval <= horizon + 1e-6; i++) {
      for (const hit of def.channelEffects) if (marked(hit)) result.push({ inSeconds: next + i * interval, hit });
    }
  }
  return result;
}

export function kickWindow(e: ReplicatedEntity, cast = liveCast(e)): boolean {
  return !!cast?.interruptible && !(cast.pattern === 'MP-034' && e.shield > 0);
}

function hardControlImmune(e: ReplicatedEntity) {
  return e.tier === 'boss' || e.tier === 'miniboss' || e.tags.includes('rank.great');
}

/** A stun can stop an ordinary caster even when a kick cannot. A ward on MP-034 blocks kicks only. */
export function controlWindow(e: ReplicatedEntity, cast = liveCast(e)): boolean {
  return !!cast && e.team === 'hostile' && !hardControlImmune(e) && !e.invulnerable &&
    !e.statuses.some(s => getStatus(s.id).blockDebuffs);
}

/** Bosses and Greats can still be broken by filling their poise bar. */
export function immuneToHardControl(e: ReplicatedEntity, def: StatusDef): boolean {
  return hardControlImmune(e) &&
    def.id !== 'st.staggered' && !!(def.stun || def.root || def.silence);
}

/** Tracking winds up on the threat holder; inside the final lock window the floor footprint wins. */
export const FACING_LOCK = .2;
export function positionalAnswer(caster: ReplicatedEntity, viewer: ReplicatedEntity, def = liveCast(caster)) {
  const a = caster.action, shape = a?.telegraph;
  if (!a || a.phase !== 'windup' || caster.team !== 'hostile' || !viewer.alive || !shape || !def || a.warnedIds) return;
  const held = a.targetId === viewer.id && viewer.role === 'tank';
  const inside = pointInShape(shape, viewer.pos, viewer.radius);
  if (def.tags?.includes('tankbuster')) return held ? 'hud.braceHeavy' : inside ? 'hud.leaveImpact' : undefined;
  if (a.duration < .6 || def.tags?.includes('basic') || (shape.kind !== 'cone' && shape.kind !== 'line')) return;
  if (shape.low) return inside ? 'hud.jumpSweep' : undefined;
  if (held && def.tracking && a.duration - a.t > FACING_LOCK) return 'hud.holdFacing';
  if (inside) return shape.kind === 'cone' ? 'hud.leaveFront' : 'hud.leaveLane';
}
