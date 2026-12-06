/**
 * The Drowned Reliquary — a flooded, rounded crypt. Route: Flooded Narthex → Nave of Hollow Bells (2 packs, seeded
 * apses) → Baptistry Well (3-wave round arena) → Ossuary Aisles (3 packs, seeded side chapel) → Abbot's Cistern
 * (mini-boss) → Drowned Choir (4-wave round arena) → Weeping Stair (rest beat) → Sanctum of Still Water (final boss).
 * Geometry is in cell coordinates (1 cell = 1 m, origin (0, 0)).
 */
import type { Rng, ThemeDef, Vec2 } from '../../core/types';
import { doorId, type Blueprint } from '../blueprint';
import type { LayoutCanvas } from '../canvas';
import { jitter, litProp, pickSome, ring, scatter } from './dress';

const THEME: ThemeDef = {
  id: 'theme.reliquary',
  name: 'Flooded Crypt',
  floor: 0x1c2a2e,
  wall: 0x2a3a41,
  trim: 0x4a6e78,
  accent: 0x5fe0d8,
  fog: 0x0a1a20,
  fogDensity: 0.026,
  ambient: 0x24363e,
  key: 0x9fd8ff,
  glow: 0x3fd0ff,
  wallHeight: 5,
  particles: 'drips',
};

const TIDE = 0x4fd6e0;
const PALE = 0x8fc8ff;
const VIOLET = 0x9a7cff;

const SPAWN: Vec2 = { x: 10, z: 16 };
/** apse niches along the nave: semicircles carved on the wall line */
const APSES = [
  { c: { x: 30, z: 20 }, at: { x: 30, z: 22.5 } },
  { c: { x: 44, z: 20 }, at: { x: 44, z: 22.5 } },
  { c: { x: 57, z: 20 }, at: { x: 57, z: 22.5 } },
  { c: { x: 37, z: 12 }, at: { x: 37, z: 9.5 } },
  { c: { x: 51, z: 12 }, at: { x: 51, z: 9.5 } },
];
const CHAPELS = [
  { c: { x: 96, z: 46 }, at: { x: 97, z: 46 } },
  { c: { x: 96, z: 61 }, at: { x: 97, z: 61 } },
];

function column(c: LayoutCanvas, p: Vec2): boolean {
  return c.prop('pillar', p, 0, 1, 0.9);
}
function statue(c: LayoutCanvas, p: Vec2, yaw: number): boolean {
  return c.prop('statue', p, yaw, 1.1, 0.8);
}
function crystal(c: LayoutCanvas, p: Vec2, color = VIOLET, solid = true): boolean {
  return litProp(c, 'crystal', p, color, { solidRadius: solid ? 0.5 : 0, height: 1.2, intensity: 1.8, radius: 8 });
}
function lantern(c: LayoutCanvas, p: Vec2, color = TIDE): void {
  c.light(p, 3.4, color, 1.5, 9);
}

function carve(c: LayoutCanvas, rng: Rng): void {
  // ── Flooded Narthex (start): round entry hall ──
  c.room('narthex', 'start', 'Flooded Narthex', { x: 12, z: 16 }, SPAWN);
  c.circle(12, 16, 8);

  // ── Nave of Hollow Bells: 8 m nave; one or two seeded apses hold optional packs ──
  c.room('nave', 'corridor', 'Nave of Hollow Bells', { x: 42, z: 16 }, { x: 21.5, z: 16 });
  c.rect(19, 12, 64, 20);
  const apses = pickSome(rng, APSES, rng.int(1, 2));
  for (const a of apses) c.circle(a.c.x, a.c.z, 4.5);
  c.door(doorId('nave', 'baptistry'), 'arena', 64, 13, 67, 19, true);

  // ── Baptistry Well: round 26 m arena ──
  const well = { x: 80, z: 16 };
  c.room('baptistry', 'arena', 'Baptistry Well', well, { x: 69.5, z: 16 }, [
    { x: 90, z: 16 }, { x: 85, z: 24.7 }, { x: 85, z: 7.3 }, { x: 80, z: 26 }, { x: 80, z: 6 },
  ]);
  c.circle(well.x, well.z, 13);
  c.door(doorId('baptistry', 'ossuary'), 'gate', 77, 29, 83, 32, false);

  // ── Ossuary Aisles: rounded columned hall; a seeded side chapel holds an optional pack ──
  c.room('ossuary', 'pack', 'Ossuary Aisles', { x: 80, z: 53 }, { x: 80, z: 33.5 });
  c.roundedRect(69, 32, 91, 74, 6);
  const chapel = rng.pick(CHAPELS);
  c.circle(chapel.c.x, chapel.c.z, 5);
  c.door(doorId('ossuary', 'cistern'), 'gate', 77, 74, 83, 77, false);

  // ── Abbot's Cistern: round 24 m mini-boss chamber ──
  const cistern = { x: 80, z: 89 };
  c.room('cistern', 'miniboss', "Abbot's Cistern", cistern, { x: 80, z: 78.5 }, [{ x: 70, z: 89 }, { x: 90, z: 89 }, { x: 80, z: 99 }]);
  c.circle(cistern.x, cistern.z, 12);
  c.door(doorId('cistern', 'choir'), 'gate', 65, 86, 68, 92, false);

  // ── Drowned Choir: round 28 m arena, entered from the east ──
  const choir = { x: 51, z: 89 };
  c.room('choir', 'arena', 'Drowned Choir', choir, { x: 62.5, z: 89 }, [
    { x: 40, z: 89 }, { x: 43.2, z: 96.8 }, { x: 51, z: 100 }, { x: 43.2, z: 81.2 }, { x: 58.8, z: 96.8 },
  ]);
  c.circle(choir.x, choir.z, 14);
  c.door(doorId('choir', 'weeping'), 'gate', 48, 72, 54, 75, false);

  // ── Weeping Stair: quiet approach (rest beat before the climax) ──
  c.room('weeping', 'corridor', 'Weeping Stair', { x: 51, z: 66 }, { x: 51, z: 70.5 });
  c.rect(47, 60, 55, 72);
  c.door(doorId('weeping', 'sanctum'), 'boss', 48, 57, 54, 60, false);

  // ── Sanctum of Still Water: 30 m round boss floor, four columns near the rim ──
  const sanctum = { x: 51, z: 42 };
  c.room('sanctum', 'boss', 'Sanctum of Still Water', sanctum, { x: 51, z: 54.5 }, [
    { x: 39, z: 42 }, { x: 63, z: 42 }, { x: 51, z: 30 },
  ]);
  c.circle(sanctum.x, sanctum.z, 15);

  dress(c, rng, { well, cistern, choir, sanctum, apses: apses.map((a) => a.at), chapel: chapel.at });
}

function dress(
  c: LayoutCanvas, rng: Rng,
  k: { well: Vec2; cistern: Vec2; choir: Vec2; sanctum: Vec2; apses: Vec2[]; chapel: Vec2 },
): void {
  // narthex: a ring of statues facing the centre, crystals for light
  for (const p of ring({ x: 12, z: 16 }, 5, 4, Math.PI / 4)) statue(c, p, Math.atan2(12 - p.x, 16 - p.z));
  crystal(c, { x: 12, z: 22 }, PALE, false);
  crystal(c, { x: 12, z: 10 }, PALE, false);
  lantern(c, { x: 5, z: 16 });

  // nave: hanging lanterns, bones and rubble, a crystal glowing in each apse
  for (let i = 0; i < 5; i++) lantern(c, { x: 24 + i * 8, z: i % 2 ? 19 : 13 }, i % 2 ? PALE : TIDE);
  for (let x = 26; x < 62; x += 9) c.prop(rng.chance(0.5) ? 'bones' : 'rubble', jitter({ x, z: 16 }, rng, 2.5), rng.range(0, Math.PI), 1, 0);
  for (const a of k.apses) crystal(c, { x: a.x, z: a.z > 16 ? a.z + 1.2 : a.z - 1.2 }, VIOLET, false);

  // baptistry well: seeded ring of columns around an open font
  const cols = rng.int(4, 6);
  scatter(rng, ring(k.well, 7, 6, Math.PI / 6), cols, (p) => column(c, p));
  for (const p of ring(k.well, 11.5, 6)) lantern(c, p, TIDE);
  c.prop('altar', k.well, 0, 1.2, 0);

  // ossuary aisles: two colonnades, statues between them, a lit chapel
  [40, 48, 58, 66].forEach((z, i) => {
    column(c, { x: 73, z });
    column(c, { x: 87, z });
    lantern(c, { x: i % 2 ? 89 : 71, z: z + 3 }, z < 56 ? TIDE : PALE);
  });
  scatter(rng, [{ x: 80, z: 47 }, { x: 80, z: 61 }, { x: 74, z: 53 }, { x: 86, z: 53 }], 2, (p, r) => statue(c, p, r.pick([0, Math.PI])));
  for (let z = 36; z < 72; z += 7) c.prop('bones', jitter({ x: rng.chance(0.5) ? 71 : 89, z }, rng, 0.6), rng.range(0, Math.PI), 1, 0);
  crystal(c, { x: k.chapel.x + 2, z: k.chapel.z }, VIOLET, false);
  lantern(c, k.chapel, VIOLET);

  // abbot's cistern: four statues on the diagonals, open centre for the mini-boss
  for (const p of ring(k.cistern, 8.5, 4, Math.PI / 4)) statue(c, p, Math.atan2(k.cistern.x - p.x, k.cistern.z - p.z));
  for (const p of ring(k.cistern, 10.5, 6)) lantern(c, p, PALE);

  // drowned choir: a broken ring of columns (seeded), crystals glowing near the rim
  scatter(rng, ring(k.choir, 7.5, 8, Math.PI / 8), rng.int(4, 6), (p) => column(c, p));
  scatter(rng, ring(k.choir, 10.5, 8), 4, (p) => crystal(c, p, rng.chance(0.5) ? VIOLET : TIDE, true));
  for (const p of ring(k.choir, 12.5, 6, Math.PI / 6)) lantern(c, p, TIDE);

  // weeping stair: dripping lanterns and bones
  lantern(c, { x: 48, z: 66 }, PALE);
  lantern(c, { x: 54, z: 63 }, TIDE);
  c.prop('bones', { x: 52.5, z: 68 }, 0.4, 1, 0);

  // sanctum: four columns near the rim, eight crystal lights around the still pool
  for (const p of [{ x: 43, z: 34 }, { x: 59, z: 34 }, { x: 43, z: 50 }, { x: 59, z: 50 }]) column(c, p);
  for (const p of ring(k.sanctum, 12.8, 8, Math.PI / 8)) crystal(c, p, TIDE, false);
  lantern(c, k.sanctum, PALE);
}

export const RELIQUARY: Blueprint = {
  info: {
    id: 'dg.reliquary',
    name: 'The Drowned Reliquary',
    blurb: 'A crypt the sea reclaimed. Its choir still sings under the water, and the one who stilled the tide waits in the sanctum.',
    theme: THEME,
    parTime: 540,
    bossName: 'Ysolde of the Still Water',
    minibossName: 'The Silt Abbot',
    roomCount: 8,
  },
  rooms: [
    { id: 'narthex', kind: 'start', name: 'Flooded Narthex', expectedClear: 0 },
    { id: 'nave', kind: 'corridor', name: 'Nave of Hollow Bells', expectedClear: 35 },
    { id: 'baptistry', kind: 'arena', name: 'Baptistry Well', expectedClear: 60 },
    { id: 'ossuary', kind: 'pack', name: 'Ossuary Aisles', expectedClear: 65 },
    { id: 'cistern', kind: 'miniboss', name: "Abbot's Cistern", expectedClear: 55 },
    { id: 'choir', kind: 'arena', name: 'Drowned Choir', expectedClear: 85 },
    { id: 'weeping', kind: 'corridor', name: 'Weeping Stair', expectedClear: 0 },
    { id: 'sanctum', kind: 'boss', name: 'Sanctum of Still Water', expectedClear: 175 },
  ],
  cols: 104,
  rows: 106,
  spawn: SPAWN,
  spawnYaw: Math.PI / 2,
  carve,
  tables: {
    'tide.pack': {
      entries: [
        { id: 'mob.tide.husk', cost: 2, weight: 5 },
        { id: 'mob.tide.spitter', cost: 2, weight: 3, max: 2 },
        { id: 'mob.tide.chanter', cost: 3, weight: 2, max: 1 },
        { id: 'mob.tide.leech', cost: 1, weight: 1, max: 2, group: 2 },
        { id: 'mob.tide.wisp', cost: 1, weight: 1, max: 2 },
      ],
      elite: { id: 'mob.tide.sentinel', cost: 6 },
      maxCount: 7,
    },
    'tide.wave': {
      entries: [
        { id: 'mob.tide.husk', cost: 2, weight: 4 },
        { id: 'mob.tide.spitter', cost: 2, weight: 3, max: 3 },
        { id: 'mob.tide.chanter', cost: 3, weight: 2, max: 2 },
        { id: 'mob.tide.leech', cost: 1, weight: 1.5, max: 4, group: 2 },
        { id: 'mob.tide.wisp', cost: 1, weight: 1.5, max: 2 },
      ],
      elite: { id: 'mob.tide.sentinel', cost: 6 },
      maxCount: 7,
    },
  },
  packs: [
    { room: 'nave', at: { x: 34, z: 16 }, budget: 7, table: 'tide.pack' },
    { room: 'nave', at: { x: 52, z: 16 }, budget: 8, table: 'tide.pack' },
    ...APSES.map((a) => ({ room: 'nave', at: a.at, budget: 5, table: 'tide.pack', optional: true, needsFloorAt: a.at })),
    { room: 'ossuary', at: { x: 78, z: 40 }, budget: 8, table: 'tide.pack' },
    { room: 'ossuary', at: { x: 82, z: 54 }, budget: 11, table: 'tide.pack', elite: true },
    { room: 'ossuary', at: { x: 78, z: 68 }, budget: 11, table: 'tide.pack', elite: true },
    ...CHAPELS.map((ch) => ({ room: 'ossuary', at: ch.at, budget: 7, table: 'tide.pack', optional: true, needsFloorAt: ch.at })),
  ],
  arenas: [
    { room: 'baptistry', table: 'tide.wave', waves: [{ budget: 6 }, { budget: 8 }, { budget: 9 }] },
    { room: 'choir', table: 'tide.wave', waves: [{ budget: 7 }, { budget: 9 }, { budget: 10 }, { budget: 12, elite: true }] },
  ],
  bosses: [
    { room: 'cistern', enemyId: 'boss.abbot', final: false },
    { room: 'sanctum', enemyId: 'boss.ysolde', final: true },
  ],
  beats: [
    { room: 'narthex', type: 'teach', intensity: 0.1 },
    { room: 'nave', type: 'combat', intensity: 0.4 },
    { room: 'baptistry', type: 'combat', intensity: 0.7 },
    { room: 'ossuary', type: 'combat', intensity: 0.55 },
    { room: 'cistern', type: 'combat', intensity: 0.8 },
    { room: 'choir', type: 'combat', intensity: 0.85 },
    { room: 'weeping', type: 'rest', intensity: 0.15 },
    { room: 'sanctum', type: 'climax', intensity: 1 },
  ],
};
