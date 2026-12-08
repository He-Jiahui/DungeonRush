import * as variants from './specs/ashbinder';
/**
 * Ashbinder — a ranged binder of ash-born fiends for the damage seat. Fights from 18–22 m: flicks cinders, sets a
 * Gnawling on one enemy to chew and burn whatever stands near it, chokes casts with a brand of smoke, tears a
 * Brimstone Gate open under a pack, and calls the Ruinmaw, a great fiend that mauls an area for six seconds.
 * Resource: Kindling, refilling steadily and topped up by the cinder chain. Frail up close: Cinder Slip keeps the distance.
 *
 * The fiends are bound spirits realised as zones (one that follows its target, one that stands where it was called),
 * not targetable entities: they cannot be hit, taunted or killed, and they leave when their binding runs out.
 * Ignite is the class's primer: the Gnawling, the Brand and the Ruinmaw lay it, Cinderheart and the Gate cash it in.
 */
import type { AbilityDef, ClassDef, ClassKit, ClassPerk, StatusDef, TalentDef } from '../core/types';

const CRIMSON = 0x8a1f2a;
/** brighter class colour for UI names and fiend-call flares (the robe stays CRIMSON) */
const SCARLET = 0xd8443a;
const SOOT = 0x2a1014;
const EMBER = 0xff7a2a;
const BRIMSTONE = 0xffb347;
const SMOKE = 0x6a5a66;

const ST_PASSIVE = 'st.ash.banked';

// ───────── basic chain: two cinder flicks and a piercing furnace dart ─────────

const flick1: AbilityDef = {
  id: 'ash.flick1', name: 'Cinder Flick', icon: '🔸', school: 'fire',
  hudTags: ['single_damage'],
  description: 'Flick a live cinder at up to 24 m for 25% power. Restores 3 Kindling.',
  cooldown: 0, castTime: 0.22, recovery: 0.26, range: 24, targeting: 'direction', gain: 3, moveMult: 0.7,
  effects: [{
    type: 'projectile', speed: 34, range: 24, radius: 0.35, visual: 'ember_flick',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.25 }, school: 'fire', stagger: 3, feel: 'small' }],
  }],
  comboNext: 'ash.flick2', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'fiend_brand', release: 'cinder_cast', impact: 'fire', anim: 'cast_fwd', color: EMBER },
};
const flick2: AbilityDef = {
  id: 'ash.flick2', name: 'Coal Flick', icon: '🔸', school: 'fire',
  hudTags: ['single_damage'],
  description: 'A second, hotter coal at up to 24 m for 27% power. Restores 3 Kindling.',
  cooldown: 0, castTime: 0.22, recovery: 0.26, range: 24, targeting: 'direction', gain: 3, moveMult: 0.7,
  effects: [{
    type: 'projectile', speed: 34, range: 24, radius: 0.35, visual: 'ember_flick',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.27 }, school: 'fire', stagger: 4, feel: 'small' }],
  }],
  comboNext: 'ash.flick3', comboWindow: 1, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { cast: 'fiend_brand', release: 'cinder_cast', impact: 'fire', anim: 'cast_fwd', color: EMBER },
};
const flick3: AbilityDef = {
  id: 'ash.flick3', name: 'Furnace Dart', icon: '🔥', school: 'fire',
  hudTags: ['aoe_damage'],
  description: 'Finisher: a white-hot dart out to 26 m that pierces 2 enemies for 50% power each. Restores 8 Kindling.',
  cooldown: 0, castTime: 0.3, recovery: 0.34, range: 26, targeting: 'direction', gain: 8, moveMult: 0.5,
  effects: [{
    type: 'projectile', speed: 40, range: 26, radius: 0.5, pierce: 1, visual: 'ember_flick',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.5 }, school: 'fire', stagger: 12, feel: 'medium' }],
  }],
  feel: 'medium', tags: ['basic', 'ranged', 'finisher'],
  vfx: { cast: 'fiend_brand', release: 'cinder_cast', impact: 'fire', anim: 'cast_fwd', color: BRIMSTONE },
};

// ───────── heavy: the charged brimstone heart that detonates primers ─────────

const cinderheart: AbilityDef = {
  id: 'ash.cinderheart', name: 'Cinderheart', icon: '❤️‍🔥', school: 'fire',
  hudTags: ['single_damage'],
  description: 'Charge for 0.6 s, then hurl a brimstone heart out to 26 m that follows your target: 160% power, and a primed enemy is detonated for another 120% power and refunds 15 Kindling. Costs 30 Kindling.',
  // the readable commitment of the class: slows you to 35% while the heart gathers, cancelled only by your own dodge
  cooldown: 7, cost: 30, castTime: 0.6, recovery: 0.3, range: 26, targeting: 'direction', moveMult: 0.35, tracking: true, telegraph: 'auto',
  effects: [{
    type: 'projectile', speed: 38, range: 26, radius: 0.6, visual: 'brimstone',
    onHit: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 1.6 }, school: 'fire', stagger: 35, feel: 'large' },
      {
        type: 'detonate', shape: { kind: 'target' }, refund: 15,
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.2 }, school: 'fire', stagger: 30, feel: 'large' }],
      },
    ],
  }],
  feel: 'large', tags: ['heavy', 'ranged', 'detonator', 'charged'],
  vfx: { cast: 'fiend_brand', release: 'cinder_cast', impact: 'fire', anim: 'cast_fwd', color: EMBER },
};

// ───────── a1: summon — a fiend that latches onto the enemy it is thrown at ─────────

const gnawling: AbilityDef = {
  id: 'ash.gnawling', name: 'Call Gnawling', icon: '👹', school: 'fire',
  hudTags: ['summon', 'aoe_damage'],
  description: "Hurl a brimstone seed at an enemy up to 24 m away. It always lands: 26% power, and a Gnawling latches onto that enemy for 8 s, biting everything within 2.5 m of it every second for 12% power and Igniting it (primed). If its host dies, the Gnawling leaps to the nearest enemy in the fight. Costs 25 Kindling.",
  cooldown: 12, cost: 25, castTime: 0.3, recovery: 0.3, range: 24, targeting: 'enemy',
  effects: [
    { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.26 }, school: 'fire', stagger: 8, feel: 'medium' },
    {
      type: 'zone', at: 'target', follow: 'target', shape: { kind: 'circle', radius: 2.5 }, duration: 8, interval: 1,
      visual: 'fiend_latch', bound: {fiend:'gnawling', hold:'latch'}, onTick: [
        { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.12 }, school: 'fire', stagger: 4, feel: 'small' },
        { type: 'status', status: 'st.ignited' },
      ],
    },
  ],
  feel: 'medium', tags: ['summon', 'primer', 'ranged'],
  vfx: { cast: 'fiend_brand', release: 'summon_rift', impact: 'fire', anim: 'cast_fwd', color: SCARLET },
};

// ───────── a2: instant ranged interrupt (primer) ─────────

const brand: AbilityDef = {
  id: 'ash.brand', name: 'Choking Brand', icon: '🌫️', school: 'shadow',
  hudTags: ['interrupt', 'single_damage'],
  description: 'Instantly lash a brand of choking smoke along a 22 m line: interrupts every cast it crosses (4 s lockout) and sears the first enemy for 40% power, Igniting it (primed). Restores 10 Kindling.',
  cooldown: 12, castTime: 0, recovery: 0.2, range: 22, targeting: 'direction', gain: 10,
  effects: [
    { type: 'interrupt', shape: { kind: 'line', length: 22, width: 1.6 }, lockout: 4 },
    {
      type: 'damage', shape: { kind: 'line', length: 22, width: 1.6 }, maxTargets: 1, amount: { power: 0.4 }, school: 'shadow', stagger: 20, feel: 'medium',
      onHit: [{ type: 'status', status: 'st.ignited' }],
    },
  ],
  feel: 'medium', tags: ['interrupt', 'ranged', 'primer'],
  vfx: { release: 'beam', impact: 'shadow', anim: 'cast_fwd', color: SMOKE },
};

// ───────── a3: delayed ground rift that detonates Ignite, then smoulders ─────────

const gate: AbilityDef = {
  id: 'ash.gate', name: 'Brimstone Gate', icon: '🕳️', school: 'fire',
  hudTags: ['aoe_damage'],
  description: 'Mark a 4.5 m rift up to 22 m away; 1 s later it tears open for 150% power, detonating Ignited enemies for another 90% power, then smoulders for 3 s, burning everything on it for 12% power every 0.5 s. Costs 35 Kindling.',
  cooldown: 16, cost: 35, castTime: 0.3, recovery: 0.3, range: 22, targeting: 'ground', telegraph: { kind: 'circle', radius: 4.5, at: 'aim' },
  effects: [
    {
      type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 4.5 }, delay: 1, duration: 0, visual: 'brimstone_gate',
      onTick: [
        // detonate first, so the blast never consumes an Ignite laid by the same tick
        {
          type: 'detonate', shape: { kind: 'target' }, primers: ['ignite'],
          bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.9 }, school: 'fire', stagger: 20, feel: 'large' }],
        },
        { type: 'damage', shape: { kind: 'target' }, amount: { power: 1.5 }, school: 'fire', stagger: 35, knockback: 1, feel: 'large' },
      ],
    },
    {
      type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 4.5 }, delay: 1, duration: 3, interval: 0.5, visual: 'fire_pool',
      onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.12 }, school: 'fire', stagger: 0, feel: 'none' }],
    },
  ],
  feel: 'large', tags: ['aoe', 'ground', 'delayed', 'detonator', 'ranged'],
  vfx: { cast: 'fiend_brand', release: 'summon_rift', impact: 'fire', anim: 'cast_up', color: BRIMSTONE },
};

// ───────── ultimate: a great fiend called onto the aim point behind a self ward ─────────

const ult: AbilityDef = {
  id: 'ash.ult', name: 'Call the Ruinmaw', icon: '🐲', school: 'fire',
  hudTags: ['summon', 'aoe_damage', 'shield'],
  description: 'Ward yourself with a shield of 80% power for 4 s and call the Ruinmaw up to 20 m away: 0.6 s later it rises and mauls everything within 5 m every 0.6 s for 6 s, 40% power a bite (10 bites), Igniting what it bites (primed).',
  cooldown: 60, castTime: 0.35, recovery: 0.4, range: 20, targeting: 'ground', telegraph: { kind: 'circle', radius: 5, at: 'aim' },
  effects: [
    { type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 0.8 }, duration: 4 },
    {
      type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 5 }, delay: 0.6, duration: 6, interval: 0.6, visual: 'fiend_colossus', bound: {fiend:'ruinmaw',hold:'post'},
      onTick: [
        { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.4 }, school: 'fire', stagger: 12, feel: 'medium' },
        { type: 'status', status: 'st.ignited' },
      ],
    },
  ],
  feel: 'large', tags: ['ultimate', 'burst', 'summon', 'aoe', 'ranged', 'primer'],
  vfx: { cast: 'fiend_brand', release: 'summon_rift', impact: 'fire', anim: 'cast_up', color: SCARLET },
};

// ───────── dodge: a short blink through a puff of ash ─────────

const dodge: AbilityDef = {
  id: 'ash.slip', name: 'Cinder Slip', icon: '💨', school: 'shadow',
  hudTags: ['mobility'],
  description: 'Burst into ash and re-form 7 m away in your move direction, untouchable in between. 2 charges.',
  cooldown: 6, charges: 2, castTime: 0, recovery: 0.15, range: 7, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 7, duration: 0.06, direction: 'move', iframes: true, through: true }],
  feel: 'small', tags: ['dodge', 'mobility', 'blink'],
  vfx: { release: 'blink', anim: 'cast_up', color: SMOKE },
};

export const ASHBINDER_ABILITIES: AbilityDef[] = [flick1, flick2, flick3, cinderheart, gnawling, brand, gate, ult, dodge];

export const ASHBINDER_STATUSES: StatusDef[] = [
  {
    id: ST_PASSIVE, name: 'Banked Coals', icon: '♨️', kind: 'buff', duration: Infinity,
    description: 'Ashbinder passive: +3% damage dealt [×] and +1 Kindling per second.',
    mods: [{ stat: 'damageDealtMult', mul: 1.03 }, { stat: 'resourceRegen', add: 1 }], tags: ['passive'],
  },
];

const talents: TalentDef[] = [
  // ── Fiendbinding: the Gnawling and the Ruinmaw ──
  {
    id: 'ash.t.pact', name: 'Cinder Pact', icon: '🩸', branch: 0, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'ash.t.gnaw', name: 'Ravenous Gnawling', icon: '👹', branch: 0, tier: 1, maxRank: 3,
    description: 'Call Gnawling deals 10% more damage per rank (the seed and every bite) [×].',
    mods: [{ kind: 'ability', abilityId: 'ash.gnawling', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'ash.t.leash', name: 'Long Leash', icon: '⛓️', branch: 0, tier: 2, maxRank: 2,
    description: 'The Gnawling stays bound 25% longer per rank (8 s, 10 s, 12 s), and its Ignite lasts 25% longer per rank.',
    mods: [{ kind: 'ability', abilityId: 'ash.gnawling', field: 'duration', add: 0.25 }],
  },
  {
    id: 'ash.t.ruinmaw', name: 'Ruinmaw Unchained', icon: '🐲', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: Call the Ruinmaw recharges 15 s faster and the Ruinmaw bites 20% harder [×].',
    mods: [{ kind: 'ability', abilityId: 'ash.ult', field: 'cooldown', add: -15 }, { kind: 'ability', abilityId: 'ash.ult', field: 'damage', mul: 1.2 }],
  },
  // ── Kindled Ruin: Cinderheart and the Gate ──
  {
    id: 'ash.t.eye', name: 'Ember Eye', icon: '👁️', branch: 1, tier: 0, maxRank: 4,
    description: '+2% critical strike chance per rank.', mods: [{ kind: 'stat', mod: { stat: 'crit', add: 0.02 } }],
  },
  {
    id: 'ash.t.heart', name: 'Molten Heart', icon: '❤️‍🔥', branch: 1, tier: 1, maxRank: 3,
    description: 'Cinderheart deals 10% more damage per rank (detonations included) [×].',
    mods: [{ kind: 'ability', abilityId: 'ash.cinderheart', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'ash.t.threshold', name: 'Scorched Threshold', icon: '🔥', branch: 1, tier: 2, maxRank: 1,
    description: 'Brimstone Gate scorches its 4.5 m circle the moment you cast it, Igniting every enemy inside (primed), so the opening rift detonates them.',
    mods: [{
      kind: 'addEffect', abilityId: 'ash.gate',
      effect: { type: 'status', shape: { kind: 'circle', radius: 4.5, at: 'aim' }, status: 'st.ignited' },
    }],
  },
  {
    id: 'ash.t.twin', name: 'Twin Hearths', icon: '♨️', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Cinderheart holds 2 charges and charges 0.15 s faster.',
    mods: [{ kind: 'ability', abilityId: 'ash.cinderheart', field: 'charges', add: 1 }, { kind: 'ability', abilityId: 'ash.cinderheart', field: 'castTime', add: -0.15 }],
  },
  // ── Ashen Veil: staying alive at range ──
  {
    id: 'ash.t.soot', name: 'Sootskin', icon: '🧥', branch: 2, tier: 0, maxRank: 4,
    description: '+4% max health per rank.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.04 } }],
  },
  {
    id: 'ash.t.drift', name: 'Drifting Smoke', icon: '💨', branch: 2, tier: 1, maxRank: 3,
    description: 'Cinder Slip recharges 0.5 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'ash.slip', field: 'cooldown', add: -0.5 }],
  },
  {
    id: 'ash.t.brand', name: 'Ready Brand', icon: '🌫️', branch: 2, tier: 2, maxRank: 2,
    description: 'Choking Brand recharges 2 s faster and restores 5 more Kindling per rank.',
    mods: [{ kind: 'ability', abilityId: 'ash.brand', field: 'cooldown', add: -2 }, { kind: 'ability', abilityId: 'ash.brand', field: 'gain', add: 5 }],
  },
  {
    id: 'ash.t.mantle', name: 'Ashen Mantle', icon: '🛡️', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: every Cinder Slip wraps you in a shield of 50% power for 3 s.',
    mods: [{ kind: 'addEffect', abilityId: 'ash.slip', hudTags: ['shield'], effect: { type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { power: 0.5 }, duration: 3 } }],
  },
];

export const ASHBINDER: ClassDef = {
  id: 'class.ashbinder', key: 'ashbinder', role: 'dps', name: 'Ashbinder',
  tagline: 'Feed the fire. Let what it calls do the rest.',
  description: 'A ranged fiend-binder who fights from 18 to 22 m. Call Gnawling sets a small fiend on one enemy to chew and Ignite whatever stands near it, Choking Brand snaps casts and Ignites, Brimstone Gate tears open under a pack and detonates the burning, and the charged Cinderheart cashes every primer in. Call the Ruinmaw raises a great fiend for six seconds. Frail up close: Cinder Slip keeps the distance.',
  color: SCARLET, resourceName: 'Kindling', resourceColor: 0xff8a2a,
  // level-1 values before starter gear: frail like the Mage, slightly more health for the long Cinderheart wind-up
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 820, power: 90, armor: 0.06, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 5.8, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 5, poise: 90,
  },
  loadout: { basic: 'ash.flick1', heavy: 'ash.cinderheart', a1: 'ash.gnawling', a2: 'ash.brand', a3: 'ash.gate', ult: 'ash.ult', dodge: 'ash.slip' },
  branchNames: ['Fiendbinding', 'Kindled Ruin', 'Ashen Veil'],
  talents,
  visual: { archetype: 'humanoid', build: 'slim', scale: 1, primary: CRIMSON, secondary: SOOT, glow: EMBER, weapon: 'censer', headgear: 'horned_hood', extras: ['robe', 'embers'] },
  passives: [ST_PASSIVE],
};

export const ASHBINDER_COMPANION_BUILD: string[] = [
  'ash.t.pact', 'ash.t.pact', 'ash.t.gnaw', 'ash.t.gnaw', 'ash.t.leash', 'ash.t.gnaw', 'ash.t.ruinmaw', 'ash.t.pact', 'ash.t.pact',
  'ash.t.eye', 'ash.t.eye', 'ash.t.heart', 'ash.t.heart', 'ash.t.threshold', 'ash.t.heart',
  'ash.t.soot', 'ash.t.soot', 'ash.t.drift', 'ash.t.drift', 'ash.t.brand',
];

export const ASHBINDER_PERKS: ClassPerk[] = [
  { id: 'perk.ash.slip', name: 'Spare Cinders', description: '+1 Cinder Slip charge.', mods: [{ kind: 'ability', abilityId: 'ash.slip', field: 'charges', add: 1 }] },
  {
    id: 'perk.ash.heart', name: 'Hasty Heart', description: 'Cinderheart charges 0.15 s faster and costs 5 less Kindling.',
    mods: [{ kind: 'ability', abilityId: 'ash.cinderheart', field: 'castTime', add: -0.15 }, { kind: 'ability', abilityId: 'ash.cinderheart', field: 'cost', add: -5 }],
  },
  { id: 'perk.ash.leash', name: 'Twinned Leash', description: 'Call Gnawling holds 2 charges, and you can keep two Gnawlings bound at once.', mods: [{ kind: 'ability', abilityId: 'ash.gnawling', field: 'charges', add: 1 }] },
  { id: 'perk.ash.gate', name: 'Yawning Gate', description: 'Brimstone Gate tears open a 20% wider circle.', mods: [{ kind: 'ability', abilityId: 'ash.gate', field: 'radius', mul: 1.2 }] },
];

/** everything the Ashbinder contributes; src/data/index.ts registers it */
ASHBINDER.specs = variants.specs(ASHBINDER);
export const ASHBINDER_KIT: ClassKit = {
  customEffects: variants.customEffects,
  def: ASHBINDER,
  abilities: [...ASHBINDER_ABILITIES, ...variants.skills],
  statuses: [...ASHBINDER_STATUSES, ...variants.statuses],
  companionBuild: ASHBINDER_COMPANION_BUILD,
  perks: ASHBINDER_PERKS,
};
