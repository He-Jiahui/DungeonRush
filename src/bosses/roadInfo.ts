import type { EnemyDef } from '../core/types';
import type { roadAttack } from '../ai/roadRoster';
type Move = Parameters<typeof roadAttack>[2];
interface Encounter {
  kind: NonNullable<EnemyDef['kind']>;
  faction: string;
  id: string;
  name: string;
  title: string;
  intro: string;
  enrage: string;
  phases: [string, number, Move, string][];
  add: string;
  visual: EnemyDef['visual'];
}
export const roadBosses: Encounter[] = [
  {
    id: 'boss.cinderhorn',
    kind: 'beast',
    faction: 'steppe.herd',
    name: 'Cinderhorn, the Branded Bull',
    title: 'Lead Bull of the Branded Herd',
    intro: 'Branded, shod and driven mad, the lead bull lowers its iron horns.',
    enrage: 'The herd breaks loose.',
    phases: [
      ['The Drive', 1, 'charge', 'Branding Charge'],
      ['The Herd Answers', 0.5, 'sweep', 'Iron Horns'],
    ],
    add: 'mob.steppe.herd.jackal',
    visual: {
      archetype: 'beast',
      build: 'huge',
      scale: 2,
      primary: 0x563e32,
      secondary: 0x965b3a,
      headgear: 'horns',
      extras: ['embers'],
    },
  },
  {
    id: 'boss.unbridled',
    kind: 'humanoid',
    faction: 'steppe.cindershod',
    name: 'Orrun the Unbridled',
    title: 'First Hoof of the Cindershod',
    intro: 'No fence, no ring, no bridle. The grass was ours before your stones stood on it.',
    enrage: 'The last ring falls.',
    phases: [
      ['The Circling', 1, 'shot', 'Ring Volley'],
      ['Breaking the Ring', 0.7, 'charge', 'Falling Pier'],
      ['Unbridled', 0.35, 'charge', 'Burning Pass'],
    ],
    add: 'mob.steppe.ringbreaker.reaver',
    visual: {
      archetype: 'beast',
      build: 'huge',
      scale: 2,
      primary: 0x443529,
      secondary: 0xab7554,
      weapon: 'bow',
      extras: ['embers', 'pauldrons'],
    },
  },
  {
    id: 'boss.wickless',
    kind: 'humanoid',
    faction: 'town.wickless',
    name: 'The Wickless Queen',
    title: 'Mistress of the Unlit Wards',
    intro: 'Lamps out, my loves. What you cannot see, you never owned.',
    enrage: 'Every wick goes dark.',
    phases: [
      ['Lamps Out', 1, 'mark', 'Douse the Lamps'],
      ['The Vats', 0.5, 'pool', 'Tip the Vat'],
    ],
    add: 'mob.town.wickless.cutpurse',
    visual: {
      archetype: 'humanoid',
      build: 'huge',
      scale: 1.9,
      primary: 6641478,
      secondary: 12037268,
      headgear: 'crown',
      extras: ['cloak'],
    },
  },
  {
    id: 'boss.burgrave',
    kind: 'humanoid',
    faction: 'town.watch',
    name: 'Burgrave Anselm Vasse',
    title: 'Lord of the Toll',
    intro: 'Everything that passes my gate is weighed. You have come up short.',
    enrage: 'The hoard is spent. So are you.',
    phases: [
      ['The Audit', 1, 'charge', 'Ledger Thrust'],
      ['The Wickless Hour', 0.65, 'mark', 'The Night Levy'],
      ['Breaking the Hoard', 0.3, 'ring', 'Break a Seal'],
    ],
    add: 'mob.town.wickless.footpad',
    visual: {
      archetype: 'humanoid',
      build: 'huge',
      scale: 1.9,
      primary: 6641478,
      secondary: 12037268,
      headgear: 'crown',
      extras: ['cloak'],
    },
  },
  {
    id: 'boss.hosteller',
    kind: 'undead',
    faction: 'crag.bloodless',
    name: 'The Pale Hosteller',
    title: 'Keeper of the Pilgrims\u2019 Table',
    intro: 'A place is laid for you. Sit. I have fed pilgrims here a very long time.',
    enrage: 'The last guest is served.',
    phases: [
      ['Guest-Right', 1, 'drain', 'The Guest\u2019s Share'],
      ['The Empty Table', 0.5, 'pounce', 'Hollow Stride'],
    ],
    add: 'mob.crag.bloodless.cupbearer',
    visual: {
      archetype: 'humanoid',
      build: 'huge',
      scale: 1.9,
      primary: 6641478,
      secondary: 12037268,
      headgear: 'crown',
      extras: ['cloak'],
    },
  },
  {
    id: 'boss.halflit',
    kind: 'celestial',
    faction: 'crag.weighers',
    name: 'Meridane the Half-Lit',
    title: 'Weigher of the Scale Gate',
    intro: 'One wing would let you pass. The other would not. Stand still while I decide.',
    enrage: 'The scale has tipped.',
    phases: [
      ['The Pale Wing', 1, 'charge', 'Chalk Lance'],
      ['The Dark Wing', 0.66, 'pool', 'Burning Brand'],
      ['Of Two Minds', 0.33, 'ring', 'The Weighing'],
    ],
    add: 'mob.crag.host.laud',
    visual: {
      archetype: 'humanoid',
      build: 'huge',
      scale: 1.9,
      primary: 6641478,
      secondary: 12037268,
      headgear: 'crown',
      extras: ['wings'],
    },
  },
];
