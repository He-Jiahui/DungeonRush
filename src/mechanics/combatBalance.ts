import { keystonePressure } from './encounterTempo';
import type { AbilityDef, EffectDef, Entity } from '../core/types';
import { AIM, DIRGE, WEAK_LINK } from './pressure';

// Reference output-seat health with progression gear. These values never read the victim's equipment.
const curve = [
  { depth: 1, hp: 1085, mark: .14, party: .09 },
  { depth: 2, hp: 1270, mark: .17, party: .11 },
  { depth: 3, hp: 1467, mark: .21, party: .14 },
  { depth: 5, hp: 1720, mark: .27, party: .17 },
  { depth: 6, hp: 2264, mark: .29, party: .19 },
  { depth: 9, hp: 2865, mark: .35, party: .22 },
  { depth: 10, hp: 2915, mark: .37, party: .23 },
  { depth: 15, hp: 3150, mark: .44, party: .27 },
];

export const combatBalance = {
  eliteHp: 1.30, elitePower: 1.25, escortHp: .92, escortPower: 1.12,
  reinforcementDelay: 3.2, enrageInterval: 15, enragePower: 1.05, enrageLimit: 6,
};

/** Stronger trash takes a larger share of the deeper routes' clock. Trim boss endurance gradually. */
export function routeBossEndurance(dungeon: string, depth: number): number {
  const late = Math.min(1, Math.max(0, (depth - 5) / 5));
  const trim: Record<string, number> = {
    'dg.tallowgate': .13, 'dg.crags': .07, 'dg.moonwake': .045, 'dg.emberfall': .045,
  };
  return 1 - late * (trim[dungeon] ?? 0);
}

// The five-seat route clock includes travel, objectives and death penalties. Interpolate between
// measured depths so an unmeasured depth never inherits a one-floor jump in boss endurance.
const clockDepths = [1, 2, 3, 5, 6, 9, 10, 12];
const finalClock: Record<string, readonly number[]> = {
  'dg.reliquary': [1, 1, 1, 1, 1, 1, 1, .89],
  'dg.tallowgate': [1.13, 1.13, .95, 1.08, 1, 1.28, 1.16, 1.42],
};

export function finalBossEndurance(dungeon: string, depth: number): number {
  const values = finalClock[dungeon];
  if (!values) return 1;
  const index = clockDepths.findIndex(d => d >= depth);
  if (index < 0) return values[values.length - 1];
  if (!index) return values[0];
  const fraction = (depth - clockDepths[index - 1]) / (clockDepths[index] - clockDepths[index - 1]);
  return values[index - 1] + (values[index] - values[index - 1]) * fraction;
}

export function pressureTarget(depth: number, party: boolean): number {
  const upper = curve.findIndex(row => row.depth >= depth);
  const b = curve[upper < 0 ? curve.length - 1 : upper];
  const a = curve[Math.max(0, (upper < 0 ? curve.length - 1 : upper) - 1)];
  const f = Math.min(1, Math.max(0, (depth - a.depth) / (b.depth - a.depth || 1)));
  const key = party ? 'party' : 'mark';
  return (a.hp + (b.hp - a.hp) * f) * (a[key] + (b[key] - a[key]) * f);
}

/** Each caster owns its tuned definition. Wards, armour, affixes and later stat changes still apply at impact. */
export function tunePressure(e: Entity, depth: number, solo: boolean): void {
  const elite = e.tier === 'elite';
  for (const state of e.abilities) {
    const def = state.def;
    if (![AIM, WEAK_LINK, DIRGE, 'mech.007'].includes(def.id)) continue;
    const party = def.id === DIRGE || def.id === 'mech.007';
    const ticks = def.channel ? Math.round(def.channel.duration / def.channel.interval) : 1;
    const physical = def.school === 'physical';
    const power = e.stats.power + (physical ? e.stats.physAtk ?? 0 : e.stats.magAtk ?? 0);
    const amount = (1 + .30 * keystonePressure(depth)) * pressureTarget(depth, party) * (elite ? 1 : .65) * (solo ? .7 : 1);
    const coefficient = amount / (Math.max(1, power) * ticks * (physical ? .9 : 1));
    const tune = (effect: EffectDef): EffectDef => effect.type === 'damage' && effect.unavoidable
      ? { ...effect, amount: { ...effect.amount, power: coefficient } } : effect;
    const tuned: AbilityDef = { ...def, effects: def.effects.map(tune), channelEffects: def.channelEffects?.map(tune) };
    state.def = tuned;
  }
}
