import { earlyExposure } from './kit';
/**
 * Ysolde of the Still Water — final boss of the Drowned Reliquary, three phases.
 *  1 Still: a wide tail lash, a tracked crush on the tank, a fan of shards at the farthest player, ripples that
 *    erupt outward band by band, and an interruptible hymn that chills and slows everyone if it completes.
 *  Intermission: she sinks (warded) while reflections and thralls rise and tidewalls sweep the room.
 *  2 Undertow: tidewalls and a shared-depths stack join the deck.
 *  Intermission: brief; the water stills and the safe light begins to close in.
 *  3 The Still Water: quickened, a wider shard storm, spread marks, a shrinking safe ring and a creeping chill.
 */
import type { AbilityDef, EnemyDef, ProjectileEffect, StatusDef } from '../core/types';
import { registerAbilities, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { ADD_BRAIN } from './adds';
import { arenaOf, livingParty, pressureShare } from './arena';
import { type BossScript, type DeckCard, registerBossBrain } from './brain';
import { ARENA_WIDE, dmg, hazard, partyWide, primer, scripted, strike, script } from './kit';
import { ST_SPREAD, ST_STACK, defineHazards, markPlayers, ripple, shrinkRing, tideSweep } from './mechanics';

export const YSOLDE = 'boss.ysolde';
const REFLECTION = 'boss.ysolde.add.reflection';
const THRALL = 'boss.ysolde.add.thrall';
const NUMBED = 'st.boss.ysolde.numbed';
const DEEPCOLD = 'st.boss.ysolde.deepcold';
const MERE = 0x8fe8ff;
/** deep cold per application for a full party (shorter for a smaller one) */
const DEEPCOLD_TIME = 7.5;
const RIPPLES = ['boss.ysolde.ripple.core', 'boss.ysolde.ripple.mid', 'boss.ysolde.ripple.outer'];

const shardFan = (count: number, spreadDeg: number): ProjectileEffect => ({
  type: 'projectile', speed: 15, range: 26, radius: 0.5, count, spreadDeg, visual: 'shard',
  onHit: [dmg({ kind: 'target' }, 0.8, 'frost'), primer('st.chilled', 3)],
});

const abilities: AbilityDef[] = [
  strike(
    { id: 'boss.ysolde.lash', name: 'Tail Lash', description: 'A sweeping lash of her tail: 140 frost in a 7.5 m, 140° cone, chilling those hit.',
      icon: '〰', school: 'frost', tags: ['melee', 'aoe', 'cleave'], feel: 'medium', sfx: 'boss_swing',
      vfx: { cast: 'weapon_glow', release: 'slash_arc', impact: 'frost', anim: 'swing_l', color: MERE } },
    { cooldown: 4.5, castTime: 1.1, recovery: 0.9, range: 7.5 }, 'direction',
    [dmg({ kind: 'cone', range: 7.5, arcDeg: 140 }, 1.4, 'frost', { knockback: 2, feel: 'medium', onHit: [primer('st.chilled', 4)] })],
  ),
  strike(
    { id: 'boss.ysolde.crush', name: 'Deep Crush', description: 'The weight of the deep falls on her target: 315 frost in a 2.2 m circle. Mitigate or dodge it. Against anyone but a guardian it lands where they stood when the wind-up began.',
      icon: '⬇', school: 'frost', tags: ['melee', 'heavy', 'tankbuster'], feel: 'large', sfx: 'boss_slam',
      vfx: { cast: 'charge_glow', release: 'slam', impact: 'frost', anim: 'slam', color: MERE } },
    { cooldown: 12, castTime: 1.4, recovery: 1.1, range: 7 }, 'enemy',
    [dmg({ kind: 'circle', radius: 2.2, at: 'aim' }, 3.15, 'frost', { feel: 'large' })],
  ),
  {
    id: 'boss.ysolde.shards', name: 'Weeping Shards', description: 'Five ice shards fan toward the farthest player across a 48° cone: 80 frost each.',
    icon: '❄', school: 'frost', cooldown: 8, castTime: 1.0, recovery: 0.7, range: 26, targeting: 'enemy', tracking: true,
    telegraph: { kind: 'cone', range: 26, arcDeg: 48 }, tags: ['ranged', 'aoe'], feel: 'medium', sfx: 'boss_volley',
    vfx: { cast: 'charge_glow', release: 'none', impact: 'frost', anim: 'cast_fwd', color: MERE },
    effects: [shardFan(5, 48)],
  },
  {
    id: 'boss.ysolde.storm', name: 'Shard Storm', description: 'Seven ice shards fan toward the farthest player across a 70° cone: 80 frost each.',
    icon: '❅', school: 'frost', cooldown: 8, castTime: 1.0, recovery: 0.7, range: 26, targeting: 'enemy', tracking: true,
    telegraph: { kind: 'cone', range: 26, arcDeg: 70 }, tags: ['ranged', 'aoe'], feel: 'medium', sfx: 'boss_volley',
    vfx: { cast: 'charge_glow', release: 'none', impact: 'frost', anim: 'cast_fwd', color: MERE },
    effects: [shardFan(7, 70)],
  },
  scripted(
    { id: 'boss.ysolde.ripple', name: 'Still Ripples', description: 'The water erupts outward in three bands around her (0–4 m, 4–8 m, 8–12 m), 0.6 s apart: 130 frost per band.',
      icon: '◌', school: 'frost', tags: ['aoe', 'ring'], feel: 'medium', sfx: 'boss_ripple',
      vfx: { cast: 'ground_rune', release: 'shockwave', anim: 'cast_up', color: MERE } },
    { cooldown: 14, castTime: 0.9, recovery: 0.8, range: 40 },
    script('boss.ysolde.ripple'),
  ),
  {
    id: 'boss.ysolde.hymn', name: 'Hymn of the Deep',
    description: 'Interruptible. A 2.8 s hymn; if it finishes, every player takes 130 frost and is numbed (35% slower) for 6 s.',
    icon: '🎶', school: 'frost', cooldown: 15, castTime: 2.8, recovery: 1.2, range: 40, targeting: 'none', telegraph: 'none',
    interruptible: true, tags: ['signature', 'aoe', 'interruptible'], feel: 'large', sfx: 'boss_signature',
    vfx: { cast: 'charge_glow', release: 'nova', impact: 'frost', anim: 'channel', color: MERE },
    effects: [partyWide(1.3, 'frost', [primer('st.chilled', 6)]), { type: 'status', status: NUMBED, shape: { kind: 'circle', radius: ARENA_WIDE } }],
  },
  scripted(
    { id: 'boss.ysolde.tide', name: 'Tidewall', description: 'A wall of water crosses the room band by band, each band shown 1.2 s before it breaks: 120 frost. Find the gap.',
      icon: '🌊', school: 'frost', tags: ['aoe', 'sweep'], feel: 'medium', sfx: 'boss_wave',
      vfx: { cast: 'ground_rune', release: 'roar', anim: 'cast_up', color: MERE } },
    { cooldown: 18, castTime: 1.0, recovery: 0.8, range: 40 },
    script('boss.ysolde.tide'),
  ),
  scripted(
    { id: 'boss.ysolde.depths', name: 'Shared Depths', description: 'One player draws down a 170 frost blow per party member after 5 s, split evenly between everyone within 3.5 m. Stack up.',
      icon: '⊕', school: 'frost', tags: ['aoe', 'stack'], feel: 'large', sfx: 'boss_mark',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: MERE } },
    { cooldown: 22, castTime: 0.6, recovery: 0.6, range: 40 },
    script('boss.ysolde.depths'),
  ),
  scripted(
    { id: 'boss.ysolde.mark', name: 'Drowning Mark', description: 'Two players are marked: after 5 s each bursts for 115 frost on everyone within 4 m. Spread out.',
      icon: '✴', school: 'frost', tags: ['aoe', 'spread'], feel: 'medium', sfx: 'boss_mark',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: MERE } },
    { cooldown: 20, castTime: 0.6, recovery: 0.6, range: 40 },
    script('boss.ysolde.mark'),
  ),
  {
    id: 'boss.ysolde.ring', name: 'Closing Dark', description: 'In the last phase the light shrinks: 60 frost per second outside the safe circle.',
    icon: '⭕', school: 'frost', cooldown: 0, castTime: 0, recovery: 0, range: 0, targeting: 'none', telegraph: 'none', tags: ['hazard'], effects: [],
  },
  {
    id: 'boss.ysolde.add.reflection.bolt', name: 'Mirror Bolt', description: 'Interruptible. A bolt of cold water: 45 frost.',
    school: 'frost', cooldown: 2.4, castTime: 1.0, recovery: 0.5, range: 17, targeting: 'enemy', telegraph: 'auto', interruptible: true,
    tags: ['ranged'], feel: 'small', vfx: { cast: 'charge_glow', release: 'none', impact: 'frost', anim: 'shoot', color: MERE },
    effects: [{ type: 'projectile', speed: 15, range: 18, radius: 0.4, visual: 'bolt', onHit: [dmg({ kind: 'target' }, 0.45, 'frost')] }],
  },
  strike(
    { id: 'boss.ysolde.add.thrall.grasp', name: 'Kelp Grasp', description: 'A dragging blow: 40 frost in a 2.8 m cone.', school: 'frost', tags: ['melee'], feel: 'small',
      vfx: { release: 'slash_arc', impact: 'frost', anim: 'swing_r', color: MERE } },
    { cooldown: 1.8, castTime: 0.7, recovery: 0.6, range: 2.6 }, 'direction',
    [dmg({ kind: 'cone', range: 2.8, arcDeg: 100 }, 0.4, 'frost')],
  ),
];

const statuses: StatusDef[] = [
  { id: NUMBED, name: 'Numbed', kind: 'debuff', duration: 6, slow: 0.35, dispellable: true, vfx: 'chill', icon: '🥶',
    description: 'The hymn numbs your limbs: 35% slower.' },
  { id: DEEPCOLD, name: 'Deep Cold', kind: 'debuff', duration: DEEPCOLD_TIME, dot: { interval: 1, amount: { power: 0.16 }, school: 'frost' }, vfx: 'chill', icon: '❄',
    description: 'The still water leaches warmth: 16 frost per second.' },
];

const band = (id: string, inner: number, outer: number, delay: number) =>
  hazard(id, 'boss.ysolde.ripple', YSOLDE, 'frost', inner > 0 ? { plane:'ground', kind: 'ring', inner, outer } : { plane:'ground', kind: 'circle', radius: outer }, { delay, visual: 'frost_field' },
    [dmg({ kind: 'target' }, 1.3, 'frost', { feel: 'medium' })]);

const hazards = [
  band(RIPPLES[0], 0, 4, 1.1),
  band(RIPPLES[1], 4, 8, 1.7),
  band(RIPPLES[2], 8, 12, 2.3),
  hazard('boss.ysolde.tide.band', 'boss.ysolde.tide', YSOLDE, 'frost', { kind: 'line', length: 30, width: 3 }, { delay: 1.2, visual: 'frost_field' },
    [dmg({ kind: 'target' }, 1.2, 'frost', { feel: 'medium' })]),
  hazard('boss.ysolde.depths.share', 'boss.ysolde.depths', YSOLDE, 'frost', { kind: 'circle', radius: 3.5 }, { delay: 5, visual: 'rune', follow: true },
    [], { shareTotal: 5.1 }),
  hazard('boss.ysolde.mark.burst', 'boss.ysolde.mark', YSOLDE, 'frost', { kind: 'circle', radius: 4 }, { delay: 5, visual: 'frost_field', follow: true },
    [dmg({ kind: 'target' }, 1.15, 'frost', { feel: 'medium' })]),
  hazard('boss.ysolde.ring', 'boss.ysolde.ring', YSOLDE, 'frost', { kind: 'ring', inner: 14, outer: 40 }, { delay: 1.5, duration: 7, interval: 0.5, visual: 'frost_field' },
    [dmg({ kind: 'target' }, 0.3, 'frost', { feel: 'none' })]),
];

const enemies: EnemyDef[] = [
  {
    id: YSOLDE,
    kind: 'aquatic', faction: 'tide.brinecoil', name: 'Ysolde of the Still Water', tier: 'boss', forces: 0, radius: 1.9, aggroRadius: 12, knockbackImmune: true, tags: ['boss'],
    stats: { maxHp: 30000, power: 100, armor: 0.1, moveSpeed: 4.6, poise: 320, crit: 0 },
    abilities: ['boss.ysolde.lash', 'boss.ysolde.crush', 'boss.ysolde.shards', 'boss.ysolde.storm', 'boss.ysolde.ripple', 'boss.ysolde.hymn', 'boss.ysolde.tide', 'boss.ysolde.depths', 'boss.ysolde.mark'],
    brain: YSOLDE,
    visual: { archetype: 'serpent', build: 'huge', scale: 2.4, primary: 0x1d3550, secondary: 0xa9d6e8, glow: MERE, weapon: 'none', headgear: 'crown', extras: ['halo', 'frost', 'crystals'] },
  },
  {
    id: REFLECTION,
    kind: 'elemental', faction: 'tide.lingerer', role: 'shooter', family: 'lingerer', name: 'Stillwater Reflection', tier: 'normal', forces: 0, radius: 0.55, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 600, power: 100, moveSpeed: 3.8, crit: 0 },
    abilities: ['boss.ysolde.add.reflection.bolt'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.ranged', style: 'ranged', keepRange: 11 },
    visual: { surface: { skin: 'ghost_water' }, archetype: 'floater', build: 'slim', scale: 1.0, primary: 0x27445e, secondary: 0xbfe6f2, glow: MERE, weapon: 'orb', headgear: 'crown', extras: ['frost'] },
  },
  {
    id: THRALL,
    kind: 'undead', faction: 'tide.brinecoil', role: 'frontliner', name: 'Kelpbound Thrall', tier: 'normal', forces: 0, radius: 0.6, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 450, power: 100, moveSpeed: 4.4, crit: 0 },
    abilities: ['boss.ysolde.add.thrall.grasp'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.melee', style: 'melee' },
    visual: { archetype: 'humanoid', build: 'medium', scale: 1.05, primary: 0x1f3a35, secondary: 0x4f7d5a, glow: MERE, weapon: 'claws', extras: ['tendrils'] },
  },
];

const card = (ability: string, kind: DeckCard['kind'], weight: number, reach = Infinity, aim: DeckCard['aim'] = 'threat'): DeckCard => ({ ability, kind, reach, weight, aim });
const LASH = card('boss.ysolde.lash', 'melee', 3, 6);
const CRUSH = card('boss.ysolde.crush', 'melee', 2, 5.5);
const SHARDS = card('boss.ysolde.shards', 'ranged', 2, Infinity, 'far');
const STORM = card('boss.ysolde.storm', 'ranged', 2, Infinity, 'far');
const RIPPLE = card('boss.ysolde.ripple', 'area', 1.4);
const HYMN = card('boss.ysolde.hymn', 'signature', 1);
const TIDE = card('boss.ysolde.tide', 'area', 1.3);
const DEPTHS = card('boss.ysolde.depths', 'area', 1.1);
const MARK = card('boss.ysolde.mark', 'area', 1.2);

export const bossScript: BossScript = {
  id: YSOLDE,
  enrageAt: 240,
  enrageText: 'The mere freezes over. Ysolde\'s patience is gone.',
  gap: 0.6,
  phases: [
    { name: 'Still', at: 1, deck: [CRUSH, SHARDS, RIPPLE, LASH, HYMN], passive: earlyExposure(DEEPCOLD, 3.2, 11) },
    {
      name: 'Undertow', at: 0.66, deck: [TIDE, DEPTHS, LASH, RIPPLE, SHARDS, CRUSH, HYMN],
      passive: earlyExposure(DEEPCOLD, 4.2, 10),
      announce: 'Ysolde sinks beneath the surface.',
      intermission: {
        announce: 'Her reflections rise from the water. Break them!',
        minTime: 6, maxTime: 24, toCentre: true,
        adds: [{ id: REFLECTION, count: 3 }, { id: THRALL, count: 2 }],
        pattern: { first: 2.5, every: 8, run: (world, boss, arena) => tideSweep(world, boss, 'boss.ysolde.tide.band', arena, 5, 0.45) },
      },
    },
    {
      name: 'The Still Water', at: 0.33, quicken: true, deck: [STORM, MARK, RIPPLE, LASH, CRUSH, TIDE, HYMN],
      announce: 'The water stills. Stay within the light!',
      intermission: {
        announce: 'Thralls claw up from the deep.',
        minTime: 4, maxTime: 12, toCentre: true,
        adds: [{ id: THRALL, count: 2 }],
        pattern: { first: 1, every: 5, run: (world, boss) => ripple(world, boss, RIPPLES) },
      },
      passive: {
        first: 4, every: 8,
        run: (world, boss, arena, n) => {
          shrinkRing(world, boss, arena, 'boss.ysolde.ring', n, 14, 1.4, 7);
          const duration = 4.8 * pressureShare(world);
          for (const p of livingParty(world)) world.applyStatus(p, DEEPCOLD, { srcId: boss.id, duration });
        },
      },
    },
  ],
};

export function registerYsolde(): void {
  registerAbilities(abilities);
  registerStatuses(statuses);
  registerEnemies(enemies);
  defineHazards(hazards);
  registerCustomEffect('boss.ysolde.ripple', (world, ctx) => ripple(world, ctx.caster, RIPPLES));
  registerCustomEffect('boss.ysolde.tide', (world, ctx) => tideSweep(world, ctx.caster, 'boss.ysolde.tide.band', arenaOf(world, ctx.caster), 5, 0.45));
  registerCustomEffect('boss.ysolde.depths', (world, ctx) => {
    markPlayers(world, ctx.caster, 'boss.ysolde.depths.share', 1, ST_STACK);
  });
  registerCustomEffect('boss.ysolde.mark', (world, ctx) => {
    markPlayers(world, ctx.caster, 'boss.ysolde.mark.burst', 2, ST_SPREAD);
  });
  registerBossBrain(bossScript);
}
