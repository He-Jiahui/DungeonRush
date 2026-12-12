import { effectPayloads } from '../core/effectPayloads';
import type { AbilityDef, Entity, EffectDef, Vec2 } from '../core/types';
import type { CastTrace, StrikeAttempt } from './runtime';
import type { World } from './world';

// These effects have an independent lifetime (a pet, a returning weapon, a scripted follow-up).
// Their delivery owns its contact cues and there is no single cast-wide miss to announce.
const independent = new Set<EffectDef['type']>(['partyZones', 'scatter', 'pulseWave', 'hitVolume', 'hazardPattern',
  'chain', 'custom', 'summon', 'followers', 'returnStrike', 'detonateZone', 'reinforcements']);
const settlements = new WeakMap<AbilityDef, StrikeAttempt['until'] | null>();
const offensive = (e: EffectDef) => e.type === 'damage' && (e.affects ?? 'enemies') === 'enemies';

function settlement(def: AbilityDef) {
  const cached = settlements.get(def);
  if (cached !== undefined) return cached;
  const timed = def.timedEffects ?? [];
  const payloads = effectPayloads([...def.effects, ...def.channelEffects ?? [], ...timed.map(k => k.effect)]);
  const independentDelivery = payloads.some(e => independent.has(e.type) || (e.type === 'zone' && e.bound) ||
    (e.type === 'dash' && e.onArrive?.length));
  let until: StrikeAttempt['until'] | null = null;
  if (def.targeting !== 'ally' && !def.tags?.includes('dodge') && payloads.some(offensive) && !independentDelivery) {
    const lateStrike = timed.some(k => (k.phase === 'recovery' || k.phase === 'release' && k.at > (def.channel?.duration ?? 0)) &&
      effectPayloads([k.effect]).some(offensive));
    until = lateStrike ? 'recovery' : def.channel ? 'channel' : 'release';
  }
  settlements.set(def, until);
  return until;
}

export function beginStrike(cast: CastTrace, caster: Entity, def: AbilityDef) {
  const until = caster.kind === 'player' && settlement(def);
  if (until) cast.strike = { until, pending: 1, attempted: false, metTarget: false };
}

export function blockStrike(world: World, source: Entity | null, target: Entity, abilityId?: string, pos = target.pos) {
  if (abilityId && source && (source.kind === 'player' || target.kind === 'player'))
    world.emit({ type: 'strikeOutcome', outcome: 'block', id: source.id, targetId: target.id, abilityId, pos: { ...pos } });
}

/** A missile or field owns one share until its last possible contact. A closed cast stays closed. */
export function followStrike(cast: CastTrace | undefined, effects: readonly EffectDef[]): StrikeAttempt | undefined {
  const strike = cast?.strike;
  if (strike?.pending && effectPayloads(effects).some(offensive)) {
    strike.pending++;
    strike.attempted = true;
    return strike;
  }
}

export function finishStrike(world: World, strike: StrikeAttempt | undefined, id: number, abilityId: string, pos: Vec2, natural = true) {
  if (!strike || !strike.pending) return;
  if (--strike.pending === 0 && natural && strike.attempted && !strike.metTarget)
    world.emit({ type: 'strikeOutcome', outcome: 'miss', id, abilityId, pos: { ...pos } });
}
