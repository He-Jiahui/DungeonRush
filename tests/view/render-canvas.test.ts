import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBackend } from '../../src/view/renderCanvas';

test('game and editor require WebGPU even on legacy compatibility links', () => {
  for (const search of ['', '?backend=webgpu', '?backend=auto', '?backend=unknown', '?backend=webgl', '?backend=webgl2']) {
    assert.equal(launchBackend(search), 'webgpu');
    assert.equal(launchBackend(search, 'editor'), 'webgpu');
  }
});

test('standalone renderer diagnostics can still request WebGL explicitly', () => {
  assert.equal(launchBackend('', 'tool'), 'webgpu');
  for (const search of ['?backend=webgl2', '?backend=webgl']) {
    assert.equal(launchBackend(search, 'tool'), 'webgl2');
  }
});
