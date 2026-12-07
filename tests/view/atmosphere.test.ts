import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { installContent } from '../../src/content';
import { buildLayout } from '../../src/run/layout';
import {
  FOG_FRAGMENT,
  FOG_PARS_FRAGMENT,
  FOG_PARS_VERTEX,
  FOG_VERTEX,
  atmosphereLook,
  atmosphereOpacity,
  atmosphereUniforms,
  installAtmosphere,
  moonDirection,
  withAtmosphere,
  type AtmosphereLook,
} from '../../src/view/atmosphere';
import { CLOUD_AMP, SkyView } from '../../src/view/sky';
import type { DungeonLayout } from '../../src/core/types';

installContent();

const IDS = ['dg.moonwake', 'dg.emberfall', 'dg.reliquary'];
const layouts = new Map<string, DungeonLayout>(IDS.map((id) => [id, buildLayout(id, 7)]));

function minFloor(L: DungeonLayout): number {
  let m = 0;
  if (L.elevation) for (const v of L.elevation) if (Number.isFinite(v)) m = Math.min(m, v);
  return m;
}

const hexOk = (h: number): boolean => Number.isInteger(h) && h >= 0 && h <= 0xffffff;

test('atmosphere looks of the shipped themes are finite and in sane ranges', () => {
  for (const [id, L] of layouts) {
    const a = atmosphereLook(L.theme);
    for (const [k, v] of Object.entries(a)) assert.ok(Number.isFinite(v), id + ' ' + k + ' finite');
    for (const k of ['color', 'farColor', 'glowColor', 'mistColor'] as const) assert.ok(hexOk(a[k]), id + ' ' + k);
    assert.ok(a.density >= 0 && a.density <= 0.05, id + ' density');
    assert.ok(a.heightDensity >= 0 && a.heightDensity <= 0.05, id + ' heightDensity');
    assert.ok(a.heightFalloff >= 0 && a.heightFalloff <= 2, id + ' falloff');
    assert.ok(a.maxOpacity > 0.5 && a.maxOpacity <= 1, id + ' opacity cap');
    assert.ok(a.farDistance >= 0 && a.farDistance <= 1000, id + ' farDistance');
    assert.ok(a.glowStrength >= 0 && a.glowStrength <= 2 && a.glowPower >= 1, id + ' glow');
    assert.ok(a.mistNoise >= 0 && a.mistNoise <= 0.8 && a.mistScale >= 1, id + ' mist noise');
    assert.ok(a.clearNear >= 0 && a.clearFar >= 0, id + ' clear zone');
  }
});

test('with every extra term at 0 the model is the stock exp2 fog', () => {
  const L = layouts.get('dg.emberfall')!;
  const plain: AtmosphereLook = { ...atmosphereLook(L.theme), heightDensity: 0, mistNoise: 0, clearNear: 0, clearFar: 0, maxOpacity: 1 };
  for (const d of [1, 5, 15, 40, 120]) {
    const o = atmosphereOpacity(plain, 0, 8, 0, d * 1.1, d).opacity;
    const stock = 1 - Math.exp(-((plain.density * d) ** 2));
    assert.ok(Math.abs(o - stock) < 1e-12, 'exp2 at ' + d);
  }
});

test('Moonwake: the court you fight in stays clear, far wings stay readable', () => {
  const L = layouts.get('dg.moonwake')!;
  const a = atmosphereLook(L.theme);
  assert.ok(a.heightDensity > 0 && a.farDistance > 0 && a.glowStrength > 0, 'height layer, far drift and moon glow are on');
  const minE = minFloor(L);
  const baseY = minE + a.heightBase;
  // the gate court is the lowest floor; the bailey and the garth sit 3 and 6 m higher
  for (const floor of [minE, minE + 3, minE + 6, minE + 9]) {
    for (const eye of [1.5, 3, 5, 8]) {
      const cam = floor + eye;
      const near = atmosphereOpacity(a, baseY, cam, floor, 15, 15, 1).opacity;
      assert.ok(near <= 0.05, 'floor ' + floor + ' eye ' + eye + ': ' + near.toFixed(3) + ' at 15 m (worst-case mist)');
      const mid = atmosphereOpacity(a, baseY, cam, floor, 40, 40, 0.5).opacity;
      assert.ok(mid <= 0.25, 'floor ' + floor + ' eye ' + eye + ': ' + mid.toFixed(3) + ' at 40 m');
      const midWorst = atmosphereOpacity(a, baseY, cam, floor, 40, 40, 1).opacity;
      assert.ok(midWorst <= 0.3, 'floor ' + floor + ' eye ' + eye + ': ' + midWorst.toFixed(3) + ' at 40 m (worst-case mist)');
    }
  }
  // a wing across the citadel and the landmark spire never vanish
  const wing = atmosphereOpacity(a, baseY, minE + 8, minE + 6, 140, 140, 1).opacity;
  assert.ok(wing <= 0.8, 'far wing ' + wing.toFixed(3));
  assert.ok(atmosphereOpacity(a, baseY, minE + 8, minE + 30, 900, 900, 1).opacity <= a.maxOpacity + 1e-9, 'cap holds');
  // looking down over a parapet: the mist thickens toward the cloud sea
  const down = atmosphereOpacity(a, baseY, minE + 15, minE - 12, 60, 60, 0.5).opacity;
  const level = atmosphereOpacity(a, baseY, minE + 15, minE + 15, 60, 60, 0.5).opacity;
  assert.ok(down > level + 0.1, 'mist pools low (' + down.toFixed(3) + ' vs ' + level.toFixed(3) + ')');
});

test('enclosed dungeons: the low mist stays a modest lift near the party', () => {
  for (const id of ['dg.emberfall', 'dg.reliquary']) {
    const L = layouts.get(id)!;
    const a = atmosphereLook(L.theme);
    const baseY = minFloor(L) + a.heightBase;
    for (const d of [6, 12, 20]) {
      const stock = 1 - Math.exp(-((a.density * d) ** 2));
      const o = atmosphereOpacity(a, baseY, 9, 0, d, d, 1).opacity;
      assert.ok(o - stock <= 0.12, id + ' at ' + d + ' m adds ' + (o - stock).toFixed(3));
    }
  }
});

test('moonDirection is a unit vector low over the horizon on the key light side', () => {
  const key = new THREE.Vector3(0.42, 1, 0.3).normalize();
  const m = moonDirection(key);
  assert.ok(Math.abs(m.length() - 1) < 1e-9);
  assert.ok(m.y > 0.1 && m.y < 0.45, 'low but above the ridges');
  assert.ok(m.x * key.x + m.z * key.z > 0, 'same side of the sky as the key');
});

test('installAtmosphere is idempotent and the chunks use exactly the uniforms the hook provides', () => {
  installAtmosphere();
  const hook = THREE.Material.prototype.onBeforeCompile;
  installAtmosphere();
  assert.equal(THREE.Material.prototype.onBeforeCompile, hook, 'hook installed once');
  assert.equal(THREE.ShaderChunk.fog_fragment, FOG_FRAGMENT);
  assert.equal(THREE.ShaderChunk.fog_pars_fragment, FOG_PARS_FRAGMENT);
  assert.equal(THREE.ShaderChunk.fog_vertex, FOG_VERTEX);
  assert.equal(THREE.ShaderChunk.fog_pars_vertex, FOG_PARS_VERTEX);
  const declared = new Set([...FOG_PARS_FRAGMENT.matchAll(/uniform\s+\w+\s+(uAtmo\w+)/g)].map((m) => m[1]));
  const shader = { uniforms: {} as Record<string, THREE.IUniform> };
  withAtmosphere(shader);
  assert.deepEqual(new Set(Object.keys(shader.uniforms)), declared);
  assert.deepEqual(new Set(Object.keys(atmosphereUniforms())), declared);
  const viaHook = { uniforms: {} as Record<string, THREE.IUniform> };
  (hook as unknown as (s: typeof viaHook) => void).call(new THREE.MeshBasicMaterial(), viaHook);
  assert.deepEqual(new Set(Object.keys(viaHook.uniforms)), declared);
  for (const name of declared) assert.ok(FOG_FRAGMENT.includes(name), name + ' used by the fog chunk');
});

test('the sea of clouds stays well under the lowest walkable floor and swallows the retaining faces', () => {
  const L = layouts.get('dg.moonwake')!;
  const minE = minFloor(L);
  const sky = new SkyView(L, { value: 0 }, new THREE.Vector3(0.42, 1, 0.3).normalize(), 1);
  try {
    assert.ok(sky.seaY + CLOUD_AMP <= minE - 4, 'billow tops ' + (sky.seaY + CLOUD_AMP) + ' vs lowest floor ' + minE);
    // the citadel's retaining faces stop 16 m under the lowest floor: the troughs must sit above their foot
    assert.ok(sky.seaY > minE - 16, 'troughs above the foot of the retaining faces');
    assert.ok(Math.abs(sky.moonDir.length() - 1) < 1e-9);
    assert.equal(sky.root.children.length, 3, 'dome, cloud sea, far ridges');
  } finally {
    sky.dispose();
  }
});
