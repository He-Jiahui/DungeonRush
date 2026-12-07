/**
 * Moonwake Citadel — a fallen mountain abbey-fortress, roofless under a moonlit sky. An instance laid out in wings
 * around one great courtyard rather than a chain of halls:
 *
 *   Outer Ward    Pilgrim's Landing (terrace, -3 m) → stair → The Lower Bailey (70 × 52 m courtyard, colossus, seeded
 *                 garden bays) → grand stair north
 *   The Cloister  Moonwell Garth (+3 m arcaded garden, 3-wave arena; its balustrade overlooks the bailey)
 *   West Wing     The Hushed Scriptorium (library hall, +6 m mezzanine gallery, seeded reading room) → south to
 *                 Belfry Court (round court, fallen bell, mini-boss)
 *   The Ramparts  Stormwatch Rampart (+6 m battlement and bastion, 4-wave arena) — runs along the bailey's west wall, so
 *                 the route loops back over the courtyard it started in
 *   High Sanctum  The Vigil Stair (16 m processional stair to +10 m, rest beat) → The Moonlit Nave (final boss, apse dais
 *                 and great window)
 *
 * Geometry is in cell coordinates (1 cell = 1 m, origin (0, 0)); +Z is north. Elevation is visual only (the sim is
 * planar): level changes are ramps of at most MAX_FLOOR_STEP per cell or are split by ledges (parapets, balustrades).
 * The seed varies dressing, which garden bays / reading room exist, and nothing on the critical path.
 */
import type { Rng, ThemeDef, Vec2 } from '../../core/types';
import { doorId, type Blueprint, type PackSpec } from '../blueprint';
import type { LayoutCanvas } from '../canvas';
import { jitter, pickSome, ring, scatter } from './dress';

const THEME: ThemeDef = {
  id: 'theme.moonwake',
  name: 'Moonlit Citadel',
  floor: 0x8a857b,
  wall: 0xb3ab9c,
  trim: 0x4c9686,
  accent: 0xa8e6ff,
  fog: 0x121a2e,
  fogDensity: 0.011,
  ambient: 0x3b4664,
  key: 0xc6d6ff,
  glow: 0x76e4d8,
  wallHeight: 9,
  particles: 'motes',
  style: 'citadel',
  sky: { zenith: 0x060b1e, horizon: 0x2a3c62, orb: 0xeef3ff, stars: true },
  ledgeHeight: 1.1,
};

/** warm lantern light: the contrast to the cold moonlit stone */
const AMBER = 0xffb25e;
/** moon-silver and teal magic glow */
const SILVER = 0xbcd4ff;
const TEAL = 0x6fe0d2;

/** floor heights (m) */
const H = { gate: -3, bailey: 0, garth: 3, scriptorium: 3, mezzanine: 6, belfry: 3, rampart: 6, sanctum: 10, dais: 11.5 } as const;

const SPAWN: Vec2 = { x: 124, z: 36 };

/** seeded garden bays off the bailey's east wall: one or both exist, each holds an optional pack */
const BAYS = [
  { x0: 158, z0: 68, x1: 172, z1: 82, at: { x: 165, z: 75 } },
  { x0: 158, z0: 92, x1: 172, z1: 106, at: { x: 165, z: 99 } },
];
/** the scriptorium's reading room sits at one of two places along its west end (optional pack) */
const READING = [
  { x0: 18, z0: 120, x1: 32, z1: 134, at: { x: 25, z: 127 } },
  { x0: 18, z0: 132, x1: 32, z1: 146, at: { x: 25, z: 139 } },
];

/** pack anchors (also kept clear of props: trash fights happen in open floor) */
const PACKS = {
  baileyWest: { x: 104, z: 78 },
  baileyEast: { x: 144, z: 76 },
  baileyNorth: { x: 146, z: 99 },
  scrEast: { x: 70, z: 131 },
  scrSouth: { x: 52, z: 125 },
  scrWest: { x: 44, z: 139 },
};
/** clear radius kept around every pack anchor */
const ANCHOR_CLEAR = 6.6;

function lamp(c: LayoutCanvas, p: Vec2, color = AMBER, height = 3.2): void {
  if (c.prop('lamp', p, 0, 1, 0)) c.light(p, height, color, 1.7, 11, true);
}
function moonlight(c: LayoutCanvas, p: Vec2, color = SILVER, height = 6, radius = 16): void {
  c.light(p, height, color, 1.3, radius);
}
/** centres (x) of the garth's north arcade arches */
const GARTH_ARCHES = [104, 116, 132, 144];
/** pier radius of every arch: the view draws 1 m piers centred span / 2 + 0.5 off the arch centre, so they are solid */
export const ARCH_PIER = 0.5;

/** an arch with solid piers; a blueprint arch that does not fit is a layout bug, not optional dressing */
function arch(c: LayoutCanvas, p: Vec2, yaw: number, span: number, scale: number): void {
  if (!c.arch(p, yaw, span, scale, ARCH_PIER)) throw new Error('moonwake arch at ' + p.x + ',' + p.z + ' does not fit');
}
function column(c: LayoutCanvas, p: Vec2, scale = 1): boolean {
  return c.place('column', p, 0, scale);
}

function carve(c: LayoutCanvas, rng: Rng): void {
  for (const p of Object.values(PACKS)) c.keepOutCircle(p, ANCHOR_CLEAR);

  // ── Pilgrim's Landing (start): a terrace below the curtain wall, open to the valley on three sides ──
  c.room('gate', 'start', "Pilgrim's Landing", { x: 124, z: 40 }, SPAWN, [], { zone: 'Outer Ward', wallHeight: 7, floor: H.gate });
  c.chamferRect(106, 30, 142, 52, 4);
  // stair up through the gatehouse into the bailey (20 m wide, -3 → 0)
  c.rect(114, 52, 134, 60);
  c.ramp(114, 52, 134, 60, H.gate, H.bailey, 'z');
  c.openEdge(100, 24, 150, 59);

  // ── The Lower Bailey: the great courtyard; colossus at its heart, a grand stair up to the cloister ──
  c.room('bailey', 'pack', 'The Lower Bailey', { x: 124, z: 72 }, { x: 124, z: 62 }, [], { zone: 'Outer Ward', wallHeight: 10, floor: H.bailey });
  c.chamferRect(88, 60, 158, 112, 6);
  const bays = pickSome(rng, BAYS, rng.int(1, 2));
  for (const b of bays) c.rect(b.x0, b.z0, b.x1, b.z1);
  // grand stair (16 m wide, 0 → +3) with balustrades where it stands clear of the courtyard floor
  c.ramp(116, 102, 132, 112, H.bailey, H.garth, 'z');
  c.ledgeRect(115, 104, 116, 112);
  c.ledgeRect(132, 104, 133, 112);

  // ── Moonwell Garth: raised cloister garden, arcade of columns, moonwell; south balustrade overlooks the bailey ──
  const garth = { x: 124, z: 126 };
  c.room('garth', 'arena', 'Moonwell Garth', garth, { x: 124, z: 116.5 }, [
    { x: 102, z: 124 }, { x: 146, z: 124 }, { x: 102, z: 144 }, { x: 146, z: 144 }, { x: 124, z: 147 },
  ], { zone: 'The Cloister', wallHeight: 8, floor: H.garth });
  c.rect(92, 114, 156, 152);
  c.door(doorId('bailey', 'garth'), 'arena', 116, 112, 132, 114, true);
  c.ledgeRect(88, 112, 116, 114);
  c.ledgeRect(132, 112, 158, 114);
  c.door(doorId('garth', 'scriptorium'), 'gate', 89, 124, 92, 134, false);

  // ── The Hushed Scriptorium: library hall with a mezzanine gallery along its north wall ──
  c.room('scriptorium', 'pack', 'The Hushed Scriptorium', { x: 60, z: 132 }, { x: 86.5, z: 129 }, [], {
    zone: 'West Wing', wallHeight: 13, ceiling: 'hall', floor: H.scriptorium,
  });
  c.rect(32, 118, 89, 158);
  const reading = rng.pick(READING);
  c.rect(reading.x0, reading.z0, reading.x1, reading.z1);
  // the gallery (+6 m) and its balustrade; an 8 m stair climbs the east wall
  c.setElevation(32, 148, 89, 158, H.mezzanine);
  c.ledgeRect(32, 146, 81, 148);
  c.ledgeRect(80, 138, 81, 146);
  c.ramp(81, 136, 89, 148, H.scriptorium, H.mezzanine, 'z');
  c.door(doorId('scriptorium', 'belfry'), 'gate', 37, 115, 45, 118, false);

  // ── Belfry Court: round court at the foot of the broken bell tower ──
  const belfry = { x: 41, z: 93 };
  c.room('belfry', 'miniboss', 'Belfry Court', belfry, { x: 41, z: 111 }, [{ x: 27, z: 96 }, { x: 55, z: 96 }, { x: 31, z: 84 }], {
    zone: 'West Wing', wallHeight: 10, floor: H.belfry,
  });
  c.circle(41, 94, 18);
  c.rect(37, 108, 45, 115);
  c.rect(56, 90, 61, 98);
  c.door(doorId('belfry', 'rampart'), 'gate', 61, 90, 64, 98, false);

  // ── Stormwatch Rampart: a 22 m battlement on the bailey's west wall with a bastion over the void ──
  c.room('rampart', 'arena', 'Stormwatch Rampart', { x: 74, z: 72 }, { x: 76, z: 94 }, [
    { x: 54, z: 66 }, { x: 80, z: 64 }, { x: 70, z: 84 }, { x: 80, z: 102 }, { x: 56, z: 72 },
  ], { zone: 'The Ramparts', wallHeight: 5, floor: H.rampart });
  c.rect(64, 60, 86, 106);
  c.rect(48, 60, 64, 76);
  // stair up from the belfry door (+3 → +6) with balustrades against the wall-walk
  c.ramp(64, 90, 72, 98, H.belfry, H.rampart, 'x');
  c.ledgeRect(64, 89, 72, 90);
  c.ledgeRect(64, 98, 72, 99);
  // the parapet over the bailey, and open edges to the sky everywhere else
  c.ledgeRect(86, 60, 88, 112);
  c.openEdge(46, 56, 64, 77);
  c.openEdge(62, 56, 66, 108);
  c.openEdge(62, 104, 88, 108);
  c.door(doorId('rampart', 'ascent'), 'gate', 67, 57, 83, 60, false);

  // ── The Vigil Stair: 16 m processional stair (+6 → +10) to the nave doors (rest beat) ──
  c.room('ascent', 'corridor', 'The Vigil Stair', { x: 75, z: 34 }, { x: 75, z: 54.5 }, [], { zone: 'High Sanctum', wallHeight: 8, floor: H.sanctum });
  c.rect(67, 41, 83, 57);
  c.ramp(67, 41, 83, 57, H.sanctum, H.rampart, 'z');
  c.rect(65, 28, 86, 41);
  c.openEdge(64, 24, 90, 57);
  c.door(doorId('ascent', 'nave'), 'boss', 62, 30, 65, 40, false);

  // ── The Moonlit Nave: roofless cathedral nave, column rows, apse dais under a great window ──
  const nave = { x: 42, z: 36 };
  c.room('nave', 'boss', 'The Moonlit Nave', nave, { x: 59.5, z: 35 }, [
    { x: 30, z: 25 }, { x: 54, z: 25 }, { x: 30, z: 47 }, { x: 54, z: 47 },
  ], { zone: 'High Sanctum', wallHeight: 16, ceiling: 'open', floor: H.sanctum });
  c.rect(24, 18, 62, 54);
  c.circle(24, 36, 14);
  daisSteps(c, { x: 17, z: 36 }, 6, H.sanctum, H.dais);

  dress(c, rng, { garth, belfry, nave, bays: bays.map((b) => b.at), reading: reading.at });
}

/** a round dais: flat top of radius r at `top`, then 1 m rings stepping down to `base` (each ring ≤ MAX_FLOOR_STEP) */
function daisSteps(c: LayoutCanvas, p: Vec2, r: number, base: number, top: number): void {
  const rings = Math.ceil((top - base) / 0.4);
  const step = (top - base) / (rings + 1);
  for (let k = rings; k >= 0; k--) {
    const rad = r + k;
    for (let z = Math.floor(p.z - rad); z < Math.ceil(p.z + rad); z++) {
      for (let x = Math.floor(p.x - rad); x < Math.ceil(p.x + rad); x++) {
        if (Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z) < rad) c.setElevation(x, z, x + 1, z + 1, top - k * step);
      }
    }
  }
}

function dress(c: LayoutCanvas, rng: Rng, k: { garth: Vec2; belfry: Vec2; nave: Vec2; bays: Vec2[]; reading: Vec2 }): void {
  // landing: the gatehouse arch over the stair (placed before any seeded dressing so it always fits), lantern posts
  // along the terrace edge, pilgrims' planters
  arch(c, { x: 124, z: 56 }, 0, 14, 1.3);
  for (const x of [110, 138]) lamp(c, { x, z: 34 });
  lamp(c, { x: 112, z: 49 });
  lamp(c, { x: 136, z: 49 });
  scatter(rng, [{ x: 113, z: 41 }, { x: 135, z: 41 }, { x: 117, z: 47 }, { x: 131, z: 47 }], 2, (p, r) =>
    c.place('planter', p, r.pick([0, Math.PI / 2]), 1));
  // pilgrims' graves at the foot of the wall
  for (const p of [{ x: 112, z: 36 }, { x: 136, z: 36 }]) c.place('tomb', p, 0, 1);

  // bailey: the colossus faces the gate; garden trees and planters along the sides; lanterns ring the yard
  c.place('colossus', { x: 124, z: 88 }, Math.PI, 1.2);
  moonlight(c, { x: 124, z: 84 }, SILVER, 9, 24);
  const gardens = [{ x: 95, z: 66 }, { x: 153, z: 66 }, { x: 94, z: 92 }, { x: 95, z: 104 }, { x: 152, z: 88 }, { x: 108, z: 98 }, { x: 140, z: 90 }];
  scatter(rng, gardens, rng.int(4, 6), (p, r) => (r.chance(0.6) ? c.place('tree', p, r.range(0, Math.PI), r.range(0.9, 1.2)) : c.place('planter', p, r.pick([0, Math.PI / 2]), 1)));
  for (const p of [{ x: 94, z: 72 }, { x: 154, z: 72 }, { x: 112, z: 64 }, { x: 136, z: 64 }, { x: 113, z: 102 }, { x: 135, z: 102 }]) lamp(c, p);
  for (const b of k.bays) {
    c.light(b, 3.0, AMBER, 1.6, 10, true);
    c.prop('rubble', jitter(b, rng, 2.5), rng.range(0, Math.PI), 1, 0);
  }
  // banners flank the grand stair; the centre line stays clear so the garth looks straight down at the colossus
  for (const x of [113.5, 134.5]) c.prop('banner', { x, z: 110.6 }, Math.PI, 1.6, 0);

  // garth: the arcade stands on three sides only, so the south balustrade's view over the bailey stays open. The north
  // walk is a row of arches on solid piers (5 m between neighbouring arches, an open centre bay behind the moonwell);
  // the east and west walks are columns.
  for (const x of GARTH_ARCHES) arch(c, { x, z: 148 }, Math.PI, 6, 1);
  for (let z = 126; z <= 140; z += 7) {
    column(c, { x: 96, z });
    column(c, { x: 152, z });
  }
  // the moonwell and its trees keep to the north lawn: the southern half stays open for the waves
  c.place('fountain', { x: 124, z: 139 }, 0, 1.1);
  moonlight(c, { x: 124, z: 139 }, TEAL, 2.5, 14);
  scatter(rng, [{ x: 110, z: 143 }, { x: 138, z: 143 }, { x: 145, z: 134 }], rng.int(2, 3), (p, r) => c.place('tree', p, r.range(0, Math.PI), r.range(0.9, 1.15)));
  for (const p of [{ x: 94, z: 116 }, { x: 154, z: 116 }, { x: 94, z: 150 }, { x: 154, z: 150 }]) lamp(c, p, AMBER, 3.6);
  for (const p of [{ x: 112, z: 148 }, { x: 136, z: 148 }]) moonlight(c, p, SILVER, 6, 14);

  // scriptorium: shelves line the south wall and the west end, reading tables (pews), lamps on the gallery
  for (const x of [38, 62, 80]) c.place('bookshelf', { x, z: 120.5 }, 0, 1);
  for (const z of [124, 140]) c.place('bookshelf', { x: 34.5, z }, Math.PI / 2, 1);
  scatter(rng, [{ x: 60, z: 140 }, { x: 77, z: 140 }, { x: 58, z: 120.6 }, { x: 46, z: 120.6 }], 2, (p) => c.place('bookshelf', p, 0, 1));
  for (let x = 38; x <= 78; x += 10) c.place('bookshelf', { x, z: 156.4 }, 0, 1);
  for (const p of [{ x: 36, z: 131 }, { x: 62, z: 126 }]) c.prop('pew', p, Math.PI / 2, 1, 0);
  for (const p of [{ x: 40, z: 151 }, { x: 60, z: 151 }, { x: 76, z: 151 }]) lamp(c, p, AMBER, 2.6);
  for (const p of [{ x: 50, z: 132 }, { x: 78, z: 125 }]) lamp(c, p, AMBER, 3.4);
  for (const p of [{ x: 40, z: 125 }, { x: 64, z: 142 }]) moonlight(c, p, SILVER, 10, 16);
  c.light(k.reading, 3.0, AMBER, 1.8, 9, true);
  c.prop('drape', { x: k.reading.x - 6, z: k.reading.z }, Math.PI / 2, 1.2, 0);

  // belfry: the fallen bell lies where the tower dropped it, far enough off the wall for the mini-boss to walk round
  // it (no pockets a large body can wedge into); the broken piers are rubble on the rim, not solid cover
  c.place('bell', { x: 41, z: 83.5 }, rng.range(0, Math.PI), 1.2);
  scatter(rng, ring(k.belfry, 15, 8, Math.PI / 8), rng.int(3, 5), (p, r) => c.prop('rubble', p, r.range(0, Math.PI), r.range(1.1, 1.5), 0));
  for (const p of ring(k.belfry, 15.5, 6, Math.PI / 6)) lamp(c, p, AMBER, 3.0);
  moonlight(c, { x: 41, z: 94 }, TEAL, 8, 18);
  c.prop('rubble', jitter({ x: 50, z: 82 }, rng, 1.5), rng.range(0, Math.PI), 1.3, 0);

  // rampart: merlons are the view's job; lanterns along the walk, a broken arch on the bastion, banners over the bailey
  for (const z of [64, 80, 102]) lamp(c, { x: 84.5, z }, AMBER, 2.4);
  for (const p of [{ x: 50, z: 62 }, { x: 50, z: 74 }, { x: 66, z: 104 }]) lamp(c, p, AMBER, 2.4);
  arch(c, { x: 58, z: 70 }, 0, 10, 1);
  moonlight(c, { x: 74, z: 70 }, SILVER, 8, 18);
  c.prop('banner', { x: 85.4, z: 72 }, -Math.PI / 2, 1.2, 0);
  c.prop('rubble', jitter({ x: 58, z: 64 }, rng, 1.2), rng.range(0, Math.PI), 1, 0);

  // vigil stair: paired lamps up the flight, an arch at the top landing
  for (const z of [44, 52]) {
    lamp(c, { x: 68.5, z }, AMBER, 2.2);
    lamp(c, { x: 81.5, z }, AMBER, 2.2);
  }
  arch(c, { x: 75, z: 39 }, 0, 12, 1.2);
  moonlight(c, { x: 75, z: 33 }, SILVER, 6, 14);

  // nave: two rows of columns, tombs between them, the great window behind the apse dais
  for (const x of [32, 40, 48, 56]) {
    column(c, { x, z: 24 }, 1.15);
    column(c, { x, z: 48 }, 1.15);
  }
  c.prop('window', { x: 10.6, z: 36 }, Math.PI / 2, 2.2, 0);
  c.light({ x: 14, z: 36 }, 8, TEAL, 2.4, 20);
  for (const p of [{ x: 28, z: 21 }, { x: 44, z: 21 }, { x: 28, z: 51 }, { x: 44, z: 51 }, { x: 58, z: 21 }, { x: 58, z: 51 }]) lamp(c, p, AMBER, 3.4);
  moonlight(c, k.nave, SILVER, 14, 24);
  c.prop('drape', { x: 13, z: 28 }, Math.PI / 3, 1.4, 0);
  c.prop('drape', { x: 13, z: 44 }, (Math.PI * 2) / 3, 1.4, 0);

  // lantern posts down both kerbs of the bailey's processional avenue: the gate-to-stair line reads as a lit street
  // across the dark court. Placed last and without the rng, so nothing above moves when one of them does not fit.
  // A large room carries at most twelve lights (tests/run/layout.test.ts), and the seeded dressing above leaves the
  // bailey eight or nine, so the second pair only goes in where there is room for it.
  const inBailey = (): number => c.lights.filter((l) => l.pos.x >= 86 && l.pos.x < 180 && l.pos.z >= 58 && l.pos.z < 116).length;
  for (const z of [75, 88]) {
    if (inBailey() + 2 > 12) break;
    for (const x of [118.6, 129.4]) lamp(c, { x, z });
  }
}

const PACK_LIST: PackSpec[] = [
  { room: 'bailey', at: PACKS.baileyWest, budget: 8, table: 'moon.pack' },
  { room: 'bailey', at: PACKS.baileyEast, budget: 9, table: 'moon.pack' },
  { room: 'bailey', at: PACKS.baileyNorth, budget: 11, table: 'moon.pack', elite: true },
  ...BAYS.map((b) => ({ room: 'bailey', at: b.at, budget: 6, table: 'moon.pack', optional: true, needsFloorAt: b.at })),
  { room: 'scriptorium', at: PACKS.scrEast, budget: 9, table: 'moon.pack' },
  { room: 'scriptorium', at: PACKS.scrSouth, budget: 12, table: 'moon.pack', elite: true },
  { room: 'scriptorium', at: PACKS.scrWest, budget: 12, table: 'moon.pack', elite: true },
  ...READING.map((r) => ({ room: 'scriptorium', at: r.at, budget: 7, table: 'moon.pack', optional: true, needsFloorAt: r.at })),
];

export const MOONWAKE: Blueprint = {
  info: {
    id: 'dg.moonwake',
    name: 'Moonwake Citadel',
    blurb: 'An abbey-fortress on the mountain, its roofs long fallen to the sky. The vigil it kept for the moon never ended, and something eclipsed now kneels at its altar.',
    theme: THEME,
    parTime: 600,
    bossName: 'Saint Ilvane the Eclipsed',
    minibossName: 'Bell-Warden Ostric',
    roomCount: 8,
  },
  rooms: [
    { id: 'gate', kind: 'start', name: "Pilgrim's Landing", zone: 'Outer Ward', expectedClear: 0 },
    { id: 'bailey', kind: 'pack', name: 'The Lower Bailey', zone: 'Outer Ward', expectedClear: 55 },
    { id: 'garth', kind: 'arena', name: 'Moonwell Garth', zone: 'The Cloister', expectedClear: 60 },
    { id: 'scriptorium', kind: 'pack', name: 'The Hushed Scriptorium', zone: 'West Wing', expectedClear: 65 },
    { id: 'belfry', kind: 'miniboss', name: 'Belfry Court', zone: 'West Wing', expectedClear: 55 },
    { id: 'rampart', kind: 'arena', name: 'Stormwatch Rampart', zone: 'The Ramparts', expectedClear: 85 },
    { id: 'ascent', kind: 'corridor', name: 'The Vigil Stair', zone: 'High Sanctum', expectedClear: 0 },
    { id: 'nave', kind: 'boss', name: 'The Moonlit Nave', zone: 'High Sanctum', expectedClear: 175 },
  ],
  cols: 176,
  rows: 164,
  spawn: SPAWN,
  spawnYaw: 0,
  carve,
  tables: {
    'moon.pack': {
      entries: [
        { id: 'mob.moon.vigilant', cost: 2, weight: 5 },
        { id: 'mob.moon.bowman', cost: 2, weight: 3, max: 2 },
        { id: 'mob.moon.cantor', cost: 3, weight: 2, max: 1 },
        { id: 'mob.moon.stalker', cost: 1, weight: 1, max: 2, group: 2 },
        { id: 'mob.moon.censer', cost: 1, weight: 1, max: 2 },
      ],
      elite: { id: 'mob.moon.templar', cost: 6 },
      maxCount: 7,
    },
    'moon.wave': {
      entries: [
        { id: 'mob.moon.vigilant', cost: 2, weight: 4 },
        { id: 'mob.moon.bowman', cost: 2, weight: 3, max: 3 },
        { id: 'mob.moon.cantor', cost: 3, weight: 2, max: 2 },
        { id: 'mob.moon.stalker', cost: 1, weight: 1.5, max: 4, group: 2 },
        { id: 'mob.moon.censer', cost: 1, weight: 1.5, max: 2 },
      ],
      elite: { id: 'mob.moon.templar', cost: 6 },
      maxCount: 7,
    },
  },
  packs: PACK_LIST,
  arenas: [
    { room: 'garth', table: 'moon.wave', waves: [{ budget: 6 }, { budget: 8 }, { budget: 10, elite: true }] },
    { room: 'rampart', table: 'moon.wave', waves: [{ budget: 7 }, { budget: 9 }, { budget: 10 }, { budget: 12, elite: true }] },
  ],
  bosses: [
    { room: 'belfry', enemyId: 'boss.bellwarden', final: false },
    { room: 'nave', enemyId: 'boss.eclipsed', final: true },
  ],
  beats: [
    { room: 'gate', type: 'teach', intensity: 0.1 },
    { room: 'bailey', type: 'combat', intensity: 0.45 },
    { room: 'garth', type: 'combat', intensity: 0.7 },
    { room: 'scriptorium', type: 'combat', intensity: 0.55 },
    { room: 'belfry', type: 'combat', intensity: 0.8 },
    { room: 'rampart', type: 'combat', intensity: 0.85 },
    { room: 'ascent', type: 'rest', intensity: 0.15 },
    { room: 'nave', type: 'climax', intensity: 1 },
  ],
};
