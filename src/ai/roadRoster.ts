import { abilityVisual, abilityTiming } from "../core/abilityConfig";
import { registerAbilities, registerEnemies } from '../core/registry';
import type { AbilityDef, EnemyDef, VisualDef, Shape, EffectDef } from '../core/types';
import { dmg } from '../bosses/kit';

type Move = 'hook' | 'shot' | 'charge' | 'mark' | 'pounce' | 'pool' | 'sweep' | 'call' | 'ring' | 'drain';
interface Fighter {
  id: string;
  name: string;
  move: Move;
  attack: string;
  forces: number;
  visual: VisualDef['archetype'];
  faction: string;
}
export const fighters: Fighter[] = [
  {
    id: 'mob.steppe.ringbreaker.reaver',
    name: 'Ringbreaker Reaver',
    move: 'hook',
    attack: 'Hamstring Hook',
    forces: 2,
    visual: 'humanoid',
    faction: 'ringbreaker',
  },
  {
    id: 'mob.steppe.cindershod.bowrider',
    name: 'Cindershod Bowrider',
    move: 'shot',
    attack: 'Parting Shot',
    forces: 2,
    visual: 'beast',
    faction: 'cindershod',
  },
  {
    id: 'mob.steppe.ringbreaker.frontcaller',
    name: 'Ringbreaker Frontcaller',
    move: 'mark',
    attack: 'Call the Front',
    forces: 3,
    visual: 'humanoid',
    faction: 'ringbreaker',
  },
  {
    id: 'mob.steppe.herd.jackal',
    name: 'Ash Jackal',
    move: 'pounce',
    attack: 'Jackal Pounce',
    forces: 1,
    visual: 'beast',
    faction: 'herd',
  },
  {
    id: 'mob.steppe.ringbreaker.torchrunner',
    name: 'Ringbreaker Torchrunner',
    move: 'pool',
    attack: 'Scatter Embers',
    forces: 1,
    visual: 'humanoid',
    faction: 'ringbreaker',
  },
  {
    id: 'mob.steppe.cindershod.outrider',
    name: 'Cindershod Outrider',
    move: 'charge',
    attack: 'Doubled Pass',
    forces: 6,
    visual: 'beast',
    faction: 'cindershod',
  },
  {
    id: 'mob.town.wickless.footpad',
    name: 'Wickless Footpad',
    move: 'pounce',
    attack: 'Smoke Step',
    forces: 2,
    visual: 'humanoid',
    faction: 'wickless',
  },
  {
    id: 'mob.town.wickless.snuffer',
    name: 'Wickless Snuffer',
    move: 'mark',
    attack: 'Douse',
    forces: 3,
    visual: 'humanoid',
    faction: 'wickless',
  },
  {
    id: 'mob.town.wickless.cutpurse',
    name: 'Cutpurse',
    move: 'pounce',
    attack: 'Snatch',
    forces: 1,
    visual: 'humanoid',
    faction: 'wickless',
  },
  {
    id: 'mob.town.wickless.bruiser',
    name: 'Vat-Yard Bruiser',
    move: 'pool',
    attack: 'Hot Tallow',
    forces: 6,
    visual: 'humanoid',
    faction: 'wickless',
  },
  {
    id: 'mob.town.watch.liveryman',
    name: 'Gilt Liveryman',
    move: 'sweep',
    attack: 'Shield Line',
    forces: 2,
    visual: 'humanoid',
    faction: 'watch',
  },
  {
    id: 'mob.town.watch.boltman',
    name: 'Gilt Boltman',
    move: 'shot',
    attack: 'Marked Bolt',
    forces: 2,
    visual: 'humanoid',
    faction: 'watch',
  },
  {
    id: 'mob.town.watch.linkboy',
    name: 'Link-Boy',
    move: 'call',
    attack: 'Raise the Link',
    forces: 3,
    visual: 'humanoid',
    faction: 'watch',
  },
  {
    id: 'mob.town.watch.bailiff',
    name: 'Gate-Bailiff',
    move: 'charge',
    attack: 'Toll-Bar Sweep',
    forces: 6,
    visual: 'humanoid',
    faction: 'watch',
  },
  {
    id: 'mob.crag.wildlife.ram',
    name: 'Scree Ram',
    move: 'charge',
    attack: 'Scree Rush',
    forces: 2,
    visual: 'beast',
    faction: 'wildlife',
  },
  {
    id: 'mob.crag.scarpkin.talon',
    name: 'Scarpkin Talon',
    move: 'shot',
    attack: 'Perch Javelin',
    forces: 2,
    visual: 'humanoid',
    faction: 'scarpkin',
  },
  {
    id: 'mob.crag.wildlife.shrike',
    name: 'Cliff Shrike',
    move: 'pounce',
    attack: 'Cliff Stoop',
    forces: 1,
    visual: 'floater',
    faction: 'wildlife',
  },
  {
    id: 'mob.crag.scarpkin.roostguard',
    name: 'Scarpkin Roost-Guard',
    move: 'sweep',
    attack: 'Wing Buffet',
    forces: 6,
    visual: 'humanoid',
    faction: 'scarpkin',
  },
  {
    id: 'mob.crag.elemental.gust',
    name: 'Gorge Gust',
    move: 'hook',
    attack: 'Gorge Pull',
    forces: 2,
    visual: 'floater',
    faction: 'elemental',
  },
  {
    id: 'mob.crag.elemental.screeling',
    name: 'Screeling',
    move: 'charge',
    attack: 'Stone Roll',
    forces: 1,
    visual: 'golem',
    faction: 'elemental',
  },
  {
    id: 'mob.crag.elemental.tor',
    name: 'Tor Elemental',
    move: 'ring',
    attack: 'Shelf Slam',
    forces: 6,
    visual: 'golem',
    faction: 'elemental',
  },
  {
    id: 'mob.crag.lingerers.wayworn',
    name: 'Wayworn Pilgrim',
    move: 'hook',
    attack: 'Pilgrim Grasp',
    forces: 2,
    visual: 'humanoid',
    faction: 'lingerers',
  },
  {
    id: 'mob.crag.bloodless.cupbearer',
    name: 'Pale Cupbearer',
    move: 'drain',
    attack: 'The Poured Cup',
    forces: 3,
    visual: 'humanoid',
    faction: 'bloodless',
  },
  {
    id: 'mob.crag.interred.penitent',
    name: 'Hollow Penitent',
    move: 'sweep',
    attack: 'Scourge',
    forces: 6,
    visual: 'humanoid',
    faction: 'interred',
  },
  {
    id: 'mob.crag.host.laud',
    name: 'Laud',
    move: 'charge',
    attack: 'Pale Thrust',
    forces: 2,
    visual: 'humanoid',
    faction: 'host',
  },
  {
    id: 'mob.crag.umbral.lapse',
    name: 'Lapse',
    move: 'pool',
    attack: 'Ink Brand',
    forces: 2,
    visual: 'humanoid',
    faction: 'umbral',
  },
  {
    id: 'mob.crag.weighers.weigher',
    name: 'Lesser Weigher',
    move: 'ring',
    attack: 'The Turning Face',
    forces: 6,
    visual: 'golem',
    faction: 'weighers',
  },
  {
    id: 'mob.town.wickless.dartsman',
    name: 'Eaves Dartsman',
    move: 'shot',
    attack: 'Perch Dart',
    forces: 2,
    visual: 'humanoid',
    faction: 'wickless',
  },
  {
    id: 'mob.town.tallymen.tallyman',
    name: 'Tallyman',
    move: 'mark',
    attack: 'Arrears',
    forces: 3,
    visual: 'humanoid',
    faction: 'tallymen',
  },
  {
    id: 'mob.crag.elemental.gustcaller',
    name: 'Scarpkin Gustcaller',
    move: 'mark',
    attack: 'Updraft',
    forces: 3,
    visual: 'humanoid',
    faction: 'scarpkin',
  },
  {
    id: 'mob.crag.elemental.sprite',
    name: 'Fallwater Sprite',
    move: 'mark',
    attack: 'Cloudburst',
    forces: 3,
    visual: 'floater',
    faction: 'elemental',
  },
  {
    id: 'mob.crag.vermin.rafterbat',
    name: 'Rafter Bat',
    move: 'pounce',
    attack: 'Rafter Swarm',
    forces: 1,
    visual: 'swarm',
    faction: 'vermin',
  },
];

const factionKinds: Partial<Record<string, NonNullable<EnemyDef['kind']>>> = {
  lingerers: 'undead', interred: 'undead', bloodless: 'undead', host: 'celestial', weighers: 'celestial',
  umbral: 'fiend', elemental: 'elemental', vermin: 'vermin', wildlife: 'beast', herd: 'beast',
};

const roles: Record<Move, NonNullable<EnemyDef['role']>> = {
  hook: 'frontliner', shot: 'shooter', charge: 'charger', mark: 'caster', pounce: 'skirmisher',
  pool: 'frontliner', sweep: 'brute', call: 'caller', ring: 'guardian', drain: 'caster',
};

const descriptions: Record<Move, string> = {
  hook: 'Hooks enemies in a short slowing arc.',
  shot: 'Shoots a bolt that stops at cover.',
  charge: 'Charges down the marked lane.',
  mark: 'Calls a strike on marked ground. Interrupt the cast or leave the circle.',
  pounce: 'Springs along the marked lane.',
  pool: 'Spills burning ground underfoot.',
  sweep: 'Sweeps enemies away in a broad cone.',
  call: 'Interrupt the call before it reaches the watch.',
  ring: 'A ring expands around the caster. Stand close or move away.',
  drain: 'Drains a marked target and restores nearby allies.',
};
export function roadAttack(id: string, name: string, move: Move, power: number, boss = false): AbilityDef {
  const ranged = ['mark', 'call', 'drain', 'shot'].includes(move);
  const shape: Shape =
    move === 'mark' || move === 'drain'
      ? { kind: 'circle', at: 'aim', radius: 3 }
      : move === 'ring'
        ? { kind: 'ring', inner: 3, outer: 9 }
        : move === 'charge' || move === 'shot' || move === 'pounce'
          ? { kind: 'line', length: move === 'shot' ? 22 : 12, width: move === 'shot' ? 1.4 : 3 }
          : { kind: 'cone', range: boss ? 7 : 4, arcDeg: move === 'sweep' ? 115 : 75 };
  const hit = dmg(shape, power, 'physical', move === 'sweep' ? { knockback: 2 } : {});
  let effects: EffectDef[] = [hit];
  if (move === 'shot')
    effects = [
      { type: 'projectile', range: 22, radius: 0.45, speed: 19, onHit: [dmg({ kind: 'target' }, power, 'physical')] },
    ];
  if (move === 'charge' || move === 'pounce')
    effects.push({
      type: 'dash',
      direction: 'aim',
      distance: move === 'charge' ? 12 : 5,
      duration: 0.45,
      through: true,
    });
  if (move === 'hook') effects.push({ type: 'status', shape, status: 'st.e.winded', duration: 1.5 });
  if (!boss && move === 'sweep') effects.push({
    type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 1.8 }, delay: 1.45, duration: 0,
    visual: 'shockwave', onTick: [dmg({ kind: 'target' }, power * .65, 'physical')],
  });
  if (move === 'pool')
    effects.push({
      type: 'zone',
      at: 'self',
      shape: { kind: 'circle', radius: 2.4 },
      delay: 1,
      duration: 6,
      interval: 1,
      visual: 'fire_pool',
      onTick: [dmg({ kind: 'target' }, 0.24, 'fire')],
    });
  if (move === 'drain')
    effects.push({ type: 'heal', shape: { kind: 'circle', radius: 7 }, affects: 'allies', amount: { power: 1.1 } });
  if (move === 'call') effects = [];
  return {
    id,
    name,
    description: descriptions[move],
    pattern:move==='shot'?'MP-003':move==='charge'?'MP-021':move==='drain'?'MP-092':undefined,
    feel: boss ? 'large' : 'medium',
    vfx: { release: move === 'shot' ? 'none' : 'slam' },
    cooldown: ranged ? 4 : 2.8,
    castTime: ['mark', 'call', 'drain'].includes(move) ? 2.5 : boss ? 1.3 : 0.85,
    recovery: 0.65,
    range: ranged ? 22 : shape.kind === 'line' ? shape.length : 7,
    targeting: move === 'mark' || move === 'drain' ? 'ground' : 'direction',
    telegraph: 'auto',
    tracking: false,
    interruptible: ['call', 'drain', 'mark'].includes(move),
    moveMult: move === 'shot' ? 0.5 : 0,
    tags: [ranged ? 'ranged' : 'melee'],
    effects,
  };
}
export function registerRoadFighters() {
  const jab: AbilityDef = {
    id: 'e.road.haftjab', name: 'Haft Jab', description: 'A short, dodgeable jab with the haft of the weapon.',
    ...abilityTiming('e.road.haftjab'), targeting: 'direction', tracking: true, tags: ['basic','melee'],
    effects: [dmg({ kind: 'cone', range: 3, arcDeg: 70 }, 1.05, 'physical')], vfx: abilityVisual('e.road.haftjab'), feel: 'small',
  };
  const abilities: AbilityDef[] = [jab];
  const enemies = fighters.map((f): EnemyDef => {
    const job = f.id.split('.').at(-1)!;
    const id = 'e.' + job + '.' + f.attack.toLowerCase().replace(/[^a-z]/g, '');
    const ranged = ['shot', 'mark', 'call', 'drain'].includes(f.move);
    const elite = f.forces === 6;
    const committed = ['charge', 'ring', 'sweep'].includes(f.move);
    const attack = roadAttack(id, f.attack, f.move, elite ? (committed ? 2.45 : 1.8) : 1);
    if (elite) {
      if (committed) attack.castTime = Math.max(1.2, attack.castTime);
      else attack.cooldown *= 0.8;
    }
    abilities.push(attack);
    const owned = [id];
    if (elite && f.move === 'charge') owned.push(jab.id);
    if (job === 'frontcaller') {
      const tailwind: AbilityDef = {
        id: 'e.frontcaller.tailwind',
        vfx: {cast:'charge_glow',anim:'cast_up',release:'rallyCall',impact:'none',color:0x8fc9c5},
        name: 'Tailwind',
        description: 'Interrupt the chant to keep the warband from quickening.',
        ...abilityTiming('e.frontcaller.tailwind'),
        targeting: 'ally',
        
        
        
        interruptible: true,
        effects: [
          {
            type: 'status',
            affects: 'allies',
            status: 'st.boss.quicken',
            duration: 5,
            shape: { kind: 'circle', radius: 6, at: 'target' },
          },
        ],
      };
      owned.push(tailwind.id);
      abilities.push(tailwind);
    }
    if (job === 'snuffer') {
      const bolt = roadAttack('e.snuffer.sootbolt', 'Soot Bolt', 'shot', 0.75);
      owned.push(bolt.id);
      abilities.push(bolt);
    }
    const air = f.faction === 'scarpkin' || f.faction === 'host';
    const skin =
      f.faction === 'lingerers'
        ? 0xaab8bc
        : f.faction === 'bloodless'
          ? 0xc2b1ad
          : f.faction === 'host'
            ? 0xcdc9b9
            : f.faction === 'umbral'
              ? 0x463b50
              : f.faction === 'watch'
                ? 0xbbb9a8
                : f.faction === 'wickless'
                  ? 0x45473c
                  : f.faction === 'cindershod'
                    ? 0x574236
                    : 0x807969;
    const kind = factionKinds[f.faction] ?? 'humanoid';
    const tier = f.forces === 6 ? 'elite' : f.forces === 1 ? 'minion' : 'normal';
    return {
      id: f.id,
      name: f.name,
      kind,
      faction: f.id.split('.')[1] + '.' + f.faction,
      role: f.visual === 'swarm' ? 'swarm' : roles[f.move],
      knockbackImmune: tier === 'elite',
      description: descriptions[f.move],
      tier,
      forces: f.forces,
      radius: tier === 'elite' ? 0.78 : 0.48,
      aggroRadius: 12,
      stats: {
        maxHp: tier === 'elite' ? 900 : tier === 'minion' ? 110 : 300,
        power: tier === 'elite' ? 55 : tier === 'normal' ? 30 : 26,
        armor: tier === 'elite' ? 0.2 : 0,
        moveSpeed: f.move === 'pounce' ? 6 : 4.2,
        poise: tier === 'elite' ? 220 : tier === 'normal' ? 45 : 25,
      },
      abilities: owned,
      brain: ranged ? 'ai.ranged' : f.move === 'pounce' ? 'ai.flanker' : 'ai.melee',
      // The second spell answers a completed primary cast. Ordinary attack selection reserves it.
      brainParams: { minRange: 12, maxRange: 17, ...(owned[1] && owned[1] !== jab.id ? { support: owned[1] } : {}) },
      tags: [kind, f.faction, f.move === 'call' ? 'caller' : ranged ? 'ranged' : 'melee'],
      visual: {
        archetype: f.visual,
        build: tier === 'elite' ? 'heavy' : 'medium',
        primary: skin,
        secondary: 0x86775b,
        weapon: ranged ? 'bow' : 'axe',
        extras: air ? ['wings'] : f.faction === 'cindershod' ? ['embers'] : f.faction === 'wickless' ? ['cloak'] : [],
      },
    };
  });
  registerAbilities(abilities);
  registerEnemies(enemies);
}
