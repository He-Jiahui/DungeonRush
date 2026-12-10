import type {EffectCondition, ReplicatedEntity} from './types';

/** Predicates read the same replicated fields during aim assist and authoritative settlement. */
export function meetsEffectCondition(test:EffectCondition, subject:ReplicatedEntity, caster:ReplicatedEntity):boolean {
  switch(test.kind){
    case 'status': return subject.statuses.some(s=>s.id===test.status && (!test.byCaster || s.srcId===caster.id));
    case 'healthBelow': return subject.hp < subject.stats.maxHp*test.fraction;
    case 'flag': return subject[test.flag];
    case 'casting': return !!subject.action && subject.action.phase!=='recovery';
    case 'any': return test.conditions.some(child=>meetsEffectCondition(child,subject,caster));
  }
}
