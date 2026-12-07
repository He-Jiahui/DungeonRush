import { renderMsg, msgKey } from '../../src/i18n/messages';
/**
 * Run director flow on the real simulation with brainless stand-in enemies: a whole "cheated" run (teleport the party
 * along objectivePos, kill hostiles once they engage), forces gating, deaths / respawns / wipes / the death limit,
 * the clock, solo scaling and adaptive bounds.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../../src/core/tuning';
import type { Entity, SimEvent, Vec2 } from '../../src/core/types';
import { getBlueprint } from '../../src/run/dungeons';
import { eventsOf, makeRun, moveParty, type RunFixture } from './helpers';

const ENGAGE_RANGE = 12;
/** a hostile must have been in combat this long before the cheat kills it, so the director sees the engage */
const ENGAGE_GRACE = 0.5;

interface CheatOpts {
  /** jump straight past the corridor and ignore optional packs (a careless party) */
  careless?: boolean;
  /** called after every tick */
  onTick?(f: RunFixture, evs: SimEvent[]): void;
  maxSeconds?: number;
}

function cheatRun(f: RunFixture, opts: CheatOpts = {}): void {
  const s = f.director.state;
  const layout = f.world.layout;
  const engagedAt = new Map<number, number>();
  if (opts.careless) {
    moveParty(f, layout.rooms[2].entry);
    f.tick();
  }
  const limit = Math.round((opts.maxSeconds ?? 1200) * 60);
  for (let i = 0; i < limit && s.phase !== 'complete' && s.phase !== 'failed'; i++) {
    const now = f.world.time;
    for (const h of f.world.hostiles()) {
      if (!h.inCombat) continue;
      const at = engagedAt.get(h.id);
      if (at === undefined) engagedAt.set(h.id, now);
      else if (now - at >= ENGAGE_GRACE) f.world.kill(h, f.player.id);
    }
    for (const h of f.world.hostiles()) {
      if (!h.inCombat && Math.hypot(h.pos.x - f.player.pos.x, h.pos.z - f.player.pos.z) <= ENGAGE_RANGE) f.world.alertPack(h, f.player.id);
    }
    let goal: Vec2 | null = s.objectivePos;
    if (opts.careless && (msgKey(s.objective) === 'objective.thin')) goal = layout.rooms[s.roomIndex + 1].entry;
    if (goal && i % 10 === 0) moveParty(f, goal);
    const evs = f.tick();
    opts.onTick?.(f, evs);
  }
}

function doorLog(evs: SimEvent[], id: string): boolean[] {
  return eventsOf(evs, 'door').filter((e) => e.doorId === id).map((e) => e.open);
}

const BOSS_NAMES: Record<string, string[]> = {
  'dg.emberfall': ['Kiln-Warden Dross', 'Vharn the Unquenched'],
  'dg.reliquary': ['The Silt Abbot', 'Ysolde of the Still Water'],
  'dg.moonwake': [getBlueprint('dg.moonwake').info.minibossName ?? '', getBlueprint('dg.moonwake').info.bossName],
};

for (const dungeonId of ['dg.emberfall', 'dg.reliquary', 'dg.moonwake']) {
  test(dungeonId + ': a cheated run clears every room in order, gates and locks doors, and completes in time', () => {
    const f = makeRun(dungeonId, { seed: 11 });
    const s = f.director.state;
    const range = TUNING.run.adaptiveRange;
    let objectiveGaps = 0;
    cheatRun(f, {
      onTick: (fx) => {
        const st = fx.director.state;
        if (st.phase === 'active' && st.objectivePos === null) objectiveGaps++;
        if (st.objectivePos) assert.ok(Number.isFinite(st.objectivePos.x) && Number.isFinite(st.objectivePos.z));
        assert.ok(st.scaling.adaptive >= -range - 1e-12 && st.scaling.adaptive <= range + 1e-12);
      },
    });
    const evs = f.events;
    assert.equal(s.phase, 'complete');
    assert.equal(objectiveGaps, 0, 'objectivePos is always set while the run is active');

    const ids = s.rooms.map((r) => r.id);
    assert.deepEqual(eventsOf(evs, 'roomCleared').map((e) => e.roomId), [ids[1], ids[2], ids[3], ids[4], ids[5], ids[7]]);
    assert.ok(s.rooms.every((r) => r.state === 'cleared'));
    assert.deepEqual(eventsOf(evs, 'roomEnter').map((e) => e.roomId), ids.slice(1));
    const checkpoints = eventsOf(evs, 'checkpoint');
    assert.equal(checkpoints.length, 7);
    // boss rooms regroup outside the boss door, every other room at its entry
    const layout = f.world.layout;
    checkpoints.forEach((c, k) => {
      const room = layout.rooms[k + 1];
      if (room.kind === 'boss' || room.kind === 'miniboss') {
        const prev = layout.rooms[k];
        assert.ok(c.pos.x >= prev.minX && c.pos.x < prev.maxX && c.pos.z >= prev.minZ && c.pos.z < prev.maxZ, room.id + ' checkpoint outside the boss room');
        assert.ok(Math.hypot(c.pos.x - room.center.x, c.pos.z - room.center.z) > 15);
      } else {
        assert.deepEqual(c.pos, room.entry);
      }
    });

    const waves = eventsOf(evs, 'waveStart');
    assert.deepEqual(waves.map((w) => w.roomId + ':' + w.wave + '/' + w.of), [
      ids[2] + ':1/3', ids[2] + ':2/3', ids[2] + ':3/3', ids[5] + ':1/4', ids[5] + ':2/4', ids[5] + ':3/4', ids[5] + ':4/4',
    ]);
    assert.equal(eventsOf(evs, 'waveCleared').length, 7);

    // arena entry locks after the grace and reopens on clear; gates open once and boss rooms lock while engaged
    assert.deepEqual(doorLog(evs, ids[1] + '>' + ids[2]), [false, true]);
    assert.deepEqual(doorLog(evs, ids[2] + '>' + ids[3]), [true]);
    assert.deepEqual(doorLog(evs, ids[3] + '>' + ids[4]), [true, false, true]);
    assert.deepEqual(doorLog(evs, ids[4] + '>' + ids[5]), [true, false, true]);
    assert.deepEqual(doorLog(evs, ids[5] + '>' + ids[6]), [true]);
    assert.deepEqual(doorLog(evs, ids[6] + '>' + ids[7]), [true, false, true]);

    const engage = eventsOf(evs, 'bossEngage');
    const defeated = eventsOf(evs, 'bossDefeated');
    const names = BOSS_NAMES[dungeonId];
    assert.deepEqual(engage.map((e) => renderMsg({content:"boss", id:e.defId,field:"name"})), names);
    assert.ok(engage.every((e) => renderMsg({content:'boss',id:e.defId,field:'title'}).length > 0));
    assert.deepEqual(defeated.map((e) => renderMsg({content:"boss", id:e.defId,field:"name"})), names);
    assert.equal(s.bossId, null);

    const done = eventsOf(evs, 'runComplete');
    assert.equal(done.length, 1);
    const r = done[0].result;
    assert.equal(r, s.result);
    assert.ok(r.success && r.timed);
    assert.equal(r.upgrade, 3);
    assert.equal(r.deaths, 0);
    assert.equal(r.members.length, 5);
    assert.ok(r.members.some((m) => m.isPlayer));
    assert.ok(s.forces >= s.forcesRequired && r.forcesPct === 100);
    assert.ok(r.score > 0);
    assert.deepEqual(eventsOf(evs, 'runPhase').map((e) => e.phase), ['active', 'complete']);
  });
}

test('the same seed and the same inputs replay the same run', () => {
  const trace = (): string => {
    const f = makeRun('dg.reliquary', { seed: 5 });
    cheatRun(f);
    return JSON.stringify([f.director.state.elapsed, f.director.state.forces, f.director.state.forcesRequired,
      f.events.filter((e) => e.type === 'waveStart' || e.type === 'roomCleared' || e.type === 'forces')]);
  };
  assert.equal(trace(), trace());
});

test('forces gate: a careless party is held at the final door until it kills enough, then the door opens', () => {
  const f = makeRun('dg.emberfall', { seed: 3 });
  const s = f.director.state;
  const bossDoor = f.world.layout.doors.find((d) => d.kind === 'boss');
  assert.ok(bossDoor);
  let checkedShortfall = false;
  cheatRun(f, {
    careless: true,
    onTick: (fx, evs) => {
      if (checkedShortfall || s.roomIndex !== 6 || s.rooms[6].state !== 'cleared') return;
      if (!eventsOf(evs, 'announce').some((a) => (msgKey(a.msg) === 'announce.sealHolds'))) return;
      checkedShortfall = true;
      assert.ok(s.forces < s.forcesRequired, 'arrived short of forces');
      assert.equal(bossDoor.open, false);
      assert.ok((msgKey(s.objective) === 'objective.slay'));
      assert.ok(s.objectivePos, 'objective points at remaining trash');
      const target = fx.world.hostiles().find((h) => h.forces > 0 && s.objectivePos && Math.hypot(h.pos.x - s.objectivePos.x, h.pos.z - s.objectivePos.z) < 0.01);
      assert.ok(target, 'objectivePos sits on a living trash enemy');
    },
  });
  assert.ok(checkedShortfall, 'the shortfall was announced at the door');
  assert.equal(s.phase, 'complete');
  assert.ok(eventsOf(f.events, 'announce').some((a) => (msgKey(a.msg) === 'announce.wayOpen')));
});

function begin(f: RunFixture): void {
  f.director.begin();
  f.tick();
}

test('death: penalty, timerPenalty event, 3 s respawn out of combat beside an ally at 40% hp', () => {
  const f = makeRun('dg.emberfall');
  begin(f);
  const s = f.director.state;
  const victim = f.party[1];
  f.world.kill(victim, null);
  const evs = f.run(0.1);
  assert.equal(s.deaths, 1);
  assert.equal(s.penalty, TUNING.run.deathPenalty);
  assert.deepEqual(eventsOf(evs, 'timerPenalty').map((e) => [e.seconds, e.reason]), [[TUNING.run.deathPenalty, 'death']]);
  assert.ok(s.respawns[victim.id] > 0 && s.respawns[victim.id] <= 3);
  f.run(2.7);
  assert.equal(victim.alive, false);
  f.run(0.4);
  assert.ok(victim.alive, 'respawned after 3 s');
  assert.equal(s.respawns[victim.id], undefined);
  assert.ok(Math.abs(victim.hp - victim.stats.maxHp * 0.4) < 1);
  const nearest = Math.min(...f.world.party().filter((p) => p !== victim).map((p) => Math.hypot(p.pos.x - victim.pos.x, p.pos.z - victim.pos.z)));
  assert.ok(nearest < 2.5, 'beside a living ally');
});

test('death in combat: the respawn waits the full TUNING.run.respawnDelay', () => {
  const f = makeRun('dg.emberfall');
  begin(f);
  const foe = f.world.hostiles().find((h) => h.tier !== 'boss' && h.tier !== 'miniboss') as Entity;
  f.world.alertPack(foe, f.player.id);
  const victim = f.party[2];
  f.world.kill(victim, null);
  f.run(TUNING.run.respawnDelay - 0.3);
  assert.equal(victim.alive, false);
  f.run(0.5);
  assert.ok(victim.alive);
});

test('wipe: penalty, party back at the checkpoint at full hp after 2 s, pulled enemies reset home', () => {
  const f = makeRun('dg.emberfall', { depth: 10 });
  const s = f.director.state;
  moveParty(f, f.world.layout.rooms[1].entry);
  f.run(0.2);
  assert.equal(s.phase, 'active', 'leaving the start room starts the clock');
  assert.deepEqual(s.checkpoint, f.world.layout.rooms[1].entry);
  const pack = f.world.hostiles().filter((h) => h.packId === f.world.hostiles()[0].packId);
  f.world.alertPack(pack[0], f.player.id);
  pack[0].hp = 10;
  f.world.teleport(pack[0], { x: pack[0].homePos.x + 4, z: pack[0].homePos.z });
  for (const p of f.party) f.world.kill(p, null);
  const evs = f.run(0.1);
  assert.equal(eventsOf(evs, 'wipe').length, 1);
  assert.equal(s.deaths, 5);
  assert.equal(s.deathLimit, 8);
  assert.equal(s.phase, 'active');
  assert.equal(s.penalty, 65);
  assert.equal(s.penalty, 5 * TUNING.run.deathPenalty + TUNING.run.wipePenalty);
  assert.ok(eventsOf(evs, 'timerPenalty').some((e) => e.reason === 'wipe' && e.seconds === TUNING.run.wipePenalty));
  f.run(1.7);
  assert.ok(f.party.every((p) => !p.alive));
  f.run(0.4);
  assert.equal(new Set(f.party.map(p => `${p.pos.x},${p.pos.z}`)).size, 5);
  for (const p of f.party) {
    assert.ok(f.world.isWalkable(p.pos, p.radius));
    assert.ok(p.alive);
    assert.equal(p.hp, p.stats.maxHp);
    assert.ok(Math.hypot(p.pos.x - s.checkpoint.x, p.pos.z - s.checkpoint.z) < 2.5);
  }
  assert.equal(pack[0].inCombat, false);
  assert.equal(pack[0].hp, pack[0].stats.maxHp);
  assert.ok(Math.hypot(pack[0].pos.x - pack[0].homePos.x, pack[0].pos.z - pack[0].homePos.z) < 0.5);
});

test('wipe in an arena takes the unfinished wave back (forces too) and the arena re-arms', () => {
  const f = makeRun('dg.reliquary');
  const s = f.director.state;
  const arena = f.world.layout.rooms[2];
  const entry = f.world.layout.doors.find((d) => d.id === s.rooms[1].id + '>' + arena.id);
  assert.ok(entry);
  moveParty(f, arena.entry);
  f.run(1.0);
  assert.equal(entry.open, true, 'grace period before the lock');
  f.run(0.7);
  assert.equal(entry.open, false, 'arena locked');
  f.run(1.2);
  const wave = f.world.hostiles().filter((h) => h.tags.includes('run:wave'));
  assert.ok(wave.length >= 2);
  for (const h of wave) assert.ok(Math.hypot(h.pos.x - f.player.pos.x, h.pos.z - f.player.pos.z) > 5, 'spawned out of immediate reach');
  f.world.kill(wave[0], f.player.id);
  f.run(0.1);
  assert.equal(s.forces, wave[0].forces);
  for (const p of f.party) f.world.kill(p, null);
  f.run(2.2);
  assert.equal(s.forces, 0, 'credit for the restarted wave is taken back');
  assert.equal(f.world.hostiles().filter((h) => h.tags.includes('run:wave')).length, 0);
  assert.equal(entry.open, true, 'doors unlock after the wipe');
  assert.equal(s.rooms[2].wave, 0);
  const evs = f.run(3 + 1.6 + 1.1);
  assert.deepEqual(eventsOf(evs, 'waveStart').map((e) => e.wave), [1], 'the arena restarts from wave 1');
  assert.ok(f.world.hostiles().some((h) => h.tags.includes('run:wave')));
});

test('death limit: exceeding it fails the run with a result', () => {
  const f = makeRun('dg.emberfall', { depth: 10 });
  begin(f);
  const s = f.director.state;
  assert.equal(s.deathLimit, 8);
  const victim = f.party[1];
  for (let i = 0; i <= s.deathLimit; i++) {
    f.world.kill(victim, null);
    f.run(0.05);
    if (i < s.deathLimit) {
      assert.equal(s.phase, 'active');
      f.world.revive(victim, 1);
    }
  }
  assert.equal(s.phase, 'failed');
  assert.equal(s.result?.failReason, 'deaths');
  assert.equal(s.result?.success, false);
  assert.equal(s.result?.upgrade, 0);
  const done = eventsOf(f.events, 'runComplete');
  assert.equal(done.length, 1);
  assert.equal(done[0].result.success, false);
  assert.equal(s.objectivePos, null);
});

test('abandon fails the run; the clock only runs once the run is active', () => {
  const f = makeRun('dg.reliquary');
  const s = f.director.state;
  f.run(2);
  assert.equal(s.phase, 'intro');
  assert.equal(s.elapsed, 0);
  f.director.begin();
  f.run(2);
  assert.ok(Math.abs(s.elapsed - 2) < 0.05);
  f.director.abandon();
  assert.equal(s.phase, 'failed');
  assert.equal(s.result?.failReason, 'abandoned');
  const t = s.elapsed;
  f.run(1);
  assert.equal(s.elapsed, t, 'the clock stops when the run ends');
});

test('solo scaling: weaker hostiles and smaller wave budgets than party mode', () => {
  const party = makeRun('dg.emberfall', { seed: 4 });
  const solo = makeRun('dg.emberfall', { seed: 4, partyMode: 'solo' });
  assert.equal(solo.party.length, 1);
  assert.equal(solo.director.state.scaling.hpMult, TUNING.run.soloHpMult);
  assert.equal(solo.director.state.scaling.dmgMult, TUNING.run.soloDmgMult);
  assert.ok(solo.director.state.scaling.partyScale < 1);
  const hp = (f: RunFixture): number => f.world.hostiles().find((h) => h.defId === 'mob.ember.thrall')?.stats.maxHp ?? NaN;
  assert.ok(Math.abs(hp(solo) - hp(party) / party.director.state.scaling.hpMult * TUNING.run.soloHpMult) < 1e-6);
  assert.ok(solo.director.state.forcesRequired < party.director.state.forcesRequired, 'smaller planned waves');
  const deep = makeRun('dg.emberfall', { seed: 4, depth: 6 });
  assert.ok(Math.abs(hp(deep) - hp(party) * TUNING.run.hpPerDepth ** 5) < 1e-6);
});

test('adaptive difficulty drives hostile aggression and stays in bounds during a run', () => {
  const f = makeRun('dg.emberfall', { seed: 8 });
  const s = f.director.state;
  const range = TUNING.run.adaptiveRange;
  let maxSeen = 0;
  cheatRun(f, {
    maxSeconds: 200,
    onTick: (fx) => {
      maxSeen = Math.max(maxSeen, Math.abs(s.scaling.adaptive));
      assert.ok(Math.abs(s.scaling.adaptive) <= range + 1e-12);
      if (fx.world.tick % 30 === 0) {
        for (const h of fx.world.hostiles()) {
          const a = h.custom.aggression as number;
          assert.ok(Number.isFinite(a) && a >= 1 - range - 1e-9 && a <= 1 + range + 1e-9);
        }
      }
    },
  });
  assert.ok(maxSeen > 0, 'a flawless party pushes the adaptive value up');
});
