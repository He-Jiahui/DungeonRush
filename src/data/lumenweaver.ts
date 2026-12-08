import {lumenSpecs,lumenSkills,lumenStatuses,lumenEffects} from './specs/lumenweaver';
/**
 * Lumenweaver — the healer. Ranged light-caster: smart single-target mend, healing ground, wards that cleanse,
 * a searing interrupt that Ignites, a piercing lance that detonates primers, and a chorus that raises the fallen.
 * Resource: Glow, regenerating steadily and topped up by landing light darts.
 */
import type { AbilityDef, ClassDef, ClassKit, TalentDef } from '../core/types';
import { foundingPerks } from './items';
import { CLASS_STATUSES } from './statuses';

const GOLD = 0xffe9a8;
const WHITE_GOLD = 0xfff6d8;
const SUN = 0xffc24a;

const basic1: AbilityDef = {
  id: 'heal.dart1', name: 'Lumen Dart', icon: '✨', school: 'holy',
  hudTags: ['single_damage'],
  description: 'Fire a dart of light for 16% power. Restores 3 Glow.',
  cooldown: 0, castTime: 0.15, recovery: 0.28, range: 22, targeting: 'direction', gain: 3,
  effects: [{
    type: 'projectile', speed: 32, range: 22, radius: 0.35, visual: 'bolt',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.16 }, school: 'holy', stagger: 3, feel: 'small' }],
  }],
  comboNext: 'heal.dart2', comboWindow: 0.9, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { release: 'none', impact: 'holy', anim: 'cast_fwd', color: GOLD },
};
const basic2: AbilityDef = {
  id: 'heal.dart2', name: 'Lumen Dart', icon: '✨', school: 'holy',
  hudTags: ['single_damage'],
  description: 'A second dart for 18% power. Restores 3 Glow.',
  cooldown: 0, castTime: 0.15, recovery: 0.28, range: 22, targeting: 'direction', gain: 3,
  effects: [{
    type: 'projectile', speed: 32, range: 22, radius: 0.35, visual: 'bolt',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.18 }, school: 'holy', stagger: 3, feel: 'small' }],
  }],
  comboNext: 'heal.lance', comboWindow: 0.9, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { release: 'none', impact: 'holy', anim: 'cast_fwd', color: GOLD },
};
const basic3: AbilityDef = {
  id: 'heal.lance', name: 'Prism Lance', icon: '🔆', school: 'holy',
  hudTags: ['aoe_damage'],
  description: 'Finisher: a lance that pierces every enemy in its path for 32% power. Primed enemies it passes are detonated for another 50% power and refund 5 Glow each. Restores 6 Glow.',
  cooldown: 0, castTime: 0.25, recovery: 0.36, range: 24, targeting: 'direction', gain: 6,
  effects: [{
    type: 'projectile', speed: 40, range: 24, radius: 0.5, pierce: -1, visual: 'wave',
    onHit: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.32 }, school: 'holy', stagger: 12, feel: 'medium' },
      {
        type: 'detonate', shape: { kind: 'target' }, refund: 5,
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.5 }, school: 'holy', stagger: 15, feel: 'large' }],
      },
    ],
  }],
  feel: 'medium', tags: ['basic', 'ranged', 'finisher', 'detonator'],
  vfx: { cast: 'charge_glow', release: 'beam', impact: 'holy', anim: 'cast_fwd', color: WHITE_GOLD },
};

const glare: AbilityDef = {
  id: 'heal.glare', name: 'Glarebrand', icon: '☀️', school: 'holy',
  hudTags: ['interrupt', 'aoe_damage'],
  description: 'Flare a cone of light 8 m ahead: 70% power, interrupts casts (3 s lockout) and Ignites enemies (fire over time, primed for detonation). Restores 10 Glow.',
  cooldown: 9, castTime: 0.2, recovery: 0.32, range: 8, targeting: 'direction', gain: 10,
  effects: [
    { type: 'interrupt', shape: { kind: 'cone', range: 8, arcDeg: 50 }, lockout: 3 },
    {
      type: 'damage', shape: { kind: 'cone', range: 8, arcDeg: 50 }, amount: { power: 0.7 }, school: 'holy', stagger: 20, feel: 'medium',
      onHit: [{ type: 'status', status: 'st.ignited' }],
    },
  ],
  feel: 'medium', tags: ['heavy', 'interrupt', 'primer', 'ranged'],
  vfx: { cast: 'charge_glow', release: 'nova', impact: 'fire', anim: 'cast_fwd', color: SUN },
};

const mend: AbilityDef = {
  id: 'heal.mend', name: 'Lantern Touch', icon: '💛', school: 'holy',
  hudTags: ['single_heal'],
  description: 'Heal the ally you target (or the most hurt ally in range, you included) for 180% power and leave Afterglow (12% power per second for 6 s). Costs 22 Glow.',
  cooldown: 0, cost: 22, castTime: 0.6, recovery: 0.2, range: 25, targeting: 'ally', moveMult: 0.6,
  effects: [
    { type: 'heal', shape: { kind: 'target' }, amount: { power: 1.8 }, feel: 'small' },
    { type: 'status', shape: { kind: 'target' }, affects: 'allies', status: 'st.afterglow' },
  ],
  feel: 'small', tags: ['heal', 'single-target', 'ranged'],
  vfx: { cast: 'charge_glow', release: 'heal_burst', impact: 'heal', anim: 'cast_fwd', color: GOLD },
};

const sanctuary: AbilityDef = {
  id: 'heal.sanctuary', name: 'Gleaming Ground', icon: '⭕', school: 'holy',
  hudTags: ['group_heal', 'aoe_damage'],
  description: 'Lay a 4.5 m circle of gleaming light at the aim point for 6 s: allies inside heal 32% power and enemies inside take 12% power every second. Costs 30 Glow.',
  cooldown: 14, cost: 30, castTime: 0.4, recovery: 0.25, range: 20, targeting: 'ground', telegraph: { kind: 'circle', radius: 4.5, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 4.5 }, duration: 6, interval: 1, visual: 'holy_ground',
    onTick: [
      { type: 'heal', shape: { kind: 'target' }, amount: { power: 0.32 } },
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.12 }, school: 'holy' },
    ],
  }],
  feel: 'small', tags: ['heal', 'aoe', 'ground', 'zone'],
  vfx: { cast: 'ground_rune', release: 'heal_burst', impact: 'heal', anim: 'cast_up', color: GOLD },
};

const ward: AbilityDef = {
  id: 'heal.ward', name: 'Facet Shield', icon: '💠', school: 'arcane',
  hudTags: ['shield', 'cleanse'],
  description: 'Shield an ally for 170% power for 8 s and cleanse up to 2 harmful effects. With no ally selected, protects the lowest health fraction, accounting for incoming marks. Costs 20 Glow.',
  cooldown: 10, cost: 20, castTime: 0, recovery: 0.2, range: 25, targeting: 'ally',
  effects: [
    { type: 'shield', shape: { kind: 'target' }, amount: { power: 1.7 }, duration: 8 },
    { type: 'cleanse', shape: { kind: 'target' }, count: 2 },
  ],
  feel: 'small', tags: ['defensive', 'shield', 'cleanse', 'single-target'],
  vfx: { release: 'buff_aura', impact: 'holy', anim: 'cast_fwd', color: 0xbfe8ff },
};

const ult: AbilityDef = {
  id: 'heal.ult', name: 'Dawn Chorus', icon: '🌅', school: 'holy',
  hudTags: ['revive', 'group_heal'],
  description: 'Sing up the dawn: every fallen ally within 20 m rises with 50% health, all allies within 20 m heal for 250% power and gain Dawnlit (healing over time, +15% move speed for 8 s).',
  cooldown: 90, castTime: 0.8, recovery: 0.4, range: 20, targeting: 'none', moveMult: 0.3,
  effects: [
    { type: 'revive', shape: { kind: 'circle', radius: 20 }, hpPct: 0.5 },
    { type: 'heal', shape: { kind: 'circle', radius: 20 }, amount: { power: 2.5 }, feel: 'large' },
    { type: 'status', shape: { kind: 'circle', radius: 20 }, affects: 'allies', status: 'st.dawnlit' },
  ],
  feel: 'large', tags: ['ultimate', 'heal', 'revive', 'aoe'],
  vfx: { cast: 'ground_rune', release: 'nova', impact: 'heal', anim: 'cast_up', color: WHITE_GOLD },
};

const dodge: AbilityDef = {
  id: 'heal.blink', name: 'Glimmer Hop', icon: '💫', school: 'arcane',
  hudTags: ['mobility'],
  description: 'Flash 7 m in your move direction, untouchable in transit. 2 charges.',
  cooldown: 6, charges: 2, castTime: 0, recovery: 0.15, range: 7, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 7, duration: 0.08, direction: 'move', iframes: true, through: true }],
  feel: 'small', tags: ['dodge', 'mobility', 'blink'],
  vfx: { release: 'blink', anim: 'cast_up', color: 0xbfe8ff },
};

export const LUMENWEAVER_ABILITIES: AbilityDef[] = [basic1, basic2, basic3, glare, mend, sanctuary, ward, ult, dodge];

const talents: TalentDef[] = [
  // ── Restore: healing throughput ──
  {
    id: 'heal.t.hands', name: 'Gentle Hands', icon: '🤲', branch: 0, tier: 0, maxRank: 5,
    description: '+3% healing done per rank.', mods: [{ kind: 'stat', mod: { stat: 'healPower', add: 0.03 } }],
  },
  {
    id: 'heal.t.swift', name: 'Quick Lantern', icon: '💛', branch: 0, tier: 1, maxRank: 3,
    description: 'Lantern Touch casts 0.08 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'heal.mend', field: 'castTime', add: -0.08 }],
  },
  {
    id: 'heal.t.linger', name: 'Long Glow', icon: '⭕', branch: 0, tier: 2, maxRank: 2,
    description: 'Gleaming Ground lasts 20% longer per rank.',
    mods: [{ kind: 'ability', abilityId: 'heal.sanctuary', field: 'duration', mul: 1.2 }],
  },
  {
    id: 'heal.t.seconddawn', name: 'Early Sunrise', icon: '🌅', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: Dawn Chorus recharges 30 s faster and heals 25% more.',
    mods: [{ kind: 'ability', abilityId: 'heal.ult', field: 'cooldown', add: -30 }, { kind: 'ability', abilityId: 'heal.ult', field: 'healing', mul: 1.25 }],
  },
  // ── Flare: damage ──
  {
    id: 'heal.t.focus', name: 'Kindled Will', icon: '🔥', branch: 1, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'heal.t.gaze', name: 'Brighter Brand', icon: '☀️', branch: 1, tier: 1, maxRank: 3,
    description: 'Glarebrand deals 12% more damage [×] and reaches 6% further per rank.',
    mods: [{ kind: 'ability', abilityId: 'heal.glare', field: 'damage', mul: 1.12 }, { kind: 'ability', abilityId: 'heal.glare', field: 'radius', mul: 1.06 }],
  },
  {
    id: 'heal.t.mercy', name: 'Merciful Lance', icon: '🔆', branch: 1, tier: 2, maxRank: 1,
    description: 'Prism Lance also mends allies within 6 m of you for 25% power.',
    mods: [{ kind: 'addEffect', abilityId: 'heal.lance', hudTags: ['group_heal'], effect: { type: 'heal', shape: { kind: 'circle', radius: 6 }, amount: { power: 0.25 } } }],
  },
  {
    id: 'heal.t.sunfall', name: 'Scorched Path', icon: '🌞', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Glarebrand scorches the ground it sweeps; enemies in the cone burn for 15% power every 0.5 s for 3 s.',
    mods: [{
      kind: 'addEffect', abilityId: 'heal.glare', effect: {
        type: 'zone', at: 'self', shape: { kind: 'cone', range: 8, arcDeg: 50 }, duration: 3, interval: 0.5, visual: 'fire_pool',
        onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.15 }, school: 'fire' }],
      },
    }],
  },
  // ── Shelter: wards and resilience ──
  {
    id: 'heal.t.soul', name: 'Steady Soul', icon: '🧘', branch: 2, tier: 0, maxRank: 4,
    description: '+2% armor and +1 Glow per second per rank.',
    mods: [{ kind: 'stat', mod: { stat: 'armor', add: 0.02 } }, { kind: 'stat', mod: { stat: 'resourceRegen', add: 1 } }],
  },
  {
    id: 'heal.t.thick', name: 'Deep Facets', icon: '💠', branch: 2, tier: 1, maxRank: 3,
    description: 'Facet Shield shields for 12% more per rank.',
    mods: [{ kind: 'ability', abilityId: 'heal.ward', field: 'healing', mul: 1.12 }],
  },
  {
    id: 'heal.t.quickward', name: 'Quick Facets', icon: '⏱️', branch: 2, tier: 2, maxRank: 2,
    description: 'Facet Shield recharges 1.5 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'heal.ward', field: 'cooldown', add: -1.5 }],
  },
  {
    id: 'heal.t.shelter', name: 'Facet Shelter', icon: '🔆', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: Facet Shield also makes its target take 20% less damage for 4 s.',
    mods: [{ kind: 'addEffect', abilityId: 'heal.ward', hudTags: ['damage_reduction'], effect: { type: 'status', shape: { kind: 'target' }, affects: 'allies', status: 'st.sheltered' } }],
  },
];

export const LUMENWEAVER: ClassDef = {
  id: 'class.lumenweaver', key: 'healer', role: 'healer', name: 'Lumenweaver',
  tagline: 'Light holds them up.',
  description: 'A ranged light-caster. Mends the most wounded ally, lays healing ground, wards and cleanses, and keeps Glow flowing by weaving light darts. Dawn Chorus brings the fallen back.',
  color: GOLD, resourceName: 'Glow', resourceColor: 0xffd76a,
  // level-1 values before starter gear (starter gear adds +10 power, +100 max health, +1% haste, +3% healing)
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 850, power: 90, armor: 0.08, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 6, healPower: 0.97,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 4, poise: 100,
  },
  loadout: { basic: 'heal.dart1', heavy: 'heal.glare', a1: 'heal.mend', a2: 'heal.sanctuary', a3: 'heal.ward', ult: 'heal.ult', dodge: 'heal.blink' },
  branchNames: ['Restore', 'Flare', 'Shelter'],
  talents,
  visual: { archetype: 'humanoid', build: 'medium', scale: 1, primary: 0xf4ead2, secondary: 0x8a6a2a, glow: SUN, weapon: 'staff', headgear: 'crown', extras: ['halo'] },
  passives: ['st.inner_light'],
};

export const LUMENWEAVER_COMPANION_BUILD: string[] = [
  'heal.t.hands', 'heal.t.hands', 'heal.t.swift', 'heal.t.swift', 'heal.t.hands', 'heal.t.linger', 'heal.t.swift', 'heal.t.seconddawn',
  'heal.t.hands', 'heal.t.hands', 'heal.t.linger',
  'heal.t.soul', 'heal.t.soul', 'heal.t.thick', 'heal.t.thick', 'heal.t.quickward', 'heal.t.soul', 'heal.t.shelter',
  'heal.t.focus', 'heal.t.focus',
];

/** everything this class contributes; its statuses and gear perks predate kits and stay in statuses.ts / items.ts */
LUMENWEAVER.specs=lumenSpecs(LUMENWEAVER);
export const LUMENWEAVER_KIT: ClassKit = {
  def: LUMENWEAVER,
  abilities:[...LUMENWEAVER_ABILITIES,...lumenSkills],
  customEffects:lumenEffects,
  statuses:[...CLASS_STATUSES.filter((s) => ['st.inner_light', 'st.afterglow', 'st.sheltered', 'st.dawnlit'].includes(s.id)),...lumenStatuses],
  companionBuild: LUMENWEAVER_COMPANION_BUILD,
  perks: foundingPerks('healer'),
};
