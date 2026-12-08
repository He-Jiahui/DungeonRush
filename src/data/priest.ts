import * as variants from './specs/priest';
/**
 * Priest: the second healer. A censer-bearing cleric whose healing is patient rather than instant: blessings that
 * keep mending over time, votive mantles that soak the next blows and soften into a heal when they fade, and one
 * long, heavy prayer for the moment a single ally is about to fall. A word of stillness silences casters from
 * range, the psalm chain's finisher mends whoever is most hurt nearby, and the ultimate is a sung canticle that
 * raises the fallen and keeps healing the party for as long as the song lasts.
 * Resource: Piety, regenerating steadily; the strong heals cost enough that spamming them runs it dry.
 */
import type { AbilityDef, ClassDef, ClassKit, ClassPerk, CustomEffectFn, Entity, StatusDef, TalentDef } from '../core/types';

const LILAC = 0xc9b8ff;
const CANDLE = 0xfff0c0;
const VIOLET = 0x6a55b0;

/** talent flag read by priest.mend_lowest: the finisher's mend reaches a second ally */
export const PRIEST_FLAG_TWOFOLD = 'priest.twofold';

// ───────────── statuses ─────────────

const statuses: StatusDef[] = [
  {
    id: 'st.priest.candle', name: 'Quiet Candle', icon: '🕯️', kind: 'buff', duration: Infinity,
    description: 'Priest passive: +1 Piety per second and 30 extra poise, so a prayer is harder to knock aside.',
    mods: [{ stat: 'resourceRegen', add: 1 }, { stat: 'poise', add: 30 }], tags: ['passive'],
  },
  {
    id: 'st.priest.tended', name: 'Tended', icon: '🌿', kind: 'buff', duration: 10, maxStacks: 1,
    description: 'Blessed by a Tending Rite: restores 20% of the priest\'s power as health every second.',
    hot: { interval: 1, amount: { power: 0.2 } }, vfx: 'blessing',
  },
  {
    id: 'st.priest.mantle', name: 'Mantled', icon: '🧣', kind: 'buff', duration: 10, maxStacks: 1,
    description: 'Wrapped in a votive mantle. When it fades it heals for 50% of the priest\'s power.',
    vfx: 'veil', surface: 'veil',
    onExpire: [{ type: 'heal', shape: { kind: 'target' }, affects: 'allies', amount: { power: 0.5 }, feel: 'small' }],
  },
  {
    id: 'st.priest.stilled', name: 'Stilled', icon: '🤐', kind: 'debuff', duration: 2.5, dispellable: true,
    description: 'Silenced by a spoken word: cannot use anything but basic attacks.',
    silence: true, vfx: 'stun', tags: ['cc'],
  },
];

// ───────────── abilities ─────────────

const basic1: AbilityDef = {
  id: 'priest.psalm1', name: 'Psalm Spark', icon: '✴️', school: 'holy',
  hudTags: ['single_damage'],
  description: 'Loose a spark of holy light for 15% power. Restores 2 Piety.',
  cooldown: 0, castTime: 0.15, recovery: 0.28, range: 22, targeting: 'direction', gain: 2,
  effects: [{
    type: 'projectile', speed: 34, range: 22, radius: 0.35, visual: 'holy_bolt',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.15 }, school: 'holy', stagger: 3, feel: 'small' }],
  }],
  comboNext: 'priest.psalm2', comboWindow: 0.9, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { release: 'bolt_cast', impact: 'holy', anim: 'cast_fwd', color: CANDLE },
};
const basic2: AbilityDef = {
  id: 'priest.psalm2', name: 'Answering Spark', icon: '✴️', school: 'holy',
  hudTags: ['single_damage'],
  description: 'A second spark for 17% power. Restores 2 Piety.',
  cooldown: 0, castTime: 0.15, recovery: 0.28, range: 22, targeting: 'direction', gain: 2,
  effects: [{
    type: 'projectile', speed: 34, range: 22, radius: 0.35, visual: 'holy_bolt',
    onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.17 }, school: 'holy', stagger: 4, feel: 'small' }],
  }],
  comboNext: 'priest.psalm3', comboWindow: 0.9, feel: 'small', tags: ['basic', 'ranged'],
  vfx: { release: 'bolt_cast', impact: 'holy', anim: 'cast_fwd', color: CANDLE },
};
const basic3: AbilityDef = {
  id: 'priest.psalm3', name: 'Hymnal Flare', icon: '🔥', school: 'holy',
  hudTags: ['single_damage', 'single_heal'],
  description: 'Finisher: a flare for 30% power that detonates a primed target for another 45% power (refunds 4 Piety), and mends the most wounded ally within 12 m of you for 30% power. Restores 4 Piety.',
  cooldown: 0, castTime: 0.25, recovery: 0.36, range: 22, targeting: 'direction', gain: 4,
  effects: [
    {
      type: 'projectile', speed: 38, range: 22, radius: 0.45, visual: 'holy_bolt',
      onHit: [
        { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.3 }, school: 'holy', stagger: 12, feel: 'medium' },
        {
          type: 'detonate', shape: { kind: 'target' }, refund: 4,
          bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.45 }, school: 'holy', stagger: 15, feel: 'large' }],
        },
      ],
    },
    // released with the flare, not on impact: the mend must not depend on the flare finding an enemy
    { type: 'custom', id: 'priest.mend_lowest', params: { radius: 12, power: 0.3 } },
  ],
  feel: 'medium', tags: ['basic', 'ranged', 'finisher', 'detonator', 'heal'],
  vfx: { cast: 'prayer', release: 'smite', impact: 'holy', anim: 'cast_fwd', color: CANDLE },
};

const hush: AbilityDef = {
  id: 'priest.hush', name: 'Word of Stillness', icon: '🤫', school: 'holy',
  hudTags: ['silence', 'interrupt', 'single_damage'],
  description: 'Speak a word that flies 20 m: 45% power, interrupts casts (3 s lockout), silences for 2.5 s and Marks the target (takes 8% more damage, primed for detonation). Restores 6 Piety.',
  cooldown: 10, castTime: 0.12, recovery: 0.3, range: 20, targeting: 'direction', gain: 6,
  effects: [{
    type: 'projectile', speed: 48, range: 20, radius: 0.5, homing: 10, visual: 'holy_bolt',
    onHit: [
      { type: 'interrupt', shape: { kind: 'target' }, lockout: 3 },
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.45 }, school: 'holy', stagger: 18, feel: 'medium' },
      { type: 'status', status: 'st.priest.stilled' },
      { type: 'status', status: 'st.marked' },
    ],
  }],
  feel: 'medium', tags: ['heavy', 'ranged', 'interrupt', 'primer'],
  vfx: { cast: 'sigil_hand', release: 'bolt_cast', impact: 'holy', anim: 'cast_fwd', color: LILAC },
};

const prayer: AbilityDef = {
  id: 'priest.prayer', name: 'Graven Prayer', icon: '🙏', school: 'holy',
  hudTags: ['single_heal'],
  description: 'Pray over the ally you target (or the most hurt ally in range, you included) for 0.8 s, then heal them for 280% power. Costs 30 Piety.',
  cooldown: 0, cost: 30, castTime: 0.8, recovery: 0.2, range: 25, targeting: 'ally', moveMult: 0.5,
  effects: [{ type: 'heal', shape: { kind: 'target' }, amount: { power: 2.8 }, feel: 'medium' }],
  feel: 'medium', tags: ['heal', 'single-target', 'ranged'],
  vfx: { cast: 'prayer', release: 'heal_burst', impact: 'heal', anim: 'channel', color: CANDLE },
};

const rite: AbilityDef = {
  id: 'priest.rite', name: 'Tending Rite', icon: '🌿', school: 'holy',
  hudTags: ['single_heal', 'cleanse'],
  description: 'Instantly bless an ally (or the most hurt ally): heal 35% power, then Tended restores 20% power every second for 10 s; removes 1 harmful effect. Costs 14 Piety.',
  cooldown: 4, cost: 14, castTime: 0, recovery: 0.25, range: 25, targeting: 'ally',
  effects: [
    { type: 'heal', shape: { kind: 'target' }, amount: { power: 0.35 }, feel: 'small' },
    { type: 'status', shape: { kind: 'target' }, affects: 'allies', status: 'st.priest.tended' },
    { type: 'cleanse', shape: { kind: 'target' }, count: 1 },
  ],
  feel: 'small', tags: ['heal', 'hot', 'cleanse', 'single-target', 'ranged'],
  vfx: { cast: 'sigil_hand', release: 'heal_burst', impact: 'heal', anim: 'cast_fwd', color: 0xbfffd0 },
};

const mantle: AbilityDef = {
  id: 'priest.mantle', name: 'Votive Mantle', icon: '🧣', school: 'holy',
  hudTags: ['shield', 'single_heal'],
  description: 'Wrap an ally (or the most hurt ally) in a mantle that absorbs 160% power of damage for 10 s; when the mantle fades it heals them for 50% power. 2 charges. Costs 18 Piety.',
  cooldown: 10, charges: 2, cost: 18, castTime: 0, recovery: 0.2, range: 25, targeting: 'ally',
  effects: [
    { type: 'shield', shape: { kind: 'target' }, amount: { power: 1.6 }, duration: 10 },
    { type: 'status', shape: { kind: 'target' }, affects: 'allies', status: 'st.priest.mantle' },
  ],
  feel: 'small', tags: ['defensive', 'shield', 'single-target', 'ranged'],
  vfx: { release: 'buff_aura', impact: 'holy', anim: 'cast_fwd', color: LILAC },
};

const ult: AbilityDef = {
  id: 'priest.ult', name: 'Undying Canticle', icon: '🎶', school: 'holy',
  hudTags: ['revive', 'group_heal'],
  description: 'Raise every fallen ally within 20 m with 40% health and heal all allies within 20 m for 100% power, then sing for 4 s, healing them for 45% power every second.',
  cooldown: 90, castTime: 0.6, recovery: 0.4, range: 20, targeting: 'none', moveMult: 0.4,
  channel: { duration: 4, interval: 1 },
  effects: [
    { type: 'revive', shape: { kind: 'circle', radius: 20 }, hpPct: 0.4 },
    { type: 'heal', shape: { kind: 'circle', radius: 20 }, amount: { power: 1 }, feel: 'large' },
  ],
  channelEffects: [{ type: 'heal', shape: { kind: 'circle', radius: 20 }, amount: { power: 0.45 }, feel: 'small' }],
  feel: 'large', tags: ['ultimate', 'heal', 'revive', 'aoe', 'channel'],
  vfx: { cast: 'prayer', release: 'hallow', impact: 'heal', anim: 'channel', color: CANDLE },
};

const dodge: AbilityDef = {
  id: 'priest.glide', name: 'Drifting Step', icon: '🕊️', school: 'holy',
  hudTags: ['mobility'],
  description: 'Drift 6 m in your move direction, untouchable in transit. 2 charges.',
  cooldown: 6, charges: 2, castTime: 0, recovery: 0.15, range: 6, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 6, duration: 0.16, direction: 'move', iframes: true, through: true }],
  feel: 'small', tags: ['dodge', 'mobility'],
  vfx: { release: 'blink', anim: 'cast_up', color: LILAC },
};

export const PRIEST_ABILITIES: AbilityDef[] = [basic1, basic2, basic3, hush, prayer, rite, mantle, ult, dodge];

// ───────────── custom effects ─────────────

/**
 * Heal the most wounded living ally (lowest health fraction, ties by id) within params.radius of the effect origin
 * for params.power × caster power; with the Twofold Hymn talent the second most wounded too. Allies at full health
 * are skipped, so the mend never lands as an empty number.
 */
const mendLowest: CustomEffectFn = (world, ctx, params) => {
  const caster = ctx.caster;
  const radius = typeof params.radius === 'number' ? params.radius : 12;
  const power = typeof params.power === 'number' ? params.power : 0.3;
  const count = caster.tags.includes(PRIEST_FLAG_TWOFOLD) ? 2 : 1;
  const hurt: Entity[] = world
    .alliesOf(caster)
    .filter((a) => a.hp < a.stats.maxHp && Math.hypot(a.pos.x - ctx.origin.x, a.pos.z - ctx.origin.z) <= radius + a.radius)
    .sort((a, b) => a.hp / Math.max(1, a.stats.maxHp) - b.hp / Math.max(1, b.stats.maxHp) || a.id - b.id);
  const amount = power * caster.stats.power * (ctx.amountMult ?? 1);
  for (const ally of hurt.slice(0, count)) world.heal(caster.id, ally, amount, { abilityId: ctx.abilityId, canCrit: true });
};

// ───────────── talents ─────────────

const talents: TalentDef[] = [
  // ── Mercy: healing throughput ──
  {
    id: 'priest.t.mercy', name: 'Steady Mercy', icon: '🤲', branch: 0, tier: 0, maxRank: 5,
    description: '+3% healing done per rank.', mods: [{ kind: 'stat', mod: { stat: 'healPower', add: 0.03 } }],
  },
  {
    id: 'priest.t.prayer', name: 'Deep Prayer', icon: '🙏', branch: 0, tier: 1, maxRank: 3,
    description: 'Graven Prayer heals 8% more and costs 2 less Piety per rank.',
    mods: [{ kind: 'ability', abilityId: 'priest.prayer', field: 'healing', mul: 1.08 }, { kind: 'ability', abilityId: 'priest.prayer', field: 'cost', add: -2 }],
  },
  {
    id: 'priest.t.twofold', name: 'Twofold Hymn', icon: '🎼', branch: 0, tier: 2, maxRank: 1,
    description: 'Hymnal Flare\'s mend also reaches the second most wounded ally in range.',
    mods: [{ kind: 'flag', flag: PRIEST_FLAG_TWOFOLD }],
  },
  {
    id: 'priest.t.canticle', name: 'Unending Canticle', icon: '🎶', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: Undying Canticle recharges 25 s faster and leaves every ally within 20 m Tended.',
    mods: [
      { kind: 'ability', abilityId: 'priest.ult', field: 'cooldown', add: -25 },
      { kind: 'addEffect', abilityId: 'priest.ult', effect: { type: 'status', shape: { kind: 'circle', radius: 20 }, affects: 'allies', status: 'st.priest.tended' } },
    ],
  },
  // ── Rebuke: damage and control ──
  {
    id: 'priest.t.voice', name: 'Stern Voice', icon: '📢', branch: 1, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'priest.t.word', name: 'Sharper Word', icon: '🤫', branch: 1, tier: 1, maxRank: 3,
    description: 'Word of Stillness deals 15% more damage [×] and recharges 1 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'priest.hush', field: 'damage', mul: 1.15 }, { kind: 'ability', abilityId: 'priest.hush', field: 'cooldown', add: -1 }],
  },
  {
    id: 'priest.t.echo', name: 'Hymnal Echo', icon: '🔥', branch: 1, tier: 2, maxRank: 2,
    description: 'Hymnal Flare and its detonation deal 15% more damage per rank [×].',
    mods: [{ kind: 'ability', abilityId: 'priest.psalm3', field: 'damage', mul: 1.15 }],
  },
  {
    id: 'priest.t.stillness', name: 'Echoing Stillness', icon: '🔔', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Word of Stillness also bursts around its target for 40% power to enemies within 4 m, Marking them.',
    mods: [{
      kind: 'addEffect', abilityId: 'priest.hush', hudTags: ['aoe_damage'], effect: {
        type: 'damage', shape: { kind: 'circle', radius: 4, at: 'target' }, amount: { power: 0.4 }, school: 'holy', stagger: 10, feel: 'medium',
        onHit: [{ type: 'status', status: 'st.marked' }],
      },
    }],
  },
  // ── Vows: mantles and endurance ──
  {
    id: 'priest.t.breath', name: 'Slow Breath', icon: '🌬️', branch: 2, tier: 0, maxRank: 4,
    description: '+1 Piety per second per rank.', mods: [{ kind: 'stat', mod: { stat: 'resourceRegen', add: 1 } }],
  },
  {
    id: 'priest.t.mantle', name: 'Thicker Mantle', icon: '🧣', branch: 2, tier: 1, maxRank: 3,
    description: 'Votive Mantle\'s shield absorbs 12% more per rank.',
    mods: [{ kind: 'ability', abilityId: 'priest.mantle', field: 'healing', mul: 1.12 }],
  },
  {
    id: 'priest.t.linger', name: 'Lingering Rite', icon: '🌿', branch: 2, tier: 2, maxRank: 2,
    description: 'Tended from Tending Rite lasts 25% longer per rank.',
    mods: [{ kind: 'ability', abilityId: 'priest.rite', field: 'duration', mul: 1.25 }],
  },
  {
    id: 'priest.t.plenty', name: 'Mantle of Plenty', icon: '🛐', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: Votive Mantle also shields every ally within 6 m of its target (the target included) for a further 60% power for 10 s.',
    mods: [{ kind: 'addEffect', abilityId: 'priest.mantle', hudTags: ['group_shield'], effect: { type: 'shield', shape: { kind: 'circle', radius: 6, at: 'target' }, amount: { power: 0.6 }, duration: 10 } }],
  },
];

export const PRIEST: ClassDef = {
  id: 'class.priest', key: 'priest', role: 'healer', name: 'Priest',
  tagline: 'Patience is a kind of mercy.',
  description: 'A censer-bearing cleric. Blesses allies with healing that keeps working, wraps them in mantles that soak the next blows, and saves a long prayer for the ally about to fall. A spoken word silences casters from afar; the Undying Canticle raises the fallen and keeps singing them whole.',
  color: LILAC, resourceName: 'Piety', resourceColor: 0xe6d3ff,
  // level-1 values before starter gear; Lumenweaver's numbers with a touch more Piety regeneration, since the
  // priest's healing is spread over time and its mantles have no cleanse to fall back on
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 840, power: 90, armor: 0.08, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 6, healPower: 0.97,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 4.5, poise: 100,
  },
  loadout: { basic: 'priest.psalm1', heavy: 'priest.hush', a1: 'priest.prayer', a2: 'priest.rite', a3: 'priest.mantle', ult: 'priest.ult', dodge: 'priest.glide' },
  branchNames: ['Mercy', 'Rebuke', 'Vows'],
  talents,
  visual: { archetype: 'humanoid', build: 'medium', scale: 1, primary: 0xece6f6, secondary: VIOLET, glow: CANDLE, weapon: 'censer', headgear: 'mitre', extras: ['robe', 'lantern'] },
  passives: ['st.priest.candle'],
};

/** healing first, then mantles, then a little damage */
export const PRIEST_COMPANION_BUILD: string[] = [
  'priest.t.mercy', 'priest.t.mercy', 'priest.t.prayer', 'priest.t.prayer', 'priest.t.mercy', 'priest.t.twofold', 'priest.t.prayer', 'priest.t.canticle',
  'priest.t.breath', 'priest.t.breath', 'priest.t.mantle', 'priest.t.mantle', 'priest.t.linger', 'priest.t.breath', 'priest.t.plenty',
  'priest.t.mercy', 'priest.t.mercy', 'priest.t.voice', 'priest.t.voice', 'priest.t.linger',
];

const perks: ClassPerk[] = [
  { id: 'perk.priest.glide', name: 'Unhurried Grace', description: '+1 Drifting Step charge.', mods: [{ kind: 'ability', abilityId: 'priest.glide', field: 'charges', add: 1 }] },
  { id: 'perk.priest.rite', name: 'Generous Rite', description: 'Tending Rite costs 4 less Piety.', mods: [{ kind: 'ability', abilityId: 'priest.rite', field: 'cost', add: -4 }] },
  { id: 'perk.priest.prayer', name: 'Graven Deep', description: 'Graven Prayer heals 12% more.', mods: [{ kind: 'ability', abilityId: 'priest.prayer', field: 'healing', mul: 1.12 }] },
  { id: 'perk.priest.word', name: 'Hard Silence', description: 'Word of Stillness recharges 2 s faster.', mods: [{ kind: 'ability', abilityId: 'priest.hush', field: 'cooldown', add: -2 }] },
];

PRIEST.specs = variants.specs(PRIEST);
export const PRIEST_KIT: ClassKit = {
  def: PRIEST,
  abilities: [...PRIEST_ABILITIES, ...variants.skills],
  statuses: [...statuses,...variants.statuses],
  companionBuild: PRIEST_COMPANION_BUILD,
  perks,
  customEffects: { 'priest.mend_lowest': mendLowest, ...variants.customEffects },
};
