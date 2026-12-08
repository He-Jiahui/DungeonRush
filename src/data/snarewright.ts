import * as variants from './specs/snarewright';
/**
 * Snarewright — a fletcher-trapper for the damage seat. Fights from 22–26 m with a longbow and seeds the ground with
 * snares: Gripjaw Snare waits armed until prey steps in, then bites, holds and Marks it; Blastcask Snare waits the same
 * way and bursts in fire, blowing every Mark it catches; the long, readable Longdraw cashes in whatever is primed.
 * Resource: Tension, drawn back into the string by the arrow chain. Frail up close: Recoil Shot snaps a cast and
 * springs back out of reach, and Briar Tumble rolls clear.
 *
 * Traps are zones with ZoneEffect.trap: they never tick while they wait and fire exactly once when a hostile is inside.
 */
import type { AbilityDef, ClassDef, ClassKit, ClassPerk, StatusDef, TalentDef } from '../core/types';

const MOSS = 0x3f6b3a;
const BARK = 0x2b2216;
const SAP = 0xd8ff8a;
const POWDER = 0xff9a3a;

const ST_GRIPPED = 'st.snare.gripped';
const ST_PASSIVE = 'st.snare.patient';

// ───────── basic chain: three arrows, the last a piercing broadhead that Marks ─────────

const shot1: AbilityDef = {
  id: 'snare.shot1', name: 'Reed Shot', icon: '🏹', school: 'physical',
  hudTags: ['single_damage'],
  description: 'Loose a reed arrow at up to 26 m for 24% power. Builds 4 Tension.',
  cooldown: 0, castTime: 0.2, recovery: 0.24, range: 26, targeting: 'direction', gain: 4, moveMult: 0.75,
  effects: [{
    type: 'projectile', speed: 44, range: 26, radius: 0.35, visual: 'hunt_arrow',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.24 }, school: 'physical', stagger: 3, feel: 'small' }],
  }],
  comboNext: 'snare.shot2', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'bow_draw', release: 'arrow_loose', impact: 'spark', anim: 'shoot', color: SAP },
};
const shot2: AbilityDef = {
  id: 'snare.shot2', name: 'Fletch Shot', icon: '🏹', school: 'physical',
  hudTags: ['single_damage'],
  description: 'A second, quicker-nocked arrow at up to 26 m for 26% power. Builds 4 Tension.',
  cooldown: 0, castTime: 0.2, recovery: 0.24, range: 26, targeting: 'direction', gain: 4, moveMult: 0.75,
  effects: [{
    type: 'projectile', speed: 44, range: 26, radius: 0.35, visual: 'hunt_arrow',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.26 }, school: 'physical', stagger: 4, feel: 'small' }],
  }],
  comboNext: 'snare.shot3', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'bow_draw', release: 'arrow_loose', impact: 'spark', anim: 'shoot', color: SAP },
};
const shot3: AbilityDef = {
  id: 'snare.shot3', name: 'Broadhead', icon: '🎯', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Finisher: a broad-headed arrow out to 26 m that pierces 2 enemies for 48% power each and Marks them (primed). Builds 8 Tension.',
  cooldown: 0, castTime: 0.28, recovery: 0.34, range: 26, targeting: 'direction', gain: 8, moveMult: 0.55,
  effects: [{
    type: 'projectile', speed: 48, range: 26, radius: 0.45, pierce: 1, visual: 'barbed_arrow',
    onHit: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.48 }, school: 'physical', stagger: 12, feel: 'medium' },
      { type: 'status', shape: { kind: 'target' }, status: 'st.marked' },
    ],
  }],
  feel: 'medium', tags: ['basic', 'ranged', 'finisher', 'primer'],
  vfx: { cast: 'bow_draw', release: 'arrow_loose', impact: 'spark', anim: 'shoot', color: SAP },
};

// ───────── heavy: the long draw that detonates primers ─────────

const longdraw: AbilityDef = {
  id: 'snare.longdraw', name: 'Longdraw', icon: '🪶', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Draw for 0.75 s, then loose a barbed arrow out to 30 m that pierces 3 enemies: 150% power each, and a primed enemy is detonated for another 120% power and refunds 15 Tension. Costs 30 Tension.',
  // the class's signature commitment: a long, visible draw walked at 30% speed, cancelled only by the dodge
  cooldown: 7, cost: 30, castTime: 0.75, recovery: 0.3, range: 30, targeting: 'direction', moveMult: 0.3, tracking: true, telegraph: 'auto',
  effects: [{
    type: 'projectile', speed: 60, range: 30, radius: 0.55, pierce: 2, visual: 'barbed_arrow',
    onHit: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 1.5 }, school: 'physical', stagger: 35, feel: 'large' },
      {
        type: 'detonate', shape: { kind: 'target' }, refund: 15,
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.2 }, school: 'physical', stagger: 30, feel: 'large' }],
      },
    ],
  }],
  feel: 'large', tags: ['heavy', 'ranged', 'detonator', 'charged'],
  vfx: { cast: 'bow_draw', release: 'arrow_loose', impact: 'burst', anim: 'shoot', color: SAP },
};

// ───────── a1: a jaw trap that waits for prey (root + Mark) ─────────

const gripjaw: AbilityDef = {
  id: 'snare.gripjaw', name: 'Gripjaw Snare', icon: '🪤', school: 'physical',
  hudTags: ['crowd_control', 'aoe_damage'],
  description: 'Toss a jaw trap up to 24 m. It arms after 0.5 s and waits up to 20 s; the first enemy to step within 2.5 m springs it: 60% power to everything inside, held fast for 2 s and Marked (primed). 2 charges. Costs 15 Tension.',
  cooldown: 10, charges: 2, cost: 15, castTime: 0.25, recovery: 0.3, range: 24, targeting: 'ground', telegraph: { kind: 'circle', radius: 2.5, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 2.5 }, delay: 0.5, duration: 20, trap: true, visual: 'snare_jaw',
    onTick: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.6 }, school: 'physical', stagger: 20, feel: 'medium' },
      { type: 'status', shape: { kind: 'target' }, status: ST_GRIPPED },
      { type: 'status', shape: { kind: 'target' }, status: 'st.marked' },
    ],
  }],
  feel: 'medium', tags: ['trap', 'ground', 'primer', 'control', 'ranged'],
  vfx: { cast: 'bow_draw', release: 'trap_toss', impact: 'spark', anim: 'cast_fwd', color: MOSS },
};

// ───────── a2: instant interrupt that springs the archer back ─────────

const recoil: AbilityDef = {
  id: 'snare.recoil', name: 'Recoil Shot', icon: '↩️', school: 'physical',
  hudTags: ['interrupt', 'mobility', 'single_damage'],
  description: 'Instantly snap an arrow along a 26 m line: interrupts every cast it crosses (4 s lockout) and hits the first enemy for 40% power, while the recoil throws you 5 m back. Builds 10 Tension.',
  cooldown: 12, castTime: 0, recovery: 0.2, range: 26, targeting: 'direction', gain: 10,
  effects: [
    { type: 'interrupt', shape: { kind: 'line', length: 26, width: 1.6 }, lockout: 4 },
    { type: 'damage', shape: { kind: 'line', length: 26, width: 1.6 }, maxTargets: 1, amount: { power: 0.4 }, school: 'physical', stagger: 20, feel: 'medium' },
    { type: 'dash', distance: 5, duration: 0.18, direction: 'back' },
  ],
  feel: 'medium', tags: ['interrupt', 'ranged', 'mobility', 'escape'],
  vfx: { release: 'arrow_loose', impact: 'spark', anim: 'shoot', color: SAP },
};

// ───────── a3: a blast cask that waits, then blows Marks and sets fires ─────────

const cask: AbilityDef = {
  id: 'snare.cask', name: 'Blastcask Snare', icon: '🛢️', school: 'fire',
  hudTags: ['aoe_damage', 'crowd_control'],
  description: 'Roll a powder cask up to 24 m. It arms after 0.6 s and waits up to 20 s; the first enemy to step within 4 m sets it off: Marked enemies inside are detonated for 90% power, then everything inside takes 130% power, is knocked back and Ignited (primed). Costs 30 Tension.',
  cooldown: 14, cost: 30, castTime: 0.3, recovery: 0.3, range: 24, targeting: 'ground', telegraph: { kind: 'circle', radius: 4, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 4 }, delay: 0.6, duration: 20, trap: true, visual: 'snare_cask',
    onTick: [
      // blow the Mark first, then set the fire, so the blast never consumes the Ignite it applies
      {
        type: 'detonate', shape: { kind: 'target' }, primers: ['mark'],
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.9 }, school: 'fire', stagger: 15, feel: 'large' }],
      },
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 1.3 }, school: 'fire', stagger: 30, knockback: 1.5, feel: 'large' },
      { type: 'status', shape: { kind: 'target' }, status: 'st.ignited' },
    ],
  }],
  feel: 'large', tags: ['trap', 'ground', 'aoe', 'detonator', 'primer', 'ranged'],
  vfx: { cast: 'bow_draw', release: 'trap_toss', impact: 'fire', anim: 'cast_fwd', color: POWDER },
};

// ───────── ultimate: a rain of arrows over the aim point ─────────

const ult: AbilityDef = {
  id: 'snare.ult', name: 'Thousandfletch', icon: '🌧️', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Loose a sky-full of arrows at a point up to 24 m away: after 0.4 s they rain on a 5.5 m circle every 0.25 s for 3 s, each volley dealing 21% power to everything inside.',
  cooldown: 60, castTime: 0.35, recovery: 0.4, range: 24, targeting: 'ground', telegraph: { kind: 'circle', radius: 5.5, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 5.5 }, delay: 0.4, duration: 3, interval: 0.25, visual: 'arrow_rain',
    onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.21 }, school: 'physical', stagger: 4, feel: 'small' }],
  }],
  feel: 'large', tags: ['ultimate', 'burst', 'aoe', 'ranged', 'ground'],
  vfx: { cast: 'bow_draw', release: 'arrow_loose', impact: 'spark', anim: 'cast_up', color: SAP },
};

// ───────── dodge: a tumbling roll ─────────

const dodge: AbilityDef = {
  id: 'snare.tumble', name: 'Briar Tumble', icon: '🍂', school: 'physical',
  hudTags: ['mobility'],
  description: 'Tumble 6 m in your move direction, untouchable while rolling. 2 charges.',
  cooldown: 5, charges: 2, castTime: 0, recovery: 0.15, range: 6, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 6, duration: 0.25, direction: 'move', iframes: true }],
  feel: 'small', tags: ['dodge', 'mobility'],
  vfx: { release: 'none', anim: 'spin', color: MOSS },
};

export const SNAREWRIGHT_ABILITIES: AbilityDef[] = [shot1, shot2, shot3, longdraw, gripjaw, recoil, cask, ult, dodge];

export const SNAREWRIGHT_STATUSES: StatusDef[] = [
  {
    id: ST_PASSIVE, name: 'Patient String', icon: '🧵', kind: 'buff', duration: Infinity,
    description: 'Snarewright passive: +5% critical strike chance and +1 Tension per second.',
    mods: [{ stat: 'crit', add: 0.05 }, { stat: 'resourceRegen', add: 1 }], tags: ['passive'],
  },
  {
    id: ST_GRIPPED, name: 'Gripjaw Hold', icon: '🪤', kind: 'debuff', duration: 2, root: true, dispellable: true,
    description: 'Caught in a jaw trap: cannot move.', vfx: 'snared', tags: ['cc'],
  },
];

/** the side arrows the Flanking Fletch talent adds to Longdraw */
const FLANK_ARROWS: AbilityDef['effects'][number] = {
  type: 'projectile', speed: 50, range: 26, radius: 0.35, count: 2, spreadDeg: 24, visual: 'hunt_arrow',
  onHit: [
    { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.45 }, school: 'physical', stagger: 6, feel: 'small' },
    { type: 'status', shape: { kind: 'target' }, status: 'st.marked' },
  ],
};

/** the jaw the Parting Jaw talent drops where Recoil Shot leaves from */
const PARTING_JAW: AbilityDef['effects'][number] = {
  type: 'zone', at: 'self', shape: { kind: 'circle', radius: 2 }, delay: 0.3, duration: 10, trap: true, visual: 'snare_jaw',
  onTick: [
    { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.4 }, school: 'physical', stagger: 15, feel: 'medium' },
    { type: 'status', shape: { kind: 'target' }, status: ST_GRIPPED },
  ],
};

const talents: TalentDef[] = [
  // ── Longbow: the long draw and the arrow rain ──
  {
    id: 'snare.t.sinew', name: 'Drawn Sinew', icon: '💪', branch: 0, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'snare.t.barbs', name: 'Barbed Heads', icon: '🪶', branch: 0, tier: 1, maxRank: 3,
    description: 'Longdraw deals 10% more damage per rank (detonations included) [×].',
    mods: [{ kind: 'ability', abilityId: 'snare.longdraw', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'snare.t.flank', name: 'Flanking Fletch', icon: '🏹', branch: 0, tier: 2, maxRank: 1,
    description: 'Longdraw also looses two arrows 12° to either side that deal 45% power each and Mark what they hit (primed).',
    mods: [{ kind: 'addEffect', abilityId: 'snare.longdraw', effect: FLANK_ARROWS }],
  },
  {
    id: 'snare.t.sky', name: 'Sky of Shafts', icon: '🌧️', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: Thousandfletch rains 50% longer (4.5 s) and recharges 15 s faster.',
    mods: [{ kind: 'ability', abilityId: 'snare.ult', field: 'duration', mul: 1.5 }, { kind: 'ability', abilityId: 'snare.ult', field: 'cooldown', add: -15 }],
  },
  // ── Snarecraft: the traps ──
  {
    id: 'snare.t.honed', name: 'Honed Barbs', icon: '🔪', branch: 1, tier: 0, maxRank: 4,
    description: '+1% critical strike chance per rank.', mods: [{ kind: 'stat', mod: { stat: 'crit', add: 0.01 } }],
  },
  {
    id: 'snare.t.springs', name: 'Oiled Springs', icon: '⚙️', branch: 1, tier: 1, maxRank: 2,
    description: 'Gripjaw Snare and Blastcask Snare recharge 1 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'snare.gripjaw', field: 'cooldown', add: -1 }, { kind: 'ability', abilityId: 'snare.cask', field: 'cooldown', add: -1 }],
  },
  {
    id: 'snare.t.jaws', name: 'Hungry Jaws', icon: '🦷', branch: 1, tier: 2, maxRank: 2,
    description: 'Gripjaw Snare waits 25% longer, and its hold and Mark last 25% longer per rank.',
    mods: [{ kind: 'ability', abilityId: 'snare.gripjaw', field: 'duration', mul: 1.25 }],
  },
  {
    id: 'snare.t.hoard', name: 'Powder Hoard', icon: '🧨', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Blastcask Snare holds 2 charges and blasts 20% harder [×].',
    mods: [{ kind: 'ability', abilityId: 'snare.cask', field: 'charges', add: 1 }, { kind: 'ability', abilityId: 'snare.cask', field: 'damage', mul: 1.2 }],
  },
  // ── Wayfaring: staying out of reach ──
  {
    id: 'snare.t.hide', name: 'Trailworn Hide', icon: '🧥', branch: 2, tier: 0, maxRank: 4,
    description: '+4% max health per rank.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.04 } }],
  },
  {
    id: 'snare.t.tumble', name: 'Loose Limbs', icon: '🍂', branch: 2, tier: 1, maxRank: 3,
    description: 'Briar Tumble recharges 0.5 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'snare.tumble', field: 'cooldown', add: -0.5 }],
  },
  {
    id: 'snare.t.parting', name: 'Parting Jaw', icon: '🪤', branch: 2, tier: 2, maxRank: 1,
    description: 'Recoil Shot drops a jaw trap where you stood: it arms after 0.3 s, waits up to 10 s, and bites enemies within 2 m for 40% power, holding them fast for 2 s.',
    mods: [{ kind: 'addEffect', abilityId: 'snare.recoil', hudTags: ['crowd_control', 'aoe_damage'], effect: PARTING_JAW }],
  },
  {
    id: 'snare.t.road', name: 'Far Wanderer', icon: '🧭', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: Recoil Shot holds 2 charges, and its recoil carries you 3 m further (8 m).',
    mods: [{ kind: 'ability', abilityId: 'snare.recoil', field: 'charges', add: 1 }, { kind: 'ability', abilityId: 'snare.recoil', field: 'range', add: 3 }],
  },
];

export const SNAREWRIGHT: ClassDef = {
  id: 'class.snarewright', key: 'snarewright', role: 'dps', name: 'Snarewright',
  tagline: 'Set the ground. Wait for the step.',
  description: 'A fletcher-trapper who fights from 22 to 26 m. Gripjaw Snare waits for prey, then holds and Marks it; Blastcask Snare waits the same way and bursts in fire, blowing every Mark it catches; the long-drawn Longdraw pierces a line and cashes in any primer. Frail up close: Recoil Shot snaps a cast and springs you back, and Briar Tumble rolls clear.',
  color: MOSS, resourceName: 'Tension', resourceColor: 0xc8e06a,
  // level-1 values before starter gear: frail at range, like the Mage
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 820, power: 90, armor: 0.06, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 5.8, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 5, poise: 90,
  },
  loadout: { basic: 'snare.shot1', heavy: 'snare.longdraw', a1: 'snare.gripjaw', a2: 'snare.recoil', a3: 'snare.cask', ult: 'snare.ult', dodge: 'snare.tumble' },
  branchNames: ['Longbow', 'Snarecraft', 'Wayfaring'],
  talents,
  visual: { archetype: 'humanoid', build: 'slim', scale: 1, primary: MOSS, secondary: BARK, glow: SAP, weapon: 'bow', headgear: 'hood', extras: ['quiver', 'cloak'] },
  passives: [ST_PASSIVE],
};

export const SNAREWRIGHT_COMPANION_BUILD: string[] = [
  'snare.t.sinew', 'snare.t.sinew', 'snare.t.barbs', 'snare.t.barbs', 'snare.t.flank', 'snare.t.sinew', 'snare.t.barbs', 'snare.t.sky',
  'snare.t.sinew', 'snare.t.sinew',
  'snare.t.honed', 'snare.t.honed', 'snare.t.springs', 'snare.t.springs', 'snare.t.jaws', 'snare.t.honed', 'snare.t.hoard',
  'snare.t.hide', 'snare.t.hide', 'snare.t.tumble',
];

export const SNAREWRIGHT_PERKS: ClassPerk[] = [
  { id: 'perk.snare.tumble', name: 'Spare Briar', description: '+1 Briar Tumble charge.', mods: [{ kind: 'ability', abilityId: 'snare.tumble', field: 'charges', add: 1 }] },
  {
    id: 'perk.snare.longdraw', name: 'Waxed Bowstring', description: 'Longdraw draws 0.2 s faster and costs 5 less Tension.',
    mods: [{ kind: 'ability', abilityId: 'snare.longdraw', field: 'castTime', add: -0.2 }, { kind: 'ability', abilityId: 'snare.longdraw', field: 'cost', add: -5 }],
  },
  { id: 'perk.snare.gripjaw', name: 'Third Jaw', description: '+1 Gripjaw Snare charge (3 in all).', mods: [{ kind: 'ability', abilityId: 'snare.gripjaw', field: 'charges', add: 1 }] },
  { id: 'perk.snare.cask', name: 'Loose Powder', description: 'Blastcask Snare blasts a 20% wider circle.', mods: [{ kind: 'ability', abilityId: 'snare.cask', field: 'radius', mul: 1.2 }] },
];

/** everything the Snarewright contributes; src/data/index.ts registers it */
SNAREWRIGHT.specs = variants.specs(SNAREWRIGHT);
export const SNAREWRIGHT_KIT: ClassKit = {
  customEffects: variants.customEffects,
  def: SNAREWRIGHT,
  abilities: [...SNAREWRIGHT_ABILITIES, ...variants.skills],
  statuses: [...SNAREWRIGHT_STATUSES, ...variants.statuses],
  companionBuild: SNAREWRIGHT_COMPANION_BUILD,
  perks: SNAREWRIGHT_PERKS,
};
