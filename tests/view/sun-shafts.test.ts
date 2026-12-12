import assert from 'node:assert/strict';
import test from 'node:test';
import { DepthTexture, DirectionalLight, LessEqualCompare, PerspectiveCamera, Vector2, WebGLRenderTarget } from 'three';
import type { ShaftFrame } from '../../src/view/lighting-t840u/shaftBudget';

// Exercise the shipped native graph, including its own pinned Three instance.
test('dungeon warnings disconnect the shaft pass immediately, even before hush', async () => {
  const modulePath = '../../public/hd/fx-native/frame.mjs';
  const { NativeFrame } = await import(modulePath);
  const camera = new PerspectiveCamera(), sun = new DirectionalLight();
  const shadow = new DepthTexture(64, 64);
  shadow.compareFunction = LessEqualCompare;
  sun.shadow.map = new WebGLRenderTarget(64, 64, { depthTexture: shadow });
  sun.castShadow = true;
  const size = new Vector2(64, 36);
  const renderer = {
    backend: { isWebGPUBackend: true }, shadowMap: { enabled: true }, info: {}, dispose() {},
    getDrawingBufferSize: (out: Vector2) => out.copy(size),
  };
  const frame = new NativeFrame(renderer, { destroy() {} });
  frame.bind(.3);
  const calm: ShaftFrame = { quality: 'high', postEffects: true, reduceFlash: false, attention: 'calm', warningActive: false };
  function select(settings: Partial<ShaftFrame> = {}) {
    frame.output.update(sun, camera, { ...calm, ...settings });
    return frame.pipeline.outputNode;
  }
  try {
    const ordinary = frame.pipeline.outputNode;
    assert.equal(select({ warningActive: true }), ordinary);
    const beams = select();
    assert.notEqual(beams, ordinary);
    assert.equal(select({ attention: 'engaged' }), beams);
    assert.equal(select({ attention: 'engaged', warningActive: true }), ordinary);
    assert.equal(select({ attention: 'hush' }), ordinary);
    assert.equal(select({ reduceFlash: true }), ordinary);
    assert.equal(select({ postEffects: false }), ordinary);
    assert.equal(select({ quality: 'low' }), ordinary);
    assert.equal(select({ quality: 'medium' }), beams);
    size.set(1, 1);
    assert.equal(select({ quality: 'medium' }), ordinary, 'downsample would have a zero-sized dimension');
    size.set(64, 36);
    assert.equal(select(), beams);
    renderer.shadowMap.enabled = false;
    assert.equal(select(), ordinary);
  } finally {
    frame.dispose();
    sun.dispose();
  }
});
