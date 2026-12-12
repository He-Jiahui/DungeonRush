import assert from 'node:assert/strict';
import test from 'node:test';
import { launchBackend, launchUrl } from '../../src/view/renderCanvas';

test('launch defaults to WebGPU and retains both explicit WebGL aliases', () => {
  for (const search of ['', '?backend=webgpu', '?backend=auto', '?backend=unknown']) {
    assert.equal(launchBackend(search), 'webgpu');
  }
  for (const search of ['?backend=webgl2', '?backend=webgl']) {
    assert.equal(launchBackend(search), 'webgl2');
  }
});

test('switching renderers preserves the site prefix, other options and LAN fragment', () => {
  const start = 'https://example.test/DungeonRush/?locale=en-XA&backend=webgl&backend=webgl2#rooms';
  const gpu = launchUrl(start, 'webgpu');
  assert.equal(gpu, 'https://example.test/DungeonRush/?locale=en-XA&backend=webgpu#rooms');
  assert.equal(launchBackend(new URL(launchUrl(gpu, 'webgl2')).search), 'webgl2');
});
