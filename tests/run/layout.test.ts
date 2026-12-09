/**
 * Layout checks for every dungeon over many seeds: determinism, the fixed macro route, the level-design soft-lock
 * check (doors open → everything reachable; doors as authored → only the first rooms), clearance at spawn / entries /
 * portals / pack anchors, metrics sized from the controller and camera, lights, theme identity and pacing.
 * Moonwake's open-air requirements (room sizes, overlooks, stairs, corridor share, nav) live in moonwake.test.ts.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashString } from '../../src/core/math';
import type { DungeonLayout, Vec2 } from '../../src/core/types';
import { buildLayout, listDungeons } from '../../src/run';
import { getBlueprint } from '../../src/run/dungeons';
import { cellIndex, clearAt, floodFrom, reached, unreachableFloor } from '../../src/run/validate';

const DUNGEONS = ['dg.emberfall', 'dg.reliquary', 'dg.moonwake'];
/** the two enclosed founding dungeons share one route shape and the low-hall metrics */
const ENCLOSED = new Set(['dg.emberfall', 'dg.reliquary']);
const SEEDS = [1, 2, 3, 7, 42, 1234, 99991];
const ROUTE = ['start', 'corridor', 'arena', 'pack', 'miniboss', 'arena', 'corridor', 'boss'];
/** player radius 0.45 m + margin; companions and trash bodies up to ~0.8 m */
const BODY = 0.9;

function digest(l: DungeonLayout): number {
  let s = '';
  for (let i = 0; i < l.solid.length; i++) s += l.solid[i];
  s += JSON.stringify(l.props) + JSON.stringify(l.lights);
  return hashString(s);
}

test('listDungeons exposes every dungeon with its fixed name and boss names (Emberfall first, Reliquary second)', () => {
  const list = listDungeons();
  assert.deepEqual(list.map((d) => d.id), [...DUNGEONS, 'dg.steppe', 'dg.tallowgate', 'dg.crags',
    'gw.courtyard','gw.outpost','gw.sunken_bell_mine','gw.goblin_caves','gw.goblin_caves_3x3',
    'gw.goblin_caves_4x4','gw.goblin_caves_5x5','gw.huangquan_ferry','gw.yanluo_hall',
    'scene.stonehenge-solstice','scene.lanterntown','scene.golden-line','scene.unsung-vale',
    'scene.night-watch','scene.rune-court','scene.bending-yard','scene.ritual-circle']);
  assert.equal(list[0].name, 'Emberfall Foundry');
  assert.equal(list[0].bossName, 'Vharn the Unquenched');
  assert.equal(list[0].minibossName, 'Kiln-Warden Dross');
  assert.equal(list[1].name, 'The Drowned Reliquary');
  assert.equal(list[1].bossName, 'Ysolde of the Still Water');
  assert.equal(list[1].minibossName, 'The Silt Abbot');
  assert.equal(list[2].name, 'Moonwake Citadel');
  for (const d of list) {
    if(d.id.startsWith('gw.')||d.id.startsWith('scene.')){
      const l=buildLayout(d.id,42);
      assert.deepEqual(l.rooms.map(r=>r.id),['entry','relic','exit']);
      assert.equal(d.roomCount,l.rooms.length);
      assert.equal(unreachableFloor(l,l.spawn),0);
      continue;
    }
    assert.equal(d.roomCount, 8);
    if (ENCLOSED.has(d.id)) assert.ok(d.parTime >= 480 && d.parTime <= 540, 'par time 8–9 min');
    else assert.ok(d.parTime >= 480 && d.parTime <= 720, d.id + ' par time 8–12 min');
  }
});

for (const id of DUNGEONS) {
  test(id + ': same seed gives the same layout; seeds vary the dressing but not the route', () => {
    const digests = new Set<number>();
    for (const seed of SEEDS) {
      const a = buildLayout(id, seed);
      const b = buildLayout(id, seed);
      assert.equal(digest(a), digest(b), 'seed ' + seed + ' must be deterministic');
      assert.deepEqual(a.rooms.map((r) => r.kind), getBlueprint(id).rooms.map((r) => r.kind));
      if (ENCLOSED.has(id)) assert.deepEqual(a.rooms.map((r) => r.kind), ROUTE);
      digests.add(digest(a));
    }
    assert.ok(digests.size >= SEEDS.length - 1, 'seeds should produce different layouts (' + digests.size + ')');
  });

  test(id + ': soft-lock check — doors open reach everything, authored doors reach only the opening rooms', () => {
    for (const seed of SEEDS) {
      const l = buildLayout(id, seed);
      assert.equal(unreachableFloor(l, l.spawn), 0, 'no isolated floor (seed ' + seed + ')');
      const open = floodFrom(l, l.spawn, 'open');
      for (const r of l.rooms) for (const p of [r.center, r.entry, ...r.portals]) assert.ok(reached(l, open, p), r.id + ' point unreachable');
      const initial = floodFrom(l, l.spawn, 'current');
      const reachable = l.rooms.filter((r) => reached(l, initial, r.center)).map((r) => r.id);
      assert.deepEqual(reachable, l.rooms.slice(0, 3).map((r) => r.id), 'seed ' + seed + ': only the first three rooms (up to the first arena) are open at the start');
      // progressing door by door opens exactly one more room each time
      const doors = l.doors.map((d) => ({ ...d }));
      for (let k = 0; k < doors.length; k++) {
        const opened: DungeonLayout = { ...l, solid: l.solid.slice() };
        for (const d of doors.slice(0, k + 1)) for (const i of d.cells) opened.solid[i] = 0;
        const mask = floodFrom(opened, l.spawn, 'current');
        const count = l.rooms.filter((r) => reached(l, mask, r.center)).length;
        assert.equal(count, Math.min(l.rooms.length, k + 3), 'door ' + doors[k].id);
      }
    }
  });

  test(id + ': spawn, entries, centres, portals and pack anchors stand on walkable ground with clearance', () => {
    const bp = getBlueprint(id);
    for (const seed of SEEDS) {
      const l = buildLayout(id, seed);
      const pts: Array<[string, Vec2]> = [['spawn', l.spawn]];
      for (const r of l.rooms) {
        pts.push([r.id + '.entry', r.entry], [r.id + '.center', r.center]);
        r.portals.forEach((p, i) => pts.push([r.id + '.portal' + i, p]));
      }
      for (const p of bp.packs) {
        if (p.needsFloorAt && l.tiles[cellIndex(l, p.needsFloorAt)] !== 1) continue;
        pts.push(['pack@' + p.at.x + ',' + p.at.z, p.at]);
      }
      for (const [name, p] of pts) assert.ok(clearAt(l, p, BODY, 'open'), name + ' lacks clearance (seed ' + seed + ')');
      // boss rooms keep a 6 m radius around the boss spawn free of solid props
      for (const r of l.rooms.filter((x) => x.kind === 'boss' || x.kind === 'miniboss')) assert.ok(clearAt(l, r.center, 5, 'open'), r.id);
    }
  });

  test(id + ': metrics follow the controller and camera (corridors ≥ 6 m, doors ≥ 4 m, room sizes, wall height)', () => {
    const l = buildLayout(id, 1);
    for (const d of l.doors) assert.ok(d.width >= 4, d.id + ' width ' + d.width);
    if (!ENCLOSED.has(id)) return; // the open-air instance has its own, larger metrics (moonwake.test.ts)
    assert.ok(l.theme.wallHeight >= 4 && l.theme.wallHeight <= 5);
    // every walkable corridor cell has at least 6 m of free span across the corridor's short axis
    for (const r of l.rooms.filter((x) => x.kind === 'corridor')) {
      const alongX = r.maxX - r.minX >= r.maxZ - r.minZ;
      const center = cellIndex(l, r.center);
      let span = 0;
      for (let k = -10; k <= 10; k++) {
        const i = alongX ? center + k * l.cols : center + k;
        if (l.tiles[i] === 1) span++;
      }
      assert.ok(span >= 6, r.id + ' span ' + span);
    }
    const size = (kind: string): number[] => l.rooms.filter((r) => r.kind === kind).map((r) => Math.min(r.maxX - r.minX, r.maxZ - r.minZ));
    for (const s of size('miniboss')) assert.ok(s >= 22 && s <= 26, 'mini-boss room ' + s);
    for (const s of size('boss')) assert.ok(s >= 28 && s <= 32, 'boss room ' + s);
    for (const s of size('arena')) assert.ok(s >= 24, 'arena ' + s);
    const boss = l.rooms.find((r) => r.kind === 'boss');
    assert.ok(boss);
    const inBoss = l.props.filter((p) => p.solid && p.pos.x >= boss.minX && p.pos.x < boss.maxX && p.pos.z >= boss.minZ && p.pos.z < boss.maxZ);
    assert.ok(inBoss.length <= 4, 'at most 4 solid props in the boss room');
    for (const p of inBoss) assert.ok(Math.hypot(p.pos.x - boss.center.x, p.pos.z - boss.center.z) >= 10, 'boss pillars stay near the edges');
  });

  test(id + ': large rooms have 6–12 sparse lights; every light and prop sits on the map', () => {
    for (const seed of SEEDS) {
      const l = buildLayout(id, seed);
      for (const r of l.rooms.filter((x) => ['arena', 'pack', 'miniboss', 'boss'].includes(x.kind))) {
        const n = l.lights.filter((li) => li.pos.x >= r.minX && li.pos.x < r.maxX && li.pos.z >= r.minZ && li.pos.z < r.maxZ).length;
        assert.ok(n >= 6 && n <= 12, r.id + ' has ' + n + ' lights (seed ' + seed + ')');
      }
      for (const li of l.lights) {
        assert.ok(Number.isFinite(li.pos.x) && Number.isFinite(li.pos.z) && li.intensity > 0 && li.radius > 0);
        assert.equal(l.tiles[cellIndex(l, li.pos)], 1, 'light over floor');
      }
      for (const p of l.props) assert.equal(l.tiles[cellIndex(l, p.pos)], 1, p.kind + ' over floor');
    }
  });

  test(id + ': seed sweep — 200 seeds build and validate', () => {
    const digests = new Set<number>();
    for (let seed = 0; seed < 200; seed++) digests.add(digest(buildLayout(id, seed * 7919 + 13)));
    assert.ok(digests.size >= 150, 'distinct layouts: ' + digests.size + '/200');
  });

  test(id + ': pacing follows the level-design sawtooth (teach first, ≤ 2 high beats in a row, rest before the climax)', () => {
    const beats = getBlueprint(id).beats;
    assert.equal(beats[0].type, 'teach');
    let run = 0;
    beats.forEach((b, i) => {
      run = b.intensity >= 0.7 ? run + 1 : 0;
      assert.ok(run <= 2, b.room + ': ' + run + ' high-intensity beats in a row');
      if (b.type === 'climax') assert.equal(beats[i - 1]?.type, 'rest', 'rest before ' + b.room);
    });
    assert.deepEqual(beats.map((b) => b.room), getBlueprint(id).rooms.map((r) => r.id));
  });
}

test('the dungeons feel different: angular forge props vs rounded crypt props vs an open-air citadel', () => {
  const kinds = (id: string): Set<string> => new Set(buildLayout(id, 1).props.map((p) => p.kind));
  const ember = kinds('dg.emberfall');
  const crypt = kinds('dg.reliquary');
  for (const k of ['brazier', 'crate', 'chain']) assert.ok(ember.has(k), 'foundry has ' + k);
  for (const k of ['pillar', 'statue', 'crystal']) assert.ok(crypt.has(k), 'reliquary has ' + k);
  assert.ok(!crypt.has('brazier') && !ember.has('statue'));
  assert.notEqual(buildLayout('dg.emberfall', 1).theme.glow, buildLayout('dg.reliquary', 1).theme.glow);
  const moon = buildLayout('dg.moonwake', 1);
  const citadel = new Set(moon.props.map((p) => p.kind));
  for (const k of ['column', 'arch', 'colossus', 'fountain', 'bell', 'bookshelf', 'window', 'lamp']) assert.ok(citadel.has(k as never), 'citadel has ' + k);
  assert.ok(!citadel.has('brazier') && !citadel.has('crate') && !citadel.has('crystal'));
  assert.equal(moon.theme.style, 'citadel');
  assert.ok(moon.theme.sky, 'open-air instance has a sky');
  for (const l of [buildLayout('dg.emberfall', 1), buildLayout('dg.reliquary', 1)]) assert.equal(l.theme.style, undefined, 'enclosed dungeons keep the default style');
});
