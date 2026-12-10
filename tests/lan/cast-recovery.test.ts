import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { NetSession } from '../../src/net/netSession';
import { parse, stringify, wireLayout, Writer } from '../../src/net/replicate';
import { castHistory } from '../../src/net/castHistory';

test('a reconnect recovers the current cast age without replaying combat events', () => {
  const session = createSession({role:'dps', dungeonId:'gw.outpost', depth:1, seed:7, partyMode:'solo'}, newProfile());
  const { world, player } = session;
  const writer = new Writer(false);
  writer.snap(session, []);
  const id = player.id, abilityId = player.loadout.basic!, castId = 42;
  world.emit({type:'abilityStart', id, abilityId, castId, yaw:0, castTime:2, telegraph:null, interruptible:true});
  const peer = new NetSession(session.options, id, wireLayout(world.layout));
  const reconnect = () => peer.apply(parse(stringify(new Writer(false).snap(session, []))));
  reconnect();
  assert.equal(peer.world.restoredCasts?.find(c => c.event.castId === castId)?.event.type, 'abilityStart');
  world.emit({type:'abilityRelease', id, abilityId, castId, yaw:0, pos:{...player.pos}, aimPoint:{...player.pos}, feel:'medium'});
  for (let tick = 0; tick < 12; tick++) session.step();
  reconnect();
  const casts = peer.world.restoredCasts!;
  const [cast] = casts.filter(c => c.event.castId === castId);
  assert.equal(cast.event.type, 'abilityRelease');
  assert.ok(cast.age > 0);
  assert.deepEqual(peer.drain(), []);
  peer.apply(writer.snap(session, []));
  assert.equal(peer.world.restoredCasts, casts);
  world.emit({type:'wipe'});
  reconnect();
  assert.deepEqual(peer.world.restoredCasts, []);
});

test('a reconnect only restores the visible release, even for a long-lived effect', () => {
  const { world, player } = createSession({role:'dps', dungeonId:'gw.outpost', depth:1, seed:7, partyMode:'solo'}, newProfile());
  const history = castHistory(world);
  world.emit({type:'abilityRelease', id:player.id, abilityId:player.loadout.basic!, castId:42, yaw:0,
    pos:{...player.pos}, aimPoint:{...player.pos}, feel:'large'});
  assert.equal(history.at(world.time + .2)[0]?.age,.2);
  assert.deepEqual(history.at(world.time + .33),[]);
});
