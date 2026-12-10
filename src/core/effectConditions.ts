import type {EffectCondition, ReplicatedEntity} from './types';

export function behindFacing(caster:Pick<ReplicatedEntity,'pos'>,target:Pick<ReplicatedEntity,'pos'|'yaw'>,maximumDot:number):boolean {
  const dx=caster.pos.x-target.pos.x, dz=caster.pos.z-target.pos.z;
  const distance=Math.hypot(dx,dz);
  const dot=Math.sin(target.yaw)*dx+Math.cos(target.yaw)*dz;
  if(maximumDot===0)return dot<0;
  return distance>=1e-6 && dot/distance<maximumDot;
}

/** Predicates read the same replicated fields during aim assist and authoritative settlement. */
export function meetsEffectCondition(test:EffectCondition, subject:ReplicatedEntity, caster:ReplicatedEntity):boolean {
  switch(test.kind){
    case 'status': return subject.statuses.some(s=>s.id===test.status && (!test.byCaster || s.srcId===caster.id));
    case 'healthBelow': return subject.hp < subject.stats.maxHp*test.fraction;
    case 'flag': return subject[test.flag];
    case 'behind':return behindFacing(caster,subject,test.maximumDot);
    case 'recipient':return test.is==='caster'?subject.id===caster.id:subject.alive && subject.id!==caster.id;
    case 'tier':return subject.tier!==null && test.tiers.includes(subject.tier);
    case 'casting': return !!subject.action && subject.action.phase!=='recovery';
    case 'any': return test.conditions.some(child=>meetsEffectCondition(child,subject,caster));
  }
}
