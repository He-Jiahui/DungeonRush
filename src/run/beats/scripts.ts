import {bindRows} from '../../objects/gameplayData';
import { getBlueprint } from '../dungeons';
import { greyWolfScripts } from '../dungeons/greywolf';
import type { DungeonBeatScript, SlotType, BeatBlueprint } from './types';
import { slots } from './types';
import { jobKey, keystones } from '../keystones';
import { fixtureSites } from '../fixtureSites';
import type { LabelKey as MsgKey } from '../../i18n/types';
type Row = [string, SlotType, [number, number][], number[], BeatBlueprint['pocket']?];
function scene(dungeonId: string, key: string, spendAtBoss: string, rows: Row[]): DungeonBeatScript {
  return {
    dungeonId,
    thread: { id: key, label: `beat.${key}.thread` as MsgKey, tokenMax: 4, spendAtBoss },
    beats: rows.map(([room, type, points, budgets, pocket], i) => {
      const id = `idg.${key}.${i + 1}`;
      const bp = getBlueprint(dungeonId),
        arena = bp.arenas.find((a) => a.room === room),
        packs = bp.packs.filter((p) => p.room === room && !p.optional);
      const bodies = budgets.reduce((total, _, j) => {
        const table = arena ? (arena.waves[j]?.table ?? arena.table) : packs[j].table;
        return total + (type === 'quell' && j < 4 ? 1 : Math.min(7, bp.tables[table].maxCount));
      }, 0);
      return {
        id,
        room,
        type:i===1?'recover':type,
        slot: slots[i],
        title:i===1?`key.${keystones[dungeonId].task}` as MsgKey:`beat.${id}.title` as MsgKey,
        instruction:i===1?jobKey(dungeonId):`beat.${id}.job` as MsgKey,
        keystone:i===1?keystones[dungeonId].task:undefined,
        params: { points:i===1 ? fixtureSites[dungeonId].map(site=>site.pos) : points.map(([x, z]) => ({ x, z })), budgets },
        budget: { bodies, forces: budgets.reduce((a, b) => a + b, 0) },
        pocket,
      };
    }),
  };
}
const sourceScripts: DungeonBeatScript[] = [
  ...greyWolfScripts,
  scene('dg.emberfall', 'ember', 'Dark forge-mouths', [
    [
      'yard',
      'pledge',
      [
        [23.5, 14.0],
        [32.5, 14.0],
      ],
      [],
    ],
    ['causeway', 'gauntlet', [[28.0, 58.5]], [7, 8], { kind: 'scout', id: 'tally-slate' }],
    [
      'bellows',
      'sabotage',
      [
        [21.0, 70.0],
        [21.0, 82.0],
        [35.0, 82.0],
      ],
      [7, 8, 8],
    ],
    [
      'gallery',
      'hunt',
      [
        [47.0, 86.0],
        [62.0, 86.0],
      ],
      [8, 11, 11],
      { kind: 'tool', id: 'pour-hook' },
    ],
    [
      'kiln',
      'miniboss',
      [
        [93.5, 69.5],
        [108.5, 69.5],
        [93.5, 84.5],
        [108.5, 84.5],
      ],
      [],
    ],
    [
      'crucible',
      'lure',
      [
        [95.0, 106.0],
        [107.0, 106.0],
        [101.0, 112.0],
      ],
      [5, 6, 6, 7, 7, 7],
    ],
    ['stair', 'reckoning', [], []],
    [
      'throne',
      'boss',
      [
        [38.0, 96.0],
        [58.0, 96.0],
        [38.0, 116.0],
        [58.0, 116.0],
      ],
      [],
    ],
  ]),
  scene('dg.reliquary', 'reliq', 'Bells on the sanctum columns', [
    ['narthex', 'lesson', [[12.0, 16.0]], []],
    [
      'nave',
      'toll',
      [
        [28.0, 13.0],
        [37.0, 19.0],
        [46.0, 13.0],
        [55.0, 19.0],
      ],
      [7, 8],
      { kind: 'scout', id: 'mural' },
    ],
    ['baptistry', 'hold', [[80.0, 16.0]], [6, 8, 9]],
    [
      'ossuary',
      'carry',
      [
        [80.0, 35.0],
        [80.0, 72.0],
      ],
      [8, 11, 11],
      { kind: 'tool', id: 'clapper' },
    ],
    ['cistern', 'miniboss', [[80.0, 79.0]], []],
    [
      'choir',
      'quell',
      [
        [61.62, 93.4],
        [46.6, 99.62],
        [40.38, 84.6],
        [55.4, 78.38],
      ],
      [3, 3, 3, 3, 7, 9, 10],
    ],
    [
      'weeping',
      'pledge',
      [
        [49.0, 66.0],
        [53.0, 66.0],
      ],
      [],
    ],
    [
      'sanctum',
      'boss',
      [
        [43.0, 50.0],
        [59.0, 50.0],
        [43.0, 34.0],
        [59.0, 34.0],
      ],
      [],
    ],
  ]),
  scene('dg.moonwake', 'moon', 'Fixed pools of moonlight', [
    ['gate', 'lesson', [[112.0, 49.0]], []],
    ['bailey', 'pull', [], [8, 9, 11], { kind: 'tool', id: 'ewer' }],
    [
      'garth',
      'feed',
      [
        [104.0, 148.0],
        [116.0, 148.0],
        [132.0, 148.0],
        [144.0, 148.0],
        [102.0, 132.0],
      ],
      [6, 8, 10],
    ],
    [
      'scriptorium',
      'rescue',
      [
        [62.0, 126.0],
        [50.0, 132.0],
        [36.0, 131.0],
      ],
      [9, 12, 12],
      { kind: 'ally', id: 'taper' },
    ],
    ['belfry', 'miniboss', [[41.0, 83.5]], []],
    [
      'rampart',
      'kindle',
      [
        [84.5, 102.0],
        [84.5, 80.0],
        [84.5, 64.0],
        [50.0, 74.0],
      ],
      [7, 9, 10, 12],
    ],
    [
      'ascent',
      'pledge',
      [
        [68.5, 44],
        [81.5, 44],
      ],
      [],
    ],
    [
      'nave',
      'boss',
      [
        [44.0, 21.0],
        [44.0, 51.0],
        [28.0, 21.0],
        [28.0, 51.0],
      ],
      [],
    ],
  ]),
  scene('dg.steppe', 'steppe', 'Braces for the piers', [
    [
      'camp',
      'pledge',
      [
        [36.0, 30.0],
        [52.0, 30.0],
      ],
      [],
    ],
    [
      'longgrass',
      'chase',
      [
        [38.0, 72.0],
        [74.0, 62.0],
        [66.0, 90.0],
      ],
      [8, 9, 11],
      { kind: 'tool', id: 'prop-timber' },
    ],
    [
      'leaning',
      'defend',
      [
        [128.0, 90.0],
        [141.9, 82.0],
        [141.9, 66.0],
        [128.0, 58.0],
        [114.1, 66.0],
        [114.1, 82.0],
      ],
      [6, 8, 10],
    ],
    [
      'ford',
      'lure',
      [
        [178.0, 58.0],
        [178.0, 74.0],
        [178.0, 90.0],
        [200.0, 58.0],
        [200.0, 74.0],
        [200.0, 90.0],
        [176.0, 48.0],
        [202.0, 48.0],
      ],
      [9, 12, 12],
      { kind: 'ally', id: 'herd-caller' },
    ],
    [
      'branding',
      'miniboss',
      [
        [214.0, 126.0],
        [203.0, 150.0],
        [225.0, 150.0],
      ],
      [],
    ],
    [
      'rise',
      'surge',
      [
        [112.0, 132.0],
        [150.0, 136.0],
        [130.0, 146.0],
        [130.0, 112.0],
      ],
      [7, 9, 10, 12],
    ],
    ['stonerow', 'reckoning', [], []],
    ['greatring', 'boss', [], []],
  ]),
  scene('dg.tallowgate', 'tallow', 'Lit hall pillars', [
    ['tollyard', 'lesson', [[106.0, 18.0]], []],
    [
      'chandlers',
      'slip',
      [
        [128.0, 64.0],
        [155.0, 71.0],
        [118.0, 64.0],
        [138.0, 64.0],
      ],
      [8, 9, 11],
      { kind: 'tool', id: 'dark-lantern' },
    ],
    [
      'assay',
      'weigh',
      [
        [138.0, 100.0],
        [138.0, 101.0],
        [138.0, 99.0],
        [172.0, 100.0],
        [172.0, 101.0],
        [172.0, 99.0],
        [158.5, 106.0],
      ],
      [6, 8, 10],
    ],
    [
      'snuffed',
      'kindle',
      [
        [112.0, 98.0],
        [98.0, 109.0],
        [72.0, 107.0],
        [72.0, 134.0],
      ],
      [9, 12, 12],
      { kind: 'ally', id: 'delvers' },
    ],
    [
      'dousing',
      'miniboss',
      [
        [83.0, 161.0],
        [108.0, 161.0],
        [83.0, 179.0],
        [108.0, 179.0],
      ],
      [],
    ],
    [
      'watchgate',
      'seize',
      [
        [157.0, 160.5],
        [179.0, 160.5],
        [155, 143],
      ],
      [7, 9, 10, 12],
    ],
    [
      'giltstair',
      'pledge',
      [
        [165.0, 180.0],
        [171.0, 180.0],
      ],
      [],
    ],
    [
      'counting',
      'boss',
      [
        [152.0, 199.0],
        [184.0, 199.0],
        [152.0, 223.0],
        [184.0, 223.0],
      ],
      [],
    ],
  ]),
  scene('dg.crags', 'crags', 'Charges at the Weighing', [
    [
      'roadfoot',
      'pledge',
      [
        [39.0, 11.0],
        [61.0, 11.0],
      ],
      [],
    ],
    [
      'meadows',
      'carry',
      [
        [50.0, 38.0],
        [84.0, 50.0],
        [48.0, 88.0],
        [88.0, 114.0],
      ],
      [8, 9, 11],
      { kind: 'scout', id: 'way-mark' },
    ],
    [
      'veilwater',
      'cleanse',
      [
        [144.0, 104.0],
        [120.0, 112.0],
        [132.0, 126.0],
      ],
      [6, 8, 10],
    ],
    ['cloisters', 'escort', [[184.0, 116.0]], [9, 12, 12], { kind: 'boon', id: 'tally-of-names' }],
    [
      'guesthall',
      'miniboss',
      [
        [116.0, 152.0],
        [136.0, 152.0],
        [116.0, 168.0],
        [136.0, 168.0],
      ],
      [],
    ],
    ['weighing', 'weigh', [[56.0, 146.0]], [7, 9, 10, 12]],
    ['lastflight', 'reckoning', [], []],
    ['scalegate', 'boss', [[100.0, 200.0]], []],
  ]),
];
export const scripts=bindRows('route',sourceScripts,s=>s.dungeonId);
export function scriptFor(id: string) {
  const s = scripts.find((s) => s.dungeonId === id);
  if (!s) throw Error(`Missing dungeon script: ${id}`);
  return s;
}
export function shapeFor(id: string) {
  const { beats, thread } = scriptFor(id);
  return {
    shape: beats.map(({ room, type, title }) => ({ room, type, title })),
    thread: { id: thread.id, label: thread.label },
  };
}
