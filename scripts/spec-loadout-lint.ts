/** MS-7 loadout estimate. Scores are in percentage points of power per second. */
import {installContent} from '../src/content';
import {allClasses, getAbility, getStatus} from '../src/core/registry';
import {specsFor, validateLoadout} from '../src/core/specs';
import type {AbilityDef, EffectDef, Scaling, Shape} from '../src/core/types';

installContent();
const targetCount = (shape?: Shape) => !shape || shape.kind === 'target' ? 1 : 3;
const power = (amount: Scaling) => 100 * (amount.power ?? 0);

function estimate(skill: AbilityDef) {
  const unpriced = new Set<string>();
  function effects(list: readonly EffectDef[] = []): number {
    return list.reduce((sum, effect) => sum + (effect.chance ?? 1) * value(effect), 0);
  }
  function value(effect: EffectDef): number {
    switch (effect.type) {
      case 'damage': case 'heal': case 'shield': {
        if(effect.amount.targetMaxHpPct || effect.amount.casterMaxHpPct || effect.amount.base) unpriced.add('non-power scaling');
        const targets = effect.affects === 'self' ? 1 : targetCount(effect.shape);
        const riders = effect.type === 'damage' ? effect.onHit : effect.type === 'shield' ? effect.onEnd : [];
        return targets * (power(effect.amount) + effects(riders));
      }
      case 'zone': {
        const ticks = effect.trap || effect.oncePerTarget || !effect.duration ? 1 : Math.ceil(effect.duration/(effect.interval ?? .5));
        return ticks * targetCount(effect.shape) * effects(effect.onTick);
      }
      case 'status': {
        const status = getStatus(effect.status), periodic = status.dot ?? status.hot;
        const duration = effect.duration ?? status.duration;
        if (status.convert || status.nextHit || status.onStruck || status.castModifier || status.threshold) unpriced.add(status.id);
        const periodicPower = periodic && Number.isFinite(duration) ? Math.floor(duration/periodic.interval)*power(periodic.amount)*(effect.stacks??1) : 0;
        return (periodicPower + effects(status.onExpire)) * targetCount(effect.shape);
      }
      case 'projectile': return (effect.count??1) * (effects(effect.onHit) * (effect.pierce === -1 ? 3 : Math.min(3,1+(effect.pierce??0))) + effects(effect.onExpire));
      case 'dash': return effects(effect.onArrive);
      case 'detonate': return targetCount(effect.shape)*effects(effect.bonus);
      case 'custom': unpriced.add(effect.id); return 0;
      default: return 0;
    }
  }
  const score = (effects(skill.effects) + (skill.channel ? Math.round(skill.channel.duration/skill.channel.interval)*effects(skill.channelEffects) : 0))/Math.max(6,skill.cooldown);
  return {score, unpriced:[...unpriced]};
}

let issues = 0;
for (const cls of allClasses()) {
  const specs = specsFor(cls);
  if (specs.length < 3) continue;
  const skills = [...new Set(specs.flatMap(s=>s.pool))];
  const ratings = new Map(skills.map(id=>[id,estimate(getAbility(id))]));
  const score = (ids: readonly string[]) => ids.reduce((n,id)=>n+ratings.get(id)!.score,0);
  for (const spec of specs) {
    let best = [...spec.defaultLoadout], legal = 0;
    for (let a=0;a<skills.length;a++) for (let b=a+1;b<skills.length;b++)
      for (let c=b+1;c<skills.length;c++) for (let d=c+1;d<skills.length;d++) {
        const ids=[skills[a],skills[b],skills[c],skills[d]];
        if (!validateLoadout(cls,spec.index,ids).ok) continue;
        legal++;
        if(score(ids)>score(best)) best=ids;
      }
    const recommended = score(spec.defaultLoadout), maximum = score(best);
    const unpriced = skills.filter(id=>ratings.get(id)!.unpriced.length);
    const exceedsLimit = maximum > recommended*1.15;
    if(exceedsLimit || unpriced.length) issues++;
    console.log(JSON.stringify({spec:spec.id,legal,recommended,maximum,best,exceedsLimit,unpriced}));
  }
}
process.exitCode = issues ? 1 : 0;
