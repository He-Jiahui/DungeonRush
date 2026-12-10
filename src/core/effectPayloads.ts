import type { EffectDef, ZoneEffect } from './types';

/** The delivery view keeps deferred outcomes opaque when deriving a cast's visual signature. */
export function effectPayloads(list: readonly EffectDef[], out: EffectDef[] = [], scope:'all'|'delivery'='all') {
  for (const e of list) {
    out.push(e);
    if(scope==='all'){
      if((e.type==='zone' || e.type==='scatter') && e.residue)effectPayloads([e.residue],out);
      if(e.type==='zone'){
        if(e.onEnter)effectPayloads(e.onEnter,out);
        if(e.onLeave)effectPayloads(e.onLeave,out);
      }
      if(e.type==='detonateZone')effectPayloads([e.burst,e.fallback],out);
      if (e.type === 'periodic' && e.tick.type !== 'selfHot') effectPayloads([e.tick],out);
      if (e.type === 'partyZones') effectPayloads([e.zone],out);
      if (e.type === 'followers') effectPayloads([e.ifEmpty],out);
      if (e.type === 'selectParty' || e.type === 'chain' || e.type==='pulseWave' || e.type==='withStacks' || e.type==='damageResponse') effectPayloads(e.effects,out);
      if(e.type==='withStacks' && e.otherwise)effectPayloads(e.otherwise,out);
      if(e.type==='selectEnemies'){
        effectPayloads(e.effects,out);
        if(e.firstEffects)effectPayloads(e.firstEffects,out);
      }
      if (e.type === 'branch') {
        effectPayloads(e.then,out);
        if(e.otherwise)effectPayloads(e.otherwise,out);
      }
    }
    for (const key of ['onHit', 'onExpire', 'onArrive', 'onTick', 'bonus', 'onEnd'] as const) {
      const children = (e as Partial<Record<typeof key, EffectDef[]>>)[key];
      if (children) effectPayloads(children, out, scope);
    }
  }
  return out;
}

/** Ground fields pulse on actual settlement. Traps and follower bites have their own contact cues. */
export function tracksFieldPulse(zone:ZoneEffect,duration=zone.duration):boolean {
  if(zone.supportPulse)return true;
  if(zone.trap || zone.bound || duration<Math.max(.001,zone.interval??.5))return false;
  return effectPayloads(zone.onTick).some(effect=>effect.type==='damage' || effect.type==='heal');
}
