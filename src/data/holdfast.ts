import {holdSpecs,holdSkills,holdStatuses,holdEffects} from './specs/holdfast';
/**
 * Holdfast — the tank. Shield-and-mace vanguard that holds threat, blunts damage for the party,
 * interrupts and closes gaps. Resource: Grit, built by landing blows and roaring, spent on charge and wall.
 */
import type { AbilityDef, ClassDef, ClassKit, TalentDef } from '../core/types';
import { foundingPerks } from './items';
import { CLASS_STATUSES } from './statuses';

const STEEL = 0x5b8fd6;
const STEEL_BRIGHT = 0x9cc4ff;

const basic1: AbilityDef = {
  id: 'tank.bash1', name: 'Mace Swing', icon: '🔨', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Broad swing hitting enemies in front for 12% power. Builds 6 Grit.',
  cooldown: 0, castTime: 0.12, recovery: 0.3, range: 3, targeting: 'direction', gain: 6,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 110 }, amount: { power: 0.12 }, stagger: 6, feel: 'small' }],
  comboNext: 'tank.bash2', comboWindow: 0.9, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_r', color: STEEL_BRIGHT },
};
const basic2: AbilityDef = {
  id: 'tank.bash2', name: 'Shield Rake', icon: '🔨', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Backhanded rake with the shield rim for 14% power. Builds 6 Grit.',
  cooldown: 0, castTime: 0.12, recovery: 0.3, range: 3, targeting: 'direction', gain: 6,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 110 }, amount: { power: 0.14 }, stagger: 8, feel: 'small' }],
  comboNext: 'tank.bash3', comboWindow: 0.9, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_l', color: STEEL_BRIGHT },
};
const basic3: AbilityDef = {
  id: 'tank.bash3', name: 'Anvil Drop', icon: '🔨', school: 'physical',
  hudTags: ['aoe_damage', 'crowd_control'],
  description: 'Overhead finisher for 24% power that knocks enemies back, staggers hard and leaves them Cracked (primed, 15% less armor). Builds 12 Grit.',
  cooldown: 0, castTime: 0.22, recovery: 0.42, range: 3.4, targeting: 'direction', gain: 12,
  effects: [{
    type: 'damage', shape: { kind: 'cone', range: 3.4, arcDeg: 120 }, amount: { power: 0.24 }, stagger: 24, knockback: 1.2, feel: 'medium',
    onHit: [{ type: 'status', status: 'st.sundered' }],
  }],
  feel: 'medium', tags: ['basic', 'melee', 'finisher', 'primer'],
  vfx: { cast: 'weapon_glow', release: 'slam', impact: 'burst', anim: 'overhead', color: STEEL_BRIGHT },
};

const heavy: AbilityDef = {
  id: 'tank.slam', name: 'Rimbreaker Bash', icon: '🛡️', school: 'physical',
  hudTags: ['interrupt', 'aoe_damage'],
  description: 'Drive the shield forward for 55% power: interrupts casts (3 s lockout), staggers heavily and leaves enemies Cracked. Builds 10 Grit.',
  cooldown: 8, castTime: 0.18, recovery: 0.35, range: 3.2, targeting: 'direction', gain: 10,
  effects: [
    { type: 'interrupt', shape: { kind: 'cone', range: 3.2, arcDeg: 80 }, lockout: 3 },
    {
      type: 'damage', shape: { kind: 'cone', range: 3.2, arcDeg: 80 }, amount: { power: 0.55 }, stagger: 40, knockback: 0.6, feel: 'large',
      onHit: [{ type: 'status', status: 'st.sundered' }],
    },
  ],
  feel: 'large', tags: ['heavy', 'melee', 'interrupt', 'primer'],
  vfx: { cast: 'weapon_glow', release: 'thrust', impact: 'burst', anim: 'shield_bash', color: STEEL },
};

const charge: AbilityDef = {
  id: 'tank.charge', name: 'Breakline Rush', icon: '🐂', school: 'physical',
  hudTags: ['mobility', 'aoe_damage'],
  description: 'Charge up to 10 m behind the shield, then slam for 45% power around you. Primed enemies are detonated for another 70% power with a heavy stagger. Costs 20 Grit; each detonation refunds 8.',
  cooldown: 10, cost: 20, castTime: 0.08, recovery: 0.3, range: 10, targeting: 'direction',
  effects: [{
    type: 'dash', distance: 10, duration: 0.3, direction: 'aim',
    onArrive: [
      { type: 'damage', shape: { kind: 'circle', radius: 2.6 }, amount: { power: 0.45 }, stagger: 25, knockback: 1.5, feel: 'medium' },
      {
        type: 'detonate', shape: { kind: 'circle', radius: 2.6 }, refund: 8,
        bonus: [
          { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.7 }, stagger: 45, feel: 'large' },
        ],
      },
    ],
  }],
  feel: 'medium', tags: ['mobility', 'gap-closer', 'detonator', 'melee'],
  vfx: { cast: 'charge_glow', release: 'shockwave', impact: 'burst', anim: 'shield_bash', color: STEEL },
};

const roar: AbilityDef = {
  id: 'tank.roar', name: 'Iron Bellow', icon: '📯', school: 'physical',
  hudTags: ['group_taunt', 'aoe_damage', 'damage_reduction'],
  description: 'War cry that taunts every enemy within 9 m for 4 s, deals 25% power with triple threat and grants you Braced (+10% armor, 6 s). Builds 15 Grit.',
  cooldown: 12, castTime: 0.1, recovery: 0.3, range: 9, targeting: 'none', gain: 15,
  effects: [
    { type: 'taunt', shape: { kind: 'circle', radius: 9 }, duration: 4 },
    { type: 'damage', shape: { kind: 'circle', radius: 9 }, amount: { power: 0.25 }, threatMult: 3, feel: 'small' },
    { type: 'status', affects: 'self', status: 'st.resolute' },
  ],
  feel: 'medium', tags: ['taunt', 'aoe', 'threat'],
  vfx: { release: 'roar', impact: 'spark', anim: 'roar', color: STEEL },
};

const aegis: AbilityDef = {
  id: 'tank.aegis', name: 'Lattice Barrier', icon: '🧱', school: 'arcane',
  hudTags: ['damage_reduction', 'group_shield'],
  description: 'Raise a shimmering wall: you take 40% less damage for 6 s, and allies within 8 m (you included) gain a shield worth 8% of your max health. Costs 30 Grit.',
  cooldown: 30, cost: 30, castTime: 0, recovery: 0.2, range: 8, targeting: 'none',
  effects: [
    { type: 'status', affects: 'self', status: 'st.aegis_wall' },
    { type: 'shield', shape: { kind: 'circle', radius: 8 }, amount: { casterMaxHpPct: 0.08 }, duration: 6 },
  ],
  feel: 'medium', tags: ['defensive', 'party', 'buff'],
  vfx: { release: 'buff_aura', impact: 'holy', anim: 'cast_up', color: STEEL_BRIGHT },
};

const ult: AbilityDef = {
  id: 'tank.ult', name: 'Riftcleave', icon: '🌋', school: 'physical',
  hudTags: ['group_taunt', 'aoe_damage'],
  description: 'Split the ground in a 12 m line: 240% power, heavy stagger, leaves everything hit Cracked and taunts it for 3 s; the rift keeps grinding for 35% power every 0.5 s for 3 s.',
  cooldown: 60, castTime: 0.35, recovery: 0.45, range: 12, targeting: 'direction', telegraph: { kind: 'line', length: 12, width: 3.5 },
  effects: [
    {
      type: 'damage', shape: { kind: 'line', length: 12, width: 3.5 }, amount: { power: 2.4 }, stagger: 90, knockback: 1, feel: 'large',
      onHit: [{ type: 'status', status: 'st.sundered' }],
    },
    { type: 'taunt', shape: { kind: 'line', length: 12, width: 3.5 }, duration: 3 },
    {
      type: 'zone', at: 'self', shape: { kind: 'line', length: 12, width: 3.5 }, duration: 3, interval: 0.5, visual: 'quake',
      onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.35 }, stagger: 8, feel: 'small' }],
    },
  ],
  feel: 'large', tags: ['ultimate', 'aoe', 'primer', 'taunt'],
  vfx: { cast: 'ground_rune', release: 'slam', impact: 'burst', anim: 'slam', color: 0xffb35c },
};

const dodge: AbilityDef = {
  id: 'tank.dodge', name: 'Guard Roll', icon: '💨', school: 'physical',
  hudTags: ['mobility'],
  description: 'Roll 5 m in your move direction, untouchable while rolling. 2 charges.',
  cooldown: 6, charges: 2, castTime: 0, recovery: 0.15, range: 5, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [{ type: 'dash', distance: 5, duration: 0.26, direction: 'move', iframes: true, through: false }],
  feel: 'small', tags: ['dodge', 'mobility'],
  vfx: { release: 'none', anim: 'spin', color: STEEL },
};

export const HOLDFAST_ABILITIES: AbilityDef[] = [basic1, basic2, basic3, heavy, charge, roar, aegis, ult, dodge];

const talents: TalentDef[] = [
  // ── Endure: survival ──
  {
    id: 'tank.t.hide', name: 'Hardy Frame', icon: '🐘', branch: 0, tier: 0, maxRank: 5,
    description: '+3% max health per rank.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.03 } }],
  },
  {
    id: 'tank.t.drills', name: 'Lattice Drills', icon: '🧱', branch: 0, tier: 1, maxRank: 3,
    description: 'Lattice Barrier recharges 3 s faster and its shield is 10% larger per rank.',
    mods: [{ kind: 'ability', abilityId: 'tank.aegis', field: 'cooldown', add: -3 }, { kind: 'ability', abilityId: 'tank.aegis', field: 'healing', mul: 1.1 }],
  },
  {
    id: 'tank.t.bracing', name: 'Braced Bash', icon: '🛡️', branch: 0, tier: 2, maxRank: 1,
    description: 'Rimbreaker Bash also shields you for 5% of your max health for 5 s.',
    mods: [{ kind: 'addEffect', abilityId: 'tank.slam', hudTags: ['shield'], effect: { type: 'shield', affects: 'self', shape: { kind: 'circle', radius: 0.5 }, amount: { casterMaxHpPct: 0.05 }, duration: 5 } }],
  },
  {
    id: 'tank.t.immovable', name: 'Rooted Stance', icon: '🗿', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: permanently +8% armor and 50% more poise.', mods: [{ kind: 'passive', status: 'st.immovable' }],
  },
  // ── Crush: damage ──
  {
    id: 'tank.t.heavyhand', name: 'Weighted Haft', icon: '💪', branch: 1, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'tank.t.momentum', name: 'Follow-Through', icon: '🔨', branch: 1, tier: 1, maxRank: 3,
    description: 'Anvil Drop deals 12% [×] and Rimbreaker Bash 8% more damage per rank [×].',
    mods: [{ kind: 'ability', abilityId: 'tank.bash3', field: 'damage', mul: 1.12 }, { kind: 'ability', abilityId: 'tank.slam', field: 'damage', mul: 1.08 }],
  },
  {
    id: 'tank.t.seismic', name: 'Long Rush', icon: '🐂', branch: 1, tier: 2, maxRank: 2,
    description: 'Breakline Rush travels 1.5 m further and its landing slam is 20% wider per rank.',
    mods: [{ kind: 'ability', abilityId: 'tank.charge', field: 'range', add: 1.5 }, { kind: 'ability', abilityId: 'tank.charge', field: 'radius', mul: 1.2 }],
  },
  {
    id: 'tank.t.aftershock', name: 'Second Rupture', icon: '🌋', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Riftcleave erupts a second time 1 s later for 120% power along the same line.',
    mods: [{
      kind: 'addEffect', abilityId: 'tank.ult', effect: {
        type: 'zone', at: 'self', shape: { kind: 'line', length: 12, width: 3.5 }, delay: 1, duration: 0, visual: 'quake',
        onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.2 }, stagger: 40, feel: 'large' }],
      },
    }],
  },
  // ── Command: control and party support ──
  {
    id: 'tank.t.wellspring', name: 'Deep Grit', icon: '🔷', branch: 2, tier: 0, maxRank: 4,
    description: '+0.5 Grit per second per rank.', mods: [{ kind: 'stat', mod: { stat: 'resourceRegen', add: 0.5 } }],
  },
  {
    id: 'tank.t.presence', name: 'Carrying Voice', icon: '📯', branch: 2, tier: 1, maxRank: 3,
    description: 'Iron Bellow recharges 1.5 s faster and reaches 8% further per rank.',
    mods: [{ kind: 'ability', abilityId: 'tank.roar', field: 'cooldown', add: -1.5 }, { kind: 'ability', abilityId: 'tank.roar', field: 'radius', mul: 1.08 }],
  },
  {
    id: 'tank.t.oath', name: 'Shared Guard', icon: '🤝', branch: 2, tier: 2, maxRank: 1,
    description: 'Iron Bellow also shields allies within 9 m for 3% of your max health for 6 s.',
    mods: [{ kind: 'addEffect', abilityId: 'tank.roar', hudTags: ['group_shield'], effect: { type: 'shield', shape: { kind: 'circle', radius: 9 }, amount: { casterMaxHpPct: 0.03 }, duration: 6 } }],
  },
  {
    id: 'tank.t.rally', name: 'Mending Barrier', icon: '💙', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: Lattice Barrier also heals allies within 8 m for 15% of their max health.',
    mods: [{ kind: 'addEffect', abilityId: 'tank.aegis', hudTags: ['group_heal'], effect: { type: 'heal', shape: { kind: 'circle', radius: 8 }, amount: { targetMaxHpPct: 0.15 }, feel: 'medium' } }],
  },
];

export const HOLDFAST: ClassDef = {
  id: 'class.holdfast', key: 'tank', role: 'tank', name: 'Holdfast',
  tagline: 'Shield up. Hold the line.',
  description: 'A shield-and-mace vanguard. Charges into packs, roars them into place, slams interrupts through casts and raises a wall when the hits get heavy. Builds Grit by fighting.',
  color: STEEL, resourceName: 'Grit', resourceColor: 0x6fa8ff,
  // level-1 values before starter gear (starter gear adds +10 power, +100 max health, +1.5% armor, +0.5 Grit/s)
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 1600, power: 90, armor: 0.285, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 6, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 4, maxResource: 100, resourceRegen: 1.5, poise: 240,
  },
  loadout: { basic: 'tank.bash1', heavy: 'tank.slam', a1: 'tank.charge', a2: 'tank.roar', a3: 'tank.aegis', ult: 'tank.ult', dodge: 'tank.dodge' },
  branchNames: ['Endure', 'Crush', 'Command'],
  talents,
  visual: { archetype: 'humanoid', build: 'heavy', scale: 1.08, primary: STEEL, secondary: 0x2b3442, glow: STEEL_BRIGHT, weapon: 'shield_mace', headgear: 'helm', extras: ['pauldrons', 'cape'] },
  passives: ['st.steadfast'],
};

/** default talent order companions (and the auto-build) follow: survival first, then party support */
export const HOLDFAST_COMPANION_BUILD: string[] = [
  'tank.t.hide', 'tank.t.hide', 'tank.t.hide', 'tank.t.drills', 'tank.t.drills', 'tank.t.bracing', 'tank.t.hide', 'tank.t.drills', 'tank.t.immovable',
  'tank.t.wellspring', 'tank.t.wellspring', 'tank.t.presence', 'tank.t.presence', 'tank.t.oath', 'tank.t.wellspring', 'tank.t.rally',
  'tank.t.heavyhand', 'tank.t.heavyhand', 'tank.t.momentum', 'tank.t.heavyhand',
];

/** everything this class contributes; its statuses and gear perks predate kits and stay in statuses.ts / items.ts */
HOLDFAST.specs=holdSpecs(HOLDFAST);
export const HOLDFAST_KIT: ClassKit = {
  def: HOLDFAST,
  abilities:[...HOLDFAST_ABILITIES,...holdSkills],
  customEffects:holdEffects,
  statuses:[...CLASS_STATUSES.filter(s=>['st.steadfast','st.resolute','st.aegis_wall','st.immovable'].includes(s.id)),...holdStatuses],
  companionBuild: HOLDFAST_COMPANION_BUILD,
  perks: foundingPerks('tank'),
};
