import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rapierSmoke } from '../../src/physics/rapierReady';

test('rapier compat WASM smoke: dynamic body falls', async () => {
  const r = await rapierSmoke();
  assert.equal(r.ok, true);
  assert.ok(r.y < 2, `expected fall from 2, got y=${r.y}`);
});
