import * as variants from './specs/galecarver';
/**
 * Galecarver — a ranged storm-caller for the damage seat. Fights from 18–22 m: carves storm-posts into the floor that
 * pulse lightning over everything around them, snaps casts with a point-blank gale, and drives a charged Stormnail
 * down from the sky onto primed enemies. Posts are stationary ground zones, not creatures: nothing to target, nothing
 * to keep alive. Not a healer: no heals, revives or ally shields; its only shield is its own (the ultimate).
 * Resource: Static, refilling steadily and topped up by the spark chain. Frail up close: Ridgeleap and Static Drift
 * put the distance back.
 */
import type { AbilityDef, ClassDef, ClassKit, ClassPerk, StatusDef, TalentDef } from '../core/types';

const TEAL = 0x2f7f9a;
const SLATE = 0x1c2a33;
const ARC = 0x9ff0ff;
const SQUALL = 0xc8f6ff;

const ST_PASSIVE = 'st.gale.calm';
const SHOCK = 'st.shocked';

// ───────── basic chain: two forked sparks, then an instant lash of lightning ─────────

const spark1: AbilityDef = {
  id: 'gale.spark1', name: 'Fork Spark', icon: '⚡', school: 'storm',
  hudTags: ['single_damage'],
  description: 'Flick a forked spark at up to 22 m for 24% power. Restores 3 Static.',
  cooldown: 0, castTime: 0.22, recovery: 0.26, range: 22, targeting: 'direction', gain: 3, moveMult: 0.7,
  effects: [{
    type: 'projectile', speed: 36, range: 22, radius: 0.35, visual: 'gale_spark',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.24 }, school: 'storm', stagger: 3, feel: 'small' }],
  }],
  comboNext: 'gale.spark2', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'storm_carve', release: 'lightning', impact: 'storm', anim: 'cast_fwd', color: ARC },
};
const spark2: AbilityDef = {
  id: 'gale.spark2', name: 'Crackle Spark', icon: '⚡', school: 'storm',
  hudTags: ['single_damage'],
  description: 'A second, crackling spark at up to 22 m for 26% power. Restores 3 Static.',
  cooldown: 0, castTime: 0.22, recovery: 0.26, range: 22, targeting: 'direction', gain: 3, moveMult: 0.7,
  effects: [{
    type: 'projectile', speed: 36, range: 22, radius: 0.35, visual: 'gale_spark',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.26 }, school: 'storm', stagger: 4, feel: 'small' }],
  }],
  comboNext: 'gale.spark3', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'storm_carve', release: 'lightning', impact: 'storm', anim: 'cast_fwd', color: ARC },
};
const spark3: AbilityDef = {
  id: 'gale.spark3', name: 'Thunderlash', icon: '🌩️', school: 'storm',
  hudTags: ['aoe_damage'],
  description: 'Finisher: lash a 20 m line of lightning that strikes the first 2 enemies on it at once for 50% power each, Shocking them (primed). Restores 8 Static.',
  cooldown: 0, castTime: 0.25, recovery: 0.34, range: 20, targeting: 'direction', gain: 8, moveMult: 0.5,
  effects: [{
    type: 'damage', shape: { kind: 'line', length: 20, width: 1.4 }, maxTargets: 2, amount: { power: 0.5 }, school: 'storm', stagger: 12, feel: 'medium',
    onHit: [{ type: 'status', status: SHOCK }],
  }],
  feel: 'medium', tags: ['basic', 'ranged', 'finisher', 'primer'],
  vfx: { cast: 'storm_carve', release: 'lightning', impact: 'storm', anim: 'cast_fwd', color: SQUALL },
};

// ───────── heavy: a charged sky-strike on the ground that detonates primers ─────────

const nail: AbilityDef = {
  id: 'gale.nail', name: 'Stormnail', icon: '🔩', school: 'storm',
  hudTags: ['aoe_damage'],
  description: 'Charge for 0.6 s while the strike point follows your target, then nail a bolt from the sky into a 2.5 m circle up to 24 m away: 160% power, and each primed enemy in it is detonated for another 120% power and refunds 15 Static. Costs 30 Static.',
  // the class's readable commitment: slows you to 35% while you call it down; only your own dodge cancels it
  cooldown: 7, cost: 30, castTime: 0.6, recovery: 0.3, range: 24, targeting: 'ground', moveMult: 0.35, tracking: true,
  telegraph: { kind: 'circle', radius: 2.5, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 2.5 }, delay: 0.2, duration: 0, visual: 'sky_strike',
    onTick: [
      {
        type: 'detonate', shape: { kind: 'target' }, refund: 15,
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.2 }, school: 'storm', stagger: 30, feel: 'large' }],
      },
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 1.6 }, school: 'storm', stagger: 35, feel: 'large' },
    ],
  }],
  feel: 'large', tags: ['heavy', 'ranged', 'detonator', 'charged', 'ground'],
  vfx: { cast: 'storm_carve', release: 'lightning', impact: 'storm', anim: 'cast_up', color: SQUALL },
};

// ───────── a1: a carved storm-post (stationary zone) that Shocks everything around it ─────────

const post: AbilityDef = {
  id: 'gale.post', name: 'Carve Stormpost', icon: '🪵', school: 'storm',
  hudTags: ['summon', 'aoe_damage'],
  description: 'Carve a storm-post into the floor up to 22 m away. After 0.4 s it pulses once a second for 10 s, striking enemies within 7 m for 16% power and Shocking them (primed). Costs 25 Static.',
  cooldown: 14, cost: 25, castTime: 0.3, recovery: 0.3, range: 22, targeting: 'ground', telegraph: { kind: 'circle', radius: 7, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 7 }, delay: 0.4, duration: 10, interval: 1, visual: 'storm_post',
    onTick: [{
      type: 'damage', shape: { kind: 'target' }, amount: { power: 0.16 }, school: 'storm', stagger: 3, feel: 'small',
      onHit: [{ type: 'status', status: SHOCK }],
    }],
  }],
  feel: 'medium', tags: ['totem', 'summon', 'primer', 'aoe', 'ground', 'ranged'],
  vfx: { cast: 'storm_carve', release: 'totem_plant', impact: 'storm', anim: 'slam', color: ARC },
};

// ───────── a2: point-blank gale: interrupt + knock away ─────────

const snapgale: AbilityDef = {
  id: 'gale.snapgale', name: 'Snapgale', icon: '🌬️', school: 'storm',
  hudTags: ['interrupt', 'crowd_control', 'aoe_damage'],
  description: 'Instantly snap a gale through a 70° cone out to 9 m: interrupts every cast in it (4 s lockout), strikes for 35% power and pushes enemies 3 m away. Restores 10 Static.',
  cooldown: 12, castTime: 0, recovery: 0.25, range: 9, targeting: 'direction', gain: 10,
  effects: [
    { type: 'interrupt', shape: { kind: 'cone', range: 9, arcDeg: 70 }, lockout: 4 },
    { type: 'damage', shape: { kind: 'cone', range: 9, arcDeg: 70 }, amount: { power: 0.35 }, school: 'storm', stagger: 25, feel: 'medium' },
    { type: 'displace', shape: { kind: 'cone', range: 9, arcDeg: 70 }, mode: 'push', distance: 3 },
  ],
  feel: 'medium', tags: ['interrupt', 'control', 'aoe'],
  vfx: { release: 'gust', impact: 'storm', anim: 'cast_fwd', color: SQUALL },
};

// ───────── a3: crack the ground underfoot, then leap back out of reach ─────────

const ridge: AbilityDef = {
  id: 'gale.ridge', name: 'Ridgeleap', icon: '🏔️', school: 'storm',
  hudTags: ['mobility', 'shield', 'aoe_damage'],
  description: 'Crack the ground where you stand (60% power to enemies within 3.5 m, Shocking them (primed)) and leap 8 m back, away from your aim, wrapped in a static shield of 40% power for 3 s (yours only). Costs 15 Static.',
  cooldown: 10, cost: 15, castTime: 0, recovery: 0.25, range: 8, targeting: 'direction',
  effects: [
    {
      type: 'damage', shape: { kind: 'circle', radius: 3.5 }, amount: { power: 0.6 }, school: 'storm', stagger: 15, feel: 'medium',
      onHit: [{ type: 'status', status: SHOCK }],
    },
    // a self shield only: the class stays a non-healer (no ally shields)
    { type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 0.4 }, duration: 3 },
    { type: 'dash', distance: 8, duration: 0.2, direction: 'back', through: true },
  ],
  feel: 'medium', tags: ['mobility', 'escape', 'aoe', 'primer'],
  vfx: { release: 'lightning', impact: 'storm', anim: 'cast_up', color: ARC },
};

// ───────── ultimate: a great storm-post behind a self shield ─────────

const ult: AbilityDef = {
  id: 'gale.ult', name: 'Stormcrown Post', icon: '🌪️', school: 'storm',
  hudTags: ['summon', 'aoe_damage', 'shield'],
  description: 'Shield yourself for 80% power for 4 s and raise a great storm-post up to 20 m away. After 0.5 s it strikes everything within 9 m every 0.5 s for 8 s, 24% power each time.',
  cooldown: 60, castTime: 0.35, recovery: 0.4, range: 20, targeting: 'ground', telegraph: { kind: 'circle', radius: 9, at: 'aim' },
  effects: [
    { type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 0.8 }, duration: 4 },
    {
      type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 9 }, delay: 0.5, duration: 8, interval: 0.5, visual: 'storm_crown',
      onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.24 }, school: 'storm', stagger: 6, feel: 'small' }],
    },
  ],
  feel: 'large', tags: ['ultimate', 'burst', 'totem', 'summon', 'aoe', 'ranged'],
  vfx: { cast: 'storm_carve', release: 'totem_plant', impact: 'storm', anim: 'cast_up', color: SQUALL },
};

// ───────── dodge: a short static blink ─────────

const dodge: AbilityDef = {
  id: 'gale.drift', name: 'Static Drift', icon: '💨', school: 'storm',
  hudTags: ['mobility'],
  description: 'Scatter into static and reform 7 m away in your move direction, untouchable in between. 2 charges.',
  cooldown: 6, charges: 2, castTime: 0, recovery: 0.15, range: 7, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 7, duration: 0.06, direction: 'move', iframes: true, through: true }],
  feel: 'small', tags: ['dodge', 'mobility', 'blink'],
  vfx: { release: 'blink', anim: 'cast_up', color: ARC },
};

export const GALECARVER_ABILITIES: AbilityDef[] = [spark1, spark2, spark3, nail, post, snapgale, ridge, ult, dodge];

export const GALECARVER_STATUSES: StatusDef[] = [
  {
    id: ST_PASSIVE, name: 'Eye of the Gale', icon: '🌀', kind: 'buff', duration: Infinity,
    description: 'Galecarver passive: +5% haste and +1 Static per second.',
    mods: [{ stat: 'haste', add: 0.05 }, { stat: 'resourceRegen', add: 1 }], tags: ['passive'],
  },
];

const talents: TalentDef[] = [
  // ── Thunderhead: the sky-strike and the great post ──
  {
    id: 'gale.t.charged', name: 'Charged Air', icon: '⚡', branch: 0, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'gale.t.nail', name: 'Deeper Nail', icon: '🔩', branch: 0, tier: 1, maxRank: 3,
    description: 'Stormnail deals 10% more damage per rank (detonations included) [×].',
    mods: [{ kind: 'ability', abilityId: 'gale.nail', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'gale.t.fork', name: 'Forked Strike', icon: '🌩️', branch: 0, tier: 2, maxRank: 1,
    description: 'Stormnail\'s bolt forks as it lands: enemies 2.5 to 5 m from the strike point take 45% power.',
    mods: [{
      kind: 'addEffect', abilityId: 'gale.nail', effect: {
        type: 'zone', at: 'aim', shape: { kind: 'ring', inner: 2.5, outer: 5 }, delay: 0.2, duration: 0, visual: 'sky_strike',
        onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.45 }, school: 'storm', stagger: 10, feel: 'medium' }],
      },
    }],
  },
  {
    id: 'gale.t.peal', name: 'Pealing Crown', icon: '🌪️', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: Stormcrown Post recharges 15 s faster and its strikes hit 20% harder [×].',
    mods: [{ kind: 'ability', abilityId: 'gale.ult', field: 'cooldown', add: -15 }, { kind: 'ability', abilityId: 'gale.ult', field: 'damage', mul: 1.2 }],
  },
  // ── Stormposts: the carved posts ──
  {
    id: 'gale.t.grain', name: 'Seasoned Grain', icon: '🪵', branch: 1, tier: 0, maxRank: 4,
    description: '+5% critical strike damage per rank [+].', mods: [{ kind: 'stat', mod: { stat: 'critBonus', add: 0.05 } }],
  },
  {
    id: 'gale.t.carving', name: 'Deep Carving', icon: '🪓', branch: 1, tier: 1, maxRank: 2,
    description: 'Carve Stormpost covers a 10% wider circle and recharges 1 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'gale.post', field: 'radius', mul: 1.1 }, { kind: 'ability', abilityId: 'gale.post', field: 'cooldown', add: -1 }],
  },
  {
    id: 'gale.t.heartwood', name: 'Struck Heartwood', icon: '💥', branch: 1, tier: 2, maxRank: 1,
    description: 'Carving a Stormpost discharges the ground: enemies within 7 m of it that are Ignited, Marked, Chilled or Cracked are detonated for 70% power.',
    mods: [{
      kind: 'addEffect', abilityId: 'gale.post', effect: {
        type: 'detonate', shape: { kind: 'circle', radius: 7, at: 'aim' }, primers: ['ignite', 'mark', 'chill', 'sunder'],
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.7 }, school: 'storm', stagger: 15, feel: 'large' }],
      },
    }],
  },
  {
    id: 'gale.t.twin', name: 'Twin Posts', icon: '🗿', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Carve Stormpost holds 2 charges, and its posts (and their Shock) last 50% longer.',
    mods: [{ kind: 'ability', abilityId: 'gale.post', field: 'charges', add: 1 }, { kind: 'ability', abilityId: 'gale.post', field: 'duration', mul: 1.5 }],
  },
  // ── Groundwire: staying alive at range ──
  {
    id: 'gale.t.hide', name: 'Weathered Hide', icon: '🦌', branch: 2, tier: 0, maxRank: 4,
    description: '+4% max health per rank.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.04 } }],
  },
  {
    id: 'gale.t.drift', name: 'Loose Static', icon: '💨', branch: 2, tier: 1, maxRank: 3,
    description: 'Static Drift recharges 0.5 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'gale.drift', field: 'cooldown', add: -0.5 }],
  },
  {
    id: 'gale.t.ridge', name: 'Long Ridge', icon: '🏔️', branch: 2, tier: 2, maxRank: 2,
    description: 'Ridgeleap recharges 1.5 s faster and cracks a 10% wider circle per rank.',
    mods: [{ kind: 'ability', abilityId: 'gale.ridge', field: 'cooldown', add: -1.5 }, { kind: 'ability', abilityId: 'gale.ridge', field: 'radius', mul: 1.1 }],
  },
  {
    id: 'gale.t.squall', name: 'Squall Mantle', icon: '🛡️', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: every Snapgale also shields you (only you) for 50% power for 4 s.',
    mods: [{ kind: 'addEffect', abilityId: 'gale.snapgale', hudTags: ['shield'], effect: { type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 0.5 }, duration: 4 } }],
  },
];

export const GALECARVER: ClassDef = {
  id: 'class.galecarver', key: 'galecarver', role: 'dps', name: 'Galecarver',
  tagline: 'Carve the post. Call the sky.',
  description: 'A ranged storm-caller who fights from 18 to 22 m. Carve Stormpost plants a post that pulses lightning and Shocks everything near it, Snapgale snaps casts and throws enemies back, and the charged Stormnail drives a bolt down from the sky that detonates every primer it finds. Not a healer. Frail up close: Ridgeleap and Static Drift put the distance back.',
  color: TEAL, resourceName: 'Static', resourceColor: 0x6fd8ff,
  // level-1 values before starter gear: a frail caster like the Mage, a touch sturdier
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 820, power: 90, armor: 0.06, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 5.8, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 5, poise: 90,
  },
  loadout: { basic: 'gale.spark1', heavy: 'gale.nail', a1: 'gale.post', a2: 'gale.snapgale', a3: 'gale.ridge', ult: 'gale.ult', dodge: 'gale.drift' },
  branchNames: ['Thunderhead', 'Stormposts', 'Groundwire'],
  talents,
  visual: {
    archetype: 'humanoid', build: 'medium', scale: 1, primary: TEAL, secondary: SLATE, glow: ARC,
    weapon: 'carved_staff', headgear: 'antler_circlet', extras: ['fetishes', 'mantle'],
  },
  passives: [ST_PASSIVE],
};

export const GALECARVER_COMPANION_BUILD: string[] = [
  'gale.t.charged', 'gale.t.charged', 'gale.t.nail', 'gale.t.nail', 'gale.t.fork', 'gale.t.charged', 'gale.t.nail', 'gale.t.peal',
  'gale.t.charged', 'gale.t.charged',
  'gale.t.grain', 'gale.t.grain', 'gale.t.carving', 'gale.t.carving', 'gale.t.heartwood', 'gale.t.grain', 'gale.t.twin',
  'gale.t.hide', 'gale.t.hide', 'gale.t.drift',
];

export const GALECARVER_PERKS: ClassPerk[] = [
  { id: 'perk.gale.drift', name: 'Third Drift', description: '+1 Static Drift charge.', mods: [{ kind: 'ability', abilityId: 'gale.drift', field: 'charges', add: 1 }] },
  {
    id: 'perk.gale.nail', name: 'Quick Nail', description: 'Stormnail charges 0.2 s faster and costs 5 less Static.',
    mods: [{ kind: 'ability', abilityId: 'gale.nail', field: 'castTime', add: -0.2 }, { kind: 'ability', abilityId: 'gale.nail', field: 'cost', add: -5 }],
  },
  { id: 'perk.gale.post', name: 'Broad Stormpost', description: 'Carve Stormpost covers a 20% wider circle.', mods: [{ kind: 'ability', abilityId: 'gale.post', field: 'radius', mul: 1.2 }] },
  { id: 'perk.gale.snapgale', name: 'Ready Snapgale', description: 'Snapgale recharges 3 s faster.', mods: [{ kind: 'ability', abilityId: 'gale.snapgale', field: 'cooldown', add: -3 }] },
];

/** everything the Galecarver contributes; src/data/index.ts registers it */
GALECARVER.specs = variants.specs(GALECARVER);
export const GALECARVER_KIT: ClassKit = {
  customEffects: variants.customEffects,
  def: GALECARVER,
  abilities: [...GALECARVER_ABILITIES, ...variants.skills],
  statuses: [...GALECARVER_STATUSES, ...variants.statuses],
  companionBuild: GALECARVER_COMPANION_BUILD,
  perks: GALECARVER_PERKS,
};
