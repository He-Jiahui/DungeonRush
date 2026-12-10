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

test('gameplay receipts keep a live socket connected while control pongs are delayed', () => {
  const peer = new PeerHeartbeat(0);
  peer.sceneStarted(0);
  peer.receivedInput(1000);
  peer.probe(5000);
  peer.receivedInput(14000);
  peer.probe(15000);
  assert.equal(peer.expired(25000), false);
  peer.probe(25000);
  assert.equal(peer.expired(29000), true);
});

test('the host sends a fresh probe after stalling with an older one outstanding', () => {
  const peer = new PeerHeartbeat(0);
  peer.probe(5000);
  peer.resumePolling();
  assert.equal(peer.expired(45000), false);
  peer.probe(45000);
  assert.equal(peer.expired(50000), false);
  peer.probe(50000);
  assert.equal(peer.expired(55000), true);
});
