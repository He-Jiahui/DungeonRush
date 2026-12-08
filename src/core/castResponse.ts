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
