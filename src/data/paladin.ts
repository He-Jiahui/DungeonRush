import {paladinSpecs,palSpecStatuses,palSpecAbilities,palSpecEffects} from './specs/paladin';
/**
 * Paladin: the second tank. A hammer-and-shield warden who holds the line by outlasting it: every hammer blow that
 * connects rings up a short block, the finisher knits wounds, hallowed ground keeps a pack's attention and the
 * party standing in it on its feet, and a brace behind the shield halves the next few seconds of punishment.
 * A thrown hammer drags a distant enemy back to the paladin; a shield slam stops casts, stuns and cracks armour;
 * the ultimate plants an unbreakable rampart that shields the whole party and pulls every enemy onto the paladin.
 * Less area damage than Holdfast, the most self-healing in the game. Resource: Fervor, built by fighting.
 */
import type { AbilityDef, ClassDef, ClassKit, ClassPerk, StatusDef, TalentDef } from '../core/types';

const GILT = 0xf0c75a;
const GILT_BRIGHT = 0xfff2b0;
const NAVY = 0x3a3f5a;

// ───────────── statuses ─────────────

const statuses: StatusDef[] = [
  {
    id: 'st.pal.oath', name: 'Kept Oath', icon: '📜', kind: 'buff', duration: Infinity,
    description: 'Paladin passive: restores 0.8% of max health every 2 s and grants 40 extra poise.',
    hot: { interval: 2, amount: { targetMaxHpPct: 0.008 } }, mods: [{ stat: 'poise', add: 40 }], tags: ['passive'],
  },
  {
    id: 'st.pal.guard', name: 'Ringing Guard', icon: '🔔', kind: 'buff', duration: 5, maxStacks: 3,
    description: 'Each stack: 4% less damage taken (up to 3 stacks). Hammer blows that connect add a stack and keep it ringing.',
    mods: [{ stat: 'damageTakenMult', mul: 0.96 }], vfx: 'bulwark',
  },
  {
    id: 'st.pal.rung', name: 'Bell-Struck', icon: '💫', kind: 'debuff', duration: 1, dispellable: true,
    description: 'Ears ringing from a shield slam: cannot act.',
    stun: true, vfx: 'stun', tags: ['cc'],
  },
  {
    id: 'st.pal.unbowed', name: 'Unbowed', icon: '🛡️', kind: 'buff', duration: 5,
    description: 'Braced behind the shield: takes 50% less damage and has 150 extra poise.',
    mods: [{ stat: 'damageTakenMult', mul: 0.5 }, { stat: 'poise', add: 150 }], vfx: 'bulwark',
  },
  {
    id: 'st.pal.rampart', name: 'Rampart', icon: '🏰', kind: 'buff', duration: 2.5,
    description: 'Untouchable: immune to damage and harmful effects.',
    invulnerable: true, vfx: 'ward',
  },
  {
    id: 'st.pal.vow', name: 'Unbroken Vow', icon: '⚜️', kind: 'buff', duration: Infinity,
    description: 'Talent: +6% armor and restores 1% of max health every 2 s.',
    hot: { interval: 2, amount: { targetMaxHpPct: 0.01 } }, mods: [{ stat: 'armor', add: 0.06 }], tags: ['passive', 'talent'],
  },
];

/** one stack of Ringing Guard on the paladin (runs per enemy hit, so a whiff builds nothing) */
const GUARD = { type: 'status', affects: 'self', status: 'st.pal.guard' } as const;

// ───────────── abilities ─────────────

const basic1: AbilityDef = {
  id: 'pal.toll1', name: 'Tolling Swing', icon: '🔨', school: 'physical',
  hudTags: ['aoe_damage', 'damage_reduction'],
  description: 'Swing the hammer through enemies in front for 12% power. Builds 6 Fervor; a hit adds a stack of Ringing Guard (4% less damage taken each, up to 3).',
  cooldown: 0, castTime: 0.12, recovery: 0.3, range: 3, targeting: 'direction', gain: 6,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 110 }, amount: { power: 0.12 }, stagger: 6, feel: 'small', onHit: [GUARD] }],
  comboNext: 'pal.toll2', comboWindow: 0.9, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_r', color: GILT_BRIGHT },
};
const basic2: AbilityDef = {
  id: 'pal.toll2', name: 'Return Toll', icon: '🔨', school: 'physical',
  hudTags: ['aoe_damage', 'damage_reduction'],
  description: 'Bring the hammer back across for 14% power. Builds 6 Fervor; a hit adds a stack of Ringing Guard.',
  cooldown: 0, castTime: 0.12, recovery: 0.3, range: 3, targeting: 'direction', gain: 6,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 110 }, amount: { power: 0.14 }, stagger: 8, feel: 'small', onHit: [GUARD] }],
  comboNext: 'pal.toll3', comboWindow: 0.9, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_l', color: GILT_BRIGHT },
};
const basic3: AbilityDef = {
  id: 'pal.toll3', name: 'Sanctus Knell', icon: '🔔', school: 'holy',
  hudTags: ['aoe_damage', 'damage_reduction', 'single_heal'],
  description: 'Finisher: an overhead knell for 25% power; each enemy hit heals you for 1.5% of your max health, adds a stack of Ringing Guard and is Marked (takes 8% more damage, primed for detonation). Builds 12 Fervor.',
  cooldown: 0, castTime: 0.22, recovery: 0.42, range: 3.2, targeting: 'direction', gain: 12,
  effects: [{
    type: 'damage', shape: { kind: 'cone', range: 3.2, arcDeg: 120 }, amount: { power: 0.25 }, school: 'holy', stagger: 22, knockback: 0.6, feel: 'medium',
    onHit: [GUARD, { type: 'heal', affects: 'self', shape: { kind: 'target' }, amount: { casterMaxHpPct: 0.015 } }, { type: 'status', status: 'st.marked' }],
  }],
  // the Mark is the paladin's steady primer for the party's detonators (Overrule is held for casts)
  feel: 'medium', tags: ['basic', 'melee', 'finisher', 'heal', 'primer'],
  vfx: { cast: 'weapon_glow', release: 'smite', impact: 'holy', anim: 'overhead', color: GILT },
};

const censure: AbilityDef = {
  id: 'pal.censure', name: 'Overrule', icon: '🛡️', school: 'physical',
  hudTags: ['interrupt', 'crowd_control', 'aoe_damage'],
  description: 'Slam the shield into enemies in front for 50% power: interrupts casts (3 s lockout), stuns for 1 s and leaves them Cracked (15% less armor, primed for detonation). Builds 10 Fervor.',
  cooldown: 9, castTime: 0.2, recovery: 0.35, range: 3.2, targeting: 'direction', gain: 10,
  telegraph: { kind: 'cone', range: 3.2, arcDeg: 80 },
  effects: [
    { type: 'interrupt', shape: { kind: 'cone', range: 3.2, arcDeg: 80 }, lockout: 3 },
    {
      type: 'damage', shape: { kind: 'cone', range: 3.2, arcDeg: 80 }, amount: { power: 0.5 }, stagger: 35, knockback: 0.4, feel: 'large',
      onHit: [{ type: 'status', status: 'st.pal.rung' }, { type: 'status', status: 'st.sundered' }],
    },
  ],
  feel: 'large', tags: ['heavy', 'melee', 'interrupt', 'primer'],
  vfx: { cast: 'weapon_glow', release: 'thrust', impact: 'burst', anim: 'shield_bash', color: GILT },
};

const writ: AbilityDef = {
  id: 'pal.writ', name: 'Writ of Summons', icon: '⚒️', school: 'holy',
  hudTags: ['taunt', 'single_damage'],
  description: 'Hurl the hammer up to 18 m: 40% power with five times the threat, taunts the enemy hit for 4 s, and detonates a primed target for another 60% power (refunds 8 Fervor). Builds 8 Fervor.',
  cooldown: 8, castTime: 0.15, recovery: 0.3, range: 18, targeting: 'direction', gain: 8,
  effects: [{
    type: 'projectile', speed: 30, range: 18, radius: 0.5, homing: 6, visual: 'hammer',
    onHit: [
      { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.4 }, school: 'holy', threatMult: 5, stagger: 15, feel: 'medium' },
      { type: 'taunt', shape: { kind: 'target' }, duration: 4 },
      {
        type: 'detonate', shape: { kind: 'target' }, refund: 8,
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.6 }, school: 'holy', stagger: 25, feel: 'large' }],
      },
    ],
  }],
  feel: 'medium', tags: ['ranged', 'taunt', 'threat', 'detonator'],
  vfx: { cast: 'weapon_glow', release: 'hammer_throw', impact: 'holy', anim: 'shoot', color: GILT_BRIGHT },
};

const stand: AbilityDef = {
  id: 'pal.stand', name: 'Sworn Ground', icon: '✨', school: 'holy',
  hudTags: ['group_taunt', 'aoe_damage', 'group_heal'],
  description: 'Hallow the ground within 7 m of you for 6 s: taunts enemies inside for as long as they stay (the hold lapses about a second after they leave or the ground fades), burns them for 20% power at once and 8% power every second with triple threat, and heals allies inside for 10% power every second. Builds 10 Fervor.',
  cooldown: 14, castTime: 0.15, recovery: 0.3, range: 7, targeting: 'none', gain: 10,
  telegraph: { kind: 'circle', radius: 7 },
  effects: [
    // the ground ticks as it is laid and every second after; each tick renews a 1.2 s taunt (a re-applied status takes
    // the new duration), so the hold lasts exactly as long as the enemy stands on the ground, plus that last 1.2 s
    { type: 'taunt', shape: { kind: 'circle', radius: 7 }, duration: 1.2 },
    { type: 'damage', shape: { kind: 'circle', radius: 7 }, amount: { power: 0.2 }, school: 'holy', threatMult: 3, stagger: 8, feel: 'medium' },
    {
      type: 'zone', at: 'self', shape: { kind: 'circle', radius: 7 }, duration: 6, interval: 1, visual: 'hallowed',
      onTick: [
        { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.08 }, school: 'holy', threatMult: 3, feel: 'none' },
        { type: 'taunt', shape: { kind: 'target' }, duration: 1.2 },
        { type: 'heal', shape: { kind: 'target' }, amount: { power: 0.1 } },
      ],
    },
  ],
  feel: 'medium', tags: ['taunt', 'aoe', 'threat', 'zone'],
  vfx: { cast: 'ground_rune', release: 'hallow', impact: 'holy', anim: 'slam', color: GILT },
};

const unbowed: AbilityDef = {
  id: 'pal.unbowed', name: 'Unbowed', icon: '🛡️', school: 'holy',
  hudTags: ['damage_reduction', 'single_heal'],
  description: 'Brace behind the shield: take 50% less damage and gain 150 poise for 5 s, and heal 8% of your max health. Costs 25 Fervor.',
  cooldown: 18, cost: 25, castTime: 0, recovery: 0.2, range: 0, targeting: 'none',
  effects: [
    { type: 'status', affects: 'self', status: 'st.pal.unbowed' },
    { type: 'heal', affects: 'self', shape: { kind: 'target' }, amount: { casterMaxHpPct: 0.08 }, feel: 'small' },
  ],
  feel: 'medium', tags: ['defensive', 'buff', 'heal'],
  vfx: { release: 'buff_aura', impact: 'holy', anim: 'shield_bash', color: GILT_BRIGHT },
};

const ult: AbilityDef = {
  id: 'pal.ult', name: 'Last Rampart', icon: '🏰', school: 'holy',
  hudTags: ['group_shield', 'group_taunt', 'aoe_damage'],
  description: 'Plant your oath: you are untouchable for 2.5 s and heal 20% of your max health, allies within 10 m (you included) gain a shield worth 12% of your max health for 8 s, and enemies within 10 m take 80% power and are taunted for 4 s.',
  cooldown: 75, castTime: 0.3, recovery: 0.45, range: 10, targeting: 'none',
  telegraph: { kind: 'circle', radius: 10 },
  effects: [
    { type: 'status', affects: 'self', status: 'st.pal.rampart' },
    { type: 'heal', affects: 'self', shape: { kind: 'target' }, amount: { casterMaxHpPct: 0.2 }, feel: 'large' },
    { type: 'shield', shape: { kind: 'circle', radius: 10 }, amount: { casterMaxHpPct: 0.12 }, duration: 8 },
    { type: 'taunt', shape: { kind: 'circle', radius: 10 }, duration: 4 },
    { type: 'damage', shape: { kind: 'circle', radius: 10 }, amount: { power: 0.8 }, school: 'holy', threatMult: 2, stagger: 40, feel: 'large' },
  ],
  // 'defensive' lets the AI also reach for it when the paladin itself is about to fall
  feel: 'large', tags: ['ultimate', 'defensive', 'taunt', 'aoe', 'party'],
  vfx: { cast: 'ground_rune', release: 'hallow', impact: 'holy', anim: 'slam', color: GILT_BRIGHT },
};

const dodge: AbilityDef = {
  id: 'pal.step', name: 'Shieldstep', icon: '💨', school: 'physical',
  hudTags: ['mobility', 'damage_reduction'],
  description: 'Step 4.5 m behind the shield in your move direction, untouchable while moving, and gain a stack of Ringing Guard. 2 charges.',
  cooldown: 6, charges: 2, castTime: 0, recovery: 0.15, range: 4.5, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 4.5, duration: 0.2, direction: 'move', iframes: true, through: false, onArrive: [GUARD] }],
  feel: 'small', tags: ['dodge', 'mobility'],
  vfx: { release: 'none', anim: 'shield_bash', color: GILT },
};

export const PALADIN_ABILITIES: AbilityDef[] = [basic1, basic2, basic3, censure, writ, stand, unbowed, ult, dodge];

// ───────────── talents ─────────────

const talents: TalentDef[] = [
  // ── Bastion: survival ──
  {
    id: 'pal.t.plate', name: 'Tempered Plate', icon: '🪖', branch: 0, tier: 0, maxRank: 5,
    description: '+1.5% armor per rank.', mods: [{ kind: 'stat', mod: { stat: 'armor', add: 0.015 } }],
  },
  {
    id: 'pal.t.defiance', name: 'Long Defiance', icon: '🛡️', branch: 0, tier: 1, maxRank: 3,
    description: 'Unbowed lasts 15% longer and costs 3 less Fervor per rank.',
    mods: [{ kind: 'ability', abilityId: 'pal.unbowed', field: 'duration', mul: 1.15 }, { kind: 'ability', abilityId: 'pal.unbowed', field: 'cost', add: -3 }],
  },
  {
    id: 'pal.t.mending', name: 'Mending Knell', icon: '🔔', branch: 0, tier: 2, maxRank: 2,
    description: 'Sanctus Knell heals you 30% more per rank.',
    mods: [{ kind: 'ability', abilityId: 'pal.toll3', field: 'healing', mul: 1.3 }],
  },
  {
    id: 'pal.t.vow', name: 'Unbroken Vow', icon: '⚜️', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: permanently +6% armor and restore 1% of your max health every 2 s.',
    mods: [{ kind: 'passive', status: 'st.pal.vow' }],
  },
  // ── Gavel: damage ──
  {
    id: 'pal.t.weight', name: 'Blessed Weight', icon: '💪', branch: 1, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'pal.t.resound', name: 'Resounding Knell', icon: '🔊', branch: 1, tier: 1, maxRank: 3,
    description: 'Sanctus Knell and Overrule deal 10% more damage per rank [×].',
    mods: [{ kind: 'ability', abilityId: 'pal.toll3', field: 'damage', mul: 1.1 }, { kind: 'ability', abilityId: 'pal.censure', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'pal.t.longwrit', name: 'Long Writ', icon: '⚒️', branch: 1, tier: 2, maxRank: 2,
    description: 'Writ of Summons flies 3 m further and recharges 1 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'pal.writ', field: 'range', add: 3 }, { kind: 'ability', abilityId: 'pal.writ', field: 'cooldown', add: -1 }],
  },
  {
    id: 'pal.t.toll', name: 'Final Toll', icon: '💥', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Sworn Ground detonates every primed enemy inside it as it is laid, for 60% power each (refunds 6 Fervor each).',
    mods: [{
      kind: 'addEffect', abilityId: 'pal.stand', effect: {
        type: 'detonate', shape: { kind: 'circle', radius: 7 }, refund: 6,
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.6 }, school: 'holy', stagger: 25, feel: 'large' }],
      },
    }],
  },
  // ── Sanctum: holy ground and the party ──
  {
    id: 'pal.t.fervor', name: 'Kindled Fervor', icon: '🔥', branch: 2, tier: 0, maxRank: 4,
    description: '+0.5 Fervor per second per rank.', mods: [{ kind: 'stat', mod: { stat: 'resourceRegen', add: 0.5 } }],
  },
  {
    id: 'pal.t.broad', name: 'Broad Ground', icon: '⭕', branch: 2, tier: 1, maxRank: 3,
    description: 'Sworn Ground covers 8% more ground and recharges 1 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'pal.stand', field: 'radius', mul: 1.08 }, { kind: 'ability', abilityId: 'pal.stand', field: 'cooldown', add: -1 }],
  },
  {
    id: 'pal.t.shelter', name: 'Sheltering Ground', icon: '🤝', branch: 2, tier: 2, maxRank: 1,
    description: 'Sworn Ground also shields allies within 7 m (you included) for 4% of your max health for 6 s.',
    mods: [{ kind: 'addEffect', abilityId: 'pal.stand', hudTags: ['group_shield'], effect: { type: 'shield', shape: { kind: 'circle', radius: 7 }, amount: { casterMaxHpPct: 0.04 }, duration: 6 } }],
  },
  {
    id: 'pal.t.shared', name: 'Shared Rampart', icon: '🏰', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: Last Rampart also heals allies within 10 m for 15% of their max health and removes up to 2 harmful effects from each.',
    mods: [
      { kind: 'addEffect', abilityId: 'pal.ult', hudTags: ['group_heal'], effect: { type: 'heal', shape: { kind: 'circle', radius: 10 }, amount: { targetMaxHpPct: 0.15 }, feel: 'medium' } },
      { kind: 'addEffect', abilityId: 'pal.ult', hudTags: ['cleanse'], effect: { type: 'cleanse', shape: { kind: 'circle', radius: 10 }, count: 2 } },
    ],
  },
];

export const PALADIN: ClassDef = {
  id: 'class.paladin', key: 'paladin', role: 'tank', name: 'Paladin',
  tagline: 'The oath holds while I do.',
  description: 'A hammer-and-shield warden. Rings up a block with every blow, hallows the ground to hold a pack and mend the party inside it, braces behind the shield when the hits get heavy, and hurls the hammer to drag a stray enemy home. Last Rampart shields everyone and pulls the fight onto the paladin.',
  color: GILT, resourceName: 'Fervor', resourceColor: 0xffb347,
  // level-1 values before starter gear. Holdfast's band: slightly less health, armor and poise, because the
  // paladin heals itself (Kept Oath, Sanctus Knell, Unbowed) and blocks with Ringing Guard
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 1550, power: 88, armor: 0.27, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 6, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 4, maxResource: 100, resourceRegen: 1, poise: 220,
  },
  loadout: { basic: 'pal.toll1', heavy: 'pal.censure', a1: 'pal.writ', a2: 'pal.stand', a3: 'pal.unbowed', ult: 'pal.ult', dodge: 'pal.step' },
  branchNames: ['Bastion', 'Gavel', 'Sanctum'],
  talents,
  visual: { archetype: 'humanoid', build: 'heavy', scale: 1.06, primary: 0xd9c27a, secondary: NAVY, glow: GILT_BRIGHT, weapon: 'shield_hammer', headgear: 'winged_helm', extras: ['tabard', 'cape'] },
  passives: ['st.pal.oath'],
};

/** survival first, then holy ground for the party, then a little damage */
export const PALADIN_COMPANION_BUILD: string[] = [
  'pal.t.plate', 'pal.t.plate', 'pal.t.defiance', 'pal.t.defiance', 'pal.t.plate', 'pal.t.mending', 'pal.t.defiance', 'pal.t.vow',
  'pal.t.fervor', 'pal.t.fervor', 'pal.t.broad', 'pal.t.broad', 'pal.t.shelter', 'pal.t.fervor', 'pal.t.shared',
  'pal.t.weight', 'pal.t.weight', 'pal.t.resound', 'pal.t.weight', 'pal.t.plate',
];

const perks: ClassPerk[] = [
  { id: 'perk.pal.step', name: 'Sure Footing', description: '+1 Shieldstep charge.', mods: [{ kind: 'ability', abilityId: 'pal.step', field: 'charges', add: 1 }] },
  { id: 'perk.pal.writ', name: 'Heavy Writ', description: 'Writ of Summons and its detonation hit 20% harder [×].', mods: [{ kind: 'ability', abilityId: 'pal.writ', field: 'damage', mul: 1.2 }] },
  { id: 'perk.pal.stand', name: 'Lasting Ground', description: 'Sworn Ground lasts 30% longer.', mods: [{ kind: 'ability', abilityId: 'pal.stand', field: 'duration', mul: 1.3 }] },
  { id: 'perk.pal.unbowed', name: 'Ready Defiance', description: 'Unbowed recharges 3 s faster.', mods: [{ kind: 'ability', abilityId: 'pal.unbowed', field: 'cooldown', add: -3 }] },
];

PALADIN.specs=paladinSpecs(PALADIN);
export const PALADIN_KIT: ClassKit = {
  def: PALADIN,
  abilities: [...PALADIN_ABILITIES,...palSpecAbilities],
  customEffects:palSpecEffects,
  statuses:[...statuses,...palSpecStatuses],
  companionBuild: PALADIN_COMPANION_BUILD,
  perks,
};
