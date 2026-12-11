import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { Group, InstancedMesh } from 'three';
import { buildLayout } from '../../src/run';
import { sceneryReady } from '../../src/view/scenes/assets';
import { droveCamp } from '../../src/view/scenes/drove-camp';
import { Disposer } from '../../src/view/util';

test('returning to camp installs independent wagon meshes before entry prewarm', async (t) => {
  const bytes = new Uint8Array(await readFile(new URL('../../public/hd/steppe/drove-camp.mesh.gz', import.meta.url)));
  const layout = buildLayout('dg.steppe', 242);
  const windowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
  t.after(() => {
    if (windowDescriptor) Object.defineProperty(globalThis, 'window', windowDescriptor);
    else Reflect.deleteProperty(globalThis, 'window');
  });

  let finishFirst!: (response: Response) => void;
  let requests = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    if (++requests === 1) return new Promise<Response>(resolve => { finishFirst = resolve; });
    return new Response(bytes);
  });
  function enter() {
    const group = new Group(), owner = new Disposer();
    droveCamp(layout, group, owner, {value: 0});
    return {group, owner};
  }

  const cancelled = enter();
  cancelled.owner.dispose();
  finishFirst(new Response(bytes));
  await sceneryReady();
  assert.equal(cancelled.group.children.length, 0);

  const first = enter();
  await sceneryReady();
  const returned = enter();
  t.after(() => returned.owner.dispose());
  assert.equal(requests, 2);
  for (const name of ['Drove wagons', 'Wagon-ring fire']) {
    const original = first.group.getObjectByName(name);
    const copy = returned.group.getObjectByName(name);
    assert.ok(original instanceof InstancedMesh && copy instanceof InstancedMesh);
    assert.equal(copy.userData.prewarmOnEntry, true);
    assert.deepEqual(copy.instanceMatrix.array, original.instanceMatrix.array);
    assert.notEqual(copy.geometry, original.geometry);
    assert.notEqual(copy.geometry.attributes.position.array, original.geometry.attributes.position.array);
    assert.deepEqual(copy.geometry.attributes.position.array, original.geometry.attributes.position.array);
  }
  first.owner.dispose();
});
