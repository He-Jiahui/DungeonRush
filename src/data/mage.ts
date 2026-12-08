import * as variants from './specs/mage';
/**
 * Mage — a ranged glyph-caster for the damage seat. Fights from 16–22 m and writes every strike in the air first:
 * Rime Seal roots and Chills, Hushing Arc silences a cast and Shocks, Cinderfall drops a slow, clearly marked blow
 * that shatters frost and sets fires, and the charged Lodestar Bolt cashes every primer in.
 * Resource: Ink, refilling steadily and topped up by the bolt chain. Frail up close: Fold Step keeps the distance.
 *
 * Unlike the Lumenweaver's quick light darts, the Mage's basics are slower, heavier bolts cast standing half-still,
 * and its damage comes from long wind-ups the party can see coming (ground runes, travelling bolts, a falling star).
 */
import type { AbilityDef, ClassDef, ClassKit, ClassPerk, StatusDef, TalentDef } from '../core/types';

const INDIGO = 0x4a5fd8;
const STARLIGHT = 0x8fd8ff;
const RIME = 0xbfeaff;
const CINDER = 0xff8a3a;

const ST_ROOT = 'st.mage.rimebound';
const ST_PASSIVE = 'st.mage.steady_quill';

// ───────── basic chain: three bolts, the last a piercing lance ─────────

const bolt1: AbilityDef = {
  id: 'mage.bolt1', name: 'Quill Bolt', icon: '🖋️', school: 'arcane',
  hudTags: ['single_damage'],
  description: 'Write a bolt in the air and loose it at up to 24 m for 25% power. Restores 3 Ink.',
  cooldown: 0, castTime: 0.22, recovery: 0.26, range: 24, targeting: 'direction', gain: 3, moveMult: 0.7,
  effects: [{
    type: 'projectile', speed: 34, range: 24, radius: 0.35, visual: 'arcane_bolt',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.25 }, school: 'arcane', stagger: 3, feel: 'small' }],
  }],
  comboNext: 'mage.bolt2', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'sigil_hand', release: 'bolt_cast', impact: 'burst', anim: 'cast_fwd', color: STARLIGHT },
};
const bolt2: AbilityDef = {
  id: 'mage.bolt2', name: 'Crossed Quill', icon: '🖋️', school: 'arcane',
  hudTags: ['single_damage'],
  description: 'A second, crossing bolt at up to 24 m for 27% power. Restores 3 Ink.',
  cooldown: 0, castTime: 0.22, recovery: 0.26, range: 24, targeting: 'direction', gain: 3, moveMult: 0.7,
  effects: [{
    type: 'projectile', speed: 34, range: 24, radius: 0.35, visual: 'arcane_bolt',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.27 }, school: 'arcane', stagger: 4, feel: 'small' }],
  }],
  comboNext: 'mage.bolt3', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'sigil_hand', release: 'bolt_cast', impact: 'burst', anim: 'cast_fwd', color: STARLIGHT },
};
const bolt3: AbilityDef = {
  id: 'mage.bolt3', name: 'Inkfire Lance', icon: '🔥', school: 'fire',
  hudTags: ['aoe_damage'],
  description: 'Finisher: a burning lance out to 26 m that pierces 2 enemies for 50% power each. Restores 8 Ink.',
  cooldown: 0, castTime: 0.3, recovery: 0.36, range: 26, targeting: 'direction', gain: 8, moveMult: 0.5,
  effects: [{
    type: 'projectile', speed: 40, range: 26, radius: 0.5, pierce: 1, visual: 'fire_lance',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.5 }, school: 'fire', stagger: 12, feel: 'medium' }],
  }],
  feel: 'medium', tags: ['basic', 'ranged', 'finisher'],
  vfx: { cast: 'rune_circle', release: 'bolt_cast', impact: 'fire', anim: 'cast_fwd', color: CINDER },
};

// ───────── heavy: the charged nuke that detonates primers ─────────

const lodestar: AbilityDef = {
  id: 'mage.lodestar', name: 'Lodestar Bolt', icon: '🌠', school: 'arcane',
  hudTags: ['single_damage'],
  description: 'Charge for 0.9 s, then hurl a star out to 26 m that follows your target: 170% power, and a primed enemy is detonated for another 130% power and refunds 15 Ink. Costs 30 Ink.',
  // a real wind-up (the class's signature commitment): slows you to 30% and is cancelled only by your own dodge
  cooldown: 7, cost: 30, castTime: 0.9, recovery: 0.3, range: 26, targeting: 'direction', moveMult: 0.3, tracking: true, telegraph: 'auto',
  effects: [{
    type: 'projectile', speed: 38, range: 26, radius: 0.6, visual: 'arcane_bolt',
    onHit: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 1.7 }, school: 'arcane', stagger: 35, feel: 'large' },
      {
        type: 'detonate', shape: { kind: 'target' }, refund: 15,
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.3 }, school: 'arcane', stagger: 30, feel: 'large' }],
      },
    ],
  }],
  feel: 'large', tags: ['heavy', 'ranged', 'detonator', 'charged'],
  vfx: { cast: 'rune_circle', release: 'bolt_cast', impact: 'burst', anim: 'cast_fwd', color: INDIGO },
};

// ───────── a1: ground frost burst (primer + brief root) ─────────

const rime: AbilityDef = {
  id: 'mage.rime', name: 'Rime Seal', icon: '❄️', school: 'frost',
  hudTags: ['crowd_control', 'aoe_damage'],
  description: 'Stamp a frost seal on the ground up to 22 m away: 70% power to enemies within 4 m, Chilling them (primed) and rooting them for 1.5 s. Costs 20 Ink.',
  cooldown: 10, cost: 20, castTime: 0.3, recovery: 0.3, range: 22, targeting: 'ground', telegraph: { kind: 'circle', radius: 4, at: 'aim' },
  effects: [{
    type: 'damage', shape: { kind: 'circle', radius: 4, at: 'aim' }, amount: { power: 0.7 }, school: 'frost', stagger: 15, feel: 'medium',
    onHit: [{ type: 'status', status: 'st.chilled' }, { type: 'status', status: ST_ROOT }],
  }],
  feel: 'medium', tags: ['ranged', 'aoe', 'ground', 'primer', 'control'],
  vfx: { cast: 'rune_circle', release: 'frost_nova', impact: 'frost', anim: 'cast_up', color: RIME },
};

// ───────── a2: instant ranged interrupt (primer) ─────────

const hush: AbilityDef = {
  id: 'mage.hush', name: 'Hushing Arc', icon: '⚡', school: 'storm',
  hudTags: ['interrupt', 'single_damage'],
  description: 'Instantly snap an arc of static along a 24 m line: interrupts every cast it crosses (4 s lockout) and hits the first enemy for 45% power, Shocking it (primed). Restores 10 Ink.',
  cooldown: 12, castTime: 0, recovery: 0.2, range: 24, targeting: 'direction', gain: 10,
  effects: [
    { type: 'interrupt', shape: { kind: 'line', length: 24, width: 1.6 }, lockout: 4 },
    {
      type: 'damage', shape: { kind: 'line', length: 24, width: 1.6 }, maxTargets: 1, amount: { power: 0.45 }, school: 'storm', stagger: 20, feel: 'medium',
      onHit: [{ type: 'status', status: 'st.shocked' }],
    },
  ],
  feel: 'medium', tags: ['interrupt', 'ranged', 'primer'],
  vfx: { release: 'beam', impact: 'storm', anim: 'cast_fwd', color: 0xa8b8ff },
};

// ───────── a3: delayed, telegraphed ground strike (detonates Chill, then Ignites) ─────────

const cinderfall: AbilityDef = {
  id: 'mage.cinderfall', name: 'Cinderfall', icon: '☄️', school: 'fire',
  hudTags: ['aoe_damage'],
  description: 'Mark a 5 m star-rune up to 22 m away; 1.5 s later a burning star lands on it for 200% power, shattering Chilled enemies for another 100% power and Igniting everything it hits (primed). Costs 35 Ink.',
  cooldown: 16, cost: 35, castTime: 0.35, recovery: 0.3, range: 22, targeting: 'ground', telegraph: { kind: 'circle', radius: 5, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 5 }, delay: 1.5, duration: 0, visual: 'star_rune',
    onTick: [
      // shatter first, then set the fire, so the strike never consumes the Ignite it applies
      {
        type: 'detonate', shape: { kind: 'target' }, primers: ['chill'],
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1 }, school: 'frost', stagger: 20, feel: 'large' }],
      },
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 2 }, school: 'fire', stagger: 40, knockback: 1, feel: 'large' },
      { type: 'status', shape: { kind: 'target' }, status: 'st.ignited' },
    ],
  }],
  feel: 'large', tags: ['ranged', 'aoe', 'ground', 'delayed', 'primer', 'detonator'],
  vfx: { cast: 'rune_circle', release: 'meteor', impact: 'fire', anim: 'cast_up', color: CINDER },
};

// ───────── ultimate: a channelled barrage of homing glyphs behind a ward ─────────

const ult: AbilityDef = {
  id: 'mage.ult', name: 'Glyphstorm', icon: '🌌', school: 'arcane',
  hudTags: ['aoe_damage', 'shield'],
  description: 'Ward yourself with a shield of 100% power for 4 s, then channel for 3 s: every 0.25 s a glyph seeks your target and bursts for 38% power on everything within 2.5 m (12 glyphs).',
  cooldown: 60, castTime: 0.35, recovery: 0.4, range: 24, targeting: 'direction', moveMult: 0.4, tracking: true,
  channel: { duration: 3, interval: 0.25 },
  effects: [{ type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 1 }, duration: 4 }],
  channelEffects: [{
    type: 'projectile', speed: 30, range: 26, radius: 0.4, homing: 6, visual: 'arcane_bolt',
    onHit: [{ type: 'damage', shape: { kind: 'circle', radius: 2.5 }, amount: { power: 0.38 }, school: 'arcane', stagger: 6, feel: 'medium' }],
  }],
  feel: 'large', tags: ['ultimate', 'burst', 'ranged', 'aoe'],
  vfx: { cast: 'rune_circle', release: 'bolt_cast', impact: 'burst', anim: 'channel', color: INDIGO },
};

// ───────── dodge: a short teleport ─────────

const dodge: AbilityDef = {
  id: 'mage.fold', name: 'Fold Step', icon: '🌀', school: 'arcane',
  hudTags: ['mobility'],
  description: 'Fold space and reappear 8 m away in your move direction, untouchable in between. 2 charges.',
  cooldown: 6, charges: 2, castTime: 0, recovery: 0.15, range: 8, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 8, duration: 0.06, direction: 'move', iframes: true, through: true }],
  feel: 'small', tags: ['dodge', 'mobility', 'blink'],
  vfx: { release: 'blink', anim: 'cast_up', color: STARLIGHT },
};

export const MAGE_ABILITIES: AbilityDef[] = [bolt1, bolt2, bolt3, lodestar, rime, hush, cinderfall, ult, dodge];

export const MAGE_STATUSES: StatusDef[] = [
  {
    id: ST_PASSIVE, name: 'Steady Quill', icon: '🖋️', kind: 'buff', duration: Infinity,
    description: 'Mage passive: +5% haste and +1 Ink per second.',
    mods: [{ stat: 'haste', add: 0.05 }, { stat: 'resourceRegen', add: 1 }], tags: ['passive'],
  },
  {
    id: ST_ROOT, name: 'Rimebound', surface: 'rime', icon: '🧊', kind: 'debuff', duration: 1.5, root: true, dispellable: true,
    description: 'Frozen to the ground: cannot move.', vfx: 'chill', tags: ['cc'],
  },
];

const talents: TalentDef[] = [
  // ── Emberquill: the charged nuke and the barrage ──
  {
    id: 'mage.t.bright', name: 'Bright Ink', icon: '✒️', branch: 0, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'mage.t.lodestar', name: 'Heavier Star', icon: '🌠', branch: 0, tier: 1, maxRank: 3,
    description: 'Lodestar Bolt deals 10% more damage per rank (detonations included) [×].',
    mods: [{ kind: 'ability', abilityId: 'mage.lodestar', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'mage.t.split', name: 'Split Star', icon: '✨', branch: 0, tier: 2, maxRank: 1,
    description: 'Lodestar Bolt also flings two sparks 15° to either side that deal 45% power each.',
    mods: [{
      kind: 'addEffect', abilityId: 'mage.lodestar', hudTags: ['aoe_damage'], effect: {
        type: 'projectile', speed: 34, range: 22, radius: 0.35, count: 2, spreadDeg: 30, visual: 'arcane_bolt',
        onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.45 }, school: 'arcane', stagger: 6, feel: 'small' }],
      },
    }],
  },
  {
    id: 'mage.t.unwritten', name: 'Unwritten Sky', icon: '🌌', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: Glyphstorm recharges 15 s faster and its glyphs hit 20% harder [×].',
    mods: [{ kind: 'ability', abilityId: 'mage.ult', field: 'cooldown', add: -15 }, { kind: 'ability', abilityId: 'mage.ult', field: 'damage', mul: 1.2 }],
  },
  // ── Hoarfrost: control and shatter ──
  {
    id: 'mage.t.lens', name: 'Cold Lens', icon: '🔍', branch: 1, tier: 0, maxRank: 4,
    description: '+5% critical strike damage per rank [+].', mods: [{ kind: 'stat', mod: { stat: 'critBonus', add: 0.05 } }],
  },
  {
    id: 'mage.t.wide', name: 'Wider Seal', icon: '❄️', branch: 1, tier: 1, maxRank: 2,
    description: 'Rime Seal covers a 10% wider circle and recharges 1 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'mage.rime', field: 'radius', mul: 1.1 }, { kind: 'ability', abilityId: 'mage.rime', field: 'cooldown', add: -1 }],
  },
  {
    id: 'mage.t.brittle', name: 'Brittle Seal', icon: '💎', branch: 1, tier: 2, maxRank: 1,
    description: 'Rime Seal shatters enemies it catches that are already Ignited, Shocked, Marked or Cracked for another 80% power.',
    mods: [{
      kind: 'addEffect', abilityId: 'mage.rime', effect: {
        type: 'detonate', shape: { kind: 'circle', radius: 4, at: 'aim' }, primers: ['ignite', 'shock', 'mark', 'sunder'],
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.8 }, school: 'frost', stagger: 15, feel: 'large' }],
      },
    }],
  },
  {
    id: 'mage.t.winter', name: 'Deep Winter', icon: '🏔️', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Rime Seal holds 2 charges, and its Chill and root last 50% longer.',
    mods: [{ kind: 'ability', abilityId: 'mage.rime', field: 'charges', add: 1 }, { kind: 'ability', abilityId: 'mage.rime', field: 'duration', mul: 1.5 }],
  },
  // ── Wardscript: staying alive at range ──
  {
    id: 'mage.t.vellum', name: 'Thick Vellum', icon: '📜', branch: 2, tier: 0, maxRank: 4,
    description: '+4% max health per rank.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.04 } }],
  },
  {
    id: 'mage.t.fold', name: 'Quick Fold', icon: '🌀', branch: 2, tier: 1, maxRank: 3,
    description: 'Fold Step recharges 0.5 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'mage.fold', field: 'cooldown', add: -0.5 }],
  },
  {
    id: 'mage.t.hush', name: 'Ready Hush', icon: '⚡', branch: 2, tier: 2, maxRank: 2,
    description: 'Hushing Arc recharges 2 s faster and restores 5 more Ink per rank.',
    mods: [{ kind: 'ability', abilityId: 'mage.hush', field: 'cooldown', add: -2 }, { kind: 'ability', abilityId: 'mage.hush', field: 'gain', add: 5 }],
  },
  {
    id: 'mage.t.glass', name: 'Glass Ward', icon: '🔮', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: every Fold Step also shields you for 60% power for 4 s.',
    mods: [{ kind: 'addEffect', abilityId: 'mage.fold', hudTags: ['shield'], effect: { type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 0.6 }, duration: 4 } }],
  },
];

export const MAGE: ClassDef = {
  id: 'class.mage', key: 'mage', role: 'dps', name: 'Mage',
  tagline: 'Write the sky. Let it fall.',
  description: 'A ranged glyph-caster who fights from 16 to 22 m. Rime Seal roots and Chills, Hushing Arc snaps casts and Shocks, Cinderfall drops a slow, clearly marked star that shatters frost and sets fires, and the charged Lodestar Bolt cashes every primer in. Frail up close: Fold Step keeps the distance.',
  color: INDIGO, resourceName: 'Ink', resourceColor: 0x7f9cff,
  // level-1 values before starter gear; frailer than the Vesperblade (less health, armor and poise), same power
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 800, power: 90, armor: 0.06, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 5.8, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 5, poise: 90,
  },
  loadout: { basic: 'mage.bolt1', heavy: 'mage.lodestar', a1: 'mage.rime', a2: 'mage.hush', a3: 'mage.cinderfall', ult: 'mage.ult', dodge: 'mage.fold' },
  branchNames: ['Emberquill', 'Hoarfrost', 'Wardscript'],
  talents,
  visual: { archetype: 'humanoid', build: 'slim', scale: 1, primary: INDIGO, secondary: 0x1b2040, glow: STARLIGHT, weapon: 'tome', headgear: 'hat', extras: ['robe', 'crystals'] },
  passives: [ST_PASSIVE],
};

export const MAGE_COMPANION_BUILD: string[] = [
  'mage.t.bright', 'mage.t.bright', 'mage.t.lodestar', 'mage.t.lodestar', 'mage.t.split', 'mage.t.bright', 'mage.t.lodestar', 'mage.t.unwritten',
  'mage.t.bright', 'mage.t.bright',
  'mage.t.vellum', 'mage.t.vellum', 'mage.t.fold', 'mage.t.fold', 'mage.t.hush', 'mage.t.vellum', 'mage.t.glass',
  'mage.t.lens', 'mage.t.lens', 'mage.t.wide',
];

export const MAGE_PERKS: ClassPerk[] = [
  { id: 'perk.mage.fold', name: 'Second Fold', description: '+1 Fold Step charge.', mods: [{ kind: 'ability', abilityId: 'mage.fold', field: 'charges', add: 1 }] },
  {
    id: 'perk.mage.lodestar', name: 'Quick Lodestar', description: 'Lodestar Bolt charges 0.2 s faster and costs 5 less Ink.',
    mods: [{ kind: 'ability', abilityId: 'mage.lodestar', field: 'castTime', add: -0.2 }, { kind: 'ability', abilityId: 'mage.lodestar', field: 'cost', add: -5 }],
  },
  { id: 'perk.mage.cinder', name: 'Wide Cinderfall', description: 'Cinderfall strikes a 20% wider circle.', mods: [{ kind: 'ability', abilityId: 'mage.cinderfall', field: 'radius', mul: 1.2 }] },
  { id: 'perk.mage.rime', name: 'Lingering Rime', description: 'Rime Seal\'s Chill and root last 50% longer.', mods: [{ kind: 'ability', abilityId: 'mage.rime', field: 'duration', mul: 1.5 }] },
];

/** everything the Mage contributes; src/data/index.ts registers it */
MAGE.specs = variants.specs(MAGE);
export const MAGE_KIT: ClassKit = {
  customEffects: variants.customEffects,
  def: MAGE,
  abilities: [...MAGE_ABILITIES, ...variants.skills],
  statuses: [...MAGE_STATUSES, ...variants.statuses],
  companionBuild: MAGE_COMPANION_BUILD,
  perks: MAGE_PERKS,
};
