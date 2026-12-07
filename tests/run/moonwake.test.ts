/**
 * Moonwake Citadel: the open-air instance's spatial contract. These are the reasons the dungeon exists (large themed
 * spaces, wings, verticality, overlooks, staged boss architecture, no corridor crawl), so each is measured on the real
 * raster over several seeds and must not regress. Metrics for the founding dungeons are logged for contrast only.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DungeonLayout, Vec2 } from '../../src/core/types';
import { GridNav } from '../../src/ai/nav';
import { MOON_ENEMY_DEFS } from '../../src/ai/rosterMoonwake';
import { BOSS_INFO } from '../../src/bosses/info';
import { buildLayout, listDungeons, timeLimitFor, affixesFor, deathLimitFor } from '../../src/run';
import { doorId } from '../../src/run/blueprint';
import { getBlueprint } from '../../src/run/dungeons';
import { cellIndex, clearAt, floodFrom, reached } from '../../src/run/validate';
import { makeRun } from './helpers';
import {
  largestOpenSquare, narrowShare, octileDistances, overlooks, pathLength, roomArea, roomMask, stairs, walkableOpen, withDoorsOpen,
} from './metrics';

const ID = 'dg.moonwake';
const SEEDS = [1, 2, 3, 7, 42, 1234, 99991, 31337];
const COMBAT = ['bailey', 'garth', 'scriptorium', 'belfry', 'rampart', 'nave'];
const bp = getBlueprint(ID);

function anchorsIn(l: DungeonLayout): typeof bp.packs {
  return bp.packs.filter((p) => !p.needsFloorAt || l.tiles[cellIndex(l, p.needsFloorAt)] === 1);
}

test('moonwake: the route, wings and doors are as designed', () => {
  const l = buildLayout(ID, 1);
  assert.deepEqual(l.rooms.map((r) => [r.id, r.kind, r.name, r.zone]), [
    ['gate', 'start', "Pilgrim's Landing", 'Outer Ward'],
    ['bailey', 'pack', 'The Lower Bailey', 'Outer Ward'],
    ['garth', 'arena', 'Moonwell Garth', 'The Cloister'],
    ['scriptorium', 'pack', 'The Hushed Scriptorium', 'West Wing'],
    ['belfry', 'miniboss', 'Belfry Court', 'West Wing'],
    ['rampart', 'arena', 'Stormwatch Rampart', 'The Ramparts'],
    ['ascent', 'corridor', 'The Vigil Stair', 'High Sanctum'],
    ['nave', 'boss', 'The Moonlit Nave', 'High Sanctum'],
  ]);
  assert.deepEqual(bp.rooms.map((r) => r.zone), l.rooms.map((r) => r.zone), 'blueprint and carved rooms agree on wings');
  assert.ok(new Set(l.rooms.map((r) => r.zone)).size >= 4, 'at least four wings');
  assert.deepEqual(l.doors.map((d) => [d.id, d.kind, d.open]), [
    [doorId('bailey', 'garth'), 'arena', true],
    [doorId('garth', 'scriptorium'), 'gate', false],
    [doorId('scriptorium', 'belfry'), 'gate', false],
    [doorId('belfry', 'rampart'), 'gate', false],
    [doorId('rampart', 'ascent'), 'gate', false],
    [doorId('ascent', 'nave'), 'boss', false],
  ]);
  for (const d of l.doors) assert.ok(d.width >= 6, d.id + ' is ' + d.width + ' m wide');
  assert.equal(listDungeons()[2].id, ID, 'registered third');
  assert.equal(l.theme.style, 'citadel');
  const nave = l.rooms.find((r) => r.id === 'nave');
  assert.ok(nave && (nave.wallHeight ?? 0) > l.theme.wallHeight, 'the nave stands taller than the rest');
});

test('moonwake: boss and mini-boss names follow the boss roster', () => {
  assert.equal(bp.info.bossName, BOSS_INFO['boss.eclipsed']?.name ?? bp.info.bossName);
  assert.equal(bp.info.minibossName, BOSS_INFO['boss.bellwarden']?.name ?? bp.info.minibossName);
});

test('moonwake: every combat room is a large open space (≥ 20 m open square, ≥ 700 m²; the bailey ≥ 2000 m²)', () => {
  for (const seed of SEEDS) {
    const l = buildLayout(ID, seed);
    const walk = walkableOpen(l);
    for (const id of COMBAT) {
      const room = l.rooms.find((r) => r.id === id);
      assert.ok(room);
      const sq = largestOpenSquare(l, room, walk);
      const area = roomArea(l, room, walk);
      assert.ok(sq >= 20, id + ' open square ' + sq + ' m (seed ' + seed + ')');
      assert.ok(area >= (id === 'bailey' ? 2000 : 700), id + ' floor ' + area + ' m² (seed ' + seed + ')');
    }
  }
  const l = buildLayout(ID, 1);
  const walk = walkableOpen(l);
  console.log('  moonwake rooms: ' + l.rooms.map((r) => r.id + ' ' + roomArea(l, r, walk) + ' m² / square ' + largestOpenSquare(l, r, walk) + ' m').join(', '));
});

test('moonwake: not a corridor crawl — at most 15% of the floor is under 10 m of clear width', () => {
  for (const seed of SEEDS) {
    const { share } = narrowShare(buildLayout(ID, seed));
    assert.ok(share <= 0.15, 'seed ' + seed + ': ' + (share * 100).toFixed(1) + '% narrow');
  }
  for (const id of ['dg.emberfall', 'dg.reliquary', ID]) {
    const n = narrowShare(buildLayout(id, 1));
    console.log('  ' + id + ': ' + (n.share * 100).toFixed(1) + '% of ' + n.total + ' m² walkable floor is under 10 m clear width');
  }
});

test('moonwake: verticality — ≥ 6 m of elevation, ≥ 4 broad stairs, ≥ 3 overlooks, and the route loops back over the bailey', () => {
  for (const seed of SEEDS) {
    const l = buildLayout(ID, seed);
    assert.ok(l.elevation, 'elevation output');
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < l.tiles.length; i++) {
      if (l.tiles[i] !== 1) continue;
      lo = Math.min(lo, l.elevation[i]);
      hi = Math.max(hi, l.elevation[i]);
    }
    assert.ok(hi - lo >= 6, 'span ' + (hi - lo));
    const flights = stairs(l).filter((s) => s.rise >= 2.5 && s.width >= 6);
    assert.ok(flights.length >= 4, 'broad stairs: ' + JSON.stringify(stairs(l)));
    const looks = overlooks(l).filter((o) => o.cells >= 6);
    const pairs = looks.map((o) => o.upper + '>' + o.lower);
    assert.ok(looks.length >= 3, 'overlooks: ' + pairs.join(' '));
    for (const want of ['garth>bailey', 'rampart>bailey', 'scriptorium>scriptorium']) assert.ok(pairs.includes(want), 'missing overlook ' + want);
    const order = l.rooms.map((r) => r.id);
    assert.ok(looks.some((o) => order.indexOf(o.upper) - order.indexOf(o.lower) >= 2), 'a later wing overlooks an earlier space');
    if (seed === 1) {
      console.log('  moonwake elevation ' + lo + ' … ' + hi + ' m; stairs ' + flights.map((s) => s.width + ' m wide, ' + s.rise.toFixed(1) + ' m rise').join('; '));
      console.log('  overlooks ' + looks.map((o) => o.upper + ' over ' + o.lower + ' (' + o.cells + ' m, ' + o.drop.toFixed(1) + ' m drop)').join('; '));
    }
  }
});

test('moonwake: walls and ledges carry the highest floor they border; neighbouring floor never steps more than 0.5 m', () => {
  const l = buildLayout(ID, 7);
  const el = l.elevation;
  assert.ok(el);
  const { cols, rows, tiles } = l;
  let ledges = 0;
  for (let r = 1; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      const i = r * cols + c;
      if (tiles[i] === 1) {
        for (const j of [i + 1, i + cols]) if (tiles[j] === 1) assert.ok(Math.abs(el[i] - el[j]) <= 0.5 + 1e-4);
        continue;
      }
      if (tiles[i] !== 2 && tiles[i] !== 3) continue;
      if (tiles[i] === 3) ledges++;
      let top = -Infinity;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (tiles[i + dr * cols + dc] === 1) top = Math.max(top, el[i + dr * cols + dc]);
      if (Number.isFinite(top)) assert.ok(Math.abs(el[i] - top) < 1e-4, 'cell ' + c + ',' + r);
    }
  }
  assert.ok(ledges > 200, 'parapets and balustrades: ' + ledges);
});

test('moonwake: readable approaches — pack anchors stand in open floor, apart from each other and from room entries', () => {
  for (const seed of SEEDS) {
    const l = buildLayout(ID, seed);
    const packs = anchorsIn(l);
    const entries: Vec2[] = [l.spawn, ...l.rooms.map((r) => r.entry)];
    for (const p of packs) {
      assert.ok(clearAt(l, p.at, 6, 'open'), 'pack at ' + p.at.x + ',' + p.at.z + ' lacks 6 m of clear floor (seed ' + seed + ')');
      if (p.optional) continue;
      for (const q of packs) if (q !== p) assert.ok(Math.hypot(q.at.x - p.at.x, q.at.z - p.at.z) >= 14, 'packs too close at ' + p.at.x + ',' + p.at.z);
      for (const e of entries) assert.ok(Math.hypot(e.x - p.at.x, e.z - p.at.z) >= 16, 'pack at ' + p.at.x + ',' + p.at.z + ' crowds an entry');
      // the anchor is inside its own room
      const room = l.rooms.find((r) => r.id === p.room);
      assert.ok(room && roomMask(l, room)[cellIndex(l, p.at)] === 1, 'pack at ' + p.at.x + ',' + p.at.z + ' is not inside ' + p.room);
    }
  }
});

test('moonwake: boss arenas own their bounds (no other room\'s floor inside the boss and mini-boss room rectangles)', () => {
  for (const seed of SEEDS) {
    const l = buildLayout(ID, seed);
    for (const room of l.rooms.filter((r) => r.kind === 'boss' || r.kind === 'miniboss')) {
      const own = roomMask(l, room);
      const doorCells = new Set(l.doors.flatMap((d) => d.cells));
      for (let z = room.minZ; z < room.maxZ; z++) {
        for (let x = room.minX; x < room.maxX; x++) {
          const i = z * l.cols + x;
          if (l.tiles[i] === 1 && !own[i] && !doorCells.has(i)) assert.fail(room.id + ' bounds contain foreign floor at ' + x + ',' + z);
        }
      }
      assert.ok(clearAt(l, room.center, 5, 'open'), room.id + ' centre is open for the boss');
    }
  }
});

test('moonwake: landmarks are always there (colossus, moonwell, fallen bell, great window, apse dais)', () => {
  for (const seed of SEEDS) {
    const l = buildLayout(ID, seed);
    const kinds = l.props.map((p) => p.kind);
    for (const k of ['colossus', 'fountain', 'bell', 'window'] as const) assert.equal(kinds.filter((x) => x === k).length, 1, k + ' (seed ' + seed + ')');
    const nave = l.rooms.find((r) => r.id === 'nave');
    assert.ok(nave && l.elevation);
    let dais = 0;
    for (let i = 0; i < l.tiles.length; i++) if (l.tiles[i] === 1 && l.elevation[i] > 11) dais++;
    assert.ok(dais >= 60, 'apse dais ' + dais + ' m²');
  }
});

test('moonwake: arches stand on solid piers where the view draws them; the garth keeps an open view over the bailey', () => {
  const want = [[124, 56, 14], [104, 148, 6], [116, 148, 6], [132, 148, 6], [144, 148, 6], [58, 70, 10], [75, 39, 12]];
  for (const seed of SEEDS) {
    const l = buildLayout(ID, seed);
    const arches = l.props.filter((p) => p.kind === 'arch');
    assert.deepEqual(arches.map((a) => [a.pos.x, a.pos.z, a.span]), want, 'arch list (seed ' + seed + ')');
    for (const a of arches) {
      assert.ok(a.solid && a.span !== undefined);
      // the view draws 1 m piers at ±(span / 2 + 0.5) along the arch's local X = (cos yaw, −sin yaw)
      const off = a.span / 2 + 0.5;
      for (const s of [-1, 1]) {
        const p = { x: a.pos.x + Math.cos(a.yaw) * off * s, z: a.pos.z - Math.sin(a.yaw) * off * s };
        assert.equal(l.solid[cellIndex(l, p)], 1, 'pier of the arch at ' + a.pos.x + ',' + a.pos.z + ' is solid');
        assert.ok(!clearAt(l, p, 0.45, 'open'), 'nothing can stand inside a pier');
      }
      assert.ok(clearAt(l, a.pos, 0.9, 'open'), 'the opening of the arch at ' + a.pos.x + ',' + a.pos.z + ' is walkable');
    }
    // the south half of the garth (in front of the balustrade) has no solid props: the overlook stays open
    const garth = l.rooms.find((r) => r.id === 'garth');
    assert.ok(garth);
    for (let z = garth.minZ; z < garth.minZ + 10; z++) {
      for (let x = garth.minX; x < garth.maxX; x++) {
        const i = z * l.cols + x;
        assert.ok(l.tiles[i] !== 1 || l.solid[i] === 0 || l.doors.some((d) => d.cells.includes(i)), 'solid prop in front of the balustrade at ' + x + ',' + z);
      }
    }
  }
});

test('moonwake: navigation — every entry, anchor, portal and boss reachable by nav paths; no accidental mazes', () => {
  for (const seed of [1, 42]) {
    const l = buildLayout(ID, seed);
    const open = withDoorsOpen(l);
    const nav = new GridNav(open);
    const walk = walkableOpen(l);
    const targets: Array<[string, Vec2]> = [];
    for (const r of l.rooms) {
      targets.push([r.id + '.entry', r.entry], [r.id + '.center', r.center]);
      r.portals.forEach((p, k) => targets.push([r.id + '.portal' + k, p]));
    }
    for (const p of anchorsIn(l)) targets.push(['pack ' + p.at.x + ',' + p.at.z, p.at]);
    for (const [name, p] of targets) assert.ok(nav.findPath(l.spawn, p), name + ' unreachable by nav (seed ' + seed + ')');
    const stops = [l.spawn, ...l.rooms.slice(1).map((r) => r.entry)];
    for (let k = 0; k + 1 < stops.length; k++) {
      const path = nav.findPath(stops[k], stops[k + 1]);
      assert.ok(path);
      const len = pathLength(stops[k], path);
      const flood = octileDistances(l, stops[k], walk)[cellIndex(l, stops[k + 1])];
      assert.ok(Number.isFinite(flood) && len <= flood * 1.6 + 1, 'leg ' + k + ': path ' + len.toFixed(1) + ' m vs flood ' + flood.toFixed(1) + ' m');
    }
  }
});

test('moonwake: doors seal every room; opening them in route order opens one room at a time', () => {
  const l = buildLayout(ID, 3);
  // a room is open when its entry AND its centre are reachable, and sealed only when NEITHER is: a leak into part of a
  // room would make the two lists disagree
  let seen = floodFrom(l, l.spawn, 'current');
  const open = (): string[] => {
    seen = floodFrom(l, l.spawn, 'current');
    const full = l.rooms.filter((r) => reached(l, seen, r.center) && reached(l, seen, r.entry)).map((r) => r.id);
    const any = l.rooms.filter((r) => reached(l, seen, r.center) || reached(l, seen, r.entry)).map((r) => r.id);
    assert.deepEqual(any, full, 'a room is only partly reachable');
    return full;
  };
  // at the start: the landing, the bailey and (through the arena door, which only locks during the fight) the garth
  const route = l.rooms.map((r) => r.id);
  assert.deepEqual(route, ['gate', 'bailey', 'garth', 'scriptorium', 'belfry', 'rampart', 'ascent', 'nave']);
  assert.deepEqual(open(), route.slice(0, 3));
  // the five closed doors, in the order the run opens them: each one adds exactly the next room and nothing else
  // (a door is its cells in the solid grid, as the world keeps them: solid while closed)
  const setDoor = (d: (typeof l.doors)[number], isOpen: boolean): void => {
    d.open = isOpen;
    for (const i of d.cells) l.solid[i] = isOpen ? 0 : 1;
  };
  const closed = l.doors.filter((d) => !d.open);
  assert.deepEqual(closed.map((d) => d.kind), ['gate', 'gate', 'gate', 'gate', 'boss']);
  closed.forEach((d, k) => {
    setDoor(d, true);
    assert.deepEqual(open(), route.slice(0, 4 + k), 'after opening ' + d.id);
  });
  // and closing the arena door (as the fight does) cuts the garth and everything behind it off from the bailey
  const arena = l.doors.find((d) => d.kind === 'arena');
  assert.ok(arena);
  setDoor(arena, false);
  assert.deepEqual(open(), ['gate', 'bailey']);
});

test('moonwake: run plumbing — director rooms carry their wing, clock and affixes work for the new id', () => {
  const f = makeRun(ID, { seed: 5 });
  assert.deepEqual(f.director.state.rooms.map((r) => r.zone), bp.rooms.map((r) => r.zone));
  assert.equal(f.director.state.timeLimit, timeLimitFor(ID, 1));
  assert.equal(timeLimitFor(ID, 9), bp.info.parTime);
  assert.ok(affixesFor(ID, 4).length >= 1);
  assert.equal(f.director.state.deathLimit, deathLimitFor(1, 'party'));
  // forces: every mandatory pack and wave can pay for the boss door
  assert.ok(f.director.state.forcesRequired > 0);
  const spawned = f.world.hostiles().filter((h) => h.forces > 0).reduce((n, h) => n + h.forces, 0);
  assert.ok(spawned > 0, 'packs spawned');
  // founding dungeons keep their rooms without a wing
  const g = makeRun('dg.emberfall', { seed: 5 });
  assert.ok(g.director.state.rooms.every((r) => r.zone === undefined));
});

test('moonwake: spawn tables cost what the enemies are worth', () => {
  for (const t of Object.values(bp.tables)) {
    const ids = [...t.entries.map((e) => e.id), t.elite.id];
    for (const id of ids) assert.match(id, /^mob\.moon\./);
    assert.equal(t.elite.cost, 6);
  }
  const forces = new Map(MOON_ENEMY_DEFS.map((d) => [d.id, d.forces]));
  for (const t of Object.values(bp.tables)) {
    for (const e of [...t.entries, t.elite]) assert.equal(e.cost, forces.get(e.id), e.id + ' costs its forces value');
  }
  assert.equal(bp.arenas.find((a) => a.room === 'garth')?.waves.length, 3);
  assert.equal(bp.arenas.find((a) => a.room === 'rampart')?.waves.length, 4);
  for (const a of bp.arenas) assert.ok(a.waves[a.waves.length - 1].elite, a.room + ' ends on an elite wave');
});
