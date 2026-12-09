import test from 'node:test';
import assert from 'node:assert/strict';
import { PeerHeartbeat } from '../../src/server/heartbeat';

test('an unresponsive peer times out at 15 seconds under normal five-second polling', () => {
  const peer = new PeerHeartbeat(0);
  peer.probe(5000);
  peer.probe(10000);
  assert.equal(peer.expired(14999), false);
  assert.equal(peer.expired(15000), true);
});

test('after a long host stall, a peer can answer the first probe before being declared lost', () => {
  const peer = new PeerHeartbeat(0);
  assert.equal(peer.expired(30000), false);
  peer.probe(30000);
  assert.equal(peer.expired(35000), false);
  peer.acknowledge(35001);
  assert.equal(peer.expired(40000), false);
  peer.probe(40000);
  assert.equal(peer.expired(50001), true);
});

test('the cold scene grace ends on first input and expires even when a client never finishes loading',()=>{
  const peer=new PeerHeartbeat(0);
  peer.sceneStarted(1000);peer.probe(5000);
  assert.equal(peer.expired(175000),false);
  assert.equal(peer.expired(241000),true);
  peer.sceneStarted(250000);peer.receivedInput(270000);
  peer.probe(275000);
  assert.equal(peer.expired(284999),false);
  assert.equal(peer.expired(285000),true);
});
