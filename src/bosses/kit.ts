/** Small builders that keep the boss ability tables readable. */
import type { AbilityDef, CustomEffect, DamageEffect, EffectDef, School, Shape, ZoneEffect } from '../core/types';
import type { HazardDef } from './mechanics';
import { livingParty, pressureShare } from './arena';
import type { PatternScript } from './brain';

/** Teach the final phase's damage type with a short, healable exposure between native attacks. */
export function earlyExposure(status: string, duration: number, every: number): PatternScript {
  return { first: 6, every, run(world, boss) {
    for (const p of livingParty(world)) world.applyStatus(p, status, { srcId: boss.id, duration: duration * pressureShare(world) });
  } };
}

export const dmg = (shape: Shape, power: number, school: School, extra: Partial<Omit<DamageEffect, 'type' | 'shape' | 'amount' | 'school'>> = {}): DamageEffect => ({
  type: 'damage', shape, amount: { power }, school, canCrit: false, ...extra,
});

export const script = (id: string, params?: Record<string, number | string | boolean>): CustomEffect => ({ type: 'custom', id, params });

/** shared primer (owned by the content module) put on every entity this hit lands on, if that status exists */
export const primer = (status: string, duration: number): CustomEffect => script('boss.primer', { status, duration });

/** radius that covers any arena: used by party-wide signature punishments */
export const ARENA_WIDE = 40;
export const partyWide = (power: number, school: School, onHit?: EffectDef[]): DamageEffect =>
  dmg({ kind: 'circle', radius: ARENA_WIDE }, power, school, { feel: 'large', unavoidable: 'party', onHit });
export const onSelf = (status: string, duration?: number): EffectDef => ({
  type: 'status', status, duration, affects: 'self', shape: { kind: 'circle', radius: 1 },
});

type AbilityBase = Omit<AbilityDef, 'cooldown' | 'castTime' | 'recovery' | 'range' | 'targeting' | 'effects'>;
type Timing = Pick<AbilityDef, 'cooldown' | 'castTime' | 'recovery' | 'range'>;

/** a frontal / targeted strike whose telegraph is derived from its own damage shape */
export const strike = (base: AbilityBase, t: Timing, targeting: 'direction' | 'enemy', effects: EffectDef[]): AbilityDef => ({
  telegraph: 'auto', tracking: true, ...base, ...t, targeting, effects,
});

/** a cast whose release runs a scripted pattern; the pattern's zones are the telegraphs */
export const scripted = (base: AbilityBase, t: Timing, effect: EffectDef): AbilityDef => ({
  telegraph: 'none', ...base, ...t, targeting: 'none', effects: [effect],
});

export interface ZoneOpts { delay: number; duration?: number; interval?: number; visual?: string; follow?: boolean; fieldCue?: ZoneEffect['fieldCue'] }
export function hazard(id: string, abilityId: string, owner: string, school: School, shape: Shape, opts: ZoneOpts, onTick: EffectDef[], extra: Partial<HazardDef> = {}): HazardDef {
  const zone: ZoneEffect = {
    type: 'zone', at: 'self', shape, delay: opts.delay, duration: opts.duration ?? 0, interval: opts.interval, onTick, visual: opts.visual,
    follow: opts.follow ? 'target' : undefined,
    fieldCue:opts.fieldCue,
  };
  return { id, abilityId, owner, school, zone, ...extra };
}
