import { liveCast, warnedBeats } from '../core/castResponse';
import { vdist } from '../core/math';
import type { AbilityDef, Entity, ForecastBlow, IWorld, ShieldEffect } from '../core/types';

/** With no friendly target selected, a direct shield can protect a healthy ally before a warned mark.
 * Compare their projected health to the ordinary triage pick; a more endangered ally still comes first. */
export function warnedWardTarget(w: IWorld, healer: Entity, ward: AbilityDef, ordinary: Entity): Entity {
  if (healer.kind !== 'player' || healer.brain) return ordinary;
  const shield = ward.effects.find((e): e is ShieldEffect => e.type === 'shield' && e.shape.kind === 'target' && e.affects !== 'self' && e.affects !== 'enemies');
  if (!shield) return ordinary;
  const windup = ward.castTime / (1 + healer.stats.haste + (healer.stats.brisk ?? 0));
  const horizon = windup + shield.duration;
  const plans = new Map<Entity,{blow:ForecastBlow; mark:boolean}[]>();
  for (const caster of w.entities) {
    const a = caster.action;
    if (caster.team !== 'hostile' || !a?.warnedIds?.length) continue;
    const def = liveCast(caster);
    if (!def) continue;
    const beats = warnedBeats(caster,def,horizon);
    for (const id of a.warnedIds) {
      const ally = w.getEntity(id);
      if (!ally?.alive || ally.team !== healer.team || vdist(healer.pos,ally.pos)-ally.radius > ward.range || !w.lineOfSight(healer.pos,ally.pos)) continue;
      const list = plans.get(ally) ?? [];
      for (const {inSeconds, hit} of beats) list.push({mark:hit.unavoidable==='marked' && inSeconds>windup && inSeconds<horizon,
        blow:{at:w.time+inSeconds,source:caster,strike:hit.amount,school:hit.school??def.school,abilityId:def.id,unavoidable:true}});
      plans.set(ally,list);
    }
  }
  let best = ordinary, health = ordinary.hp / ordinary.stats.maxHp;
  if (![...plans.values()].some(list=>list.some(hit=>hit.mark))) return best;
  for (const ally of new Set([ordinary,...plans.keys()])) {
    const list = plans.get(ally);
    if (!list?.length || (ally!==ordinary && !list.some(hit=>hit.mark))) continue;
    const hits = w.projectBlows(ally,list.map(e=>e.blow));
    if (ally!==ordinary && !hits.some((r,i)=>list[i].mark && r.loss>0)) continue;
    const projected = Math.max(0,ally.hp - hits.reduce((sum,r)=>sum+r.loss,0)) / ally.stats.maxHp;
    if (projected < health || (best !== ordinary && projected === health && ally.id < best.id)) { best = ally; health = projected; }
  }
  return best;
}
