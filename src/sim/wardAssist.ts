import { liveCast, pressureHit } from '../core/castResponse';
import { vdist } from '../core/math';
import type { AbilityDef, Entity, IWorld, ShieldEffect } from '../core/types';

/** With no friendly target selected, a direct shield can protect a healthy ally before a warned mark.
 * Compare their projected health to the ordinary triage pick; a more endangered ally still comes first. */
export function warnedWardTarget(w: IWorld, healer: Entity, ward: AbilityDef, ordinary: Entity): Entity {
  if (healer.kind !== 'player' || healer.brain) return ordinary;
  const shield = ward.effects.find((e): e is ShieldEffect => e.type === 'shield' && e.shape.kind === 'target' && e.affects !== 'self' && e.affects !== 'enemies');
  if (!shield) return ordinary;
  const windup = ward.castTime / (1 + healer.stats.haste + (healer.stats.brisk ?? 0));
  let best = ordinary, health = ordinary.hp / ordinary.stats.maxHp;
  for (const caster of w.entities) {
    const a = caster.action;
    if (caster.team !== 'hostile' || !a?.warnedIds?.length) continue;
    const def = liveCast(caster), hit = pressureHit(def);
    if (!def || hit?.unavoidable !== 'marked') continue;
    const left = a.duration - a.t;
    if (left <= windup || left >= windup + shield.duration) continue;
    const ally = w.getEntity(a.warnedIds[0]);
    if (!ally?.alive || ally.team !== healer.team || vdist(healer.pos, ally.pos) - ally.radius > ward.range || !w.lineOfSight(healer.pos, ally.pos)) continue;
    const loss = w.estimateLoss(caster, ally, w.evalScaling(hit.amount, caster, ally, hit.school ?? def.school), def);
    const projected = (ally.hp - loss) / ally.stats.maxHp;
    if (loss > 0 && (projected < health || (best !== ordinary && projected === health && ally.id < best.id))) {
      best = ally; health = projected;
    }
  }
  return best;
}
