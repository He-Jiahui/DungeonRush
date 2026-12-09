import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLanSession, createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { summaryFromProfile } from '../../src/meta/summary';
import { NetSession } from '../../src/net/netSession';
import { parse, stringify, wireLayout, Writer } from '../../src/net/replicate';
import { BASTION_CORE } from '../../src/run/bastion';
import { getNav } from '../../src/ai/nav';
import { buildLayout } from '../../src/run/layout';
import { floodFrom, reached } from '../../src/run/validate';
import type { PartyMode, RunOptions } from '../../src/core/types';

const approach = { x: BASTION_CORE.x, z: BASTION_CORE.z + 3 };
function options(partyMode: PartyMode): RunOptions {
  return { partyMode, dungeonId: 'dg.steppe', role: 'dps', seed: 7, depth: 1 };
}

test('the crystal is reachable through the pasture without unlocking a door across 64 layout seeds', () => {
  for (let seed = 1; seed <= 64; seed++) {
    const layout = buildLayout('dg.steppe', seed);
    const reachable = floodFrom(layout, layout.spawn, 'current');
    assert.ok(reached(layout, reachable, approach), `seed ${seed}`);
  }
});

test('a remote human can start the optional court; five cleared waves replicate without awarding mandatory forces', () => {
  const profile = newProfile();
  const game = createLanSession(options('party'), [
    { seat: 'dps', classKey: 'dps', summary: summaryFromProfile(profile, 'dps') },
    { seat: 'tank', classKey: 'tank', summary: summaryFromProfile(profile, 'tank') },
  ]);
  const remote = game.world.party().find(p => p.partySeat === 'tank')!;
  const replica = new NetSession(game.options, remote.id, wireLayout(game.world.layout));
  const writer = new Writer();
  const state = game.run.bastion!;
  remote.intent.interact = true;
  game.step();
  assert.equal(state.phase, 'ready');
  assert.ok(getNav(game.world).findPath({ x: 78, z: 56 }, approach));
  game.world.teleport(remote, approach);
  remote.intent.interact = true;
  game.step();
  assert.equal(state.phase, 'active');
  const waves = new Set<number>();
  for (let i = 0; i < 6000 && state.phase === 'active'; i++) {
    for (const e of game.world.hostiles().filter(e => e.tags.includes('bastion.runner'))) {
      assert.equal(e.forces, 0);
      game.world.dealDamage(remote.id, e, e.hp * 2, { raw: true, canCrit: false });
    }
    const events = game.step();
    if (!waves.has(state.wave) || state.phase === 'won') {
      waves.add(state.wave);
      replica.apply(parse(stringify(writer.snap(game, events))));
      assert.deepEqual(replica.run.bastion, state);
    }
  }
  assert.deepEqual([...waves], [1, 2, 3, 4, 5]);
  assert.equal(state.phase, 'won');
  assert.equal(state.integrity, 100);
  assert.equal(game.run.forces, 0);
  assert.equal(game.run.result, null);
});

test('a solo defender who leaves the court loses the crystal, retains dungeon progress and can continue', () => {
  const game = createSession(options('solo'), newProfile());
  game.world.teleport(game.player, approach);
  game.player.intent.interact = true;
  game.step();
  game.world.teleport(game.player, game.world.layout.spawn);
  for (let i = 0; i < 6000 && game.run.bastion!.phase === 'active'; i++) game.step();
  assert.equal(game.run.bastion!.phase, 'lost');
  assert.equal(game.run.bastion!.integrity, 0);
  assert.equal(game.world.hostiles().filter(e => e.tags.includes('bastion.runner')).length, 0);
  assert.equal(game.run.deaths, 0);
  assert.equal(game.run.forces, 0);
  assert.equal(game.run.result, null);
});

for (const land of [false, true]) {
  test(`Cinderhorn's committed lane ${land ? 'hits without exposing' : 'misses and exposes'} the bull`, () => {
    const game = createSession(options('solo'), newProfile());
    const w = game.world;
    const boss = w.spawnEnemy('boss.cinderhorn', { x: 78, z: 65 }, { inCombat: true });
    boss.brain = null;
    w.teleport(game.player, { x: 78, z: 71 });
    assert.ok(w.tryUseAbility(boss, 'boss.cinderhorn.1', { yaw: 0, point: game.player.pos, targetId: game.player.id }));
    assert.equal(boss.action!.telegraph!.kind, 'line');
    if (!land) w.teleport(game.player, { x: 85, z: 71 });
    let hit = false;
    w.onEvent(e => { if (e.type === 'damage' && e.srcId === boss.id && e.abilityId === 'boss.cinderhorn.1') hit = true; });
    for (let i = 0; i < 130; i++) w.step(1 / 60);
    assert.equal(hit, land);
    assert.equal(w.hasStatus(boss, 'st.e.winded'), !land);
  });
}
