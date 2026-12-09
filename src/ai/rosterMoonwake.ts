import { abilityVisual, abilityTiming } from "../core/abilityConfig";
/**
 * Moonwake Citadel trash roster: six defenders of a fallen mountain abbey, their abilities ("e.*") and statuses
 * ("st.e.*"). Same depth-1 baselines and telegraph rules as the founding roster (src/ai/roster.ts): minion 110 hp,
 * normal 300 hp, elite 900 hp; power is the size of the plain hit; anything over 60 damage winds up >= 0.6 s and
 * anything over 110 winds up >= 1.0 s.
 *
 * The citadel is built of wide courtyards and terraces, so every job here uses space a player can read at a glance:
 *  - Vigilant: halberd guard with reach; hooks whoever loiters at polearm range back into the melee.
 *  - Bowman: holds a long firing band, backs off and re-angles; a plunging volley marks the ground first.
 *  - Cantor: the kick target. Its reproach sears one foe and its canticle mends and hallows every ally around it,
 *    unless interrupted.
 *  - Stalker: comes in pairs and works around to the target's back, lunging through the line to get there.
 *  - Thurible novice: circles the fight and leaves smouldering incense where it walked.
 *  - Templar: elite that charges down a marked lane, then stands winded and exposed for a few seconds.
 */
import type { AbilityDef, DamageEffect, EffectDef, EnemyDef, Shape, StatusDef, VisualDef } from '../core/types';

// ───────────── palette (pale steel, verdigris, moon-teal, a little lantern amber) ─────────────

export const MOON = {
  ashlar: 0xc9ccc8,
  steel: 0x9aa6b2,
  night: 0x26324a,
  verdigris: 0x4f9e8f,
  glow: 0x7ff0e0,
  silver: 0xdde7ff,
  amber: 0xffc46b,
} as const;

// ───────────── statuses ─────────────

const HALLOWED = 'st.e.hallowed';
const WINDED = 'st.e.winded';
const HAZED = 'st.e.hazed';

export const MOON_ENEMY_STATUSES: StatusDef[] = [
  {
    id: HALLOWED,
    name: 'Hallowed',
    description: 'Wrapped in a completed canticle: takes 25% less damage and deals 20% more [×].',
    icon: '☾',
    kind: 'buff',
    duration: 6,
    mods: [
      { stat: 'damageTakenMult', mul: 0.75 },
      { stat: 'damageDealtMult', mul: 1.2 },
    ],
    vfx: 'ward',
    tags: ['magic'],
  },
  {
    id: WINDED,
    name: 'Winded',
    description: 'Spent by its own charge: takes 30% more damage and moves slowly. Strike now.',
    icon: '⤓',
    kind: 'debuff',
    duration: 3,
    mods: [
      { stat: 'damageTakenMult', mul: 1.3 },
      { stat: 'moveSpeed', mul: 0.6 },
    ],
    vfx: 'mark',
  },
  {
    id: HAZED,
    name: 'Hazed',
    description: 'Breathing censer smoke: movement slowed by 25%.',
    icon: '≋',
    kind: 'debuff',
    duration: 1.5,
    slow: 0.25,
    dispellable: true,
    vfx: 'poison',
  },
];

// ───────────── abilities ─────────────

const dmg = (power: number, shape: Shape, extra: Partial<Omit<DamageEffect, 'type' | 'shape' | 'amount'>> = {}): DamageEffect => ({
  type: 'damage',
  shape,
  amount: { power },
  ...extra,
});
const self = (status: string, duration?: number): EffectDef => ({ type: 'status', status, duration, affects: 'self', shape: { kind: 'circle', radius: 0.5 } });

export const MOON_ENEMY_ABILITIES: AbilityDef[] = [
  // ── Vigilant: halberd guard ──
  {
    id: 'e.vigilant.jab',
    name: 'Halberd Jab',
    description: 'A quick thrust at polearm reach.',
    school: 'physical',
    ...abilityTiming('e.vigilant.jab'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.0, { kind: 'cone', range: 3.4, arcDeg: 70 }, { school: 'physical', stagger: 6, feel: 'small' })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.vigilant.jab'),
    sfx: 'enemy_swing',
    feel: 'small',
  },
  {
    id: 'e.vigilant.hook',
    name: 'Gaff and Drag',
    description: 'Lunges the halberd\'s hook down a narrow lane and drags whoever it catches back to the guard.',
    school: 'physical',
    ...abilityTiming('e.vigilant.hook'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [
      dmg(1.6, { kind: 'line', length: 6.5, width: 1.4 }, {
        school: 'physical',
        stagger: 10,
        feel: 'medium',
        onHit: [{ type: 'displace', shape: { kind: 'target' }, mode: 'pull', distance: 3 }],
      }),
    ],
    tags: ['melee', 'heavy'],
    vfx: abilityVisual('e.vigilant.hook'),
    sfx: 'enemy_heavy',
    feel: 'medium',
  },
  {
    id: 'e.vigilant.sweep',
    name: 'Poleaxe Sweep',
    description: 'Turns on its heel and sweeps the halberd round in a wide half-circle, shoving everyone back.',
    school: 'physical',
    ...abilityTiming('e.vigilant.sweep'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [dmg(2.0, { kind: 'cone', range: 4.2, arcDeg: 200 }, { school: 'physical', knockback: 2, stagger: 14, feel: 'medium' })],
    tags: ['melee', 'heavy', 'aoe'],
    vfx: abilityVisual('e.vigilant.sweep'),
    sfx: 'enemy_heavy',
    feel: 'medium',
  },

  // ── Bowman: long firing band ──
  {
    id: 'e.bowman.shot',
    name: 'Silvered Arrow',
    description: 'A flat, fast arrow.',
    school: 'physical',
    ...abilityTiming('e.bowman.shot'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 24,
        range: 19,
        radius: 0.3,
        visual: 'arrow',
        onHit: [dmg(1.0, { kind: 'target' }, { school: 'physical', feel: 'small' })],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.bowman.shot'),
    sfx: 'enemy_throw',
  },
  {
    id: 'e.bowman.volley',
    name: 'Plunging Volley',
    description: 'Looses a high volley; a circle of arrow-shadows marks where it will come down a moment later.',
    school: 'physical',
    ...abilityTiming('e.bowman.volley'),
    
    
    
    targeting: 'ground',
    telegraph: 'none',
    effects: [
      {
        type: 'zone',
        at: 'aim',
        shape: { kind: 'circle', radius: 3 },
        delay: 1.3,
        duration: 0,
        visual: 'rune',
        onTick: [dmg(1.8, { kind: 'target' }, { school: 'physical', feel: 'medium', stagger: 8 })],
      },
    ],
    tags: ['ranged', 'aoe'],
    vfx: abilityVisual('e.bowman.volley'),
    sfx: 'enemy_lob',
  },

  // ── Cantor: the kick target ──
  {
    id: 'e.cantor.mote',
    name: 'Pale Mote',
    description: 'A flicker of cold moonlight.',
    school: 'arcane',
    ...abilityTiming('e.cantor.mote'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 17,
        range: 17,
        radius: 0.3,
        visual: 'orb',
        onHit: [dmg(0.8, { kind: 'target' }, { school: 'arcane' })],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.cantor.mote'),
    sfx: 'enemy_cast',
  },
  {
    id: 'e.cantor.reproach',
    name: 'Hymn of Reproach',
    description: 'An interruptible chant aimed at one foe: after a short wind-up, cold moonlight sears its target every half second for 2.5 s.',
    school: 'arcane',
    ...abilityTiming('e.cantor.reproach'),
    
    channel: { duration: 2.5, interval: 0.5 },
    
    
    targeting: 'enemy',
    tracking: true,
    interruptible: true,
    telegraph: 'none',
    effects: [],
    channelEffects: [dmg(0.8, { kind: 'target' }, { school: 'arcane' })],
    tags: ['ranged', 'channel', 'signature'],
    vfx: abilityVisual('e.cantor.reproach'),
    sfx: 'enemy_chant',
  },
  {
    id: 'e.cantor.canticle',
    name: 'Canticle of Mending',
    description: 'An interruptible hymn: if it finishes, every ally within 12 m is mended for 15% of its health and hallowed (25% less damage taken, 20% more dealt [×]) for 6 s.',
    school: 'holy',
    ...abilityTiming('e.cantor.canticle'),
    
    
    
    targeting: 'none',
    interruptible: true,
    telegraph: 'none',
    effects: [
      { type: 'heal', shape: { kind: 'circle', radius: 12 }, amount: { targetMaxHpPct: 0.15 } },
      { type: 'status', status: HALLOWED, duration: 6, affects: 'allies', shape: { kind: 'circle', radius: 12 } },
    ],
    tags: ['support', 'heal', 'buff'],
    vfx: abilityVisual('e.cantor.canticle'),
    sfx: 'enemy_chant',
  },

  // ── Stalker: paired flanker ──
  {
    id: 'e.stalker.cut',
    name: 'Twin Cut',
    description: 'Two quick cuts with paired short blades.',
    school: 'physical',
    ...abilityTiming('e.stalker.cut'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.0, { kind: 'cone', range: 2.3, arcDeg: 90 }, { school: 'physical', stagger: 4, feel: 'small' })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.stalker.cut'),
    sfx: 'enemy_swing',
  },
  {
    id: 'e.stalker.lunge',
    name: 'Slipping Lunge',
    description: 'Crouches, then darts straight through its target along a short lane and comes up behind it.',
    school: 'physical',
    ...abilityTiming('e.stalker.lunge'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [
      dmg(1.5, { kind: 'line', length: 6, width: 1.4 }, { school: 'physical', stagger: 6, feel: 'small' }),
      { type: 'dash', distance: 6, duration: 0.3, direction: 'aim', through: true },
    ],
    tags: ['melee', 'mobility'],
    vfx: abilityVisual('e.stalker.lunge'),
    sfx: 'enemy_leap',
  },

  // ── Thurible novice: hazard dropper ──
  {
    id: 'e.censer.ash',
    name: 'Ash Flick',
    description: 'Flicks a spark of hot incense ash.',
    school: 'nature',
    ...abilityTiming('e.censer.ash'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 15,
        range: 12,
        radius: 0.3,
        visual: 'orb',
        onHit: [dmg(0.8, { kind: 'target' }, { school: 'nature' })],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.censer.ash'),
    sfx: 'enemy_throw',
  },
  {
    id: 'e.censer.smolder',
    name: 'Smouldering Incense',
    description: 'Swings the thurible low and leaves a pool of choking smoke where it stands. The pool settles for a moment before it bites, and lingers for 6 s.',
    school: 'nature',
    ...abilityTiming('e.censer.smolder'),
    
    
    
    targeting: 'none',
    telegraph: 'none',
    effects: [
      {
        type: 'zone',
        at: 'self',
        shape: { kind: 'circle', radius: 2.4 },
        delay: 0.9,
        duration: 6,
        interval: 0.5,
        visual: 'poison',
        onTick: [dmg(0.5, { kind: 'target' }, { school: 'nature' }), { type: 'status', status: HAZED, duration: 1.5 }],
      },
    ],
    tags: ['aoe', 'hazard'],
    vfx: abilityVisual('e.censer.smolder'),
    sfx: 'enemy_cast',
  },

  // ── Templar: charging elite ──
  {
    id: 'e.templar.blow',
    name: 'Hammer Blow',
    description: 'A heavy hammer strike behind the tower shield.',
    school: 'physical',
    ...abilityTiming('e.templar.blow'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.0, { kind: 'cone', range: 3.3, arcDeg: 110 }, { school: 'physical', stagger: 14, knockback: 1, feel: 'medium' })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.templar.blow'),
    sfx: 'enemy_heavy',
    feel: 'medium',
  },
  {
    id: 'e.templar.arc',
    name: 'Moon-Arc Sweep',
    description: 'Winds the hammer back and sweeps a wide crescent in front of it.',
    school: 'holy',
    ...abilityTiming('e.templar.arc'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [dmg(3.1, { kind: 'cone', range: 6, arcDeg: 150 }, { school: 'holy', knockback: 3, stagger: 22, feel: 'large' })],
    tags: ['melee', 'heavy', 'aoe'],
    vfx: abilityVisual('e.templar.arc'),
    sfx: 'enemy_slam',
    feel: 'large',
  },
  {
    id: 'e.templar.charge',
    name: 'Oathbound Charge',
    description: 'Levels the shield and charges 10 m down a marked lane, bowling over everyone in it, then stands winded (30% more damage taken) for 3 s.',
    school: 'physical',
    ...abilityTiming('e.templar.charge'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [
      dmg(2.8, { kind: 'line', length: 10, width: 2.4 }, { school: 'physical', knockback: 2.5, stagger: 20, feel: 'large' }),
      { type: 'dash', distance: 10, duration: 0.45, direction: 'aim', through: true, onArrive: [self(WINDED, 3)] },
    ],
    tags: ['melee', 'heavy', 'mobility'],
    vfx: abilityVisual('e.templar.charge'),
    sfx: 'enemy_leap',
    feel: 'large',
  },
];

// ───────────── enemies ─────────────

const v = (o: VisualDef): VisualDef => o;

export const MOON_ENEMY_DEFS: EnemyDef[] = [
  {
    id: 'mob.moon.vigilant',
    kind: 'humanoid', faction: 'moon.vigil', role: 'frontliner',
    name: 'Moonwake Vigilant',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, armor: 0.1, moveSpeed: 4.1, poise: 60 },
    radius: 0.5,
    abilities: ['e.vigilant.jab', 'e.vigilant.hook', 'e.vigilant.sweep'],
    brain: 'ai.melee',
    brainParams: { attackDelay: 0.6 },
    forces: 2,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'medium', primary: MOON.steel, secondary: MOON.verdigris, glow: MOON.glow, weapon: 'halberd', headgear: 'helm', extras: ['tabard'] }),
    tags: ['moon', 'melee'],
  },
  {
    id: 'mob.moon.bowman',
    kind: 'humanoid', faction: 'moon.vigil', role: 'shooter',
    name: 'Silvershot Bowman',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, moveSpeed: 4.4, poise: 45 },
    radius: 0.45,
    abilities: ['e.bowman.shot', 'e.bowman.volley'],
    brain: 'ai.ranged',
    // a long band: in open courtyards bowmen stand off and keep re-angling instead of crowding the melee
    brainParams: { minRange: 8, maxRange: 15, attackDelay: 0.7 },
    forces: 2,
    aggroRadius: 14,
    visual: v({ archetype: 'humanoid', build: 'slim', primary: MOON.night, secondary: MOON.steel, glow: MOON.silver, weapon: 'bow', headgear: 'hood', extras: ['scarf'] }),
    tags: ['moon', 'ranged'],
  },
  {
    id: 'mob.moon.cantor',
    kind: 'humanoid', faction: 'moon.vigil', role: 'caster',
    name: 'Hushed Cantor',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, moveSpeed: 3.7, poise: 50 },
    radius: 0.45,
    abilities: ['e.cantor.mote', 'e.cantor.reproach', 'e.cantor.canticle'],
    brain: 'ai.caster',
    // two reasons to kick it: the reproach sears one target, the canticle mends and hallows the whole pack
    brainParams: { signature: 'e.cantor.reproach', support: 'e.cantor.canticle', supportStatus: 'st.e.hallowed', minRange: 7, maxRange: 14, attackDelay: 0.6 },
    forces: 3,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'slim', primary: MOON.ashlar, secondary: MOON.night, glow: MOON.glow, weapon: 'tome', headgear: 'mitre', extras: ['robe', 'halo'] }),
    tags: ['moon', 'caster'],
  },
  {
    id: 'mob.moon.stalker',
    kind: 'humanoid', faction: 'moon.vigil', role: 'skirmisher',
    name: 'Cowled Stalker',
    tier: 'minion',
    stats: { maxHp: 110, power: 22, moveSpeed: 6.4, poise: 25 },
    radius: 0.4,
    abilities: ['e.stalker.cut', 'e.stalker.lunge'],
    brain: 'ai.flanker',
    brainParams: { leap: 'e.stalker.lunge', leapMin: 3.5, slotWeight: 0.5, attackDelay: 0.45 },
    forces: 1,
    aggroRadius: 13,
    visual: v({ archetype: 'humanoid', build: 'slim', scale: 0.85, primary: MOON.night, secondary: MOON.verdigris, glow: MOON.glow, weapon: 'shortswords', headgear: 'cowl', extras: ['scarf'] }),
    tags: ['moon', 'melee'],
  },
  {
    id: 'mob.moon.censer',
    kind: 'humanoid', faction: 'moon.vigil', role: 'drifter',
    name: 'Thurible Novice',
    tier: 'minion',
    stats: { maxHp: 110, power: 20, moveSpeed: 4.6, poise: 20 },
    radius: 0.4,
    abilities: ['e.censer.ash', 'e.censer.smolder'],
    brain: 'ai.floater',
    // circles the fight at 4-7 m and drops its smoke where it walks, ringing the party with hazards
    brainParams: { pool: 'e.censer.smolder', hoverMin: 4, hoverMax: 7, attackDelay: 0.7 },
    forces: 1,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'slim', scale: 0.8, primary: MOON.ashlar, secondary: MOON.verdigris, glow: MOON.amber, weapon: 'censer', headgear: 'hood', extras: ['robe', 'lantern'] }),
    tags: ['moon', 'ranged'],
  },
  {
    id: 'mob.moon.templar',
    kind: 'humanoid', faction: 'moon.vigil', role: 'charger',
    name: 'Moonsworn Templar',
    tier: 'elite',
    stats: { maxHp: 900, power: 55, armor: 0.2, moveSpeed: 3.6, poise: 230 },
    radius: 0.8,
    abilities: ['e.templar.blow', 'e.templar.arc', 'e.templar.charge'],
    brain: 'ai.leaper',
    brainParams: { leap: 'e.templar.charge', leapMin: 5, attackDelay: 0.9 },
    forces: 6,
    aggroRadius: 12,
    knockbackImmune: true,
    visual: v({ archetype: 'humanoid', build: 'heavy', scale: 1.4, primary: MOON.steel, secondary: MOON.night, glow: MOON.glow, weapon: 'shield_hammer', headgear: 'winged_helm', extras: ['pauldrons', 'tabard', 'cape'] }),
    tags: ['moon', 'melee', 'elite'],
  },
];
