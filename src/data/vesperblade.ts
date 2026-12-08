import {bladeSpecs,bladeSkills,bladeStatuses,bladeEffects} from './specs/vesperblade';
/**
 * Vesperblade — the damage dealer. Twin-blade skirmisher built around primer → detonator loops:
 * Sigil Knife marks, Gloamstride shocks, Gloam Lunge cashes them in and refunds Verve.
 * Resource: Verve, regenerating quickly and spent on abilities.
 */
import type { AbilityDef, ClassDef, ClassKit, TalentDef } from '../core/types';
import { foundingPerks } from './items';
import { CLASS_STATUSES } from './statuses';

const VIOLET = 0xb04de0;
const MAGENTA = 0xe05fd0;
const SHADOW = 0x7a3cff;

const basic1: AbilityDef = {
  id: 'dps.cut1', name: 'Twin Cut', icon: '⚔️', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Quick cross slash for 20% power. Builds 4 Verve.',
  cooldown: 0, castTime: 0.08, recovery: 0.28, range: 2.8, targeting: 'direction', gain: 4,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 2.8, arcDeg: 100 }, amount: { power: 0.2 }, stagger: 5, feel: 'small' }],
  comboNext: 'dps.cut2', comboWindow: 0.8, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_r', color: MAGENTA },
};
const basic2: AbilityDef = {
  id: 'dps.cut2', name: 'Reverse Cut', icon: '⚔️', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Returning slash for 22% power. Builds 4 Verve.',
  cooldown: 0, castTime: 0.08, recovery: 0.28, range: 2.8, targeting: 'direction', gain: 4,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 2.8, arcDeg: 100 }, amount: { power: 0.22 }, stagger: 6, feel: 'small' }],
  comboNext: 'dps.cut3', comboWindow: 0.8, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_l', color: MAGENTA },
};
const basic3: AbilityDef = {
  id: 'dps.cut3', name: 'Spiral Gash', icon: '⚔️', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Spinning finisher for 42% power that staggers and opens a Bleed (7% power per second for 4 s). Builds 8 Verve.',
  cooldown: 0, castTime: 0.18, recovery: 0.38, range: 3, targeting: 'direction', gain: 8,
  effects: [{
    type: 'damage', shape: { kind: 'circle', radius: 3 }, amount: { power: 0.42 }, stagger: 18, feel: 'medium',
    onHit: [{ type: 'status', status: 'st.bleeding' }],
  }],
  feel: 'medium', tags: ['basic', 'melee', 'finisher', 'aoe'],
  vfx: { cast: 'weapon_glow', release: 'spin', impact: 'burst', anim: 'spin', color: MAGENTA },
};

const rend: AbilityDef = {
  id: 'dps.rend', name: 'Gloam Lunge', icon: '🌒', school: 'shadow',
  hudTags: ['aoe_damage'],
  description: 'Lunging double thrust for 80% power in a 4.5 m line. Every primed enemy hit is detonated for another 110% power; each detonation refunds 15 Verve. Costs 25 Verve.',
  cooldown: 6, cost: 25, castTime: 0.22, recovery: 0.32, range: 4.5, targeting: 'direction',
  effects: [
    { type: 'damage', shape: { kind: 'line', length: 4.5, width: 2 }, amount: { power: 0.8 }, stagger: 22, feel: 'medium' },
    {
      type: 'detonate', shape: { kind: 'line', length: 4.5, width: 2 }, refund: 15,
      bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.1 }, school: 'shadow', stagger: 25, feel: 'large' }],
    },
  ],
  feel: 'large', tags: ['heavy', 'melee', 'detonator'],
  vfx: { cast: 'weapon_glow', release: 'thrust', impact: 'shadow', anim: 'thrust', color: SHADOW },
};

const toss: AbilityDef = {
  id: 'dps.toss', name: 'Sigil Knife', icon: '🔮', school: 'shadow',
  hudTags: ['aoe_damage'],
  description: 'Hurl a sigil-carved knife that pierces up to 2 enemies for 60% power each and Marks them (+8% damage taken, primed for detonation). Costs 15 Verve.',
  cooldown: 5, cost: 15, castTime: 0.1, recovery: 0.25, range: 18, targeting: 'direction',
  effects: [{
    type: 'projectile', speed: 30, range: 18, radius: 0.45, pierce: 1, visual: 'shard',
    onHit: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.6 }, school: 'shadow', stagger: 8, feel: 'small' },
      { type: 'status', status: 'st.marked' },
    ],
  }],
  feel: 'small', tags: ['ranged', 'primer'],
  vfx: { release: 'none', impact: 'shadow', anim: 'shoot', color: SHADOW },
};

const step: AbilityDef = {
  id: 'dps.step', name: 'Gloamstride', icon: '🌀', school: 'storm',
  hudTags: ['mobility', 'aoe_damage'],
  description: 'Phase 8 m forward through enemies, untouchable on the way, cutting everything along the path for 80% power and Shocking it (storm damage over time, primed for detonation). Costs 20 Verve.',
  cooldown: 9, cost: 20, castTime: 0, recovery: 0.2, range: 8, targeting: 'direction',
  effects: [
    {
      type: 'damage', shape: { kind: 'line', length: 8, width: 2.4 }, amount: { power: 0.8 }, school: 'storm', stagger: 10, feel: 'medium',
      onHit: [{ type: 'status', status: 'st.shocked' }],
    },
    { type: 'dash', distance: 8, duration: 0.2, direction: 'aim', iframes: true, through: true },
  ],
  feel: 'medium', tags: ['mobility', 'primer', 'aoe'],
  vfx: { release: 'blink', impact: 'storm', anim: 'thrust', color: 0x9f8cff },
};

const kick: AbilityDef = {
  id: 'dps.kick', name: 'Cutting Heel', icon: '🦵', school: 'physical',
  hudTags: ['interrupt', 'aoe_damage'],
  description: 'Snap kick for 50% power that interrupts casts (4 s lockout) and staggers. Builds 15 Verve.',
  cooldown: 12, castTime: 0, recovery: 0.25, range: 3, targeting: 'direction', gain: 15,
  effects: [
    { type: 'interrupt', shape: { kind: 'cone', range: 3, arcDeg: 70 }, lockout: 4 },
    { type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 70 }, amount: { power: 0.5 }, stagger: 30, knockback: 0.8, feel: 'medium' },
  ],
  feel: 'medium', tags: ['interrupt', 'melee'],
  vfx: { release: 'thrust', impact: 'burst', anim: 'thrust', color: MAGENTA },
};

const ult: AbilityDef = {
  id: 'dps.ult', name: 'Gloaming Frenzy', icon: '🌑', school: 'shadow',
  hudTags: ['aoe_damage'],
  description: 'Detonate every primer in front of you for 120% power each, gain Gloaming Frenzy (+20% crit, +10% damage [×] for 6 s), then carve the dark for 1.5 s: 6 slashes of 60% power in a wide arc.',
  cooldown: 60, castTime: 0.15, recovery: 0.35, range: 4.5, targeting: 'direction', moveMult: 0.5,
  channel: { duration: 1.5, interval: 0.25 },
  effects: [
    {
      type: 'detonate', shape: { kind: 'cone', range: 4.5, arcDeg: 140 }, refund: 10,
      bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.2 }, school: 'shadow', stagger: 20, feel: 'large' }],
    },
    { type: 'status', affects: 'self', status: 'st.nightfall' },
  ],
  channelEffects: [{ type: 'damage', shape: { kind: 'cone', range: 4.5, arcDeg: 140 }, amount: { power: 0.6 }, school: 'shadow', stagger: 8, feel: 'medium' }],
  feel: 'large', tags: ['ultimate', 'burst', 'detonator', 'aoe', 'melee'],
  vfx: { cast: 'charge_glow', release: 'spin', impact: 'shadow', anim: 'channel', color: SHADOW },
};

const dodge: AbilityDef = {
  id: 'dps.dodge', name: 'Smoke Slip', icon: '💨', school: 'shadow',
  hudTags: ['mobility'],
  description: 'Dash 6 m through enemies in your move direction, untouchable while dashing. 2 charges.',
  cooldown: 5, charges: 2, castTime: 0, recovery: 0.15, range: 6, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 6, duration: 0.2, direction: 'move', iframes: true, through: true }],
  feel: 'small', tags: ['dodge', 'mobility'],
  vfx: { release: 'blink', anim: 'spin', color: SHADOW },
};

export const VESPERBLADE_ABILITIES: AbilityDef[] = [basic1, basic2, basic3, rend, toss, step, kick, ult, dodge];

const talents: TalentDef[] = [
  // ── Precision: crits and burst ──
  {
    id: 'dps.t.keen', name: 'Whetted Edges', icon: '🗡️', branch: 0, tier: 0, maxRank: 5,
    description: '+2% critical strike chance per rank.', mods: [{ kind: 'stat', mod: { stat: 'crit', add: 0.02 } }],
  },
  {
    id: 'dps.t.deeprend', name: 'Deeper Lunge', icon: '🌒', branch: 0, tier: 1, maxRank: 3,
    description: 'Gloam Lunge deals 10% more damage per rank (detonations included) [×].',
    mods: [{ kind: 'ability', abilityId: 'dps.rend', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'dps.t.exploit', name: 'Find the Gap', icon: '🎯', branch: 0, tier: 2, maxRank: 1,
    description: 'Spiral Gash also Marks every enemy it hits, priming them for Gloam Lunge.',
    mods: [{ kind: 'addEffect', abilityId: 'dps.cut3', effect: { type: 'status', shape: { kind: 'circle', radius: 3 }, status: 'st.marked' } }],
  },
  {
    id: 'dps.t.eclipse', name: 'Long Dusk', icon: '🌘', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: Gloaming Frenzy recharges 15 s faster and deals 20% more damage [×].',
    mods: [{ kind: 'ability', abilityId: 'dps.ult', field: 'cooldown', add: -15 }, { kind: 'ability', abilityId: 'dps.ult', field: 'damage', mul: 1.2 }],
  },
  // ── Tempo: speed and spread ──
  {
    id: 'dps.t.quickened', name: 'Quick Wrists', icon: '⏩', branch: 1, tier: 0, maxRank: 4,
    description: '+2.5% haste per rank.', mods: [{ kind: 'stat', mod: { stat: 'haste', add: 0.025 } }],
  },
  {
    id: 'dps.t.volley', name: 'Knife Volley', icon: '🔮', branch: 1, tier: 1, maxRank: 2,
    description: 'Sigil Knife recharges 1 s faster and deals 10% more damage per rank [×].',
    mods: [{ kind: 'ability', abilityId: 'dps.toss', field: 'cooldown', add: -1 }, { kind: 'ability', abilityId: 'dps.toss', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'dps.t.stormstep', name: 'Static Trail', icon: '⚡', branch: 1, tier: 2, maxRank: 1,
    description: 'Gloamstride also discharges where you started: 60% power storm damage within 3 m, Shocking enemies.',
    mods: [{
      kind: 'addEffect', abilityId: 'dps.step', effect: {
        type: 'damage', shape: { kind: 'circle', radius: 3 }, amount: { power: 0.6 }, school: 'storm', feel: 'small',
        onHit: [{ type: 'status', status: 'st.shocked' }],
      },
    }],
  },
  {
    id: 'dps.t.tempo', name: 'Ceaseless Tempo', icon: '🌪️', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Gloamstride holds 2 charges and Gloam Lunge recharges 2 s faster.',
    mods: [{ kind: 'ability', abilityId: 'dps.step', field: 'charges', add: 1 }, { kind: 'ability', abilityId: 'dps.rend', field: 'cooldown', add: -2 }],
  },
  // ── Footwork: survival and evasion ──
  {
    id: 'dps.t.shadowhide', name: 'Hidden Mail', icon: '🦇', branch: 2, tier: 0, maxRank: 4,
    description: '+4% max health per rank.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.04 } }],
  },
  {
    id: 'dps.t.fleet', name: 'Quick Slip', icon: '💨', branch: 2, tier: 1, maxRank: 3,
    description: 'Smoke Slip recharges 0.5 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'dps.dodge', field: 'cooldown', add: -0.5 }],
  },
  {
    id: 'dps.t.silence', name: 'Hard Heel', icon: '🦵', branch: 2, tier: 2, maxRank: 2,
    description: 'Cutting Heel recharges 2 s faster and reaches 15% further per rank.',
    mods: [{ kind: 'ability', abilityId: 'dps.kick', field: 'cooldown', add: -2 }, { kind: 'ability', abilityId: 'dps.kick', field: 'radius', mul: 1.15 }],
  },
  {
    id: 'dps.t.veil', name: 'Afterimage', icon: '🌫️', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: after a Smoke Slip you deal 15% more damage [×] for 3 s.',
    mods: [{ kind: 'addEffect', abilityId: 'dps.dodge', effect: { type: 'status', affects: 'self', status: 'st.veiled' } }],
  },
];

export const VESPERBLADE: ClassDef = {
  id: 'class.vesperblade', key: 'dps', role: 'dps', name: 'Vesperblade',
  tagline: 'Mark them. Break them.',
  description: 'A twin-blade skirmisher. Primes enemies with sigil knives and storm steps, then rips the primers open with Gloam Lunge for huge bursts and refunded Verve. Gloaming Frenzy turns a primed pack into a crater.',
  color: VIOLET, resourceName: 'Verve', resourceColor: 0xd17cff,
  // level-1 values before starter gear (starter gear adds +10 power, +100 max health, +1% crit, +4% crit damage)
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 950, power: 90, armor: 0.1, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 6, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 9, poise: 120,
  },
  loadout: { basic: 'dps.cut1', heavy: 'dps.rend', a1: 'dps.toss', a2: 'dps.step', a3: 'dps.kick', ult: 'dps.ult', dodge: 'dps.dodge' },
  branchNames: ['Precision', 'Tempo', 'Footwork'],
  talents,
  visual: { archetype: 'humanoid', build: 'slim', scale: 1, primary: VIOLET, secondary: 0x231a2e, glow: MAGENTA, weapon: 'daggers', headgear: 'hood', extras: ['cape', 'tendrils'] },
  passives: ['st.killing_edge'],
};

export const VESPERBLADE_COMPANION_BUILD: string[] = [
  'dps.t.keen', 'dps.t.keen', 'dps.t.deeprend', 'dps.t.deeprend', 'dps.t.exploit', 'dps.t.keen', 'dps.t.deeprend', 'dps.t.eclipse',
  'dps.t.keen', 'dps.t.keen',
  'dps.t.shadowhide', 'dps.t.shadowhide', 'dps.t.fleet', 'dps.t.fleet',
  'dps.t.quickened', 'dps.t.quickened', 'dps.t.volley', 'dps.t.volley', 'dps.t.shadowhide', 'dps.t.quickened',
];

/** everything this class contributes; its statuses and gear perks predate kits and stay in statuses.ts / items.ts */
VESPERBLADE.specs=bladeSpecs(VESPERBLADE);
export const VESPERBLADE_KIT: ClassKit = {
  def: VESPERBLADE,
  abilities:[...VESPERBLADE_ABILITIES,...bladeSkills],
  customEffects:bladeEffects,
  statuses:[...CLASS_STATUSES.filter((s) => ['st.killing_edge', 'st.bleeding', 'st.nightfall', 'st.veiled'].includes(s.id)),...bladeStatuses],
  companionBuild: VESPERBLADE_COMPANION_BUILD,
  perks: foundingPerks('dps'),
};
