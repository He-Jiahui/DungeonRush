/**
 * Bell-Warden Ostric — mini-boss of Moonwake Citadel, fought in the round court under the broken bell tower.
 * A bronze-clad ringer who fights with the bell's own voice:
 *  - Clapper Swing: a wide frontal swing of the great clapper; the tank turns it away from the party.
 *  - Crowning Peal: a tracked blow on its target (tank buster).
 *  - Tolling Rings: the toll rolls outward as rings of sound every 3 m with silent rings between them. Stand in
 *    a silent ring; once cracked, a second toll fills the silent rings, so step through into the ring that just rang.
 *  - Rope Lash: the snapped bell ropes whip across the whole court in parallel lanes; stand between them (once
 *    cracked, a second set whips through the gaps, so step into a lane that just struck).
 *  - Great Knell: interruptible. If it completes the whole court is struck and the warden resonates (more damage),
 *    unless you are out of its sight behind the fallen bell, which takes the knell for you.
 * At half health the bronze cracks: quickened wind-ups, belfry sextons join, and the tolls and lashes come twice.
 * Everything is placed from the room def (and the room's 'bell' prop when it has one), never from coordinates.
 */
import type { AbilityDef, EnemyDef, Entity, IWorld, StatusDef, Vec2 } from '../core/types';
import { registerAbilities, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { vcopy } from '../core/math';
import { ADD_BRAIN } from './adds';
import { type Arena, arenaOf, later, livingParty, windupMult } from './arena';
import { type BossScript, type DeckCard, registerBossBrain } from './brain';
import { dmg, hazard, onSelf, partyWide, scripted, strike, script } from './kit';
import { defineHazards, getHazard, spawnHazard } from './mechanics';

export const BELLWARDEN = 'boss.bellwarden';
const SEXTON = 'boss.bellwarden.add.sexton';
const RESONANT = 'st.boss.bellwarden.resonant';
const DEAFENED = 'st.boss.bellwarden.deafened';
const SHELTERED = 'st.boss.bellwarden.sheltered';
const TOLL_RING = 'boss.bellwarden.toll.ring';
const ROPE = 'boss.bellwarden.ropes.lane';
const BRONZE = 0x7ff0e0;

/** width of one toll ring; rings alternate rung / silent outward from the warden */
const TOLL_BAND = 3;
/** rings out to this many bands (18 m covers the court from anywhere the warden stands) */
const TOLL_BANDS = 6;
const ROPE_WIDTH = 2.4;
/** centre-to-centre spacing of the parallel rope lanes: a 4 m gap to stand in between two lanes */
const ROPE_SPACING = ROPE_WIDTH + 4;

const abilities: AbilityDef[] = [
  strike(
    { id: 'boss.bellwarden.clapper', name: 'Clapper Swing', description: 'Swings the great bronze clapper: 130 physical in a 7 m, 110° cone and a shove.',
      icon: '🔔', school: 'physical', tags: ['melee', 'aoe', 'cleave'], feel: 'medium', sfx: 'boss_swing',
      vfx: { cast: 'weapon_glow', release: 'slash_arc', impact: 'spark', anim: 'swing_r', color: BRONZE } },
    { cooldown: 4.5, castTime: 1.1, recovery: 0.9, range: 7 }, 'direction',
    [dmg({ kind: 'cone', range: 7, arcDeg: 110 }, 1.3, 'physical', { knockback: 2.5, feel: 'medium' })],
  ),
  strike(
    { id: 'boss.bellwarden.peal', name: 'Crowning Peal', description: 'Brings the clapper down on its target like a bell-stroke: 290 physical in a 2.3 m circle. Mitigate or dodge it. Against anyone but a guardian it lands where they stood when the wind-up began.',
      icon: '🔨', school: 'physical', tags: ['melee', 'heavy', 'tankbuster'], feel: 'large', sfx: 'boss_slam',
      vfx: { cast: 'weapon_glow', release: 'slam', impact: 'burst', anim: 'overhead', color: BRONZE } },
    { cooldown: 11, castTime: 1.3, recovery: 1.0, range: 7 }, 'enemy',
    [dmg({ kind: 'circle', radius: 2.3, at: 'aim' }, 2.9, 'physical', { feel: 'large' })],
  ),
  scripted(
    { id: 'boss.bellwarden.toll', name: 'Tolling Rings', description: 'The toll rolls outward in 3 m rings with silent rings between them: 120 arcane in each rung ring after 1.4 s. Once cracked, a second toll rings the silent rings as the first fades: step through into the ring that just rang.',
      icon: '◎', school: 'arcane', tags: ['aoe', 'ring'], feel: 'medium', sfx: 'boss_ripple',
      vfx: { cast: 'ground_rune', release: 'shockwave', anim: 'slam', color: BRONZE } },
    { cooldown: 13, castTime: 0.9, recovery: 0.8, range: 40 },
    script('boss.bellwarden.toll'),
  ),
  scripted(
    { id: 'boss.bellwarden.ropes', name: 'Rope Lash', description: 'The snapped bell ropes whip across the whole court in parallel 2.4 m lanes 4 m apart: 120 physical after 1.3 s. Once cracked, a second set whips through the gaps as the first lands: step into a lane that just struck.',
      icon: '〰', school: 'physical', tags: ['ranged', 'aoe', 'sweep'], feel: 'medium', sfx: 'boss_wave',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: BRONZE } },
    { cooldown: 12, castTime: 0.8, recovery: 0.8, range: 40 },
    script('boss.bellwarden.ropes'),
  ),
  {
    id: 'boss.bellwarden.knell', name: 'Great Knell',
    description: 'Interruptible. Gathers the whole bell\'s voice for 3 s; if it finishes, everyone in its sight takes 130 arcane and is deafened (25% slower) for 4 s, and the warden resonates (+25% damage [×]) for 12 s. The fallen bell blocks it: anyone out of the warden\'s sight behind it is spared.',
    icon: '🛎', school: 'arcane', cooldown: 15, castTime: 3.0, recovery: 1.2, range: 40, targeting: 'none', telegraph: 'none',
    interruptible: true, tags: ['signature', 'aoe', 'interruptible'], feel: 'large', sfx: 'boss_signature',
    vfx: { cast: 'charge_glow', release: 'nova', impact: 'storm', anim: 'channel', color: BRONZE },
    effects: [
      script('boss.bellwarden.shelter'),
      partyWide(1.3, 'arcane', [{ type: 'status', status: DEAFENED, duration: 4 }]),
      onSelf(RESONANT),
    ],
  },
  strike(
    { id: 'boss.bellwarden.add.sexton.knock', name: 'Handbell Knock', description: 'A swing of a heavy handbell: 40 physical in a 2.8 m cone.', school: 'physical', tags: ['melee'], feel: 'small',
      vfx: { release: 'slash_arc', impact: 'spark', anim: 'swing_l', color: BRONZE } },
    { cooldown: 1.8, castTime: 0.7, recovery: 0.6, range: 2.6 }, 'direction',
    [dmg({ kind: 'cone', range: 2.8, arcDeg: 100 }, 0.4, 'physical')],
  ),
];

const statuses: StatusDef[] = [
  { id: RESONANT, name: 'Resonant', kind: 'buff', duration: 12, mods: [{ stat: 'power', mul: 1.25 }], vfx: 'enrage', icon: '🛎',
    description: 'The knell went uninterrupted: +25% damage [×].' },
  { id: DEAFENED, name: 'Deafened', kind: 'debuff', duration: 4, slow: 0.25, dispellable: true, vfx: 'stun', icon: '🔕',
    description: 'Ears ringing from the knell: 25% slower.' },
  { id: SHELTERED, name: 'Sheltered', kind: 'buff', duration: 0.25, invulnerable: true, vfx: 'ward', icon: '⛨',
    description: 'The fallen bell takes the knell for you.' },
];

const hazards = [
  // declared as the innermost ring; each toll re-spawns it at the other radii (same kind and damage)
  hazard(TOLL_RING, 'boss.bellwarden.toll', BELLWARDEN, 'arcane', { plane:'ground', kind: 'ring', inner: 0, outer: TOLL_BAND }, { delay: 1.4, visual: 'rune' },
    [dmg({ kind: 'target' }, 1.2, 'arcane', { feel: 'medium' })]),
  hazard(ROPE, 'boss.bellwarden.ropes', BELLWARDEN, 'physical', { plane:'ground', kind: 'line', length: 40, width: ROPE_WIDTH }, { delay: 1.3, visual: 'quake' },
    [dmg({ kind: 'target' }, 1.2, 'physical', { feel: 'medium', knockback: 1 })]),
];

const enemies: EnemyDef[] = [
  {
    id: BELLWARDEN,
    kind: 'humanoid', faction: 'moon.vigil', name: 'Bell-Warden Ostric', tier: 'miniboss', forces: 0, radius: 1.6, aggroRadius: 11, knockbackImmune: true, tags: ['boss'],
    stats: { maxHp: 12000, power: 100, armor: 0.1, moveSpeed: 4.3, poise: 300, crit: 0 },
    abilities: ['boss.bellwarden.clapper', 'boss.bellwarden.peal', 'boss.bellwarden.toll', 'boss.bellwarden.ropes', 'boss.bellwarden.knell'],
    brain: BELLWARDEN,
    visual: { archetype: 'humanoid', build: 'huge', scale: 2.1, primary: 0x8d9aa6, secondary: 0x4f9e8f, glow: BRONZE, weapon: 'hammer', headgear: 'winged_helm', extras: ['pauldrons', 'cape', 'tabard'] },
  },
  {
    id: SEXTON,
    kind: 'humanoid', faction: 'moon.vigil', role: 'frontliner', name: 'Belfry Sexton', tier: 'normal', forces: 0, radius: 0.55, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 450, power: 100, moveSpeed: 4.3, crit: 0 },
    abilities: ['boss.bellwarden.add.sexton.knock'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.melee', style: 'melee' },
    visual: { archetype: 'humanoid', build: 'medium', scale: 1.0, primary: 0xb8bdb8, secondary: 0x4f9e8f, glow: BRONZE, weapon: 'hammer', headgear: 'cowl', extras: ['robe'] },
  },
];

const cracked = (boss: Entity): boolean => typeof boss.custom.phase === 'number' && boss.custom.phase >= 2;

/** the room's fallen bell (a 'bell' prop inside the arena), if the dungeon placed one */
function fallenBell(world: IWorld, arena: Arena): Vec2 | null {
  let best: Vec2 | null = null;
  let bestD = Infinity;
  for (const p of world.layout.props) {
    if (p.kind !== 'bell' || p.pos.x < arena.minX || p.pos.x > arena.maxX || p.pos.z < arena.minZ || p.pos.z > arena.maxZ) continue;
    const d = Math.hypot(p.pos.x - arena.center.x, p.pos.z - arena.center.z);
    if (d < bestD) { bestD = d; best = p.pos; }
  }
  return best;
}

/** the arming delay a declared hazard actually gets on this boss right now (quickening included) */
const armDelay = (boss: Entity, hazardId: string): number => {
  const base = getHazard(hazardId).zone.delay ?? 0;
  return Math.max(Math.min(base, 0.6), base * windupMult(boss));
};

/** one toll: every other ring outward from origin, starting with ring `first` (0 = the innermost disc) */
function toll(world: IWorld, boss: Entity, origin: Vec2, first: number, wave:1|2=1): void {
  for (let k = first; k < TOLL_BANDS; k += 2) {
    spawnHazard(world, boss, TOLL_RING, origin, 0, {presentationWave:wave, shape: { kind: 'ring', inner: k * TOLL_BAND, outer: (k + 1) * TOLL_BAND } });
  }
}

/** parallel lanes across the whole arena through `center`, perpendicular offsets shifted by `shift` */
function lash(world: IWorld, boss: Entity, arena: Arena, center: Vec2, yaw: number, shift: number, wave:1|2=1): void {
  const span = Math.hypot(arena.maxX - arena.minX, arena.maxZ - arena.minZ);
  const dx = Math.sin(yaw);
  const dz = Math.cos(yaw);
  // perpendicular to the lanes
  const px = dz;
  const pz = -dx;
  const n = Math.ceil(span / 2 / ROPE_SPACING) + 1;
  for (let k = -n; k <= n; k++) {
    const o = k * ROPE_SPACING + shift;
    if (Math.abs(o) > span / 2) continue;
    const pos = { x: center.x + px * o - dx * (span / 2), z: center.z + pz * o - dz * (span / 2) };
    spawnHazard(world, boss, ROPE, pos, yaw, {presentationWave:wave, shape: { kind: 'line', length: span, width: ROPE_WIDTH } });
  }
}

const [CLAPPER, PEAL, TOLL, ROPES, KNELL]: DeckCard[] = [
  { ability: 'boss.bellwarden.clapper', kind: 'melee', reach: 5.5, weight: 3, aim: 'threat' },
  { ability: 'boss.bellwarden.peal', kind: 'melee', reach: 5, weight: 2, aim: 'threat' },
  { ability: 'boss.bellwarden.toll', kind: 'area', reach: Infinity, weight: 1.5, aim: 'threat' },
  { ability: 'boss.bellwarden.ropes', kind: 'ranged', reach: Infinity, weight: 1.8, aim: 'threat' },
  { ability: 'boss.bellwarden.knell', kind: 'signature', reach: Infinity, weight: 1.2, aim: 'threat' },
];

export const bossScript: BossScript = {
  id: BELLWARDEN,
  enrageAt: 120,
  enrageText: 'The warden rings without pause now. Every stroke lands heavier.',
  gap: 0.7,
  selfStatuses: [RESONANT],
  // the fallen bell blocks sight: the warden comes round it rather than tolling at someone it cannot see
  seekSight: true,
  phases: [
    { name: 'The Tolling Hour', at: 1, deck: [PEAL, TOLL, CLAPPER, ROPES, KNELL] },
    {
      name: 'Cracked Bronze', at: 0.5, deck: [CLAPPER, ROPES, PEAL, TOLL, KNELL], quicken: true,
      announce: 'The bronze cracks and the sextons answer the bell! Every toll comes twice now.',
      adds: [{ id: SEXTON, count: 2 }],
    },
  ],
};

export function registerBellwarden(): void {
  registerAbilities(abilities);
  registerStatuses(statuses);
  registerEnemies(enemies);
  defineHazards(hazards);
  registerCustomEffect('boss.bellwarden.toll', (world, ctx) => {
    const boss = ctx.caster;
    const origin = vcopy(boss.pos);
    // alternate which rings ring first from one toll to the next, so the safe rings move
    const n = typeof boss.custom.tolls === 'number' ? boss.custom.tolls : 0;
    boss.custom.tolls = n + 1;
    const first = n % 2;
    toll(world, boss, origin, first);
    if (cracked(boss)) later(world, boss, armDelay(boss, TOLL_RING), () => toll(world, boss, origin, 1 - first,2));
  });
  registerCustomEffect('boss.bellwarden.ropes', (world, ctx) => {
    const boss = ctx.caster;
    const arena = arenaOf(world, boss);
    const center = vcopy(fallenBell(world, arena) ?? arena.center);
    const yaw = world.rng.int(0, 3) * (Math.PI / 4);
    const shift = world.rng.range(-1, 1);
    lash(world, boss, arena, center, yaw, shift);
    if (cracked(boss)) later(world, boss, armDelay(boss, ROPE), () => lash(world, boss, arena, center, yaw, shift + ROPE_SPACING / 2,2));
  });
  // runs at the knell's release, before its damage: whoever the warden cannot see is spared
  registerCustomEffect('boss.bellwarden.shelter', (world, ctx) => {
    const boss = ctx.caster;
    for (const p of livingParty(world)) {
      if (!world.lineOfSight(boss.pos, p.pos)) world.applyStatus(p, SHELTERED, { srcId: boss.id });
    }
  });
  registerBossBrain(bossScript);
}
