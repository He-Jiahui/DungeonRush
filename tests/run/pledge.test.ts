import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installContent } from '../../src/content';
import { vnorm, vsub } from '../../src/core/math';
import type { IGameSession, RunOptions, Vec2 } from '../../src/core/types';
import { createSession } from '../../src/game/session';
import { setLocale } from '../../src/i18n';
import { newProfile } from '../../src/meta/profile';
import { summaryFromProfile } from '../../src/meta/summary';
import { idleIntent, NetSession } from '../../src/net/netSession';
import { parse, stringify, wireLayout, Writer } from '../../src/net/replicate';
import { rulesFingerprint } from '../../src/net/contentHash';
import { replay, RunHost } from '../../src/server/runHost';
import { scripts } from '../../src/run/beats/scripts';
import { playerObjectivePos } from '../../src/run/beats/interact';
import { interactPrompt } from '../../src/ui/beatLabels';

installContent();
setLocale('en');
const steppe: RunOptions = { dungeonId: 'dg.steppe', depth: 6, seed: 261, role: 'tank', partyMode: 'party' };
const point = ({ x, z }: Vec2) => ({ x, z });

/** Walk toward the authored prop as a player would, without placing the hero on the hidden station point. */
function walkToPledge(s: IGameSession, i: number) {
  const station = s.run.beat!.actors[i];
  s.player.intent.move = vnorm(vsub(station.anchor!, s.player.pos));
  for (let tick = 0; tick < 240 && !interactPrompt(s, 'G'); tick++) s.step();
  s.player.intent.move = { x: 0, z: 0 };
  s.step();
}

for (const [i, name] of ['The Herd-horn', 'The Firebreak Rake'].entries()) {
  test(`Steppe camp: accept ${name} once while the clock is stopped`, () => {
    const s = createSession(steppe, newProfile(), false), b = s.run.beat!;
    const station = b.actors[i], next = s.world.layout.rooms[1];
    assert.equal(interactPrompt(s, 'G'), '');
    // A press at spawn cannot use a station across the camp, even with companions on it.
    for (const ally of s.world.party().filter(p => p.kind === 'companion')) {
      s.world.teleport(ally, station);
      ally.intent.interact = true;
    }
    s.player.intent.interact = true;
    s.step();
    assert.equal(s.run.pledge, undefined);
    assert.equal(b.meter.value, 0);

    walkToPledge(s, i);
    assert.deepEqual(point(playerObjectivePos(s)!), point(station));
    const effect=['Call a herd at the final boss.','Grass fires burn out sooner.'][i];
    assert.equal(interactPrompt(s, 'G'), `G · Choose: ${name} · ${effect}`);
    s.player.intent.interact = true;
    assert.deepEqual(s.step().filter(e => e.type === 'pledgeChosen'), [
      { type: 'pledgeChosen', id: b.id, hero: s.playerId, choice: i },
    ]);
    assert.equal(s.run.pledge, i);
    assert.deepEqual([b.meter.value, b.meter.max], [1, 1]);
    assert.equal(b.grade, undefined);
    assert.deepEqual(s.run.beats, []);
    assert.equal(s.run.threadTokens, 0);
    assert.deepEqual([s.run.phase, s.run.elapsed, s.run.deaths], ['intro', 0, 0]);
    assert.deepEqual(s.run.objective, { key: 'objective.advance', params: { room: { content: 'room', id: 'dg.steppe/longgrass' } } });
    assert.deepEqual(playerObjectivePos(s), next.entry);

    s.world.teleport(s.player, b.actors[1 - i]);
    assert.equal(interactPrompt(s, 'G'), '');
    s.player.intent.interact = true;
    assert.ok(!s.step().some(e => e.type === 'stationUse' || e.type === 'pledgeChosen'));
    s.world.teleport(s.player, next.entry);
    s.step();
    assert.equal(s.run.beat?.type, 'chase');
    assert.equal(s.run.phase, 'active');
    assert.equal(s.run.pledge, i);
  });
}

test('both Crags shrine pledges are usable from the road-facing side of their solid props', () => {
  for (const [i, name] of ['Chalk', 'Ink'].entries()) {
    const s = createSession({ ...steppe, dungeonId: 'dg.crags' }, newProfile(), false);
    walkToPledge(s, i);
    assert.equal(interactPrompt(s, 'G'), `G · Choose: ${name} · ${name} ground softens a failed weighing.`);
    s.player.intent.interact = true;
    s.step();
    assert.equal(s.run.pledge, i);
  }
});

test('all authored start and rest pledges complete without scoring a room', () => {
  for (const script of scripts.filter(s=>s.beats.some(b=>b.type==='pledge'))) {
    const spec = script.beats.find(b => b.type === 'pledge')!;
    const s = createSession({ ...steppe, dungeonId: script.dungeonId, partyMode: 'solo' }, newProfile(), false);
    const room = s.world.layout.rooms.find(r => r.id === spec.room)!;
    s.world.teleport(s.player, room.entry);
    s.step();
    const b = s.run.beat!;
    assert.equal(b.id, spec.id);
    s.world.teleport(s.player, b.actors[0]);
    s.player.intent.interact = true;
    s.step();
    assert.equal(s.run.pledge, 0, spec.id);
    assert.equal(b.meter.value, 1, spec.id);
    assert.ok(b.actors.every(a => a.done), spec.id);
    assert.notDeepEqual(s.run.objective, { key: spec.instruction });
    assert.deepEqual(s.run.beats, []);
    assert.equal(s.run.threadTokens, 0);
  }
});

test('a remote seat can accept the other station; the host commits and replicates that choice', () => {
  const profile = newProfile();
  const host = new RunHost(steppe, [
    { seat: 'tank', classKey: 'tank', summary: summaryFromProfile(profile, 'tank') },
    { seat: 'dps2', classKey: 'mage', summary: summaryFromProfile(profile, 'mage') },
  ], true);
  const s = host.session, b = s.run.beat!, remote = host.entity('dps2');
  const client = new NetSession(s.options, remote.id, wireLayout(s.world.layout)), writer = new Writer();
  s.world.teleport(s.player, b.actors[0]);
  s.world.teleport(remote, b.actors[1]);
  client.apply(parse(stringify(writer.snap(s, host.step()))));
  assert.equal(interactPrompt(client, 'Enter'), 'Enter · Choose: The Firebreak Rake · Grass fires burn out sooner.');
  assert.deepEqual(point(playerObjectivePos(s)!), point(b.actors[0]));
  assert.deepEqual(point(playerObjectivePos(client)!), point(b.actors[1]));
  host.input('dps2', { ...idleIntent(), interact: true });
  host.input('dps2', idleIntent()); // another input packet before the authority tick
  const events = host.step();
  client.apply(parse(stringify(writer.snap(s, events))));
  assert.deepEqual(events.filter(e => e.type === 'pledgeChosen'), [{ type: 'pledgeChosen', id: b.id, hero: remote.id, choice: 1 }]);
  assert.equal(client.run.pledge, 1);
  assert.equal(client.run.beat?.meter.value, 1);
  assert.equal(interactPrompt(client, 'Enter'), '');
  assert.deepEqual(client.run.objective, s.run.objective);
  assert.deepEqual(playerObjectivePos(client), s.world.layout.rooms[1].entry);
  host.input('tank', { ...idleIntent(), interact: true });
  assert.ok(!host.step().some(e => e.type === 'pledgeChosen'));
  assert.equal(s.run.pledge, 1);
  assert.throws(() => replay({ ...host.record!, hash: rulesFingerprint(9) }), /Recording version mismatch/);
});

test('autoplay can still leave camp without accepting a pledge', () => {
  const s = createSession({ ...steppe, autoplay: true, role: 'healer' }, newProfile(), false);
  for (let i = 0; i < 400 && s.run.roomIndex === 0; i++) s.step();
  assert.equal(s.run.beat?.room, 'longgrass');
  assert.equal(s.run.pledge, undefined);
  assert.equal(s.run.phase, 'active');
});
