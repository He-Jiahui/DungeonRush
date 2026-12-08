import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { installContent } from '../../src/content';
import { listDungeons } from '../../src/run/index';
import { LightRig, coolness, lightLook, type LightLook } from '../../src/view/lightrig';
import { buildCones, buildGlare, buildShafts, buildSpill } from '../../src/view/lampfx';
import { Disposer } from '../../src/view/util';

installContent();

const themes = (): ReturnType<typeof listDungeons>[number]['theme'][] => listDungeons().map((d) => d.theme);

const COLOUR_FIELDS: (keyof LightLook)[] = ['hemiSky', 'hemiGround', 'keyColor', 'envZenith', 'envHorizon', 'envGround', 'envGlow', 'envBand', 'lampColor'];

test('every shipped theme has a finite, in-range light look', () => {
  const list = themes();
  assert.ok(list.length >= 3, 'three shipped dungeons');
  for (const t of list) {
    const L = lightLook(t);
    for (const [k, v] of Object.entries(L)) assert.ok(Number.isFinite(v), t.id + ' ' + k + ' is finite');
    for (const k of COLOUR_FIELDS) {
      const v = L[k];
      assert.ok(Number.isInteger(v) && v >= 0 && v <= 0xffffff, t.id + ' ' + k + ' is a 24-bit colour');
    }
    assert.ok(L.hemiIntensity > 0 && L.hemiIntensity < 6, t.id + ' hemi intensity');
    // The Vale beam is the unnormalized irradiance from its sky bake at 33°/12°.
    if (t.style === 'crag') assert.equal(L.keyIntensity, 18.103);
    else assert.ok(L.keyIntensity > 0 && L.keyIntensity < 8, t.id + ' key intensity');
    assert.ok(L.shadowHalf >= 10 && L.shadowHalf <= 60, t.id + ' shadow box');
    assert.ok(L.cameraFar > L.shadowHalf * 2, t.id + ' far plane covers the shadow box');
    assert.ok(L.shadowRadius >= 0 && L.shadowRadius <= 6, t.id + ' PCF radius');
    assert.ok(L.envIntensity > 0 && L.envIntensity <= 2, t.id + ' environment kept low');
    assert.ok(L.envGlowStrength >= 0 && L.envBandStrength >= 0, t.id + ' environment lobes');
    assert.ok(L.lampScale > 0 && L.lampScale <= 4 && L.fillScale >= 0 && L.fillScale <= 2, t.id + ' lamp / fill scales');
    assert.ok(L.shaftStrength >= 0 && L.shaftStrength <= 1 && L.wetness >= 0 && L.wetness <= 1, t.id + ' shafts / wetness');
  }
});

test('the stable fields other systems read are present', () => {
  for (const t of themes()) {
    const L = lightLook(t);
    for (const k of ['hemiSky', 'hemiGround', 'hemiIntensity', 'keyColor', 'keyIntensity', 'shadowHalf', 'cameraFar'] as const) assert.ok(k in L, k);
  }
});

test('moonlit citadel: a cold moon key over warm lamps, a darker fill, lamps over fills', () => {
  const open = themes().filter((t) => t.style==='citadel');
  assert.ok(open.length >= 1, 'at least one open-air theme');
  for (const t of open) {
    const L = lightLook(t);
    assert.ok(coolness(L.keyColor) > 1.1, t.id + ' moon key is blue-leaning');
    assert.ok(coolness(L.lampColor) < 0.6, t.id + ' lamp colour is warm');
    assert.ok(coolness(L.keyColor) > coolness(L.lampColor) * 2, t.id + ' moon key is cooler than the lamps');
    assert.ok(L.keyIntensity > L.hemiIntensity * 1.5, t.id + ' key carries the shapes over the fill');
    assert.ok(L.lampScale > L.fillScale * 2, t.id + ' lanterns outshine the cool fill lights');
    assert.ok(L.shaftStrength > 0, t.id + ' moon shafts on');
    // the sky dome reads as night: zenith darker than horizon
    const lum = (h: number): number => ((h >> 16) & 255) * 0.3 + ((h >> 8) & 255) * 0.59 + (h & 255) * 0.11;
    assert.ok(lum(L.envZenith) < lum(L.envHorizon), t.id + ' environment zenith darker than horizon');
  }
});

test('enclosed themes keep their own key and get no sky shafts; only the drowned one is wet', () => {
  const closed = themes().filter((t) => !t.sky);
  assert.ok(closed.length >= 2);
  for (const t of closed) {
    const L = lightLook(t);
    assert.equal(L.keyColor, t.key, t.id + ' keeps the theme key');
    assert.equal(L.shaftStrength, 0, t.id + ' has no moon shafts');
    assert.equal(L.wetness > 0, t.particles === 'drips', t.id + ' wetness follows the dripping theme');
  }
});

test('the rig applies a theme to the lights and clears what it added', () => {
  const hemi = new THREE.HemisphereLight();
  const key = new THREE.DirectionalLight();
  const rig = new LightRig(hemi, key);
  const scene = new THREE.Scene();
  // no GPU in node: the environment map cannot be rendered, which the rig must survive as a look downgrade
  const warn = console.warn;
  let warned = 0;
  console.warn = () => { warned++; };
  try {
    for (const t of themes()) {
      const look = rig.apply(scene, {} as THREE.WebGLRenderer, t, new THREE.Vector3(0.42, 1, 0.3).normalize());
      assert.equal(rig.look, look);
      assert.equal(hemi.color.getHex(), look.hemiSky, t.id + ' hemisphere sky colour');
      assert.equal(hemi.groundColor.getHex(), look.hemiGround, t.id + ' hemisphere ground colour');
      assert.equal(hemi.intensity, look.hemiIntensity);
      assert.equal(key.color.getHex(), look.keyColor, t.id + ' key colour');
      assert.equal(key.intensity, look.keyIntensity);
      assert.equal(key.shadow.radius, look.shadowRadius);
      assert.equal(scene.environmentIntensity, look.envIntensity);
      assert.equal(scene.environment, null, 'no environment without a renderer');
      rig.restore(scene, {} as THREE.WebGLRenderer);
      assert.equal(scene.environment, null);
    }
  } finally {
    console.warn = warn;
  }
  assert.ok(warned > 0, 'the missing environment is reported, not thrown');
  rig.clear(scene);
  assert.equal(scene.environment, null);
  assert.equal(scene.environmentIntensity, 1);
  assert.equal(rig.look, null);
  rig.dispose();
});

test('light fx builders: one instanced draw per kind, nothing for an empty list', () => {
  const d = new Disposer();
  const time = { value: 0 };
  assert.equal(buildGlare([], time, d), null);
  assert.equal(buildCones([], d), null);
  assert.equal(buildShafts([], time, d), null);
  assert.equal(buildSpill([], d), null);
  const glare = buildGlare([{ x: 0, y: 3, z: 0, color: 0xffb466, size: 2.8, strength: 1, flicker: true }, { x: 4, y: 3, z: 0, color: 0xffb466, size: 2.8, strength: 1, flicker: false }], time, d);
  assert.ok(glare);
  assert.equal((glare.geometry as THREE.InstancedBufferGeometry).instanceCount, 2);
  const mat = glare.material as THREE.ShaderMaterial;
  assert.equal(mat.blending, THREE.AdditiveBlending);
  assert.equal(mat.depthWrite, false);
  const cones = buildCones([{ x: 0, y: 3.7, z: 0, height: 3.5, radius: 2.2, color: 0xffb466, strength: 0.1 }], d);
  assert.equal((cones?.geometry as THREE.InstancedBufferGeometry).instanceCount, 1);
  const shafts = buildShafts([{ x: 0, y: 8, z: 0, dx: -0.37, dy: -0.89, dz: -0.27, length: 9, width: 4, color: 0xd0dcff, strength: 0.3 }], time, d);
  assert.equal((shafts?.geometry as THREE.InstancedBufferGeometry).instanceCount, 1);
  const spill = buildSpill([{ x: 0, y: 0.05, z: 2, ux: 4, uy: 0, uz: 0, vx: 0, vy: 0, vz: 6, color: 0x9fe0e6, strength: 0.2, a0: 1, a1: 0 }], d);
  assert.equal((spill?.geometry as THREE.InstancedBufferGeometry).instanceCount, 1);
  // every pow() in the fx shaders clamps its base (a NaN pixel turns black in the post chain's clamp)
  for (const m of [glare, cones, shafts, spill]) {
    const src = (m?.material as THREE.ShaderMaterial).fragmentShader;
    for (const call of src.match(/pow\(([^,]+),/g) ?? []) assert.ok(/clamp|max|1\.0 \+/.test(call), 'guarded pow: ' + call);
  }
  d.dispose();
});

test('roads use the authored storm, lamplight and dawn key colours', () => {
  for(const t of themes().filter(x=>['steppe','town','crag'].includes(x.style??''))) assert.equal(lightLook(t).keyColor,t.key);
});
