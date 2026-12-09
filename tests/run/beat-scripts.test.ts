import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scripts } from '../../src/run/beats/scripts';
import { BEAT_TYPES, slots } from '../../src/run/beats/types';
import { getBlueprint } from '../../src/run/dungeons';
import { makeRun, moveParty, eventsOf } from './helpers';
import type { RunFixture } from './helpers';
import type { Vec2 } from '../../src/core/types';
const enter = (f: RunFixture, index: number) => {
  moveParty(f, f.world.layout.rooms[index].entry);
  f.tick();
  return f.director.state.beat!;
};
function use(f: RunFixture, pos: Vec2) {
  f.world.teleport(f.player, pos);
  f.player.intent.interact = true;
  f.tick();
}
const eightRoomRoutes = scripts.filter(scene => scene.beats.length === slots.length);
for (const scene of eightRoomRoutes)
  test(scene.dungeonId + ': eight real director slots, unchanged room order and budget', () => {
    const bp = getBlueprint(scene.dungeonId),
      f = makeRun(scene.dungeonId);
    assert.deepEqual(
      scene.beats.map((b) => b.slot),
      slots,
    );
    assert.equal(new Set(scene.beats.flatMap((b) => (b.pocket ? [b.pocket.kind] : []))).size, 2);
    for (const [i, b] of scene.beats.entries()) {
      assert.equal(b.room, bp.rooms[i].id);
      const sum =
        bp.packs.filter((p) => p.room === b.room && !p.optional).reduce((n, p) => n + p.budget, 0) +
        (bp.arenas.find((a) => a.room === b.room)?.waves.reduce((n, v) => n + v.budget, 0) ?? 0);
      assert.equal(b.budget.forces, sum);
      assert.equal(enter(f, i).id, b.id);
      assert.equal(f.director.state.beat!.type, b.type);
    }
  });
test('the executable routes contain every library verb, with one pull and one surge', () => {
  const types = scripts.flatMap((s) => s.beats.map((b) => b.type));
  for (const t of BEAT_TYPES) assert.ok(types.includes(t), t);
  for (const t of ['pull', 'surge']) assert.equal(types.filter((x) => x === t).length, 1);
});
test('Emberfall: the tap opens the route and pays the surviving budget exactly once without death procs', () => {
  const f = makeRun('dg.emberfall', { partyMode: 'solo' }),
    b = enter(f, 1);
  for (const e of f.world.hostiles().filter(e => e.custom.room === 'causeway' && !e.custom.optional)) f.world.alertPack(e, f.player.id);
  f.run(3.3);
  const targets = f.world.hostiles().filter((e) => e.custom.room === 'causeway' && !e.custom.optional),
    quota = targets.reduce((n, e) => n + e.forces, 0);
  f.world.teleport(f.player, b.actors[0]);
  f.run(1.55);
  assert.equal(b.grade, 'full');
  assert.equal(f.director.state.threadTokens, 1);
  assert.equal(f.director.state.forces, quota);
  assert.ok(f.world.layout.doors.find((d) => d.id === 'causeway>bellows')?.open);
  assert.ok(targets.every((e) => e.alive && e.custom.routing));
  f.run(3);
  assert.equal(f.director.state.forces, quota);
  assert.equal(eventsOf(f.events, 'death').length, 0);
});
test('Reliquary: matching the visible call wins; wrong notes lapse and the door still requires combat', () => {
  for (const win of [true, false]) {
    const f = makeRun('dg.reliquary', { partyMode: 'solo' }),
      b = enter(f, 1);
    for (let i = 0; i < 3; i++) {
      f.run(4.1);
      const next = b.notes![win ? i : 0];
      use(f, b.actors[win ? next : (next + 1) % 4]);
    }
    if (!win) {
      assert.equal(b.grade, undefined);
      assert.equal(f.director.state.rooms[1].state, 'active');
      for (const e of f.world.hostiles().filter((e) => e.custom.room === 'nave' && !e.custom.optional)) f.world.kill(e);
      f.run(3.3);
      for (const e of f.world.hostiles().filter(e => e.custom.room === 'nave' && e.tags.includes('run:reinforcement'))) f.world.kill(e);
      f.tick();
    }
    assert.equal(b.grade, win ? 'full' : 'lapsed');
    assert.equal(f.director.state.threadTokens, win ? 1 : 0);
  }
});
test('Moonwake: killing a binder and working the desk routs only that court; two freed keepers carry tapers', () => {
  const f = makeRun('dg.moonwake', { partyMode: 'solo' }),
    b = enter(f, 3);
  const packs = [
    ...new Set(
      f.world
        .hostiles()
        .filter((e) => e.custom.room === 'scriptorium' && !e.custom.optional)
        .map((e) => e.packId),
    ),
  ];
  for (let i = 0; i < 3; i++) {
    const crew = f.world.hostiles().filter((e) => e.packId === packs[i]);
    if (i < 2) {
      for (const e of crew.filter((e) => e.defId.endsWith('.cantor'))) f.world.kill(e);
      f.world.teleport(f.player, b.actors[i]);
      f.run(1.1);
      assert.ok(crew.filter((e) => e.alive).every((e) => e.custom.routing));
    } else {
      f.run(118);
      for (const e of crew) f.world.kill(e);
      f.tick();
    }
  }
  assert.equal(b.grade, 'full');
  assert.equal(f.director.state.tapers, 2);
});
test('Steppe: cut a moving cart and transfer escaped crews without paying their forces twice', () => {
  const f = makeRun('dg.steppe', { partyMode: 'solo' }),
    b = enter(f, 1);
  f.world.teleport(f.player, b.actors[0]);
  f.run(1.1);
  assert.ok(b.actors[0].done);
  f.run(95);
  assert.equal(b.grade, 'partial');
  const before = f.director.state.forces;
  enter(f, 2);
  f.run(26);
  const debt = f.world.hostiles().filter((e) => e.tags.includes('run:debt'));
  assert.ok(debt.length);
  assert.equal(f.director.state.forces, before);
  f.run(38);
  assert.equal(f.director.state.rooms[2].state, 'active');
});
test('Tallowgate: solo winches latch separately; killing no muster can still raise the gate', () => {
  const f = makeRun('dg.tallowgate', { partyMode: 'solo' }),
    b = enter(f, 5);
  f.world.teleport(f.player, b.actors[0]);
  f.run(3);
  assert.ok(b.meter.value >= 0.5 && b.meter.value < 0.6);
  f.world.teleport(f.player, b.actors[1]);
  f.run(3);
  assert.equal(b.grade, 'full');
  assert.equal(eventsOf(f.events, 'death').length, 0);
});
test('Crags: close Water first to remove its unspent elite stream', () => {
  const f = makeRun('dg.crags', { partyMode: 'solo' }),
    b = enter(f, 2);
  for (const i of [2, 1, 0]) {
    f.world.teleport(f.player, b.actors[i]);
    f.run(2.1);
  }
  assert.equal(b.grade, 'full');
  assert.equal(f.world.hostiles().filter((e) => e.tags.includes('run:wave') && e.tier === 'elite').length, 0);
  assert.ok(f.director.state.forces > 0);
});
test('the empty room net awards Partial after eight seconds, without a thread pip', () => {
  const f = makeRun('dg.reliquary'),
    b = enter(f, 3);
  for (const e of f.world.hostiles().filter((e) => e.custom.room === 'ossuary' && !e.custom.optional)) f.world.kill(e);
  f.run(3.3);
  for (const e of f.world.hostiles().filter(e => e.custom.room === 'ossuary' && e.tags.includes('run:reinforcement'))) f.world.kill(e);
  f.run(7.9);
  assert.equal(b.grade, undefined);
  f.run(0.2);
  assert.equal(b.grade, 'partial');
  assert.equal(f.director.state.threadTokens, 0);
  f.director.abandon();
  assert.deepEqual(f.director.state.result!.beats, [{ type: 'carry', grade: 'partial', room: 'ossuary' }]);
});
test('a wipe preserves a freed keeper without paying its taper a second time', () => {
  const f = makeRun('dg.moonwake', { partyMode: 'solo' }),
    b = enter(f, 3);
  const cantor = f.world.hostiles().find((e) => e.custom.room === 'scriptorium' && e.defId.endsWith('.cantor'))!;
  f.world.kill(cantor);
  f.world.teleport(f.player, b.actors[0]);
  f.run(1.2);
  assert.equal(f.director.state.tapers, 1);
  f.world.kill(f.player);
  f.run(2.2);
  assert.equal(f.director.state.beat!.actors[0].done, true);
  f.world.teleport(f.player, b.actors[0]);
  f.run(2);
  assert.equal(f.director.state.tapers, 1);
});
test('the forces gate remains payable when optional pockets are skipped, in every band and mode', () => {
  for (const scene of eightRoomRoutes)
    for (const partyMode of ['party', 'solo'] as const)
      for (const depth of [1, 3, 6, 10])
        for (const seed of [3, 13]) {
          const f = makeRun(scene.dungeonId, { depth, partyMode, seed }),
            s = f.director.state;
          for (const index of [1, 2, 3, 5]) {
            enter(f, index);
            const room = s.rooms[index];
            for (let tick = 0; tick < 900 && room.state !== 'cleared'; tick++) {
              for (const e of f.world.hostiles()) {
                if (e.custom.optional || e.custom.routing || e.tier === 'boss' || e.tier === 'miniboss') continue;
                if (
                  e.custom.room === room.id ||
                  e.tags.includes('run:wave') ||
                  e.tags.includes('run:pressure') ||
                  e.tags.includes('run:debt')
                )
                  f.world.kill(e, f.player.id);
              }
              // Brainless accounting fixture: advance objective clocks at quarter-second intervals.
              f.director.update(0.3);
              f.world.step(0.3);
            }
            assert.equal(room.state, 'cleared', `${scene.dungeonId}/${depth}/${partyMode}/${seed}/${room.id}`);
          }
          assert.ok(s.forces >= s.forcesRequired, `${scene.dungeonId}: ${s.forces}/${s.forcesRequired}`);
          assert.equal(s.beats.length, 4);
        }
});
test('Ysolde: two human peals call crew; all four bells can open the phase-three break', () => {
  const f = makeRun('dg.reliquary');
  f.director.state.threadTokens = 4;
  const b = enter(f, 7),
    boss = f.world.hostiles().find((e) => e.defId === 'boss.ysolde')!;
  boss.custom.phase = 3;
  const helpers = f.party.filter((p) => p.kind !== 'player');
  for (let i = 0; i < 2; i++) f.world.teleport(helpers[i], b.actors[i + 2]);
  use(f, b.actors[0]);
  use(f, b.actors[1]);
  f.tick();
  assert.ok(b.actors.every((a) => a.done));
  assert.ok(f.world.hasStatus(boss, 'st.staggered'));
});
test('Meridane: a Laud excuses a wrong-side mark without changing the result token count', () => {
  const f = makeRun('dg.crags', { partyMode: 'solo' });
  f.director.state.threadTokens = 1;
  enter(f, 7);
  const boss = f.world.hostiles().find((e) => e.defId === 'boss.halflit')!;
  f.world.alertPack(boss, f.player.id);
  f.tick();
  f.world.teleport(f.player, { x: 107, z: 200 });
  const hp = f.player.hp;
  f.world.emit({ type: 'bossPhase', id: boss.id, defId: boss.defId, phase: 2, of: 3 });
  f.run(3.1);
  assert.equal(f.player.hp, hp);
  assert.equal(f.director.state.lauds, 0);
  assert.equal(f.director.state.threadTokens, 1);
});
test('hard Bailey patrol must bring its interruptible Cantor on every seed', () => {
  for (const seed of [1, 2, 11]) {
    const f = makeRun('dg.moonwake', { depth: 6, seed });
    enter(f, 1);
    const singer = f.world.hostiles().find((e) => e.packId === 1000 && e.defId === 'mob.moon.cantor')!;
    assert.ok(singer);
    f.world.alertPack(singer, f.player.id);
    f.tick();
    assert.equal(singer.action?.abilityId, 'beat.patrolCall');
    assert.ok(f.world.interrupt(singer, { byId: f.player.id }));
    f.run(3);
    assert.ok(
      !f.world
        .hostiles()
        .filter((e) => e.packId === 1001)
        .some((e) => e.inCombat),
    );
  }
});
test('Moonwell pace station brings the early cohort through that arch', () => {
  const f = makeRun('dg.moonwake', { partyMode: 'solo' }),
    b = enter(f, 2),
    arch = b.actors[2];
  f.world.teleport(f.player, arch);
  f.run(1.15);
  const members = f.world.hostiles().filter((e) => e.tags.includes('run:wave'));
  const id = Math.max(...members.map((e) => e.packId ?? 0));
  assert.ok(
    members.filter((e) => e.packId === id).every((e) => Math.hypot(e.homePos.x - arch.x, e.homePos.z - arch.z) < 4.5),
  );
  assert.ok(b.actors[4].radius! > 9);
});
test('four wedges turn only the first final-phase pier kick outward', () => {
  const f = makeRun('dg.steppe');
  f.director.state.threadTokens = 4;
  enter(f, 7);
  const e = f.world.hostiles().find((e) => e.defId === 'boss.unbridled')!;
  f.world.alertPack(e, f.player.id);
  e.custom.phase = 3;
  const release = () =>
    f.world.emit({
      type: 'abilityRelease',
      id: e.id,
      abilityId: 'boss.unbridled.2',
      yaw: 0,
      aimPoint: e.pos,
      pos: e.pos,
      feel: 'large',
    });
  release();
  f.run(1.7);
  const i = f.director.state.outwardPier;
  assert.notEqual(i, undefined);
  assert.ok(f.director.state.fallenPiers?.includes(i!));
  assert.equal(
    f.world.layout.solid[
      Math.floor(f.world.layout.props[i!].pos.z) * f.world.layout.cols + Math.floor(f.world.layout.props[i!].pos.x)
    ],
    0,
  );
});
test('an entered objective keeps its clock when the party falls back through the previous room', () => {
  const f = makeRun('dg.reliquary', { partyMode: 'solo' });
  const b = enter(f, 3);
  moveParty(f, f.world.layout.rooms[2].entry);
  for (let i = 0; i < 196; i++) f.director.update(1);
  assert.equal(b.grade, 'partial');
  assert.equal(f.director.state.threadTokens, 0);
  assert.ok(f.world.layout.doors.find((d) => d.id === 'ossuary>cistern')?.open);
});

for (const [dungeon, intervals] of [
  ["dg.steppe", [26, 24, 22, 20]],
  ["dg.crags", [24, 24, 24, 24]],
] as const) {
  test(`${dungeon} keeps the authored cohort intervals when every wave dies immediately`, () => {
    for (const [band, depth] of [1, 3, 6, 10].entries()) {
      for (const partyMode of ["solo", "party"] as const) {
        const f = makeRun(dungeon, { depth, partyMode, seed: 242 });
        enter(f, 5);
        const interval =
          intervals[band] +
          (dungeon === "dg.steppe" && partyMode === "solo" ? 4 : 0);
        const arrivals = new Map<number, number>();
        for (
          let tick = 0;
          tick < (interval * 3 + 6) * 60 && arrivals.size < 4;
          tick++
        ) {
          f.tick();
          for (const e of f.world.hostiles()) {
            if (e.packId === null || !e.tags.includes("run:wave")) continue;
            if (!arrivals.has(e.packId)) arrivals.set(e.packId, f.world.time);
            f.world.kill(e);
          }
        }
        const times = [...arrivals.values()];
        assert.equal(times.length, 4, `${partyMode} Depth ${depth}`);
        for (let i = 1; i < times.length; i++) {
          assert.ok(
            Math.abs(times[i] - times[i - 1] - interval) <= 2 / 60 + 1e-8,
            `${partyMode} Depth ${depth} wave ${i + 1} arrived ${times[i] - times[i - 1]} s after its predecessor`,
          );
        }
      }
    }
  });
}
