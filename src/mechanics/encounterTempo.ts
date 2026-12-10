import type { AbilityDef, AbilityState, EnemyTier, PartyMode, ZoneEffect } from '../core/types';
import { AIM, DIRGE, WEAK_LINK } from './pressure';

// Multipliers apply to downtime, in seconds. Cast leads, recovery poses, channel ticks and zone lifetimes
// are authored independently. Solo has one interrupt and defensive rotation.
export const encounterTempo = {
  party: { bossGap: .45, trashGap: .54, attacks: .74, mechanics: .64, floor: .69 },
  solo:  { bossGap: .63, trashGap: .72, attacks: .84, mechanics: .78, floor: .82 },
} as const;

/** Ease into the steeper keystone bands over the first seven depths. */
export const keystonePressure = (depth:number) => Math.min(1, Math.max(0, (depth - 1) / 6));

export const markAftershock: AbilityDef = {
  id: 'mech.mark-aftershock', name: 'Mark Aftershock',
  description: 'The boss leaves a 6.5 m rune where the mark resolved. Leave the circle before it erupts.',
  targeting: 'ground', school: 'shadow', cooldown: 0, castTime: 0, recovery: 0,
  range: 45, tags: ['hazard'], effects: [],
};

// The warning locks to the marked seat's position at release. Allies can leave on either side.
export function tuneHostileCooldowns(abilities: AbilityState[], mode: PartyMode, tier: EnemyTier, depth = 1) {
  const tempo = encounterTempo[mode];
  const boss=tier==='boss'||tier==='miniboss';
  const cadence = boss ? .86 - .18 * keystonePressure(depth) : 1 - .24 * keystonePressure(depth);
  for (const state of abilities) {
    const def = state.def;
    if (def.cooldown <= 0) continue;
    const mechanic = def.id === AIM || def.id === WEAK_LINK || def.id === DIRGE || def.id === 'mech.007' ||
      def.targeting === 'ground' || def.tags?.includes('signature') || def.tags?.includes('aoe') ||
      def.effects.some(effect => effect.type === 'zone');
    if (!boss && !mechanic && !def.effects.some(effect => effect.type === 'damage' || effect.type === 'projectile') && !def.interruptible) continue;
    const tuned = { ...def, cooldown: def.cooldown * cadence * (mechanic ? tempo.mechanics : tempo.attacks) };
    if (def.id === WEAK_LINK && (tier === 'boss' || tier === 'miniboss')) {
      const impact: ZoneEffect = {
        type: 'zone', impactAbilityId: markAftershock.id, at: 'aim', shape: { kind: 'circle', radius: 6.5 },
        delay: mode === 'solo' ? 2.2 : 1.8, duration: 0, visual: 'rune',
        onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: .85 }, canCrit: false }],
      };
      tuned.effects = [...def.effects, impact];
    }
    state.def = tuned;
  }
}
