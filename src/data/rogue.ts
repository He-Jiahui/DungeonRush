import * as variants from './specs/rogue';
/**
 * Rogue — a knife-fighter for the damage seat, built on build-and-spend rather than primer loops.
 * Quick cuts fill the Tally (one notch per 20) and coat the target in stacking Venom; Settle the Tally spends every
 * notch on one thrust that hits harder per notch, per Venom stack and from behind (or against a stunned foe).
 * Turncloak puts you at the target's back, Shinsplitter kicks casts apart, Gutter Smoke chokes a pack, and Fade Roll
 * sheds threat and sets up the next Settle.
 * Resource: Tally, built by fighting (it trickles back slowly on its own) and spent by finishers.
 */
import { clamp, yawTo } from '../core/math';
import type { AbilityDef, ClassDef, ClassKit, ClassPerk, CustomEffectFn, EffectCtx, Entity, IWorld, StatusDef, TalentDef } from '../core/types';

const MOSS = 0x4f9a46;
const VENOM_GREEN = 0x9be36a;
const SOOT = 0x6b6f68;
const BRASS = 0xd8c05a;

/** Tally per notch; finishers count notches, not raw Tally */
export const NOTCH = 20;
export const MAX_NOTCHES = 5;

export const ST_VENOM = 'st.rog.venom';
export const ST_DAZED = 'st.rog.dazed';
export const ST_CHOKED = 'st.rog.choked';
export const ST_VEIL = 'st.rog.veil';
const ST_PASSIVE = 'st.rog.instinct';

/** talent flags the custom effects read (PartyMemberSpec.flags end up in Entity.tags) */
export const FLAG_AMBUSH = 'rog.ambush';
export const FLAG_PAYOUT = 'rog.payout';

// ───────── custom effects (deterministic, no rng) ─────────

const num = (v: number | string | boolean | undefined, fallback: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

/** true when attacker stands in the half-space behind victim's facing (more than ~107° off its nose) */
export function isBehind(attacker: Entity, victim: Entity): boolean {
  const dx = attacker.pos.x - victim.pos.x;
  const dz = attacker.pos.z - victim.pos.z;
  const len = Math.hypot(dx, dz);
  if (len < 1e-6) return false;
  return (Math.sin(victim.yaw) * dx + Math.cos(victim.yaw) * dz) / len < -0.3;
}

/** the finisher's victim: the aimed target if it is in reach, else the nearest enemy in front */
function pickVictim(world: IWorld, ctx: EffectCtx, reach: number): Entity | null {
  const c = ctx.caster;
  const t = ctx.target;
  if (t && t.alive && t.team !== c.team && Math.hypot(t.pos.x - c.pos.x, t.pos.z - c.pos.z) - t.radius <= reach + 0.5) return t;
  const ahead = world.queryShape({ kind: 'cone', pos: { x: c.pos.x, z: c.pos.z }, yaw: ctx.yaw, range: reach, arcDeg: 100 }, (e) => e.team !== c.team);
  let best: Entity | null = null;
  let bestD = Infinity;
  for (const e of ahead) {
    const d = Math.hypot(e.pos.x - c.pos.x, e.pos.z - c.pos.z);
    if (d < bestD - 1e-9 || (Math.abs(d - bestD) <= 1e-9 && best !== null && e.id < best.id)) {
      bestD = d;
      best = e;
    }
  }
  return best;
}

/**
 * Settle the Tally. Runs first in the finisher's effect list: spends every further whole notch the cost did not
 * already take, picks the victim, and scales the rest of this release (ctx.amountMult, read per effect) by
 * notches × (1 + perVenom × Venom stacks) × (1 + rear when behind / stunned / veiled). Later effects in the
 * list aim at ctx.target, so the custom also points them at the victim.
 */
const settle: CustomEffectFn = (world, ctx, params) => {
  const c = ctx.caster;
  const notch = Math.max(1, num(params.notch, NOTCH));
  const maxNotches = Math.max(1, num(params.maxNotches, MAX_NOTCHES));
  const def = c.abilities.find((a) => a.def.id === ctx.abilityId)?.def;
  const paid = Math.max(0, def?.cost ?? 0);
  const room = Math.max(0, maxNotches * notch - paid);
  const extra = Math.floor(Math.min(Math.max(0, c.resource), room) / notch + 1e-9) * notch;
  c.resource = clamp(c.resource - extra, 0, Math.max(0, c.stats.maxResource));
  const notches = clamp(Math.floor((paid + extra) / notch + 1e-9), 1, maxNotches);

  const victim = pickVictim(world, ctx, num(params.reach, 3.2));
  ctx.target = victim;
  let mult = notches;
  if (victim) {
    const venom = world.getStatus(victim, ST_VENOM)?.stacks ?? 0;
    mult *= 1 + num(params.perVenom, 0.05) * venom;
    const veiled = world.hasStatus(c, ST_VEIL);
    if (veiled || victim.stunned || isBehind(c, victim)) {
      const rear = num(params.rear, 0.25);
      mult *= 1 + (c.tags.includes(FLAG_AMBUSH) ? rear * 2 : rear);
    }
    if (veiled) world.removeStatus(c, ST_VEIL);
  }
  ctx.amountMult = (ctx.amountMult ?? 1) * mult;
  // record the spend for presentation and tests (the HUD can show "5 notches" on release)
  c.custom.rogLastNotches = notches;
  if (notches >= maxNotches && c.tags.includes(FLAG_PAYOUT)) {
    c.resource = clamp(c.resource + 2 * notch, 0, Math.max(0, c.stats.maxResource));
  }
};

/** Turncloak's arrival: step around to the target's back when there is floor there and nothing in between */
const behind: CustomEffectFn = (world, ctx, params) => {
  const c = ctx.caster;
  const t = ctx.target;
  if (!t || !t.alive || !c.alive) return;
  const gap = t.radius + c.radius + num(params.gap, 0.35);
  const p = { x: t.pos.x - Math.sin(t.yaw) * gap, z: t.pos.z - Math.cos(t.yaw) * gap };
  if (!world.isWalkable(p, c.radius) || !world.lineOfSight(t.pos, p)) return;
  world.teleport(c, p, yawTo(p, t.pos));
  if (c.action) c.action.yaw = c.yaw;
};

/** Fade Roll: every hostile forgets part of the threat it holds against the roller */
const shed: CustomEffectFn = (world, ctx, params) => {
  const c = ctx.caster;
  const keep = clamp(num(params.keep, 0.5), 0, 1);
  for (const h of world.enemiesOf(c)) {
    const v = h.threat[c.id];
    if (typeof v === 'number' && v > 0) h.threat[c.id] = v * keep;
  }
};

/** Burst Veins (talent): the victim's Venom bursts for perStack × power per stack, unscaled by the notch multiplier */
const burst: CustomEffectFn = (world, ctx, params) => {
  const c = ctx.caster;
  const t = ctx.target;
  if (!t || !t.alive) return;
  const stacks = world.getStatus(t, ST_VENOM)?.stacks ?? 0;
  if (stacks <= 0) return;
  const amount = num(params.perStack, 0.25) * stacks * c.stats.power;
  world.dealDamage(c.id, t, amount, { school: 'nature', abilityId: ctx.abilityId, feel: 'medium' });
};

export const ROGUE_CUSTOM_EFFECTS: Record<string, CustomEffectFn> = {
  'rog.settle': settle,
  'rog.behind': behind,
  'rog.shed': shed,
  'rog.burst': burst,
};

// ───────── basic chain: two fast cuts and a venom twist ─────────

const jab1: AbilityDef = {
  id: 'rog.jab1', name: 'Quick Needle', icon: '🗡️', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'A fast stab for 16% power. Builds 10 Tally (half a notch).',
  cooldown: 0, castTime: 0.06, recovery: 0.22, range: 2.6, targeting: 'direction', gain: 10,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 2.6, arcDeg: 90 }, amount: { power: 0.16 }, stagger: 4, feel: 'small' }],
  comboNext: 'rog.jab2', comboWindow: 0.8, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'thrust', impact: 'spark', anim: 'thrust', color: VENOM_GREEN },
};
const jab2: AbilityDef = {
  id: 'rog.jab2', name: 'Crosscut', icon: '🗡️', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'A crossing slash for 18% power. Builds 10 Tally.',
  cooldown: 0, castTime: 0.06, recovery: 0.22, range: 2.6, targeting: 'direction', gain: 10,
  effects: [{ type: 'damage', shape: { kind: 'cone', range: 2.6, arcDeg: 100 }, amount: { power: 0.18 }, stagger: 5, feel: 'small' }],
  comboNext: 'rog.jab3', comboWindow: 0.8, feel: 'small', tags: ['basic', 'melee'],
  vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_l', color: VENOM_GREEN },
};
const jab3: AbilityDef = {
  id: 'rog.jab3', name: 'Venom Twist', icon: '🐍', school: 'nature',
  hudTags: ['aoe_damage'],
  description: 'Drive both blades in and twist for 32% power, adding a Venom stack (3% power per second per stack, up to 5 stacks, 8 s). Builds 15 Tally.',
  cooldown: 0, castTime: 0.14, recovery: 0.32, range: 2.8, targeting: 'direction', gain: 15,
  effects: [{
    type: 'damage', shape: { kind: 'cone', range: 2.8, arcDeg: 100 }, amount: { power: 0.32 }, school: 'nature', stagger: 14, feel: 'medium',
    onHit: [{ type: 'status', status: ST_VENOM }],
  }],
  feel: 'medium', tags: ['basic', 'melee', 'dot'],
  vfx: { cast: 'weapon_glow', release: 'backstab', impact: 'nature', anim: 'thrust', color: VENOM_GREEN },
};

// ───────── heavy: the finisher that spends the Tally ─────────

const settleTally: AbilityDef = {
  id: 'rog.settle', name: 'Settle the Tally', icon: '⚖️', school: 'physical',
  hudTags: ['single_damage'],
  description: 'Finisher: spend your whole Tally (at least 2 notches, up to 5) on one driving thrust at the target: 30% power per notch, +5% per Venom stack on it, +25% from behind or against a stunned or staggered foe. Costs 40 Tally.',
  // the wind-up is deliberately longer than any basic so the spend reads (and can be dodge-cancelled)
  cooldown: 7, cost: 40, castTime: 0.28, recovery: 0.35, range: 3, targeting: 'direction', moveMult: 0.5,
  effects: [
    { type: 'custom', id: 'rog.settle', params: { notch: NOTCH, maxNotches: MAX_NOTCHES, perVenom: 0.05, rear: 0.25, reach: 3.2 } },
    { type: 'damage', shape: { kind: 'target' }, amount: { power: 0.3 }, stagger: 30, feel: 'large' },
  ],
  feel: 'large', tags: ['heavy', 'melee', 'finisher', 'spender'],
  vfx: { cast: 'weapon_glow', release: 'backstab', impact: 'burst', anim: 'thrust', color: BRASS },
};

// ───────── a1: gap closer that comes up behind the target (detonator) ─────────

const turncloak: AbilityDef = {
  id: 'rog.turncloak', name: 'Turncloak', icon: '🦇', school: 'shadow',
  hudTags: ['mobility', 'single_damage'],
  description: 'Dart up to 12 m to your target, untouchable on the way, and come up behind it: detonates its primer for 80% power, then stabs for 45% power and adds 2 Venom stacks. Builds 20 Tally.',
  cooldown: 12, castTime: 0, recovery: 0.2, range: 12, targeting: 'direction', gain: 20,
  effects: [{
    type: 'dash', distance: 12, duration: 0.16, direction: 'toTarget', iframes: true, through: true,
    onArrive: [
      { type: 'custom', id: 'rog.behind', params: { gap: 0.35 } },
      {
        type: 'detonate', shape: { kind: 'target' },
        bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.8 }, school: 'shadow', stagger: 20, feel: 'large' }],
      },
      {
        type: 'damage', shape: { kind: 'target' }, amount: { power: 0.45 }, school: 'shadow', stagger: 12, feel: 'medium',
        onHit: [{ type: 'status', status: ST_VENOM, stacks: 2 }],
      },
    ],
  }],
  feel: 'medium', tags: ['mobility', 'gap-closer', 'melee', 'detonator'],
  vfx: { release: 'vanish', impact: 'shadow', anim: 'thrust', color: 0x7f6aa8 },
};

// ───────── a2: stun-kick interrupt (primer) ─────────

const kick: AbilityDef = {
  id: 'rog.kick', name: 'Shinsplitter', icon: '🦶', school: 'physical',
  hudTags: ['interrupt', 'crowd_control', 'aoe_damage'],
  description: 'A low kick for 35% power that interrupts casts (4 s lockout), stuns for 1 s and leaves the target Cracked (primed, 15% less armor). Builds 20 Tally.',
  cooldown: 12, castTime: 0, recovery: 0.22, range: 3, targeting: 'direction', gain: 20,
  effects: [
    { type: 'interrupt', shape: { kind: 'cone', range: 3, arcDeg: 70 }, lockout: 4 },
    {
      type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 70 }, amount: { power: 0.35 }, stagger: 25, knockback: 0.5, feel: 'medium',
      onHit: [{ type: 'status', status: ST_DAZED }, { type: 'status', status: 'st.sundered' }],
    },
  ],
  feel: 'medium', tags: ['interrupt', 'melee', 'primer', 'control'],
  vfx: { release: 'thrust', impact: 'burst', anim: 'thrust', color: SOOT },
};

// ───────── a3: smoke cloud that weakens enemies (primer) ─────────

const smoke: AbilityDef = {
  id: 'rog.smoke', name: 'Gutter Smoke', icon: '💨', school: 'nature',
  hudTags: ['crowd_control'],
  description: 'Smash a smoke pot up to 10 m away: for 6 s, enemies inside the 4.5 m cloud are Choked (deal 20% less damage [×], move 25% slower) and Marked (primed, take 8% more damage).',
  cooldown: 16, castTime: 0.1, recovery: 0.25, range: 10, targeting: 'ground', telegraph: { kind: 'circle', radius: 4.5, at: 'aim' },
  effects: [{
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 4.5 }, duration: 6, interval: 0.5, visual: 'smoke',
    onTick: [{ type: 'status', status: ST_CHOKED }, { type: 'status', status: 'st.marked' }],
  }],
  feel: 'small', tags: ['aoe', 'ground', 'zone', 'primer', 'control'],
  vfx: { release: 'vanish', impact: 'nature', anim: 'shoot', color: SOOT },
};

// ───────── ultimate: detonate, fill the Tally, then a flurry ─────────

const ult: AbilityDef = {
  id: 'rog.ult', name: 'Call In Every Debt', icon: '🩸', school: 'physical',
  hudTags: ['aoe_damage'],
  description: 'Detonate every primer in a 3.5 m arc for 100% power each and fill your Tally, then cut loose for 1.8 s: 9 strikes of 36% power in the arc, each adding a Venom stack.',
  cooldown: 60, castTime: 0.2, recovery: 0.35, range: 3.5, targeting: 'direction', moveMult: 0.5, tracking: true,
  channel: { duration: 1.8, interval: 0.2 },
  effects: [
    {
      type: 'detonate', shape: { kind: 'cone', range: 3.5, arcDeg: 120 },
      bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1 }, stagger: 25, feel: 'large' }],
    },
    { type: 'resource', amount: MAX_NOTCHES * NOTCH },
  ],
  channelEffects: [{
    type: 'damage', shape: { kind: 'cone', range: 3.5, arcDeg: 120 }, amount: { power: 0.36 }, stagger: 6, feel: 'medium',
    onHit: [{ type: 'status', status: ST_VENOM }],
  }],
  feel: 'large', tags: ['ultimate', 'burst', 'melee', 'aoe', 'detonator'],
  vfx: { cast: 'weapon_glow', release: 'spin', impact: 'spark', anim: 'channel', color: VENOM_GREEN },
};

// ───────── dodge: roll, shed threat, veil the next finisher ─────────

const dodge: AbilityDef = {
  id: 'rog.roll', name: 'Fade Roll', icon: '🌫️', school: 'shadow',
  hudTags: ['mobility'],
  description: 'Roll 5 m in your move direction, untouchable while rolling. Enemies forget half their threat on you, and you are Veiled for 2 s: your next Settle the Tally counts as striking from behind. 2 charges.',
  cooldown: 5, charges: 2, castTime: 0, recovery: 0.15, range: 5, targeting: 'direction', cancelsRecovery: true, cancelsWindup: true,
  effects: [
    { type: 'custom', id: 'rog.shed', params: { keep: 0.5 } },
    { type: 'status', affects: 'self', status: ST_VEIL },
    { type: 'dash', distance: 5, duration: 0.2, direction: 'move', iframes: true, through: true },
  ],
  feel: 'small', tags: ['dodge', 'mobility'],
  vfx: { release: 'vanish', anim: 'spin', color: SOOT },
};

export const ROGUE_ABILITIES: AbilityDef[] = [jab1, jab2, jab3, settleTally, turncloak, kick, smoke, ult, dodge];

export const ROGUE_STATUSES: StatusDef[] = [
  {
    id: ST_PASSIVE, name: 'Alley Instinct', icon: '👁️', kind: 'buff', duration: Infinity,
    description: 'Rogue passive: +4% critical strike chance and +0.4 m/s move speed.',
    mods: [{ stat: 'crit', add: 0.04 }, { stat: 'moveSpeed', add: 0.4 }], tags: ['passive'],
  },
  {
    id: ST_VENOM, name: 'Venom', icon: '🐍', kind: 'debuff', duration: 8, maxStacks: 5, dispellable: true,
    description: 'Poisoned: 3% of the rogue\'s power as nature damage every second per stack (up to 5). Settle the Tally hits 5% harder per stack.',
    dot: { interval: 1, amount: { power: 0.03 }, school: 'nature' }, vfx: 'venom', tags: ['dot'],
  },
  {
    id: ST_DAZED, name: 'Dazed', icon: '💫', kind: 'debuff', duration: 1, stun: true,
    description: 'Kicked off balance: cannot act.', vfx: 'stun', tags: ['cc'],
  },
  {
    id: ST_CHOKED, name: 'Choked', icon: '😶‍🌫️', kind: 'debuff', duration: 1, dispellable: true, slow: 0.25,
    description: 'Lost in the smoke: deals 20% less damage [×] and moves 25% slower.',
    mods: [{ stat: 'damageDealtMult', mul: 0.8 }], vfx: 'poison',
  },
  {
    id: ST_VEIL, name: 'Veiled', icon: '🌫️', kind: 'buff', duration: 2,
    description: 'Out of sight: your next Settle the Tally counts as striking from behind.', vfx: 'veil', surface: 'veil',
  },
];

const talents: TalentDef[] = [
  // ── Cutthroat: the finisher ──
  {
    id: 'rog.t.steady', name: 'Steady Hand', icon: '✋', branch: 0, tier: 0, maxRank: 5,
    description: '+3 power per rank.', mods: [{ kind: 'stat', mod: { stat: 'power', add: 3 } }],
  },
  {
    id: 'rog.t.ledger', name: 'Heavier Ledger', icon: '⚖️', branch: 0, tier: 1, maxRank: 3,
    description: 'Settle the Tally deals 10% more damage per rank [×].',
    mods: [{ kind: 'ability', abilityId: 'rog.settle', field: 'damage', mul: 1.1 }],
  },
  {
    id: 'rog.t.ambush', name: 'Ambusher', icon: '🎭', branch: 0, tier: 2, maxRank: 1,
    description: 'Settle the Tally\'s bonus from behind (or against a stunned foe, or while Veiled) rises from 25% to 50%.',
    mods: [{ kind: 'flag', flag: FLAG_AMBUSH }],
  },
  {
    id: 'rog.t.payout', name: 'Full Payout', icon: '💰', branch: 0, tier: 3, maxRank: 1,
    description: 'Capstone: a Settle the Tally that spends all 5 notches hands 2 notches (40 Tally) straight back, and Settle recharges 1 s faster.',
    mods: [{ kind: 'flag', flag: FLAG_PAYOUT }, { kind: 'ability', abilityId: 'rog.settle', field: 'cooldown', add: -1 }],
  },
  // ── Venomcraft: the poison ──
  {
    id: 'rog.t.brew', name: 'Potent Brew', icon: '🧪', branch: 1, tier: 0, maxRank: 4,
    description: '+2% damage dealt per rank [×].', mods: [{ kind: 'stat', mod: { stat: 'damageDealtMult', mul: 1.02 } }],
  },
  {
    id: 'rog.t.fangs', name: 'Long Fangs', icon: '🐍', branch: 1, tier: 1, maxRank: 2,
    description: 'Venom Twist deals 12% more damage per rank [×].',
    mods: [{ kind: 'ability', abilityId: 'rog.jab3', field: 'damage', mul: 1.12 }],
  },
  {
    id: 'rog.t.coating', name: 'Double Coating', icon: '🫙', branch: 1, tier: 2, maxRank: 1,
    description: 'Venom Twist adds a second Venom stack to every enemy in its arc.',
    mods: [{ kind: 'addEffect', abilityId: 'rog.jab3', effect: { type: 'status', shape: { kind: 'cone', range: 2.8, arcDeg: 100 }, status: ST_VENOM } }],
  },
  {
    id: 'rog.t.rupture', name: 'Burst Veins', icon: '💥', branch: 1, tier: 3, maxRank: 1,
    description: 'Capstone: Settle the Tally also bursts the victim\'s Venom for 25% power per stack (the Venom keeps running).',
    mods: [{ kind: 'addEffect', abilityId: 'rog.settle', effect: { type: 'custom', id: 'rog.burst', params: { perStack: 0.25 } } }],
  },
  // ── Alleyways: evasion and the smoke ──
  {
    id: 'rog.t.leathers', name: 'Patched Leathers', icon: '🧥', branch: 2, tier: 0, maxRank: 4,
    description: '+4% max health per rank.', mods: [{ kind: 'stat', mod: { stat: 'maxHp', mul: 1.04 } }],
  },
  {
    id: 'rog.t.joints', name: 'Loose Joints', icon: '🌫️', branch: 2, tier: 1, maxRank: 3,
    description: 'Fade Roll recharges 0.5 s faster per rank.',
    mods: [{ kind: 'ability', abilityId: 'rog.roll', field: 'cooldown', add: -0.5 }],
  },
  {
    id: 'rog.t.thick', name: 'Thick Smoke', icon: '💨', branch: 2, tier: 2, maxRank: 2,
    description: 'Gutter Smoke lasts 25% longer and spreads 15% wider per rank.',
    mods: [{ kind: 'ability', abilityId: 'rog.smoke', field: 'duration', mul: 1.25 }, { kind: 'ability', abilityId: 'rog.smoke', field: 'radius', mul: 1.15 }],
  },
  {
    id: 'rog.t.ghost', name: 'Ghostwalk', icon: '👻', branch: 2, tier: 3, maxRank: 1,
    description: 'Capstone: Fade Roll leaves a 3 m puff of Gutter Smoke where you started for 3 s (Choked and Marked inside).',
    mods: [{
      kind: 'addEffect', abilityId: 'rog.roll', hudTags: ['crowd_control'], effect: {
        type: 'zone', at: 'self', shape: { kind: 'circle', radius: 3 }, duration: 3, interval: 0.5, visual: 'smoke',
        onTick: [{ type: 'status', status: ST_CHOKED }, { type: 'status', status: 'st.marked' }],
      },
    }],
  },
];

export const ROGUE: ClassDef = {
  id: 'class.rogue', key: 'rogue', role: 'dps', name: 'Rogue',
  tagline: 'Keep the tally. Settle it.',
  description: 'A knife-fighter who works the angles. Every quick cut adds to the Tally and coats the target in Venom; Settle the Tally spends it all on one thrust that hits harder per notch, per Venom stack and from behind. Turncloak puts you at their back, Shinsplitter kicks casts apart and Gutter Smoke chokes a pack.',
  color: MOSS, resourceName: 'Tally', resourceColor: BRASS,
  // a build-and-spend pool: the first finisher is earned by fighting, not handed out at the door
  resourceStart: 'empty',
  // level-1 values before starter gear; a touch lighter than the Vesperblade, a touch quicker on its feet
  baseStats: {
    weaponHit: 0, mainAttr: 0, attrCoef: 0, gather: 0,
    maxHp: 920, power: 90, armor: 0.1, haste: 0, crit: 0.05, critBonus: 0, moveSpeed: 6, healPower: 1,
    damageDealtMult: 1, damageTakenMult: 1, threatMult: 1, maxResource: 100, resourceRegen: 3, poise: 110,
  },
  loadout: { basic: 'rog.jab1', heavy: 'rog.settle', a1: 'rog.turncloak', a2: 'rog.kick', a3: 'rog.smoke', ult: 'rog.ult', dodge: 'rog.roll' },
  branchNames: ['Cutthroat', 'Venomcraft', 'Alleyways'],
  talents,
  visual: { archetype: 'humanoid', build: 'slim', scale: 0.97, primary: MOSS, secondary: 0x1d211b, glow: VENOM_GREEN, weapon: 'shortswords', headgear: 'cowl', extras: ['scarf', 'cape'] },
  passives: [ST_PASSIVE],
};

export const ROGUE_COMPANION_BUILD: string[] = [
  'rog.t.steady', 'rog.t.steady', 'rog.t.ledger', 'rog.t.ledger', 'rog.t.ambush', 'rog.t.steady', 'rog.t.ledger', 'rog.t.payout',
  'rog.t.steady', 'rog.t.steady',
  'rog.t.brew', 'rog.t.brew', 'rog.t.fangs', 'rog.t.fangs', 'rog.t.coating', 'rog.t.brew', 'rog.t.rupture',
  'rog.t.leathers', 'rog.t.leathers', 'rog.t.leathers',
];

export const ROGUE_PERKS: ClassPerk[] = [
  { id: 'perk.rog.roll', name: 'Third Roll', description: '+1 Fade Roll charge.', mods: [{ kind: 'ability', abilityId: 'rog.roll', field: 'charges', add: 1 }] },
  {
    id: 'perk.rog.ledger', name: 'Short Accounts', description: 'Settle the Tally can be spent from 1 notch (costs 20 Tally) and deals 10% more damage [×].',
    mods: [{ kind: 'ability', abilityId: 'rog.settle', field: 'cost', add: -20 }, { kind: 'ability', abilityId: 'rog.settle', field: 'damage', mul: 1.1 }],
  },
  { id: 'perk.rog.cloak', name: 'Restless Cloak', description: 'Turncloak recharges 3 s faster.', mods: [{ kind: 'ability', abilityId: 'rog.turncloak', field: 'cooldown', add: -3 }] },
  { id: 'perk.rog.smoke', name: 'Deep Pockets', description: '+1 Gutter Smoke charge.', mods: [{ kind: 'ability', abilityId: 'rog.smoke', field: 'charges', add: 1 }] },
];

/** everything the Rogue contributes; src/data/index.ts registers it */
ROGUE.specs = variants.specs(ROGUE);
export const ROGUE_KIT: ClassKit = {
  def: ROGUE,
  abilities: [...ROGUE_ABILITIES, ...variants.skills],
  statuses: [...ROGUE_STATUSES, ...variants.statuses],
  companionBuild: ROGUE_COMPANION_BUILD,
  perks: ROGUE_PERKS,
  customEffects: {...ROGUE_CUSTOM_EFFECTS, ...variants.customEffects},
};
