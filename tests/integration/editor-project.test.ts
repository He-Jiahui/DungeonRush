import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdtemp, writeFile, readFile, rm, rmdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { apiPath, projectApi } from '../../scripts/editor-project-api.mjs';

test('project API validates the whole snapshot and rejects stale saves across a restart', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'dr-editor-')),
    file = join(dir, 'project.json');
  await writeFile(file, JSON.stringify({ version: 1, axes: [], objects: null }));
  let service = projectApi({ file, token: 'test-only', origins: 'http://tools.example' });
  const server = createServer((req, res) => service(req, res));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const url = `http://127.0.0.1:${(server.address() as { port: number }).port}${apiPath}`;
  const headers = { Authorization: 'Bearer test-only', Origin: 'http://tools.example' };
  const get = () => fetch(url, { headers });
  const put = (rev: string, data: unknown) =>
    fetch(url, {
      method: 'PUT',
      headers: { ...headers, 'Content-Type': 'application/json', 'If-Match': rev },
      body: JSON.stringify(data),
    });
  try {
    assert.equal((await fetch(url)).status, 401);
    assert.equal((await fetch(url, { headers: { ...headers, Origin: 'http://unknown.example' } })).status, 403);
    const response = await get(),
      rev = response.headers.get('etag')!;
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), headers.Origin);
    const project = await response.json();
    assert.equal(project.axes[0].version,2);
    project.axes[0].defaults.cooldown += 0.125;
    const example = JSON.parse(await readFile('public/objects/examples/warden.pack.json', 'utf8'));
    project.objects.push(...example.objects);
    const invalid = structuredClone(project);
    invalid.axes.pop();
    assert.equal((await put(rev, invalid)).status, 422);
    const saved = await put(rev, project);
    assert.equal(saved.status, 200, await saved.text());
    const after = saved.headers.get('etag');
    assert.notEqual(after, rev);
    assert.equal((await put(rev, project)).status, 412);
    service = projectApi({ file, token: 'test-only', origins: headers.Origin });
    const fresh = await get();
    assert.equal(fresh.headers.get('etag'), after);
    assert.deepEqual(await fresh.json(), project);
  } finally {
    server.close();
    await once(server, 'close');
    await rm(file, { force: true });
    await rmdir(dir);
  }
});
