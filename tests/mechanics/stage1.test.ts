import test from 'node:test';
import assert from 'node:assert/strict';
import index from '../../design/PATTERNS-INDEX.json';
import { installContent } from '../../src/content';
import { pattern, patterns, glyphTokens, bandOf, slipTuning, tellOf } from '../../src/mechanics/library';
import { glyphPath } from '../../src/ui/glyphs/mech';
import { allAbilities, getAbility, getEnemy } from '../../src/core/registry';
import { makeRng } from '../../src/core/math';
import { curve, delay, SlipLedger, type Slip } from '../../src/ai/slips';
import { getSlate, estimateHit } from '../../src/ai/slate';
import { mergeGate } from '../../src/ai/waymaking';
import { arenaWorld, spawnDummy, run, spawnCompanion } from '../ai/harness';
import { createCompanionBrain } from '../../src/ai/party';
import type { RunState } from '../../src/core/types';
import { conflict } from '../../src/mechanics/conflicts';
import { planPack } from '../../src/mechanics/packs';
import { signStrip } from '../../src/mechanics/signs';
import { observeFolio, commitFolio, readFolio } from '../../src/meta/folio';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
installContent();
test('library: contiguous permanent IDs, all 69 glyphs and corrected native answers', () => {
  assert.deepEqual(
    [...patterns.keys()],
    Array.from({ length: 122 }, (_, i) => 'MP-' + String(i + 1).padStart(3, '0')),
  );
  assert.equal(glyphTokens.length, 69);
  for (const id of glyphTokens) assert.match(glyphPath(id), /^M/);
  for (const r of index.patterns) {
    assert.ok(r.answers.length && r.tells.length && r.signs.length);
    for (const id of [...r.signs, ...r.answers.map((v) => 'mech.answer.' + v), ...r.tells.map((v) => 'mech.tell.' + v)])
      assert.ok(glyphTokens.includes(id));
  }
  assert.equal(getAbility('e.crusher.quake').pattern, 'MP-011');
  assert.equal(getAbility('e.thrall.cleave').pattern, 'MP-102');
  assert.equal(getAbility('e.husk.drag').pattern, undefined);
});
test('leads: channels preserve the held window and every depth leaves time to cover', () => {
  for (const id of ['e.chanter.dirge', 'e.cantor.reproach']) assert.ok(tellOf(getAbility(id), 1)!.heldWindow >= 1.6);
  for (let d = 1; d <= 30; d++) assert.ok(0.45 - delay('SD-D1', d) >= 0.14999);
  assert.equal(bandOf(10), 4);
});
test('slip-curve: empirical rates against the authored line at all six checkpoints', () => {
  for (const d of [1, 3, 6, 10, 15, 30])
    for (const [id, r] of Object.entries(slipTuning.rates)) {
      const l = new SlipLedger(242, d);
      let count = 0;
      for (let i = 0; i < 10000; i++)
        if (l.decide(1, String(i), id as Slip, i * 9, 950, false, false) === 'taken') count++;
      assert.ok(Math.abs(count / 10000 - curve(r, d)) <= 0.015, `${d} ${id}: ${count}`);
    }
});
test('fatal-guard: Knell, lethal and party-fail bypass the random stream, including a prior slip becoming lethal', () => {
  for (let depth = 1; depth <= 20; depth++)
    for (let seed = 0; seed < 2000; seed++) {
      const l = new SlipLedger(seed, depth);
      l.decide(1, 'event', 'SL-D1', 0, 950, false, false);
      assert.equal(l.decide(1, 'event', 'SL-D1', 0.2, 950, true, false), 'fatal');
      assert.equal(l.entries.at(-1)?.roll, null);
    }
  assert.deepEqual(
    [...patterns.values()].filter((p) => p.partyFail).map((p) => p.id),
    ['MP-060', 'MP-061', 'MP-068'],
  );
});
test('slip-budget: ground slips have a member cooldown, per-tell cap and damage cap', () => {
  const l = new SlipLedger(10, 6);
  l.rng.next = () => 0;
  assert.equal(l.decide(1, 'a', 'SL-D1', 0, 950, false, false, true), 'taken');
  assert.equal(l.decide(2, 'a', 'SL-D1', 0, 950, false, false, true), 'budget');
  assert.equal(l.decide(1, 'b', 'SL-D1', 7, 950, false, false, true), 'budget');
  l.charge(1, 5, 340);
  assert.equal(l.decide(1, 'c', 'SL-D1', 10, 950, false, false, true), 'budget');
  assert.equal(l.decide(1, 'd', 'SL-D1', 36, 950, false, false, true), 'taken');
});
test('determinism / no-depth-no-slip: Slate and previews leave world RNG, shields, HP and events untouched', () => {
  const a = arenaWorld(42),
    b = arenaWorld(42);
  const m = spawnDummy(a, { x: 16, z: 16 }, 950),
    src = a.spawnEnemy('mob.ember.thrall', { x: 17, z: 16 });
  spawnDummy(b, { x: 16, z: 16 }, 950);
  b.spawnEnemy(src.defId, { x: 17, z: 16 });
  a.addShield(m, 40, 5);
  a.drainEvents();
  const preview = estimateHit(a, src, getAbility('mech.077'), m);
  assert.ok(preview > 0);
  assert.equal(m.shield, 40);
  assert.equal(m.hp, 950);
  assert.deepEqual(a.drainEvents(), []);
  getSlate(a, 6).slips.decide(1, 'x', 'SL-H5', 0, 950, false, false);
  assert.equal(a.rng.next(), b.rng.next());
  assert.equal(delay('SD-R1'), 0.12);
  const l = new SlipLedger(242, undefined);
  for (let i = 0; i < 100; i++) assert.equal(l.decide(1, String(i), 'SL-H4', i, 950, false, false), 'passed');
});
test('merge-gates: each single refusal retains its cause', () => {
  const reasons = [
    'lead',
    'kind',
    'bodies',
    'pressure',
    'mostly-won',
    'load',
    'party',
    'count',
    'conflict',
    'humans',
    'ground',
  ];
  for (let i = 0; i < 11; i++) assert.equal(mergeGate(reasons.map((_, n) => n !== i)), reasons[i]);
  assert.equal(mergeGate(reasons.map(() => true)), null);
});
test('waymaking-pull / leash: real tank Points for the full window then pulls; Follow me does neither', () => {
  for (const follow of [true, false]) {
    const w = arenaWorld(92, 60, 36),
      human = spawnDummy(w, { x: 8, z: 16 });
    human.kind = 'player';
    human.role = 'healer';
    const tank = spawnCompanion(w, 'tank', { x: 10, z: 16 }),
      enemy = w.spawnEnemy('mob.tide.husk', { x: 24, z: 16 }, { packId: 7 });
    enemy.brain = null;
    const rr = {
      objectivePos: enemy.pos,
      phase: 'active',
      rooms: [{ kind: 'pack' }],
      roomIndex: 0,
      options: { partyMode: 'party' },
      forces: 0,
      forcesRequired: 5,
      timeLimit: 500,
      elapsed: 10,
    } as RunState;
    tank.brain = createCompanionBrain('tank', { depth: 1, lead: follow ? 'follow' : 'auto', getRun: () => rr });
    let point = -1,
      pull = -1;
    w.onEvent((ev) => {
      if (ev.type === 'abilityStart' && ev.abilityId === 'ai.point' && point < 0) point = w.time;
      if (ev.type === 'aggro' && ev.id === enemy.id && pull < 0) pull = w.time;
    });
    run(w, 8);
    if (follow) {
      assert.equal(point, -1);
      assert.equal(pull, -1);
    } else {
      assert.ok(point >= 0);
      assert.ok(pull >= point + 0.79, `point ${point}, pull ${pull}`);
    }
  }
});
test('density / recipes: neutral ordinary totals survive rounding; first-meet, room and duplicate control conflicts', () => {
  const base = ['mob.ember.thrall', 'mob.ember.acolyte', 'mob.ember.thrall', 'mob.ember.acolyte'];
  for (let seed = 0; seed < 500; seed++) {
    const pack = planPack(
      base,
      {
        depth: 1,
        small: false,
        solo: false,
        phase: 'Approach',
        recipe: 1,
        eliteId: 'mob.ember.crusher',
        greatLeft: 0,
        met: new Set(),
      },
      makeRng(seed),
    );
    assert.equal(pack.length, 5);
    for (const k of ['maxHp', 'power'] as const) {
      assert.equal(
        pack.reduce((a, b) => a + getEnemy(b.id).stats[k] * (b.opts.hpMult ?? 1), 0),
        base.reduce((a, id) => a + getEnemy(id).stats[k], 0),
      );
    }
    assert.equal(
      pack.reduce((a, b) => a + (b.opts.forces ?? getEnemy(b.id).forces), 0),
      base.reduce((a, id) => a + getEnemy(id).forces, 0),
    );
  }
  const row = (id: string, body: number) => ({ row: pattern(id)!, body });
  assert.equal(conflict([row('MP-096', 1), row('MP-096', 2)], 1), 'C1');
  assert.equal(conflict([row('MP-018', 1), row('MP-029', 2)], 2), 'C3');
  assert.equal(conflict([row('MP-001', 1), row('MP-096', 2)], 2, { met: new Set() }), 'C10');
});
test('control-rules: real marked net roots, can be cleansed, and grace prevents an immediate second control', () => {
  const w = arenaWorld(),
    m = spawnDummy(w, { x: 15, z: 16 }),
    h = w.spawnEnemy('mob.ember.thrall', { x: 15, z: 20 }, { abilities: ['mech.096', 'mech.097'] });
  h.brain = null;
  assert.ok(w.tryUseAbility(h, 'mech.096', { point: m.pos }));
  run(w, 1.15);
  assert.ok(m.rooted);
  w.removeStatus(m, 'st.mech.net');
  assert.ok(w.hasStatus(m, 'st.cc_grace'));
  run(w, 0.6);
  assert.ok(w.tryUseAbility(h, 'mech.097', { targetId: m.id }));
  run(w, 2);
  assert.equal(m.silenced, false);
});
test('overlays / lan-signs: a Great is a slowable elite with replicated rank and moves; the strip reads those facts', () => {
  const w = arenaWorld(),
    m = spawnDummy(w, { x: 15, z: 16 }),
    h = w.spawnEnemy(
      'mob.ember.crusher',
      { x: 18, z: 16 },
      {
        hpMult: 2.5,
        dmgMult: 1.15,
        forces: 14,
        tags: ['rank.great', 'kit.anvilhand', 'pattern.MP-078'],
        abilities: ['mech.078'],
      },
    );
  assert.equal(h.tier, 'elite');
  assert.equal(h.stats.maxHp, 2250);
  assert.equal(h.forces, 14);
  assert.ok(h.knockbackImmune);
  assert.equal(w.applyStatus(h, 'st.mech.net', { srcId: m.id }), null);
  assert.ok(w.applyStatus(h, 'st.mech.web', { srcId: m.id }));
  const expected = signStrip(h, 'dps', 3, 'target', true);
  assert.ok(expected.includes('mech.sign.maul'));
  assert.deepEqual(signStrip({ ...h, custom: {} } as typeof h, 'dps', 3, 'target', true), expected);
});
test('folio-discovery / folio-autoplay: only a visible cast and credited interrupt mark a personal save', () => {
  for (const autoplay of [false, true]) {
    const p = newProfile(),
      s = createSession({ role: 'dps', partyMode: 'solo', dungeonId: 'dg.emberfall', depth: 1, seed: 42, autoplay }, p);
    const e = s.world.spawnEnemy('mob.ember.thrall', s.player.pos, { abilities: ['mech.097'], inCombat: true });
    const id = e.defId + '|MP-097';
    observeFolio(s, [
      {
        type: 'abilityStart',
        id: e.id,
        abilityId: 'mech.097',
        castTime: 1.8,
        telegraph: null,
        interruptible: true,
        yaw: 0,
      },
      { type: 'interrupted', id: e.id, abilityId: 'mech.097', byId: s.playerId },
    ]);
    commitFolio(s, p);
    assert.equal(p.folio!.rows[id], autoplay ? undefined : 2);
    assert.deepEqual(readFolio(p.folio), p.folio);
  }
});
