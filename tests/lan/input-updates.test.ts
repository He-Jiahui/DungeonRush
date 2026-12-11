import { test } from 'node:test';
import assert from 'node:assert/strict';
import { InputUpdates } from '../../src/net/inputUpdates';
import { idleIntent } from '../../src/net/netSession';

test('unchanged held input is refreshed, but action edges and stop commands are sent immediately', () => {
  const updates = new InputUpdates(),
    intent = idleIntent();
  const sent = Array.from({ length: 60 }, (_, i) => updates.shouldSend(intent, (i * 1000) / 60)).filter(
    Boolean,
  );
  assert.equal(sent.length, 4);
  intent.move.x = 1;
  assert.ok(updates.shouldSend(intent, 1000));
  intent.move.x = 0;
  assert.ok(updates.shouldSend(intent, 1017));
  for (const key of ['jump', 'interact'] as const) {
    intent[key] = true;
    assert.ok(updates.shouldSend(intent, 1020));
    assert.ok(updates.shouldSend(intent, 1037));
    delete intent[key];
  }
  intent.use = ['tank.slam'];
  assert.ok(updates.shouldSend(intent, 1040));
  assert.ok(updates.shouldSend(intent, 1057));
  intent.use = [];
  assert.ok(updates.shouldSend(intent, 1060));
  assert.equal(updates.shouldSend(intent, 1077), false);
  updates.reset();
  assert.ok(updates.shouldSend(intent, 1080));
});
