/**
 * The Silt Abbot — mini-boss of the Drowned Reliquary. A drifting cleric: a chilling censer swing in front,
 * undertow lanes that reach the back line, a grave bell that marks two players who must spread, and an
 * interruptible litany that heals it and silts the party's legs if it completes. At half health choristers
 * join and the undertow erupts in a full fan.
 */
import type { AbilityDef, EnemyDef, StatusDef } from '../core/types';
import { registerAbilities, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { ADD_BRAIN } from './adds';
import { livingParty } from './arena';
import { type BossScript, type DeckCard, registerBossBrain } from './brain';
import { ARENA_WIDE, dmg, hazard, partyWide, primer, scripted, strike, script } from './kit';
import { ST_SPREAD, defineHazards, lanes, lanesFan, markPlayers } from './mechanics';

export const ABBOT = 'boss.abbot';
const CHORISTER = 'boss.abbot.add.chorister';
const SILTED = 'st.boss.abbot.silted';
const SILT = 0x7fe0d0;

const abilities: AbilityDef[] = [
  strike(
    { id: 'boss.abbot.censer', name: 'Censer Swing', description: 'Swings a censer of cold silt: 195 frost in a 6.5 m, 120° cone, chilling those hit.',
      tracking: false, icon: '🪔', school: 'frost', tags: ['melee', 'aoe', 'cleave'], feel: 'medium', sfx: 'boss_swing',
      vfx: { cast: 'weapon_glow', release: 'slash_arc', impact: 'frost', anim: 'swing_l', color: SILT } },
    { cooldown: 6, castTime: 1.35, recovery: 0.9, range: 6.5 }, 'direction',
    [dmg({ kind: 'cone', range: 6.5, arcDeg: 120 }, 1.95, 'frost', { feel: 'medium', onHit: [primer('st.chilled', 4)] })],
  ),
  scripted(
    { id: 'boss.abbot.undertow', name: 'Undertow', description: 'Drags lanes of black water outward: 135 shadow along each 16 m lane after 1.3 s. A lane follows every player; later, a full fan.',
      icon: '🌊', school: 'shadow', tags: ['ranged', 'aoe'], feel: 'medium', sfx: 'boss_wave',
      vfx: { cast: 'ground_rune', release: 'none', anim: 'cast_up', color: SILT } },
    { cooldown: 8, castTime: 0.8, recovery: 0.8, range: 40 },
    script('boss.abbot.undertow'),
  ),
  scripted(
    { id: 'boss.abbot.bell', name: 'Grave Bell', description: 'Two players are tolled: after 4.5 s each releases 110 frost to everyone within 3.5 m. Spread out.',
      icon: '🔔', school: 'frost', tags: ['aoe', 'spread'], feel: 'medium', sfx: 'boss_mark',
      vfx: { cast: 'charge_glow', release: 'roar', anim: 'cast_up', color: SILT } },
    { cooldown: 14, castTime: 0.6, recovery: 0.6, range: 40 },
    script('boss.abbot.bell'),
  ),
  {
    id: 'boss.abbot.litany', name: 'Silt Litany',
    description: 'Interruptible. A 2.6 s prayer; if it finishes, every player takes 100 shadow and is slowed 30% for 5 s, and the Abbot heals 5% of its health.',
    icon: '📿', school: 'shadow', cooldown: 15, castTime: 2.6, recovery: 1.0, range: 40, targeting: 'none', telegraph: 'none',
    interruptible: true, tags: ['signature', 'aoe', 'interruptible', 'heal'], feel: 'large', sfx: 'boss_signature',
    vfx: { cast: 'charge_glow', release: 'nova', impact: 'shadow', anim: 'channel', color: SILT },
    effects: [
      partyWide(1.0, 'shadow'),
      { type: 'status', status: SILTED, shape: { kind: 'circle', radius: ARENA_WIDE } },
      { type: 'heal', affects: 'self', shape: { kind: 'circle', radius: 1 }, amount: { casterMaxHpPct: 0.05 } },
    ],
  },
  {
    id: 'boss.abbot.add.chorister.bolt', name: 'Murk Bolt', description: 'Interruptible. A slow bolt of murk: 40 shadow.',
    school: 'shadow', cooldown: 2.2, castTime: 1.0, recovery: 0.5, range: 15, targeting: 'enemy', telegraph: 'auto', interruptible: true,
    tags: ['ranged'], feel: 'small', vfx: { cast: 'charge_glow', release: 'none', impact: 'shadow', anim: 'shoot', color: SILT },
    effects: [{ type: 'projectile', speed: 14, range: 16, radius: 0.4, visual: 'orb', onHit: [dmg({ kind: 'target' }, 0.4, 'shadow')] }],
  },
];

const statuses: StatusDef[] = [
  { id: SILTED, name: 'Silted', kind: 'debuff', duration: 5, slow: 0.3, dispellable: true, vfx: 'chill', icon: '🐌',
    description: 'Silt clings to your legs: 30% slower.' },
];

const hazards = [
  hazard('boss.abbot.undertow.lane', 'boss.abbot.undertow', ABBOT, 'shadow', { plane:'ground', kind: 'line', length: 16, width: 2.4 }, { delay: 1.3, visual: 'void_pool' },
    [dmg({ kind: 'target' }, 1.35, 'shadow', { feel: 'medium' })]),
  hazard('boss.abbot.bell.burst', 'boss.abbot.bell', ABBOT, 'frost', { kind: 'circle', radius: 3.5 }, { delay: 4.5, visual: 'frost_field', follow: true },
    [dmg({ kind: 'target' }, 1.1, 'frost', { feel: 'medium' }), primer('st.chilled', 4)]),
];

const enemies: EnemyDef[] = [
  {
    id: ABBOT,
    kind: 'undead', faction: 'tide.choir', name: 'The Silt Abbot', tier: 'miniboss', forces: 0, radius: 1.4, aggroRadius: 11, knockbackImmune: true, tags: ['boss'],
    stats: { maxHp: 12000, power: 100, armor: 0.08, moveSpeed: 4.2, poise: 300, crit: 0 },
    abilities: ['boss.abbot.censer', 'boss.abbot.undertow', 'boss.abbot.bell', 'boss.abbot.litany'],
    brain: ABBOT,
    visual: { archetype: 'floater', build: 'huge', scale: 1.9, primary: 0x2a3a3f, secondary: 0x6f8f86, glow: SILT, weapon: 'staff', headgear: 'hood', extras: ['tendrils', 'frost'] },
  },
  {
    id: CHORISTER,
    kind: 'undead', faction: 'tide.choir', role: 'shooter', name: 'Silt Chorister', tier: 'normal', forces: 0, radius: 0.55, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 380, power: 100, moveSpeed: 3.8, crit: 0 },
    abilities: ['boss.abbot.add.chorister.bolt'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.ranged', style: 'ranged', keepRange: 10 },
    visual: { archetype: 'humanoid', build: 'slim', scale: 0.95, primary: 0x24302f, secondary: 0x5d7a72, glow: SILT, weapon: 'staff', headgear: 'hood' },
  },
];

const [CENSER, UNDERTOW, BELL, LITANY]: DeckCard[] = [
  { ability: 'boss.abbot.censer', kind: 'melee', reach: 5, weight: 3, aim: 'threat' },
  { ability: 'boss.abbot.undertow', kind: 'ranged', reach: Infinity, weight: 2, aim: 'threat' },
  { ability: 'boss.abbot.bell', kind: 'area', reach: Infinity, weight: 1.2, aim: 'threat' },
  { ability: 'boss.abbot.litany', kind: 'signature', reach: Infinity, weight: 1.2, aim: 'threat' },
];

export const bossScript: BossScript = {
  id: ABBOT,
  enrageAt: 120,
  enrageText: 'The Abbot\'s hymn turns to a roar. Its strikes grow heavier.',
  gap: 0.75,
  phases: [
    { name: 'Low Mass', at: 1, deck: [CENSER, UNDERTOW, BELL, LITANY] },
    {
      name: 'Rising Silt', at: 0.5, deck: [BELL, UNDERTOW, CENSER, LITANY], quicken: true,
      announce: 'The Abbot calls its choir up from the silt!',
      adds: [{ id: CHORISTER, count: 2 }],
    },
  ],
};

export function registerAbbot(): void {
  registerAbilities(abilities);
  registerStatuses(statuses);
  registerEnemies(enemies);
  defineHazards(hazards);
  registerCustomEffect('boss.abbot.undertow', (world, ctx) => {
    const boss = ctx.caster;
    const rising = typeof boss.custom.phase === 'number' && boss.custom.phase >= 2;
    if (rising) lanesFan(world, boss, 'boss.abbot.undertow.lane', 6);
    else lanes(world, boss, 'boss.abbot.undertow.lane', livingParty(world));
  });
  registerCustomEffect('boss.abbot.bell', (world, ctx) => {
    markPlayers(world, ctx.caster, 'boss.abbot.bell.burst', 2, ST_SPREAD);
  });
  registerBossBrain(bossScript);
}
