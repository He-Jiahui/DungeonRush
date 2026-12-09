import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { loadHdPack } from '../../src/view/hdPacks';

test('HD packs load on demand, coalesce requests, and recover from damaged optional data', async t => {
  const bytes = new Uint8Array([12, 44, 90]);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const asset = { path: 'surface.bin', bytes: bytes.length, sha256 };
  const calls: string[] = [];
  const respond = t.mock.method(globalThis, 'fetch', async (url: string) => {
    calls.push(url);
    if (url === './hd/index.json')
      return Response.json({ version: 1, packs: { steppe: [asset], crags: [asset] } });
    return new Response(url.includes('crags/') ? new Uint8Array([0, 0, 0]) : bytes);
  });
  assert.equal((await loadHdPack('../steppe')).size, 0);
  const pending = loadHdPack('steppe');
  assert.equal(loadHdPack('steppe'), pending);
  assert.deepEqual((await pending).get('surface.bin'), bytes);
  await loadHdPack('steppe');
  assert.deepEqual(calls, ['./hd/index.json', `./hd/steppe/surface.bin?v=${sha256}`]);
  assert.equal((await loadHdPack('crags')).size, 0);
  respond.mock.mockImplementation(async () => new Response(bytes));
  assert.deepEqual((await loadHdPack('crags')).get('surface.bin'), bytes);
});
