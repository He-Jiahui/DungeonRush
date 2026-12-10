import type { EffectDef } from './types';

/** Look through effect carriers; nested payloads describe the hit, not its delivery shape. */
export function effectPayloads(list: readonly EffectDef[], out: EffectDef[] = []) {
  for (const e of list) {
    out.push(e);
    if (e.type === 'partyZones') effectPayloads([e.zone],out);
    if (e.type === 'selectParty' || e.type === 'chain') effectPayloads(e.effects,out);
    if (e.type === 'branch') {
      effectPayloads(e.then,out);
      if(e.otherwise)effectPayloads(e.otherwise,out);
    }
    for (const key of ['onHit', 'onExpire', 'onArrive', 'onTick', 'bonus', 'onEnd'] as const) {
      const children = (e as Partial<Record<typeof key, EffectDef[]>>)[key];
      if (children) effectPayloads(children, out);
    }
  }
  return out;
}
