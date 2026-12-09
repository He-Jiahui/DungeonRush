import { earlyExposure } from './kit';
/**
 * Saint Ilvane the Eclipsed — final boss of Moonwake Citadel, a moon-saint knight fought in the roofless nave.
 * Her three phases follow the moon:
 *  1 Waxing: a crescent cleave, a tracked verdict on the tank, Wax and Wane (one half of the space around her is
 *    struck, then the other: cross over), a moonbeam procession that crosses the nave band by band (step back
 *    through it once a band has passed), and an interruptible litany that scorches the party and empowers her.
 *  Intermission: warded at the nave's heart while umbral squires go for whoever stands farthest from her (the tank
 *    must pick them up) and duskmotes swarm; the procession keeps crossing.
 *  2 Full Moon: a shared vigil (stack) joins the deck.
 *  Intermission: the moon is swallowed; motes rise and the halves keep turning.
 *  3 Eclipse: quickened. Darkness covers the nave except one pool of moonlight that drifts a few metres every
 *    run; outside it the dark burns, and a creeping chill ticks the party. Umbral brands make players spread.
 * Positions come from the room def (centre, bounds), so the fight works in any arena the dungeon gives it.
 */
import type { AbilityDef, EnemyDef, Entity, IWorld, StatusDef, Vec2 } from '../core/types';
import { registerAbilities, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { vcopy, yawTo } from '../core/math';
import { ADD_BRAIN } from './adds';
import { type Arena, arenaOf, farthestFrom, later, livingParty, pressureShare, summonsOf, windupMult } from './arena';
import { type BossScript, type DeckCard, registerBossBrain } from './brain';
import { dmg, hazard, onSelf, partyWide, primer, scripted, strike, script } from './kit';
import { ST_SPREAD, ST_STACK, defineHazards, getHazard, markPlayers, spawnHazard } from './mechanics';

export const ECLIPSED = 'boss.eclipsed';
const SQUIRE = 'boss.eclipsed.add.squire';
const MOTE = 'boss.eclipsed.add.mote';
const FERVOR = 'st.boss.eclipsed.fervor';
const UMBRAL = 'st.boss.eclipsed.umbral';
const HALF = 'boss.eclipsed.wax.half';
const BAND = 'boss.eclipsed.procession.band';
const POOL = 'boss.eclipsed.dark.ring';
const MOON = 0x9ff5ff;
/** creeping chill per application for a full party (shorter for a smaller one) */
const UMBRAL_TIME = 7.5;
/** procession band thickness and the time between bands (the beam advances ~4.6 m/s: slower than a player) */
const BAND_WIDTH = 3.2;
const BAND_STEP = 0.7;
/** the eclipse's moonlit pool: starting radius, how much it narrows per run, the floor, and how far it drifts */
const POOL_START = 11;
const POOL_STEP = 0.5;
const POOL_MIN = 8;
const POOL_DRIFT = 5;

const abilities: AbilityDef[] = [
  strike(
    { id: 'boss.eclipsed.crescent', name: 'Crescent Cleave', description: 'A silver crescent from her blade: 150 holy in an 8 m, 140° cone, knocking back.',
      icon: '☽', school: 'holy', tags: ['melee', 'aoe', 'cleave'], feel: 'medium', sfx: 'boss_swing',
      vfx: { cast: 'weapon_glow', release: 'slash_arc', impact: 'holy', anim: 'swing_l', color: MOON } },
    { cooldown: 4.5, castTime: 1.2, recovery: 1.0, range: 8 }, 'direction',
    [dmg({ kind: 'cone', range: 8, arcDeg: 140 }, 1.5, 'holy', { knockback: 3, feel: 'medium' })],
  ),
  strike(
    { id: 'boss.eclipsed.verdict', name: 'Silver Verdict', description: 'Drives her blade down on her target: 340 holy in a 2.4 m circle. Mitigate, or dodge at the last moment. Against anyone but a guardian it lands where they stood when the wind-up began.',
      icon: '⚔', school: 'holy', tags: ['melee', 'heavy', 'tankbuster'], feel: 'large', sfx: 'boss_slam',
      vfx: { cast: 'weapon_glow', release: 'slam', impact: 'holy', anim: 'overhead', color: MOON } },
    { cooldown: 12, castTime: 1.5, recovery: 1.1, range: 7 }, 'enemy',
    [dmg({ kind: 'circle', radius: 2.4, at: 'aim' }, 3.4, 'holy', { feel: 'large' })],
  ),
  scripted(
    { id: 'boss.eclipsed.wax', name: 'Wax and Wane', description: 'One half of the ground around her (10 m) is struck for 140 holy after 1.3 s, then, as it lands, the other half. Cross over into the half that just struck.',
      icon: '◐', school: 'holy', tags: ['aoe', 'cleave'], feel: 'medium', sfx: 'boss_sweep',
      vfx: { cast: 'weapon_glow', release: 'spin', anim: 'spin', color: MOON } },
    { cooldown: 14, castTime: 0.9, recovery: 0.7, range: 40 },
    script('boss.eclipsed.wax'),
  ),
  scripted(
    { id: 'boss.eclipsed.procession', name: 'Moonbeam Procession', description: 'A beam of moonlight crosses the nave band by band, each 3.2 m band shown 1.2 s before it burns for 120 arcane. It does not stop: step back through it once the band in front of you has passed.',
      icon: '☄', school: 'arcane', tags: ['ranged', 'aoe', 'sweep'], feel: 'medium', sfx: 'boss_wave',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: MOON } },
    { cooldown: 18, castTime: 1.0, recovery: 0.8, range: 40 },
    script('boss.eclipsed.procession'),
  ),
  {
    id: 'boss.eclipsed.litany', name: 'Litany of the Pale Moon',
    description: 'Interruptible. A 3 s prayer to the moon; if it finishes, every player takes 150 holy and she burns with fervour (+20% damage [×]) for 15 s.',
    icon: '🕯', school: 'holy', cooldown: 15, castTime: 3.0, recovery: 1.2, range: 40, targeting: 'none', telegraph: 'none',
    interruptible: true, tags: ['signature', 'aoe', 'interruptible'], feel: 'large', sfx: 'boss_signature',
    vfx: { cast: 'charge_glow', release: 'nova', impact: 'holy', anim: 'channel', color: MOON },
    effects: [partyWide(1.5, 'holy'), onSelf(FERVOR)],
  },
  scripted(
    { id: 'boss.eclipsed.vigil', name: 'Shared Vigil', description: 'One player is made to keep vigil: a 175 holy blow per party member after 5 s, split evenly between everyone within 3.5 m of them. Stand together.',
      icon: '⊕', school: 'holy', tags: ['aoe', 'stack'], feel: 'large', sfx: 'boss_mark',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: MOON } },
    { cooldown: 22, castTime: 0.6, recovery: 0.6, range: 40 },
    script('boss.eclipsed.vigil'),
  ),
  scripted(
    { id: 'boss.eclipsed.brand', name: 'Umbral Brand', description: 'Two players are branded with darkness: after 5 s each bursts for 115 shadow on everyone within 4 m. Spread out, and stay in the light.',
      icon: '✴', school: 'shadow', tags: ['aoe', 'spread'], feel: 'medium', sfx: 'boss_mark',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: MOON } },
    { cooldown: 20, castTime: 0.6, recovery: 0.6, range: 40 },
    script('boss.eclipsed.brand'),
  ),
  {
    id: 'boss.eclipsed.dark', name: 'The Eclipse', description: 'In the last phase darkness covers the nave but for one drifting pool of moonlight: 60 shadow per second outside it.',
    icon: '🌑', school: 'shadow', cooldown: 0, castTime: 0, recovery: 0, range: 0, targeting: 'none', telegraph: 'none', tags: ['hazard'], effects: [],
  },
  strike(
    { id: 'boss.eclipsed.add.squire.cut', name: 'Umbral Cut', description: 'A dark sword-cut: 55 shadow in a 3.2 m cone.', school: 'shadow', tags: ['melee'], feel: 'small',
      vfx: { release: 'slash_arc', impact: 'shadow', anim: 'swing_r', color: MOON } },
    { cooldown: 2.2, castTime: 0.8, recovery: 0.7, range: 3 }, 'direction',
    [dmg({ kind: 'cone', range: 3.2, arcDeg: 100 }, 0.55, 'shadow')],
  ),
  strike(
    { id: 'boss.eclipsed.add.mote.sting', name: 'Dusk Sting', description: 'A cold sting: 24 shadow.', school: 'shadow', tags: ['melee'], feel: 'small',
      vfx: { release: 'thrust', impact: 'shadow', anim: 'thrust', color: MOON } },
    { cooldown: 1.3, castTime: 0.45, recovery: 0.5, range: 2 }, 'direction',
    [dmg({ kind: 'cone', range: 2.2, arcDeg: 90 }, 0.24, 'shadow')],
  ),
];

const statuses: StatusDef[] = [
  { id: FERVOR, name: 'Lunar Fervour', kind: 'buff', duration: 15, mods: [{ stat: 'power', mul: 1.2 }], vfx: 'enrage', icon: '🕯',
    description: 'The litany went uninterrupted: +20% damage [×].' },
  { id: UMBRAL, name: 'Umbral Chill', kind: 'debuff', duration: UMBRAL_TIME, dot: { interval: 1, amount: { power: 0.16 }, school: 'shadow' }, vfx: 'chill', icon: '🌑',
    description: 'The eclipse leaches the warmth from you: 16 shadow per second.' },
];

const hazards = [
  hazard(HALF, 'boss.eclipsed.wax', ECLIPSED, 'holy', { kind: 'cone', range: 10, arcDeg: 180 }, { delay: 1.3, visual: 'holy_ground' },
    [dmg({ kind: 'target' }, 1.4, 'holy', { feel: 'medium' })]),
  hazard(BAND, 'boss.eclipsed.procession', ECLIPSED, 'arcane', { kind: 'line', length: 40, width: BAND_WIDTH }, { delay: 1.2, visual: 'holy_ground' },
    [dmg({ kind: 'target' }, 1.2, 'arcane', { feel: 'medium' })]),
  hazard('boss.eclipsed.vigil.share', 'boss.eclipsed.vigil', ECLIPSED, 'holy', { kind: 'circle', radius: 3.5 }, { delay: 5, visual: 'rune', follow: true },
    [], { shareTotal: 5.25 }),
  hazard('boss.eclipsed.brand.burst', 'boss.eclipsed.brand', ECLIPSED, 'shadow', { kind: 'circle', radius: 4 }, { delay: 5, visual: 'void_pool', follow: true },
    [dmg({ kind: 'target' }, 1.15, 'shadow', { feel: 'medium' })]),
  hazard(POOL, 'boss.eclipsed.dark', ECLIPSED, 'shadow', { kind: 'ring', inner: POOL_START, outer: 64 }, { delay: 1.5, duration: 7, interval: 0.5, visual: 'void_pool' },
    [dmg({ kind: 'target' }, 0.3, 'shadow', { feel: 'none' })]),
];

const enemies: EnemyDef[] = [
  {
    id: ECLIPSED,
    kind: 'celestial', faction: 'moon.host', name: 'Saint Ilvane the Eclipsed', tier: 'boss', forces: 0, radius: 1.8, aggroRadius: 12, knockbackImmune: true, tags: ['boss'],
    stats: { maxHp: 30000, power: 100, armor: 0.12, moveSpeed: 4.6, poise: 320, crit: 0 },
    abilities: ['boss.eclipsed.crescent', 'boss.eclipsed.verdict', 'boss.eclipsed.wax', 'boss.eclipsed.procession', 'boss.eclipsed.litany', 'boss.eclipsed.vigil', 'boss.eclipsed.brand'],
    brain: ECLIPSED,
    visual: { archetype: 'humanoid', build: 'huge', scale: 2.4, primary: 0xd6dde6, secondary: 0x2b3a5a, glow: MOON, weapon: 'greatsword', headgear: 'winged_helm', extras: ['halo', 'cape', 'wings'] },
  },
  {
    id: SQUIRE,
    kind: 'fiend', faction: 'moon.umbral', role: 'brute', name: 'Umbral Squire', tier: 'elite', forces: 0, radius: 0.8, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 900, power: 100, armor: 0.15, moveSpeed: 4.4, poise: 120, crit: 0 },
    abilities: ['boss.eclipsed.add.squire.cut'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.melee', style: 'melee' },
    visual: { archetype: 'humanoid', build: 'heavy', scale: 1.25, primary: 0x2b3448, secondary: 0x6f7f9a, glow: MOON, weapon: 'sword', headgear: 'helm', extras: ['tabard'] },
  },
  {
    id: MOTE,
    kind: 'elemental', faction: 'moon.umbral', role: 'swarm', name: 'Duskmote', tier: 'minion', forces: 0, radius: 0.45, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 160, power: 100, moveSpeed: 5.5, crit: 0 },
    abilities: ['boss.eclipsed.add.mote.sting'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.melee', style: 'melee' },
    visual: { surface: { skin: 'ghost' }, archetype: 'floater', build: 'slim', scale: 0.55, primary: 0x1b2236, secondary: 0x9ff5ff, glow: MOON, extras: ['tendrils'] },
  },
];

/** whom the next half-moon or procession is aimed by: the threat holder, else anyone */
const focus = (world: IWorld, boss: Entity): Entity | null => {
  const t = boss.targetId !== null ? world.getEntity(boss.targetId) : undefined;
  if (t && t.alive) return t;
  const party = livingParty(world);
  return party.length > 0 ? party[0] : null;
};

const armDelay = (boss: Entity, hazardId: string): number => {
  const base = getHazard(hazardId).zone.delay ?? 0;
  return Math.max(Math.min(base, 0.6), base * windupMult(boss));
};

/** one half of the ground around her, then the other half as the first lands */
function waxAndWane(world: IWorld, boss: Entity): void {
  const t = focus(world, boss);
  const axis = t ? yawTo(boss.pos, t.pos) : boss.yaw;
  // front half first (where the tank stands) or back half first
  const first = world.rng.chance(0.5) ? 0 : Math.PI;
  const origin = vcopy(boss.pos);
  spawnHazard(world, boss, HALF, origin, axis + first,{presentationWave:1});
  later(world, boss, armDelay(boss, HALF), () => spawnHazard(world, boss, HALF, origin, axis + first + Math.PI,{presentationWave:2}));
}

/**
 * A beam of moonlight that crosses the nave side to side, one band every BAND_STEP: the bands advance along the
 * arena's shorter axis and span its longer one. There is no gap: the counter is to step back through a band that
 * has just burned (or to outrun it to the far wall and step back there).
 */
function procession(world: IWorld, boss: Entity, arena: Arena): void {
  const alongX = arena.maxX - arena.minX <= arena.maxZ - arena.minZ;
  const sMin = alongX ? arena.minX : arena.minZ;
  const sMax = alongX ? arena.maxX : arena.maxZ;
  const cMin = alongX ? arena.minZ : arena.minX;
  const cMax = alongX ? arena.maxZ : arena.maxX;
  const forward = world.rng.chance(0.5);
  const bands = Math.max(1, Math.ceil((sMax - sMin) / BAND_WIDTH));
  // lines run along +cross; yaw 0 faces +z, PI/2 faces +x
  const yaw = alongX ? 0 : Math.PI / 2;
  const shape = { kind: 'line' as const, length: cMax - cMin, width: BAND_WIDTH };
  for (let k = 0; k < bands; k++) {
    const s = forward ? sMin + BAND_WIDTH * (k + 0.5) : sMax - BAND_WIDTH * (k + 0.5);
    later(world, boss, k * BAND_STEP, () => {
      const pos = alongX ? { x: s, z: cMin } : { x: cMin, z: s };
      spawnHazard(world, boss, BAND, pos, yaw, { shape });
    });
  }
}

/** the n-th position of the eclipse's moonlit pool: the arena centre, then a slow walk round a 5 m circle */
function poolCentre(world: IWorld, arena: Arena, n: number): Vec2 {
  if (n === 0) return vcopy(arena.center);
  const a = (n - 1) * (Math.PI / 3);
  const r = Math.min(POOL_DRIFT, arena.halfSize * 0.35);
  return world.nearestWalkable({ x: arena.center.x + Math.sin(a) * r, z: arena.center.z + Math.cos(a) * r }, 1);
}

function eclipse(world: IWorld, boss: Entity, arena: Arena, n: number): void {
  const inner = Math.max(POOL_MIN, Math.min(POOL_START, arena.halfSize - 2) - POOL_STEP * n);
  spawnHazard(world, boss, POOL, poolCentre(world, arena, n*(boss.custom.pledge===1?.7:1)), 0, { shape: { kind: 'ring', inner:inner*(boss.custom.pledge===0?1.25:1), outer: 64 } });
  const duration = 4.8 * pressureShare(world);
  for (const p of livingParty(world)) world.applyStatus(p, UMBRAL, { srcId: boss.id, duration });
}

/** the squires go for whoever stands farthest from her: the tank has to run them down and take them */
function squiresHunt(world: IWorld, boss: Entity): void {
  const far = farthestFrom(livingParty(world), boss.pos);
  if (!far) return;
  for (const add of summonsOf(world, boss, true)) if (add.defId === SQUIRE) world.addThreat(add, far.id, 50);
}

const card = (ability: string, kind: DeckCard['kind'], weight: number, reach = Infinity): DeckCard => ({ ability, kind, reach, weight, aim: 'threat' });
const CRESCENT = card('boss.eclipsed.crescent', 'melee', 3, 6.5);
const VERDICT = card('boss.eclipsed.verdict', 'melee', 2, 5.5);
const WAX = card('boss.eclipsed.wax', 'area', 1.4);
const PROCESSION = card('boss.eclipsed.procession', 'ranged', 1.6);
const LITANY = card('boss.eclipsed.litany', 'signature', 1);
const VIGIL = card('boss.eclipsed.vigil', 'area', 1.1);
const BRAND = card('boss.eclipsed.brand', 'area', 1.2);

export const bossScript: BossScript = {
  id: ECLIPSED,
  enrageAt: 240,
  enrageText: 'The moon has set for good. Ilvane\'s blade grows heavier with every stroke.',
  gap: 0.6,
  selfStatuses: [FERVOR],
  seekSight: true,
  phases: [
    { name: 'Waxing', at: 1, deck: [VERDICT, WAX, CRESCENT, PROCESSION, LITANY], passive: earlyExposure(UMBRAL, 3.2, 11) },
    {
      name: 'Full Moon', at: 0.66, deck: [VIGIL, PROCESSION, CRESCENT, VERDICT, WAX, LITANY],
      passive: earlyExposure(UMBRAL, 4.2, 10),
      announce: 'The moon swells to full above the nave.',
      intermission: {
        announce: 'Her squires rise and hunt your farthest. Pick them up!',
        minTime: 6, maxTime: 24, toCentre: true,
        adds: [{ id: SQUIRE, count: 2 }, { id: MOTE, count: 3 }],
        onStart: (world, boss) => squiresHunt(world, boss),
        pattern: { first: 2.5, every: 9, run: (world, boss, arena) => procession(world, boss, arena) },
      },
    },
    {
      name: 'Eclipse', at: 0.33, quicken: true, deck: [BRAND, CRESCENT, WAX, VERDICT, PROCESSION, LITANY],
      announce: 'The moon is swallowed. Keep to the last of the light!',
      intermission: {
        announce: 'Duskmotes pour from the dark.',
        minTime: 4, maxTime: 12, toCentre: true,
        adds: [{ id: MOTE, count: 4 }],
        pattern: { first: 1, every: 5, run: (world, boss) => waxAndWane(world, boss) },
      },
      passive: { first: 4, every: 8, run: (world, boss, arena, n) => eclipse(world, boss, arena, n) },
    },
  ],
};

export function registerEclipsed(): void {
  registerAbilities(abilities);
  registerStatuses(statuses);
  registerEnemies(enemies);
  defineHazards(hazards);
  registerCustomEffect('boss.eclipsed.wax', (world, ctx) => waxAndWane(world, ctx.caster));
  registerCustomEffect('boss.eclipsed.procession', (world, ctx) => procession(world, ctx.caster, arenaOf(world, ctx.caster)));
  registerCustomEffect('boss.eclipsed.vigil', (world, ctx) => {
    markPlayers(world, ctx.caster, 'boss.eclipsed.vigil.share', 1, ST_STACK);
  });
  registerCustomEffect('boss.eclipsed.brand', (world, ctx) => {
    markPlayers(world, ctx.caster, 'boss.eclipsed.brand.burst', 2, ST_SPREAD);
  });
  registerBossBrain(bossScript);
}
