/**
 * Player-side statuses: the five shared combo primers (any primer + any detonator = a combo, across the party
 * and against either team), class passives, ability buffs/debuffs and talent-granted statuses.
 * Dot / hot amounts are coefficients of the applier's power.
 */
import type { StatusDef } from '../core/types';

/** primer kinds, as consumed by DetonateEffect.primers */
export const PRIMERS = ['sunder', 'ignite', 'chill', 'mark', 'shock'] as const;
export type PrimerKind = (typeof PRIMERS)[number];

export const PRIMER_STATUSES: StatusDef[] = [
  {
    id: 'st.sundered', name: 'Cracked', icon: '💢', kind: 'debuff', duration: 8, primer: 'sunder', dispellable: true,
    description: 'Armor cracked open: 15% less armor. Detonators shatter it for bonus damage.',
    mods: [{ stat: 'armor', add: -0.15 }], vfx: 'bleed', tags: ['primer'],
  },
  {
    id: 'st.ignited', name: 'Ignited', icon: '🔥', kind: 'debuff', duration: 6, primer: 'ignite', dispellable: true,
    description: 'Burning for 6% power fire damage every second. Detonators set the flames off.',
    dot: { interval: 1, amount: { power: 0.06 }, school: 'fire' }, vfx: 'burn', tags: ['primer'],
  },
  {
    id: 'st.chilled', name: 'Chilled', icon: '❄️', kind: 'debuff', duration: 6, primer: 'chill', dispellable: true,
    description: 'Frost-bitten: moves 30% slower and acts 10% slower. Detonators shatter the frost.',
    slow: 0.3, mods: [{ stat: 'haste', add: -0.1 }], vfx: 'chill', tags: ['primer'],
  },
  {
    id: 'st.marked', name: 'Marked', icon: '🎯', kind: 'debuff', duration: 8, primer: 'mark', dispellable: true,
    description: 'Exposed: takes 8% more damage. Detonators cash the mark in.',
    mods: [{ stat: 'damageTakenMult', mul: 1.08 }], vfx: 'mark', tags: ['primer'],
  },
  {
    id: 'st.shocked', name: 'Shocked', icon: '⚡', kind: 'debuff', duration: 5, primer: 'shock', dispellable: true,
    description: 'Crackling with charge: 4% power storm damage every half second. Detonators discharge it.',
    dot: { interval: 0.5, amount: { power: 0.04 }, school: 'storm' }, vfx: 'shock', tags: ['primer'],
  },
];

export const CLASS_STATUSES: StatusDef[] = [
  // ── Holdfast ──
  {
    id: 'st.steadfast', name: 'Planted Feet', icon: '⛰️', kind: 'buff', duration: Infinity,
    description: 'Holdfast passive: 60 extra poise and 5% less damage taken.',
    mods: [{ stat: 'poise', add: 60 }, { stat: 'damageTakenMult', mul: 0.95 }], tags: ['passive'],
  },
  {
    id: 'st.resolute', name: 'Braced', icon: '🛡️', kind: 'buff', duration: 6,
    description: '+10% armor while the war cry rings.', mods: [{ stat: 'armor', add: 0.1 }], vfx: 'shield',
  },
  {
    id: 'st.aegis_wall', name: 'Lattice Barrier', icon: '🧱', kind: 'buff', duration: 6,
    description: 'Takes 40% less damage and gains 150 poise.',
    mods: [{ stat: 'damageTakenMult', mul: 0.6 }, { stat: 'poise', add: 150 }], vfx: 'ward',
  },
  {
    id: 'st.immovable', name: 'Rooted Stance', icon: '🗿', kind: 'buff', duration: Infinity,
    description: 'Talent: +8% armor and 50% more poise.',
    mods: [{ stat: 'armor', add: 0.08 }, { stat: 'poise', mul: 1.5 }], tags: ['passive', 'talent'],
  },
  // ── Vesperblade ──
  {
    id: 'st.killing_edge', name: 'Honed Instinct', icon: '🗡️', kind: 'buff', duration: Infinity,
    description: 'Vesperblade passive: +5% critical strike chance.',
    mods: [{ stat: 'crit', add: 0.05 }], tags: ['passive'],
  },
  {
    id: 'st.bleeding', name: 'Bleeding', icon: '🩸', kind: 'debuff', duration: 4, dispellable: true,
    description: 'Open wounds: 7% power physical damage every second.',
    dot: { interval: 1, amount: { power: 0.07 }, school: 'physical' }, vfx: 'bleed',
  },
  {
    id: 'st.nightfall', name: 'Gloaming Frenzy', icon: '🌑', kind: 'buff', duration: 6,
    description: '+20% critical strike chance and +10% damage dealt [×].',
    mods: [{ stat: 'crit', add: 0.2 }, { stat: 'damageDealtMult', mul: 1.1 }], vfx: 'enrage',
  },
  {
    id: 'st.veiled', surface: 'veil', name: 'Afterimage', icon: '🌫️', kind: 'buff', duration: 3,
    description: 'Talent: +15% damage dealt for a moment after slipping away [×].',
    mods: [{ stat: 'damageDealtMult', mul: 1.15 }], vfx: 'enrage', tags: ['talent'],
  },
  // ── Lumenweaver ──
  {
    id: 'st.inner_light', name: 'Pilot Flame', icon: '🕯️', kind: 'buff', duration: Infinity,
    description: 'Lumenweaver passive: +5% healing done and +1 Glow per second.',
    mods: [{ stat: 'healPower', mul: 1.05 }, { stat: 'resourceRegen', add: 1 }], tags: ['passive'],
  },
  {
    id: 'st.afterglow', name: 'Afterglow', icon: '✨', kind: 'buff', duration: 6, maxStacks: 1,
    description: 'Restores 12% of the healer\'s power as health every second.',
    hot: { interval: 1, amount: { power: 0.12 } }, vfx: 'regen',
  },
  {
    id: 'st.sheltered', name: 'Sheltered', icon: '🔆', kind: 'buff', duration: 4,
    description: 'Talent: takes 20% less damage.', mods: [{ stat: 'damageTakenMult', mul: 0.8 }], vfx: 'ward', tags: ['talent'],
  },
  {
    id: 'st.dawnlit', name: 'Dawnlit', icon: '🌅', kind: 'buff', duration: 8,
    description: 'Restored by the chorus: heals 8% of the healer\'s power every second and moves 15% faster.',
    hot: { interval: 1, amount: { power: 0.08 } }, mods: [{ stat: 'moveSpeed', mul: 1.15 }], vfx: 'regen',
  },
];

export const PLAYER_STATUSES: StatusDef[] = [...PRIMER_STATUSES, ...CLASS_STATUSES];
