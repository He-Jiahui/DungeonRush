import assert from 'node:assert/strict';
import test from 'node:test';
import { collectSceneAssets, track } from '../../src/view/scenes/assets';
import { drawEntryFrame, loadSceneAssets } from '../../src/view/sceneLoad';

test('entry counts only the active scene and advances on completion in any order', async () => {
  const other = new Promise<void>(() => {});
  let finish!: () => void;
  const delayed = new Promise<void>(resolve => { finish = resolve; });
  const jobs = collectSceneAssets(() => {
    track(delayed);
    track(other, false);
    assert.deepEqual(collectSceneAssets(() => track(other)), [other]);
    track(Promise.resolve());
  });
  const events: unknown[] = [];
  const loaded = loadSceneAssets(jobs, (...args) => events.push(args));
  await Promise.resolve();
  assert.deepEqual(events, [['assets', 10, 0, 2], ['assets', 41, 1, 2]]);
  finish();
  await loaded;
  assert.deepEqual(events.at(-1), ['assets', 72, 2, 2]);
});

test('required scene failures reject entry and later scenes start with a fresh list', async () => {
  assert.throws(() => collectSceneAssets(() => { throw new Error('layout'); }), /layout/);
  const jobs = collectSceneAssets(() => track(Promise.reject(new Error('material'))));
  const progress: number[] = [];
  await assert.rejects(loadSceneAssets(jobs, (_, n) => progress.push(n)), /material/);
  assert.deepEqual(progress, [10]);
  assert.deepEqual(collectSceneAssets(() => {}), []);
});

test('a rejected WebGPU submit cannot unlock entry and a throwing draw still closes the scope', async () => {
  const calls: string[] = [];
  let error: {message: string} | null = {message: 'Destroyed texture'};
  const device = {
    pushErrorScope(filter: string) { calls.push(filter); },
    async popErrorScope() { calls.push('pop'); return error; },
  } as unknown as GPUDevice;
  await assert.rejects(drawEntryFrame(device, () => calls.push('draw')), /Destroyed texture/);
  error = null;
  await assert.rejects(drawEntryFrame(device, () => { throw Error('draw'); }), /draw/);
  assert.deepEqual(calls, ['validation', 'draw', 'pop', 'validation', 'pop']);
});
