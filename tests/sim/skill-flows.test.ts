import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { axes } from '../../src/timeline/axis';
import { getAbility, allClasses, allEnemies } from '../../src/core/registry';
import { suggestedSteps } from '../../src/timeline/flows';
import { recipe } from '../../src/objects/recipes';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { makeTestMemberSpec, makeTestLayout } from '../../src/sim/testing';
import { createWorld } from '../../src/sim';
import type { SimEvent, EffectDef } from '../../src/core/types';
import { Writer, wireLayout, parse, stringify } from '../../src/net/replicate';
import { NetSession } from '../../src/net/netSession';
installContent();
test('every registered axis is staged and belongs to a documented flow, including every spec and hostile kit', () => {
  const flows = [...axes.values()].flatMap((a) => a.flows ?? []),
    ids = new Set(flows.flatMap((f) => f.steps)),
    owners = new Set(flows.map((f) => f.owner));
  for (const [id, a] of axes) {
    assert.ok(a.clips.length && a.rules && ids.has(id), id);
  }
  for (const c of allClasses()) for (const spec of c.specs ?? []) assert.ok(owners.has(spec.id), spec.id);
  for (const e of allEnemies()) if (e.abilities.length) assert.ok(owners.has(e.id), e.id);
});
test('Hoarfrost completes all five releases against the same target, starts manually and replicates the follow-up hint', () => {
  const s = createSession(
    {
      dungeonId: 'dg.emberfall',
      depth: 1,
      role: 'dps',
      classKey: 'mage',
      spec: 2,
      seed: 242,
      partyMode: 'solo',
    },
    newProfile(),
  );
  const w = s.world,
    p = s.player;
  for (const h of w.hostiles()) w.despawn(h.id);
  p.brain = null;
  const target = w.spawnEnemy('mob.ember.crusher', w.nearestWalkable({ x: p.pos.x, z: p.pos.z + 2 }, 0.5));
  target.brain = null;
  target.stats.maxHp = target.hp = 50000;
  const flow = axes.get('mage.hf.quill1')!.flows!.find((f) => f.steps.length === 5)!;
  const log: SimEvent[] = [];
  w.onEvent((e) => log.push(e));
  for (const id of flow.steps)
    if (!p.abilities.some((a) => a.def.id === id))
      p.abilities.push({ def: getAbility(id), charges: 1, cooldownLeft: 0, lockout: 0 });
  p.resource = p.stats.maxResource;
  const aim = { targetId: target.id, point: target.pos, yaw: p.yaw };
  for (const [i, id] of flow.steps.entries()) {
    assert.ok(w.tryUseAbility(p, id, aim), id);
    for (let frame = 0; p.action && frame < 240; frame++) s.step();
    assert.ok(log.some((e) => e.type === 'abilityRelease' && e.abilityId === id));
    if (i === 0) {
      assert.ok(suggestedSteps(w, p).includes(flow.steps[1]));
      const peer = new NetSession(s.options, p.id, wireLayout(w.layout));
      peer.apply(parse(stringify(new Writer(false).snap(s, []))));
      assert.equal(peer.player.flowHint?.id, flow.steps[1]);
    }
    if (i === 3) assert.ok(w.hasStatus(target, 'st.chilled'));
  }
  assert.equal(log.filter((e) => e.type === 'abilityRelease' && e.id === p.id).length, 5);
  assert.ok(log.filter((e) => e.type === 'damage' && e.abilityId === 'mage.hf.break').length >= 2);
});
test('bounces land on distinct victims at spaced ticks; allies select the injured, and waves reach near allies first', () => {
  const w = createWorld({ layout: makeTestLayout(42, 42), seed: 242 });
  const member = (x: number, hp: number) => {
    const a = w.spawnPartyMember(makeTestMemberSpec('healer'), { x, z: 20 }, 0);
    a.hp = a.stats.maxHp * hp;
    a.brain = null;
    return a;
  };
  const p = member(10, 0.95),
    near = member(12, 0.6),
    far = member(16, 0.3);
  const mobs = [12, 15, 18].map((x) => w.spawnEnemy('mob.ember.crusher', { x, z: 24 }));
  for (const m of mobs) {
    m.brain = null;
    m.stats.maxHp = m.hp = 50000;
  }
  const log: SimEvent[] = [];
  w.onEvent((e) => log.push(e));
  const cast = (id: string, fx: EffectDef, t = near) =>
    w.applyEffects(p, [fx], { abilityId: id, target: t, origin: p.pos, aimPoint: t.pos, yaw: 0 });
  const frames = (n: number) => {
    for (let i = 0; i < n; i++) w.step(1 / 60);
  };
  cast('test.lightning', recipe('lightningChain')!, mobs[0]);
  frames(40);
  const hits = log.filter((e) => e.type === 'damage' && e.abilityId === 'test.lightning');
  assert.equal(hits.length, 3);
  assert.equal(new Set(hits.map((e) => e.type === 'damage' && e.targetId)).size, 3);
  assert.ok(hits[1].simTick! >= hits[0].simTick! + 5);
  for (const e of [p, near, far]) e.hp = e.stats.maxHp * 0.2;
  cast('test.mend', recipe('mendingChain')!);
  frames(60);
  assert.equal(log.filter((e) => e.type === 'skillLink' && e.abilityId === 'test.mend').length, 3);
  for (const e of [p, near, far]) e.hp = e.stats.maxHp * 0.2;
  cast('test.wave', recipe('mendingWave')!);
  frames(60);
  const heals = log.filter((e) => e.type === 'heal' && e.abilityId === 'test.wave');
  assert.equal(heals.length, 3);
  assert.ok(
    heals.find((e) => e.type === 'heal' && e.targetId === far.id)!.simTick! >
      heals.find((e) => e.type === 'heal' && e.targetId === near.id)!.simTick!,
  );
});
