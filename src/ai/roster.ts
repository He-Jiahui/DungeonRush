import { abilityVisual, abilityTiming } from "../core/abilityConfig";
/**
 * The twelve trash enemies (ids fixed by design/plan.md), their abilities ("e.*") and statuses ("st.e.*").
 *
 * Baselines (depth 1, three-player party): minion 110 hp, normal 300 hp, elite 900 hp; a normal melee hit
 * is ~30 roughly every 1.6 s (cast + recovery + brain attackDelay), an elite hit ~55; telegraphed specials
 * 100-170. Enemy `power` is set to the size of its plain hit so ability coefficients read as multiples of it.
 * Telegraph rule: anything over 60 damage winds up >= 0.6 s, anything over 110 winds up >= 1.0 s.
 * Primer statuses st.ignited / st.chilled belong to the content module and are only looked up at runtime.
 */
import type { AbilityDef, DamageEffect, EffectDef, EnemyDef, Shape, StatusDef, VisualDef } from '../core/types';

// ───────────── palettes (dungeon theme hues) ─────────────

const EMBER = { iron: 0x3d2c25, soot: 0x2a201c, rust: 0x93401c, glow: 0xff7a2a, hot: 0xffb347 };
const TIDE = { slate: 0x243842, silt: 0x1c2a30, verdigris: 0x3f7a82, glow: 0x6fe6ff, pale: 0xb8f2ff };

// ───────────── statuses ─────────────

export const ENEMY_STATUSES: StatusDef[] = [
  {
    id: 'st.e.stoked',
    name: 'Stoked',
    description: 'Fanned to a white heat: deals 30% more damage [×] and moves faster.',
    icon: '♨',
    kind: 'buff',
    duration: 8,
    mods: [
      { stat: 'damageDealtMult', mul: 1.3 },
      { stat: 'moveSpeed', mul: 1.15 },
    ],
    vfx: 'enrage',
    tags: ['magic'],
  },
  {
    id: 'st.e.braced',
    name: 'Braced',
    description: 'Hunkered behind a slab shield: takes 50% less damage. Staggering it breaks the stance.',
    icon: '⛨',
    kind: 'buff',
    duration: 4,
    mods: [{ stat: 'damageTakenMult', mul: 0.5 }],
    vfx: 'ward',
  },
  {
    id: 'st.e.mired',
    name: 'Mired',
    description: 'Dragged through silt: movement slowed by 45%.',
    icon: '≈',
    kind: 'debuff',
    duration: 2.5,
    slow: 0.45,
    dispellable: true,
    vfx: 'chill',
  },
];

// ───────────── abilities ─────────────

const dmg = (power: number, shape: Shape, extra: Partial<Omit<DamageEffect, 'type' | 'shape' | 'amount'>> = {}): DamageEffect => ({
  type: 'damage',
  shape,
  amount: { power },
  ...extra,
});

const ignite = (duration: number, chance = 1): EffectDef => ({ type: 'status', status: 'st.ignited', duration, chance });
const chill = (duration: number, chance = 1): EffectDef => ({ type: 'status', status: 'st.chilled', duration, chance });

export const ENEMY_ABILITIES: AbilityDef[] = [
  // ── Emberfall Foundry ──
  {
    id: 'e.thrall.hack',
    name: 'Furnace Hack',
    description: 'A short, tracking axe chop.',
    school: 'physical',
    ...abilityTiming('e.thrall.hack'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.0, { kind: 'cone', range: 2.7, arcDeg: 100 }, { school: 'physical', stagger: 6, feel: 'small' })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.thrall.hack'),
    sfx: 'enemy_swing',
    feel: 'small',
  },
  {
    id: 'e.thrall.cleave',
    name: 'Slag Cleave',
    description: 'Raises the axe overhead and splits the ground in a straight line, setting targets alight.',
    school: 'fire',
    ...abilityTiming('e.thrall.cleave'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [dmg(2.1, { plane:'ground', kind: 'line', length: 4.4, width: 1.6 }, { school: 'fire', stagger: 14, feel: 'medium', onHit: [ignite(4)] })],
    tags: ['melee', 'heavy'],
    vfx: abilityVisual('e.thrall.cleave'),
    sfx: 'enemy_heavy',
    feel: 'medium',
  },
  {
    id: 'e.slinger.cinder',
    name: 'Cinder Sling',
    description: 'Whips a glowing clinker at a target.',
    school: 'fire',
    ...abilityTiming('e.slinger.cinder'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 18,
        range: 17,
        radius: 0.35,
        visual: 'shard',
        onHit: [dmg(0.9, { kind: 'target' }, { school: 'fire', feel: 'small' })],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.slinger.cinder'),
    sfx: 'enemy_throw',
  },
  {
    id: 'e.slinger.firepot',
    name: 'Firepot',
    description: 'Lobs a clay pot of slag that bursts into a burning puddle after a short fuse.',
    school: 'fire',
    ...abilityTiming('e.slinger.firepot'),
    
    
    
    targeting: 'ground',
    telegraph: 'none',
    effects: [
      {
        type: 'zone',
        at: 'aim',
        shape: { kind: 'circle', radius: 2.4 },
        delay: 1.1,
        duration: 3,
        interval: 0.5,
        visual: 'fire_pool',
        onTick: [dmg(0.45, { kind: 'target' }, { school: 'fire' }), ignite(3, 0.5)],
      },
    ],
    tags: ['ranged', 'aoe'],
    vfx: abilityVisual('e.slinger.firepot'),
    sfx: 'enemy_lob',
  },
  {
    id: 'e.acolyte.bolt',
    name: 'Kiln Bolt',
    description: 'A slow, interruptible channel that hurls a homing bolt of molten glass.',
    school: 'fire',
    ...abilityTiming('e.acolyte.bolt'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    interruptible: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 16,
        range: 22,
        radius: 0.45,
        homing: 1.2,
        visual: 'bolt',
        onHit: [dmg(3.0, { kind: 'target' }, { school: 'fire', feel: 'medium', stagger: 10 }), ignite(5)],
      },
    ],
    tags: ['ranged', 'signature'],
    vfx: abilityVisual('e.acolyte.bolt'),
    sfx: 'enemy_cast',
    feel: 'medium',
  },
  {
    id: 'e.acolyte.stoke',
    name: 'Stoke the Ranks',
    description: 'An interruptible rite that mends an ally and drives it into a furious heat.',
    school: 'fire',
    ...abilityTiming('e.acolyte.stoke'),
    
    
    
    targeting: 'ally',
    interruptible: true,
    telegraph: 'none',
    effects: [
      { type: 'heal', shape: { kind: 'target' }, amount: { targetMaxHpPct: 0.2 } },
      { type: 'status', status: 'st.e.stoked', duration: 8, affects: 'allies' },
    ],
    tags: ['support', 'heal', 'buff', 'signature'],
    vfx: abilityVisual('e.acolyte.stoke'),
    sfx: 'enemy_buff',
  },
  {
    id: 'e.acolyte.flick',
    name: 'Ember Flick',
    description: 'A quick spark thrown between longer rites.',
    school: 'fire',
    ...abilityTiming('e.acolyte.flick'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 20,
        range: 16,
        radius: 0.3,
        visual: 'orb',
        onHit: [dmg(0.8, { kind: 'target' }, { school: 'fire' })],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.acolyte.flick'),
    sfx: 'enemy_throw',
  },
  {
    id: 'e.hound.bite',
    name: 'Scorch Bite',
    description: 'A snapping bite.',
    school: 'physical',
    ...abilityTiming('e.hound.bite'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.0, { kind: 'cone', range: 2.3, arcDeg: 90 }, { school: 'physical', stagger: 4, feel: 'small' })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.hound.bite'),
    sfx: 'enemy_bite',
  },
  {
    id: 'e.hound.pounce',
    name: 'Cinder Pounce',
    description: 'Crouches, then leaps onto a target and scatters burning grit where it lands.',
    school: 'fire',
    ...abilityTiming('e.hound.pounce'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'dash',
        distance: 10,
        duration: 0.35,
        direction: 'toTarget',
        onArrive: [dmg(1.6, { kind: 'circle', radius: 1.8 }, { school: 'fire', knockback: 1.5, stagger: 8, feel: 'small' })],
      },
    ],
    tags: ['melee', 'mobility'],
    vfx: abilityVisual('e.hound.pounce'),
    sfx: 'enemy_leap',
  },
  {
    id: 'e.crusher.maul',
    name: 'Ingot Maul',
    description: 'A heavy hammer swing.',
    school: 'physical',
    ...abilityTiming('e.crusher.maul'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.12, { kind: 'cone', range: 3.4, arcDeg: 110 }, { school: 'physical', stagger: 15, knockback: 1, feel: 'medium' })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.crusher.maul'),
    sfx: 'enemy_heavy',
    feel: 'medium',
  },
  {
    id: 'e.crusher.slam',
    name: 'Anvil Drop',
    description: 'Hefts the hammer high and brings it down in a wide forward cone.',
    school: 'fire',
    ...abilityTiming('e.crusher.slam'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [dmg(3.35, { kind: 'cone', range: 6.5, arcDeg: 70 }, { school: 'fire', knockback: 4, stagger: 25, feel: 'large', onHit: [ignite(4)] })],
    tags: ['melee', 'heavy', 'aoe'],
    vfx: abilityVisual('e.crusher.slam'),
    sfx: 'enemy_slam',
    feel: 'large',
  },
  {
    id: 'e.crusher.quake',
    name: 'Bellows Pound',
    description: 'Pounds the floor; a shockwave ring rolls outward. Hug the crusher or get well clear.',
    school: 'physical',
    ...abilityTiming('e.crusher.quake'),
    
    
    
    targeting: 'none',
    effects: [dmg(2.2, { plane:'ground', kind: 'ring', inner: 2.2, outer: 7.5 }, { school: 'physical', knockback: 2, stagger: 20, feel: 'large' })],
    tags: ['aoe'],
    vfx: abilityVisual('e.crusher.quake'),
    sfx: 'enemy_quake',
    feel: 'large',
  },
  {
    id: 'e.bomber.fuse',
    name: 'Slag Fuse',
    description: 'Lights its own fuse and bursts after a strobing wind-up. Step out of the ring, or interrupt it.',
    school: 'fire',
    ...abilityTiming('e.bomber.fuse'),
    
    
    
    targeting: 'none',
    interruptible: true,
    effects: [
      {...dmg(4.0, { kind: 'circle', radius: 3.5 }, { school: 'fire', knockback: 3, stagger: 20, feel: 'large', onHit: [ignite(4)] }),impactField:'blast'},
      {type:'consumeCaster'},
    ],
    tags: ['aoe', 'suicide'],
    vfx: abilityVisual('e.bomber.fuse'),
    sfx: 'enemy_explode',
    feel: 'large',
  },

  // ── Drowned Reliquary ──
  {
    id: 'e.husk.rake',
    name: 'Brine Rake',
    description: 'Clawing swipe that can leave a creeping chill.',
    school: 'frost',
    ...abilityTiming('e.husk.rake'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.0, { kind: 'cone', range: 2.7, arcDeg: 100 }, { school: 'frost', stagger: 6, feel: 'small', onHit: [chill(3, 0.35)] })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.husk.rake'),
    sfx: 'enemy_swing',
  },
  {
    id: 'e.husk.drag',
    name: 'Undertow Grasp',
    description: 'Lunges with both arms along a line, miring whoever it catches.',
    school: 'frost',
    ...abilityTiming('e.husk.drag'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [
      dmg(2.0, { kind: 'line', length: 4.6, width: 1.4 }, {
        school: 'frost',
        stagger: 10,
        feel: 'medium',
        onHit: [{ type: 'status', status: 'st.e.mired', duration: 2.5 }, chill(4)],
      }),
    ],
    tags: ['melee', 'heavy'],
    vfx: abilityVisual('e.husk.drag'),
    sfx: 'enemy_heavy',
    feel: 'medium',
  },
  {
    id: 'e.spitter.glob',
    name: 'Silt Glob',
    description: 'Spits a clot of freezing silt.',
    school: 'frost',
    ...abilityTiming('e.spitter.glob'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 17,
        range: 15,
        radius: 0.35,
        visual: 'orb',
        onHit: [dmg(0.9, { kind: 'target' }, { school: 'frost', feel: 'small' }), chill(3, 0.3)],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.spitter.glob'),
    sfx: 'enemy_spit',
  },
  {
    id: 'e.spitter.spray',
    name: 'Brackish Spray',
    description: 'Rears back and sprays a narrow cone of icy brine.',
    school: 'frost',
    ...abilityTiming('e.spitter.spray'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [dmg(2.2, { kind: 'cone', range: 9, arcDeg: 40 }, { school: 'frost', feel: 'medium', onHit: [chill(4)] })],
    tags: ['ranged', 'aoe'],
    vfx: abilityVisual('e.spitter.spray'),
    sfx: 'enemy_spray',
    feel: 'medium',
  },
  {
    id: 'e.chanter.dirge',
    name: 'Drowning Dirge',
    description: 'An interruptible lament: every few heartbeats a pulse of cold dread washes over the whole party.',
    school: 'shadow',
    ...abilityTiming('e.chanter.dirge'),
    
    channel: { duration: 3, interval: 0.5 },
    
    
    targeting: 'none',
    interruptible: true,
    telegraph: 'none',
    effects: [],
    channelEffects: [dmg(0.9, { kind: 'circle', radius: 22 }, { school: 'shadow' })],
    tags: ['signature', 'aoe', 'channel'],
    vfx: abilityVisual('e.chanter.dirge'),
    sfx: 'enemy_chant',
  },
  {
    id: 'e.chanter.veil',
    name: 'Tidal Veil',
    description: 'An interruptible invocation that wraps an ally in a shell of still water.',
    school: 'frost',
    ...abilityTiming('e.chanter.veil'),
    
    
    
    targeting: 'ally',
    interruptible: true,
    telegraph: 'none',
    effects: [{ type: 'shield', shape: { kind: 'target' }, amount: { targetMaxHpPct: 0.25 }, duration: 8 }],
    tags: ['support', 'shield', 'signature'],
    vfx: abilityVisual('e.chanter.veil'),
    sfx: 'enemy_buff',
  },
  {
    id: 'e.chanter.hex',
    name: 'Murk Hex',
    description: 'A flicker of drowned light.',
    school: 'shadow',
    ...abilityTiming('e.chanter.hex'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 15,
        range: 16,
        radius: 0.3,
        visual: 'orb',
        onHit: [dmg(0.8, { kind: 'target' }, { school: 'shadow' })],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.chanter.hex'),
    sfx: 'enemy_cast',
  },
  {
    id: 'e.leech.latch',
    name: 'Latch',
    description: 'Bites and drinks; the leech mends itself by what it takes.',
    school: 'shadow',
    ...abilityTiming('e.leech.latch'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [
      dmg(1.0, { kind: 'cone', range: 2.1, arcDeg: 90 }, {
        school: 'shadow',
        feel: 'small',
        onHit: [{ type: 'heal', shape: { kind: 'circle', radius: 0.5 }, affects: 'self', amount: { power: 1.0 } }],
      }),
    ],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.leech.latch'),
    sfx: 'enemy_bite',
  },
  {
    id: 'e.sentinel.bash',
    name: 'Slab Bash',
    description: 'Shoves forward with the tower shield.',
    school: 'physical',
    ...abilityTiming('e.sentinel.bash'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    effects: [dmg(1.08, { kind: 'cone', range: 3.2, arcDeg: 100 }, { school: 'physical', stagger: 12, knockback: 1, feel: 'medium' })],
    tags: ['basic', 'melee'],
    vfx: abilityVisual('e.sentinel.bash'),
    sfx: 'enemy_heavy',
  },
  {
    id: 'e.sentinel.sweep',
    name: 'Tidebreaker Sweep',
    description: 'Plants its feet, then drives a long frozen sweep straight ahead.',
    school: 'frost',
    ...abilityTiming('e.sentinel.sweep'),
    
    
    
    targeting: 'enemy',
    tracking: false,
    effects: [dmg(3.15, { plane:'ground', kind: 'line', length: 9, width: 2.6 }, { school: 'frost', knockback: 2, stagger: 22, feel: 'large', onHit: [chill(4)] })],
    tags: ['melee', 'heavy', 'aoe'],
    vfx: abilityVisual('e.sentinel.sweep'),
    sfx: 'enemy_slam',
    feel: 'large',
  },
  {
    id: 'e.sentinel.brace',
    name: 'Brace',
    description: 'Sets the slab shield and halves incoming damage for a few seconds.',
    school: 'physical',
    ...abilityTiming('e.sentinel.brace'),
    
    
    
    targeting: 'none',
    telegraph: 'none',
    effects: [{ type: 'status', status: 'st.e.braced', duration: 4, affects: 'self', shape: { kind: 'circle', radius: 0.5 } }],
    tags: ['defensive'],
    vfx: abilityVisual('e.sentinel.brace'),
    sfx: 'enemy_guard',
  },
  {
    id: 'e.wisp.mote',
    name: 'Cold Mote',
    description: 'A drifting speck of frozen light.',
    school: 'frost',
    ...abilityTiming('e.wisp.mote'),
    
    
    
    targeting: 'enemy',
    tracking: true,
    telegraph: 'none',
    effects: [
      {
        type: 'projectile',
        speed: 14,
        range: 15,
        radius: 0.3,
        visual: 'orb',
        onHit: [dmg(0.8, { kind: 'target' }, { school: 'frost' })],
      },
    ],
    tags: ['basic', 'ranged'],
    vfx: abilityVisual('e.wisp.mote'),
    sfx: 'enemy_cast',
  },
  {
    id: 'e.wisp.mire',
    name: 'Rime Pool',
    description: 'Seeds a patch of freezing water under a target; it hardens into a chilling pool after a moment.',
    school: 'frost',
    ...abilityTiming('e.wisp.mire'),
    
    
    
    targeting: 'ground',
    telegraph: 'none',
    effects: [
      {
        type: 'zone',
        at: 'aim',
        shape: { kind: 'circle', radius: 2.2 },
        delay: 1.0,
        duration: 4,
        interval: 0.5,
        visual: 'frost_field',
        onTick: [dmg(0.5, { kind: 'target' }, { school: 'frost' }), chill(2)],
      },
    ],
    tags: ['ranged', 'aoe'],
    vfx: abilityVisual('e.wisp.mire'),
    sfx: 'enemy_cast',
  },
];

// ───────────── enemies ─────────────

const v = (o: VisualDef): VisualDef => o;

export const ENEMY_DEFS: EnemyDef[] = [
  {
    id: 'mob.ember.thrall',
    kind: 'construct', faction: 'ember.shift', role: 'frontliner', family: 'slag-born',
    name: 'Foundry Thrall',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, armor: 0.1, moveSpeed: 4.2, poise: 60 },
    radius: 0.5,
    abilities: ['e.thrall.hack', 'e.thrall.cleave'],
    brain: 'ai.melee',
    brainParams: { attackDelay: 0.6 },
    forces: 2,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'medium', primary: EMBER.iron, secondary: EMBER.rust, glow: EMBER.glow, weapon: 'axe', headgear: 'helm', extras: ['embers'] }),
    tags: ['ember', 'melee'],
  },
  {
    id: 'mob.ember.slinger',
    kind: 'construct', faction: 'ember.shift', role: 'shooter', family: 'slag-born',
    name: 'Clinker Slinger',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, moveSpeed: 4.2, poise: 45 },
    radius: 0.45,
    abilities: ['e.slinger.cinder', 'e.slinger.firepot'],
    brain: 'ai.ranged',
    brainParams: { minRange: 6, maxRange: 13, attackDelay: 0.8 },
    forces: 2,
    aggroRadius: 13,
    visual: v({ archetype: 'humanoid', build: 'slim', primary: EMBER.soot, secondary: EMBER.rust, glow: EMBER.hot, weapon: 'bow', headgear: 'hood', extras: ['embers'] }),
    tags: ['ember', 'ranged'],
  },
  {
    id: 'mob.ember.acolyte',
    kind: 'humanoid', faction: 'ember.kindled', role: 'caster',
    name: 'Kiln Acolyte',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, moveSpeed: 3.8, poise: 50 },
    radius: 0.45,
    abilities: ['e.acolyte.bolt', 'e.acolyte.stoke', 'e.acolyte.flick'],
    brain: 'ai.caster',
    brainParams: { signature: 'e.acolyte.bolt', support: 'e.acolyte.stoke', supportStatus: 'st.e.stoked', minRange: 7, maxRange: 15, attackDelay: 0.6 },
    forces: 3,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'slim', primary: EMBER.soot, secondary: EMBER.hot, glow: EMBER.hot, weapon: 'staff', headgear: 'hood', extras: ['cape', 'embers'] }),
    tags: ['ember', 'caster'],
  },
  {
    id: 'mob.ember.hound',
    kind: 'beast', faction: 'ember.beast', role: 'skirmisher',
    name: 'Cinder Hound',
    tier: 'minion',
    stats: { maxHp: 110, power: 22, moveSpeed: 6.2, poise: 25 },
    radius: 0.42,
    abilities: ['e.hound.bite', 'e.hound.pounce'],
    brain: 'ai.leaper',
    brainParams: { leap: 'e.hound.pounce', attackDelay: 0.45, leapMin: 4 },
    forces: 1,
    aggroRadius: 13,
    visual: v({ archetype: 'beast', build: 'slim', scale: 0.8, primary: EMBER.soot, secondary: EMBER.rust, glow: EMBER.glow, weapon: 'claws', headgear: 'horns', extras: ['embers'] }),
    tags: ['ember', 'melee'],
  },
  {
    id: 'mob.ember.crusher',
    kind: 'construct', faction: 'ember.shift', role: 'brute', family: 'slag-cast',
    name: 'Slag Crusher',
    tier: 'elite',
    stats: { maxHp: 900, power: 55, armor: 0.2, moveSpeed: 3.4, poise: 220 },
    radius: 0.85,
    abilities: ['e.crusher.maul', 'e.crusher.slam', 'e.crusher.quake'],
    brain: 'ai.brute',
    brainParams: { attackDelay: 0.9 },
    forces: 6,
    aggroRadius: 12,
    knockbackImmune: true,
    visual: v({ archetype: 'golem', build: 'huge', scale: 1.5, primary: EMBER.iron, secondary: EMBER.rust, glow: EMBER.glow, weapon: 'hammer', headgear: 'horns', extras: ['pauldrons', 'embers'] }),
    tags: ['ember', 'melee', 'elite'],
  },
  {
    id: 'mob.ember.bomber',
    kind: 'construct', faction: 'ember.shift', role: 'bomber',
    name: 'Slag Imp',
    tier: 'minion',
    stats: { maxHp: 110, power: 30, moveSpeed: 5.6, poise: 30 },
    radius: 0.4,
    abilities: ['e.bomber.fuse'],
    brain: 'ai.bomber',
    brainParams: { fuse: 'e.bomber.fuse', fuseRange: 2.3 },
    forces: 1,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'slim', scale: 0.72, primary: EMBER.soot, secondary: EMBER.hot, glow: EMBER.hot, weapon: 'none', headgear: 'mask', extras: ['embers'] }),
    tags: ['ember', 'volatile'],
  },
  {
    id: 'mob.tide.husk',
    kind: 'undead', faction: 'tide.choir', role: 'frontliner',
    name: 'Drowned Husk',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, armor: 0.1, moveSpeed: 3.9, poise: 60 },
    radius: 0.5,
    abilities: ['e.husk.rake', 'e.husk.drag'],
    brain: 'ai.melee',
    brainParams: { attackDelay: 0.65 },
    forces: 2,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'medium', primary: TIDE.slate, secondary: TIDE.verdigris, glow: TIDE.glow, weapon: 'claws', headgear: 'none', extras: ['frost', 'tendrils'] }),
    tags: ['tide', 'melee'],
  },
  {
    id: 'mob.tide.spitter',
    kind: 'aquatic', faction: 'tide.brinecoil', role: 'shooter',
    name: 'Silt Spitter',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, moveSpeed: 4.3, poise: 45 },
    radius: 0.45,
    abilities: ['e.spitter.glob', 'e.spitter.spray'],
    brain: 'ai.ranged',
    brainParams: { minRange: 4.5, maxRange: 10, attackDelay: 0.7 },
    forces: 2,
    aggroRadius: 13,
    visual: v({ archetype: 'serpent', build: 'medium', primary: TIDE.silt, secondary: TIDE.verdigris, glow: TIDE.glow, weapon: 'none', headgear: 'none', extras: ['frost'] }),
    tags: ['tide', 'ranged'],
  },
  {
    id: 'mob.tide.chanter',
    kind: 'undead', faction: 'tide.choir', role: 'caster',
    name: 'Mire Chanter',
    tier: 'normal',
    stats: { maxHp: 300, power: 30, moveSpeed: 3.6, poise: 50 },
    radius: 0.45,
    abilities: ['e.chanter.dirge', 'e.chanter.veil', 'e.chanter.hex'],
    brain: 'ai.caster',
    brainParams: { signature: 'e.chanter.dirge', support: 'e.chanter.veil', minRange: 7, maxRange: 14, attackDelay: 0.6 },
    forces: 3,
    aggroRadius: 12,
    visual: v({ archetype: 'humanoid', build: 'slim', primary: TIDE.silt, secondary: TIDE.pale, glow: TIDE.pale, weapon: 'staff', headgear: 'hood', extras: ['tendrils', 'cape'] }),
    tags: ['tide', 'caster'],
  },
  {
    id: 'mob.tide.leech',
    kind: 'vermin', faction: 'tide.tidewrack', role: 'swarm', family: 'vermin',
    name: 'Crypt Leech',
    tier: 'minion',
    stats: { maxHp: 110, power: 18, moveSpeed: 5.8, poise: 20 },
    radius: 0.38,
    abilities: ['e.leech.latch'],
    brain: 'ai.swarm',
    brainParams: { slotWeight: 0.5, attackDelay: 0.35 },
    forces: 1,
    aggroRadius: 11,
    visual: v({ archetype: 'swarm', build: 'slim', scale: 0.6, primary: TIDE.silt, secondary: TIDE.verdigris, glow: TIDE.glow, weapon: 'none', headgear: 'none', extras: ['tendrils'] }),
    tags: ['tide', 'melee'],
  },
  {
    id: 'mob.tide.sentinel',
    kind: 'construct', faction: 'tide.graven', role: 'guardian',
    name: 'Reliquary Sentinel',
    tier: 'elite',
    stats: { maxHp: 900, power: 55, armor: 0.25, moveSpeed: 3.2, poise: 240 },
    radius: 0.8,
    abilities: ['e.sentinel.bash', 'e.sentinel.sweep', 'e.sentinel.brace'],
    brain: 'ai.guardian',
    brainParams: { brace: 'e.sentinel.brace', braceStatus: 'st.e.braced', attackDelay: 0.8 },
    forces: 6,
    aggroRadius: 12,
    knockbackImmune: true,
    visual: v({ archetype: 'golem', build: 'heavy', scale: 1.35, primary: TIDE.slate, secondary: TIDE.verdigris, glow: TIDE.glow, weapon: 'shield_sword', headgear: 'helm', extras: ['pauldrons', 'crystals'] }),
    tags: ['tide', 'melee', 'elite'],
  },
  {
    id: 'mob.tide.wisp',
    kind: 'elemental', faction: 'tide.lingerer', role: 'drifter', family: 'lingerer',
    name: 'Still Wisp',
    tier: 'minion',
    stats: { maxHp: 110, power: 20, moveSpeed: 4.6, poise: 15 },
    radius: 0.4,
    abilities: ['e.wisp.mote', 'e.wisp.mire'],
    brain: 'ai.floater',
    brainParams: { pool: 'e.wisp.mire', hoverMin: 5, hoverMax: 9, attackDelay: 0.7 },
    forces: 1,
    aggroRadius: 12,
    visual: v({ surface: { skin: 'ghost_water' }, archetype: 'floater', build: 'slim', scale: 0.7, primary: TIDE.silt, secondary: TIDE.pale, glow: TIDE.glow, weapon: 'orb', headgear: 'none', extras: ['frost'] }),
    tags: ['tide', 'ranged'],
  },
];
