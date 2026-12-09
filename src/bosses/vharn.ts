import { earlyExposure } from './kit';
/**
 * Vharn the Unquenched — final boss of the Emberfall Foundry, three phases.
 *  1 The Blade: frontal arc, tracked brand on the tank, cinder lanes at every player, spread marks, and an
 *    interruptible pyre cast that scorches the room and empowers him if it completes.
 *  Intermission: warded at the forge centre while oathsworn and mites pour in and a flame blade turns.
 *  2 The Forge: adds slagfall rains, a shared burden (stack), and the turning flame to his deck.
 *  Intermission: warded briefly; the floor starts to burn inward.
 *  3 Unquenched: quickened; a ring of fire shrinks the arena, searing air ticks the party, lanes also fan out.
 */
import type { AbilityDef, EnemyDef, StatusDef } from '../core/types';
import { registerAbilities, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { ADD_BRAIN } from './adds';
import { arenaOf, livingParty, pressureShare } from './arena';
import { type BossScript, type DeckCard, registerBossBrain } from './brain';
import { dmg, hazard, onSelf, partyWide, primer, scripted, strike, script } from './kit';
import { ST_SPREAD, ST_STACK, defineHazards, lanes, lanesFan, markPlayers, rainOnParty, rotatingSweep, shrinkRing } from './mechanics';

export const VHARN = 'boss.vharn';
const OATHSWORN = 'boss.vharn.add.oathsworn';
const CINDER = 'boss.vharn.add.cinder';
const STOKED = 'st.boss.vharn.stoked';
const SEARING = 'st.boss.vharn.searing';
const FLAME = 0xffa040;
/** searing air per application for a full party (shorter for a smaller one) */
const SEARING_TIME = 7.5;

const abilities: AbilityDef[] = [
  strike(
    { id: 'boss.vharn.arc', name: 'Unquenched Arc', description: 'A burning greatsword arc: 150 fire in an 8 m, 110° cone, knocking back and igniting.',
      icon: '🗡', school: 'fire', tags: ['melee', 'aoe', 'cleave'], feel: 'medium', sfx: 'boss_swing',
      vfx: { cast: 'weapon_glow', release: 'slash_arc', impact: 'fire', anim: 'swing_r', color: FLAME } },
    { cooldown: 4.5, castTime: 1.2, recovery: 1.0, range: 8 }, 'direction',
    [dmg({ kind: 'cone', range: 8, arcDeg: 110 }, 1.5, 'fire', { knockback: 3, feel: 'medium', onHit: [primer('st.ignited', 6)] })],
  ),
  strike(
    { id: 'boss.vharn.brand', name: 'Searing Brand', description: 'Drives the blade into its target: 340 physical in a 2.4 m circle. Mitigate, or dodge at the last moment. Against anyone but a guardian it lands where they stood when the wind-up began.',
      icon: '⚔', school: 'physical', tags: ['melee', 'heavy', 'tankbuster'], feel: 'large', sfx: 'boss_slam',
      vfx: { cast: 'weapon_glow', release: 'slam', impact: 'burst', anim: 'overhead', color: FLAME } },
    { cooldown: 12, castTime: 1.5, recovery: 1.1, range: 7 }, 'enemy',
    [dmg({ kind: 'circle', radius: 2.4, at: 'aim' }, 3.4, 'physical', { feel: 'large' })],
  ),
  scripted(
    { id: 'boss.vharn.lances', name: 'Cinder Lances', description: 'Hurls a lane of cinders at every player: 140 fire along each 24 m lane after 1.3 s. In the last phase more lanes fan out.',
      icon: '🔥', school: 'fire', tags: ['ranged', 'aoe'], feel: 'medium', sfx: 'boss_wave',
      vfx: { cast: 'charge_glow', release: 'none', anim: 'cast_fwd', color: FLAME } },
    { cooldown: 10, castTime: 0.8, recovery: 0.8, range: 40 },
    script('boss.vharn.lances'),
  ),
  scripted(
    { id: 'boss.vharn.kindle', name: 'Kindled Mark', description: 'Two players are kindled: after 5 s each erupts for 120 fire on everyone within 4 m. Spread out.',
      icon: '✴', school: 'fire', tags: ['aoe', 'spread'], feel: 'medium', sfx: 'boss_mark',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: FLAME } },
    { cooldown: 20, castTime: 0.6, recovery: 0.6, range: 40 },
    script('boss.vharn.kindle'),
  ),
  {
    id: 'boss.vharn.pyre', name: 'Pyre Invocation',
    description: 'Interruptible. Calls the forge for 3 s; if it finishes, every player takes 160 fire and Vharn deals 20% more damage [×] for 15 s.',
    icon: '🕯', school: 'fire', cooldown: 15, castTime: 3.0, recovery: 1.2, range: 40, targeting: 'none', telegraph: 'none',
    interruptible: true, tags: ['signature', 'aoe', 'interruptible'], feel: 'large', sfx: 'boss_signature',
    vfx: { cast: 'charge_glow', release: 'nova', impact: 'fire', anim: 'channel', color: FLAME },
    effects: [partyWide(1.6, 'fire'), onSelf(STOKED)],
  },
  scripted(
    { id: 'boss.vharn.slagfall', name: 'Slagfall', description: 'Molten slag falls on every player and two more spots: 150 fire on impact after 1.6 s, then burning ground for 5 s.',
      icon: '☄', school: 'fire', tags: ['ranged', 'aoe'], feel: 'large', sfx: 'boss_lob',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: FLAME } },
    { cooldown: 13, castTime: 1.0, recovery: 0.8, range: 40 },
    script('boss.vharn.slagfall'),
  ),
  scripted(
    { id: 'boss.vharn.burden', name: 'Burden of Ash', description: 'One player bears a 180 fire blow per party member after 5 s, split evenly between everyone standing within 3.5 m of them. Stack up.',
      icon: '⊕', school: 'fire', tags: ['aoe', 'stack'], feel: 'large', sfx: 'boss_mark',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: FLAME } },
    { cooldown: 22, castTime: 0.6, recovery: 0.6, range: 40 },
    script('boss.vharn.burden'),
  ),
  scripted(
    { id: 'boss.vharn.turn', name: 'Turning Flame', description: 'A blade of flame turns around Vharn, one 15 m lane at a time: 130 fire per lane, each shown 1 s before it burns.',
      icon: '🌀', school: 'fire', tags: ['aoe', 'sweep'], feel: 'medium', sfx: 'boss_sweep',
      vfx: { cast: 'weapon_glow', release: 'spin', anim: 'spin', color: FLAME } },
    { cooldown: 16, castTime: 1.0, recovery: 0.6, range: 40 },
    script('boss.vharn.turn'),
  ),
  {
    id: 'boss.vharn.ring', name: 'Encroaching Fire', description: 'In the last phase the forge floor burns inward: 60 fire per second outside the shrinking safe circle.',
    icon: '⭕', school: 'fire', cooldown: 0, castTime: 0, recovery: 0, range: 0, targeting: 'none', telegraph: 'none', tags: ['hazard'], effects: [],
  },
  strike(
    { id: 'boss.vharn.add.oathsworn.chop', name: 'Oath Cleaver', description: 'A heavy chop: 55 physical in a 3.2 m cone.', school: 'physical', tags: ['melee'], feel: 'small',
      vfx: { release: 'slash_arc', impact: 'spark', anim: 'overhead', color: FLAME } },
    { cooldown: 2.2, castTime: 0.8, recovery: 0.7, range: 3 }, 'direction',
    [dmg({ kind: 'cone', range: 3.2, arcDeg: 100 }, 0.55, 'physical')],
  ),
  strike(
    { id: 'boss.vharn.add.cinder.bite', name: 'Cinder Bite', description: 'A burning nip: 24 fire.', school: 'fire', tags: ['melee'], feel: 'small',
      vfx: { release: 'slash_arc', impact: 'fire', anim: 'thrust', color: FLAME } },
    { cooldown: 1.3, castTime: 0.45, recovery: 0.5, range: 2 }, 'direction',
    [dmg({ kind: 'cone', range: 2.2, arcDeg: 90 }, 0.24, 'fire')],
  ),
];

const statuses: StatusDef[] = [
  { id: STOKED, name: 'Pyre-Fed', kind: 'buff', duration: 15, mods: [{ stat: 'power', mul: 1.2 }], vfx: 'burn', icon: '🕯',
    description: 'The pyre cast went uninterrupted: +20% damage [×].' },
  { id: SEARING, name: 'Searing Air', kind: 'debuff', duration: SEARING_TIME, dot: { interval: 1, amount: { power: 0.2 }, school: 'fire' }, vfx: 'burn', icon: '♨',
    description: 'The forge air burns: 20 fire per second.' },
];

const hazards = [
  hazard('boss.vharn.lances.lane', 'boss.vharn.lances', VHARN, 'fire', { kind: 'line', length: 24, width: 2.2 }, { delay: 1.3, visual: 'fire_pool' },
    [dmg({ kind: 'target' }, 1.4, 'fire', { feel: 'medium' })]),
  hazard('boss.vharn.kindle.burst', 'boss.vharn.kindle', VHARN, 'fire', { kind: 'circle', radius: 4 }, { delay: 5, visual: 'fire_pool', follow: true },
    [dmg({ kind: 'target' }, 1.2, 'fire', { feel: 'medium' })]),
  hazard('boss.vharn.slagfall.impact', 'boss.vharn.slagfall', VHARN, 'fire', { kind: 'circle', radius: 3 }, { delay: 1.6, visual: 'quake' },
    [dmg({ kind: 'target' }, 1.5, 'fire', { feel: 'large' })]),
  hazard('boss.vharn.slagfall.pool', 'boss.vharn.slagfall', VHARN, 'fire', { kind: 'circle', radius: 3 }, { delay: 1.6, duration: 5, interval: 0.5, visual: 'fire_pool' },
    [dmg({ kind: 'target' }, 0.15, 'fire', { feel: 'none' })]),
  hazard('boss.vharn.burden.share', 'boss.vharn.burden', VHARN, 'fire', { kind: 'circle', radius: 3.5 }, { delay: 5, visual: 'rune', follow: true },
    [], { shareTotal: 5.4 }),
  hazard('boss.vharn.turn.blade', 'boss.vharn.turn', VHARN, 'fire', { kind: 'line', length: 15, width: 2.6 }, { delay: 1.0, visual: 'fire_pool' },
    [dmg({ kind: 'target' }, 1.3, 'fire', { feel: 'medium' })]),
  hazard('boss.vharn.ring', 'boss.vharn.ring', VHARN, 'fire', { kind: 'ring', inner: 14, outer: 40 }, { delay: 1.5, duration: 7, interval: 0.5, visual: 'fire_pool' },
    [dmg({ kind: 'target' }, 0.3, 'fire', { feel: 'none' })]),
];

const enemies: EnemyDef[] = [
  {
    id: VHARN,
    kind: 'humanoid', faction: 'ember.deepwright', name: 'Vharn the Unquenched', tier: 'boss', forces: 0, radius: 1.8, aggroRadius: 12, knockbackImmune: true, tags: ['boss'],
    stats: { maxHp: 30000, power: 100, armor: 0.12, moveSpeed: 4.6, poise: 320, crit: 0 },
    abilities: ['boss.vharn.arc', 'boss.vharn.brand', 'boss.vharn.lances', 'boss.vharn.kindle', 'boss.vharn.pyre', 'boss.vharn.slagfall', 'boss.vharn.burden', 'boss.vharn.turn'],
    brain: VHARN,
    visual: { archetype: 'humanoid', build: 'huge', scale: 2.5, primary: 0x2b1a16, secondary: 0x9c2b12, glow: FLAME, weapon: 'greatsword', headgear: 'horns', extras: ['embers', 'cape', 'pauldrons'] },
  },
  {
    id: OATHSWORN,
    kind: 'humanoid', faction: 'ember.deepwright', role: 'brute', name: 'Pyre Oathsworn', tier: 'elite', forces: 0, radius: 0.8, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 900, power: 100, armor: 0.15, moveSpeed: 4.2, poise: 120, crit: 0 },
    abilities: ['boss.vharn.add.oathsworn.chop'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.melee', style: 'melee' },
    visual: { archetype: 'humanoid', build: 'heavy', scale: 1.25, primary: 0x33221c, secondary: 0x8a3a1a, glow: FLAME, weapon: 'axe', headgear: 'helm', extras: ['embers'] },
  },
  {
    id: CINDER,
    kind: 'elemental', faction: 'ember.kindled', role: 'swarm', name: 'Cinder Mite', tier: 'minion', forces: 0, radius: 0.45, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 160, power: 100, moveSpeed: 5.5, crit: 0 },
    abilities: ['boss.vharn.add.cinder.bite'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.melee', style: 'melee' },
    visual: { surface: { skin: 'ghost_fire' }, archetype: 'beast', build: 'slim', scale: 0.55, primary: 0x2a1812, secondary: 0xff7a20, glow: FLAME, extras: ['embers'] },
  },
];

const card = (ability: string, kind: DeckCard['kind'], weight: number, reach = Infinity): DeckCard => ({ ability, kind, reach, weight, aim: 'threat' });
const ARC = card('boss.vharn.arc', 'melee', 3, 6.5);
const BRAND = card('boss.vharn.brand', 'melee', 2, 5.5);
const LANCES = card('boss.vharn.lances', 'ranged', 2);
const KINDLE = card('boss.vharn.kindle', 'area', 1.2);
const PYRE = card('boss.vharn.pyre', 'signature', 1);
const SLAGFALL = card('boss.vharn.slagfall', 'area', 1.6);
const BURDEN = card('boss.vharn.burden', 'area', 1.1);
const TURN = card('boss.vharn.turn', 'area', 1.3);

export const bossScript: BossScript = {
  id: VHARN,
  enrageAt: 240,
  enrageText: 'Vharn\'s flame burns past all reason. His blows grow heavier by the moment.',
  gap: 0.6,
  selfStatuses: [STOKED],
  phases: [
    { name: 'The Blade', at: 1, deck: [BRAND, KINDLE, LANCES, ARC, PYRE], passive: earlyExposure(SEARING, 3.4, 10) },
    {
      name: 'The Forge', at: 0.66, deck: [BURDEN, SLAGFALL, BRAND, TURN, LANCES, ARC, PYRE],
      passive: earlyExposure(SEARING, 4.4, 10),
      announce: 'Vharn rises into the forge-light.',
      intermission: {
        announce: 'His oathsworn answer the forge. Cut them down!',
        minTime: 6, maxTime: 24, toCentre: true,
        adds: [{ id: OATHSWORN, count: 2 }, { id: CINDER, count: 3 }],
        pattern: { first: 2.5, every: 7, run: (world, boss) => rotatingSweep(world, boss, 'boss.vharn.turn.blade', 14, 24, 0.22) },
      },
    },
    {
      name: 'Unquenched', at: 0.33, quicken: true, deck: [LANCES, TURN, ARC, KINDLE, SLAGFALL, BRAND, PYRE],
      announce: 'The forge floor buckles. Hold the centre!',
      intermission: {
        announce: 'Cinders boil up from the cracks.',
        minTime: 4, maxTime: 14, toCentre: true,
        adds: [{ id: CINDER, count: 4 }],
        pattern: { first: 1.5, every: 6, run: (world, boss, arena) => rainOnParty(world, boss, arena, 'boss.vharn.slagfall.impact', null, 1) },
      },
      passive: {
        first: 4, every: 8,
        run: (world, boss, arena, n) => {
          shrinkRing(world, boss, arena, 'boss.vharn.ring', n, 14, 1.4, 7);
          const duration = 4.8 * pressureShare(world);
          for (const p of livingParty(world)) world.applyStatus(p, SEARING, { srcId: boss.id, duration });
        },
      },
    },
  ],
};

export function registerVharn(): void {
  registerAbilities(abilities);
  registerStatuses(statuses);
  registerEnemies(enemies);
  defineHazards(hazards);
  registerCustomEffect('boss.vharn.lances', (world, ctx) => {
    const boss = ctx.caster;
    lanes(world, boss, 'boss.vharn.lances.lane', livingParty(world));
    if (typeof boss.custom.phase === 'number' && boss.custom.phase >= 3) lanesFan(world, boss, 'boss.vharn.lances.lane', 3, { anchorAlreadyPlaced: true });
  });
  registerCustomEffect('boss.vharn.kindle', (world, ctx) => {
    markPlayers(world, ctx.caster, 'boss.vharn.kindle.burst', 2, ST_SPREAD);
  });
  registerCustomEffect('boss.vharn.slagfall', (world, ctx) => {
    rainOnParty(world, ctx.caster, arenaOf(world, ctx.caster), 'boss.vharn.slagfall.impact', 'boss.vharn.slagfall.pool', 2);
  });
  registerCustomEffect('boss.vharn.burden', (world, ctx) => {
    markPlayers(world, ctx.caster, 'boss.vharn.burden.share', 1, ST_STACK);
  });
  registerCustomEffect('boss.vharn.turn', (world, ctx) => {
    rotatingSweep(world, ctx.caster, 'boss.vharn.turn.blade', 12, 26, 0.24);
  });
  registerBossBrain(bossScript);
}
