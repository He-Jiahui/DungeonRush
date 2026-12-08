/**
 * Kiln-Warden Dross — mini-boss of the Emberfall Foundry. A furnace golem: a frontal slag sweep the tank turns
 * away from the party, a tracked anvil blow on its target, lobbed clinker that leaves burning ground on every
 * player, and an interruptible furnace cast that scorches the whole room and stokes it if it completes.
 * At half health it overheats: quickened wind-ups, clinker mites crawl out of the walls, extra clinker.
 */
import type { AbilityDef, EnemyDef, StatusDef } from '../core/types';
import { registerAbilities, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { ADD_BRAIN } from './adds';
import { arenaOf } from './arena';
import { type BossScript, type DeckCard, registerBossBrain } from './brain';
import { dmg, hazard, onSelf, partyWide, primer, scripted, strike, script } from './kit';
import { defineHazards, rainOnParty } from './mechanics';

export const DROSS = 'boss.dross';
const MITE = 'boss.dross.add.mite';
const STOKED = 'st.boss.dross.stoked';
const EMBER = 0xff7a20;

const abilities: AbilityDef[] = [
  strike(
    { id: 'boss.dross.sweep', name: 'Slag Sweep', description: 'A wide frontal sweep of the slag hammer: 130 physical in a 7 m, 100° cone and a shove.',
      icon: '🌋', school: 'physical', tags: ['melee', 'aoe', 'cleave'], feel: 'medium', sfx: 'boss_swing',
      vfx: { cast: 'weapon_glow', release: 'slash_arc', impact: 'spark', anim: 'swing_r', color: EMBER } },
    { cooldown: 4.5, castTime: 1.1, recovery: 0.9, range: 7 }, 'direction',
    [dmg({ kind: 'cone', range: 7, arcDeg: 100 }, 1.3, 'physical', { knockback: 2.5, feel: 'medium' })],
  ),
  strike(
    { id: 'boss.dross.anvil', name: 'Anvil Fall', description: 'Brings the hammer down on its target: 285 physical in a 2.2 m circle. Mitigate or dodge it. Against anyone but a guardian it lands where they stood when the wind-up began.',
      icon: '🔨', school: 'physical', tags: ['melee', 'heavy', 'tankbuster'], feel: 'large', sfx: 'boss_slam',
      vfx: { cast: 'weapon_glow', release: 'slam', impact: 'burst', anim: 'overhead', color: EMBER } },
    { cooldown: 11, castTime: 1.3, recovery: 1.0, range: 7 }, 'enemy',
    [dmg({ kind: 'circle', radius: 2.2, at: 'aim' }, 2.85, 'physical', { feel: 'large' })],
  ),
  scripted(
    { id: 'boss.dross.spit', name: 'Clinker Spit', description: 'Lobs molten clinker at every player (and more once overheated): 100 fire on impact, then burning ground for 4 s.',
      icon: '☄', school: 'fire', tags: ['ranged', 'aoe'], feel: 'medium', sfx: 'boss_lob',
      vfx: { cast: 'charge_glow', release: 'none', anim: 'cast_fwd', color: EMBER } },
    { cooldown: 9, castTime: 0.9, recovery: 0.7, range: 40 },
    script('boss.dross.spit'),
  ),
  {
    id: 'boss.dross.heart', name: 'Furnace Heart',
    description: 'Interruptible. Stokes its core for 3 s; if it finishes, the whole room takes 140 fire and Dross deals 25% more damage [×] for 12 s.',
    icon: '♨', school: 'fire', cooldown: 15, castTime: 3.0, recovery: 1.2, range: 40, targeting: 'none', telegraph: 'none',
    interruptible: true, tags: ['signature', 'aoe', 'interruptible'], feel: 'large', sfx: 'boss_signature',
    vfx: { cast: 'charge_glow', release: 'nova', impact: 'fire', anim: 'channel', color: EMBER },
    effects: [partyWide(1.4, 'fire', [primer('st.ignited', 6)]), onSelf(STOKED)],
  },
  strike(
    { id: 'boss.dross.add.mite.bite', name: 'Clinker Bite', description: 'A searing bite: 26 fire.', school: 'fire', tags: ['melee'], feel: 'small',
      vfx: { release: 'slash_arc', impact: 'fire', anim: 'thrust', color: EMBER } },
    { cooldown: 1.4, castTime: 0.5, recovery: 0.6, range: 2.2 }, 'direction',
    [dmg({ kind: 'cone', range: 2.4, arcDeg: 90 }, 0.26, 'fire')],
  ),
];

const statuses: StatusDef[] = [
  { id: STOKED, name: 'Stoked', kind: 'buff', duration: 12, mods: [{ stat: 'power', mul: 1.25 }], vfx: 'burn', icon: '♨',
    description: 'The furnace cast went uninterrupted: +25% damage [×].' },
];

const hazards = [
  hazard('boss.dross.spit.impact', 'boss.dross.spit', DROSS, 'fire', { kind: 'circle', radius: 2.6 }, { delay: 1.2, visual: 'fire_pool' },
    [dmg({ kind: 'target' }, 1.0, 'fire', { feel: 'medium' })]),
  hazard('boss.dross.spit.pool', 'boss.dross.spit', DROSS, 'fire', { kind: 'circle', radius: 2.6 }, { delay: 1.2, duration: 4, interval: 0.5, visual: 'fire_pool' },
    [dmg({ kind: 'target' }, 0.15, 'fire', { feel: 'none' })]),
];

const enemies: EnemyDef[] = [
  {
    id: DROSS,
    kind: 'construct', faction: 'ember.kindled', name: 'Kiln-Warden Dross', tier: 'miniboss', forces: 0, radius: 1.5, aggroRadius: 11, knockbackImmune: true, tags: ['boss'],
    stats: { maxHp: 12000, power: 100, armor: 0.1, moveSpeed: 4.4, poise: 300, crit: 0 },
    abilities: ['boss.dross.sweep', 'boss.dross.anvil', 'boss.dross.spit', 'boss.dross.heart'],
    brain: DROSS,
    visual: { archetype: 'golem', build: 'huge', scale: 2.1, primary: 0x3a2a22, secondary: 0xc8501e, glow: EMBER, weapon: 'hammer', headgear: 'helm', extras: ['embers', 'pauldrons'] },
  },
  {
    id: MITE,
    kind: 'elemental', faction: 'ember.kindled', role: 'swarm', name: 'Clinker Mite', tier: 'minion', forces: 0, radius: 0.5, aggroRadius: 30, tags: ['add'],
    stats: { maxHp: 260, power: 100, moveSpeed: 5.2, crit: 0 },
    abilities: ['boss.dross.add.mite.bite'],
    brain: ADD_BRAIN, brainParams: { prefer: 'ai.melee', style: 'melee' },
    visual: { surface: { skin: 'ghost_fire' }, archetype: 'beast', build: 'slim', scale: 0.6, primary: 0x2a1c16, secondary: 0xe0601e, glow: EMBER, extras: ['embers'] },
  },
];

const [SWEEP, ANVIL, SPIT, HEART]: DeckCard[] = [
  { ability: 'boss.dross.sweep', kind: 'melee', reach: 5.5, weight: 3, aim: 'threat' },
  { ability: 'boss.dross.anvil', kind: 'melee', reach: 5, weight: 2, aim: 'threat' },
  { ability: 'boss.dross.spit', kind: 'ranged', reach: Infinity, weight: 2, aim: 'threat' },
  { ability: 'boss.dross.heart', kind: 'signature', reach: Infinity, weight: 1.2, aim: 'threat' },
];

export const bossScript: BossScript = {
  id: DROSS,
  enrageAt: 120,
  enrageText: 'Dross glows white-hot. Every blow lands heavier now.',
  gap: 0.7,
  selfStatuses: [STOKED],
  phases: [
    { name: 'Kiln Gate', at: 1, deck: [ANVIL, SPIT, SWEEP, HEART] },
    {
      name: 'Overheated', at: 0.5, deck: [SWEEP, SPIT, ANVIL, HEART], quicken: true,
      announce: 'Dross vents the kiln, and clinker mites crawl from the slag!',
      adds: [{ id: MITE, count: 3 }],
    },
  ],
};

export function registerDross(): void {
  registerAbilities(abilities);
  registerStatuses(statuses);
  registerEnemies(enemies);
  defineHazards(hazards);
  registerCustomEffect('boss.dross.spit', (world, ctx) => {
    const boss = ctx.caster;
    const overheated = typeof boss.custom.phase === 'number' && boss.custom.phase >= 2;
    rainOnParty(world, boss, arenaOf(world, boss), 'boss.dross.spit.impact', 'boss.dross.spit.pool', overheated ? 2 : 0);
  });
  registerBossBrain(bossScript);
}
