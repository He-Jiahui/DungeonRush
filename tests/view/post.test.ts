import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeColor, gradeParams, luma, postLook, sCurve, vignetteAt, type RGB } from '../../src/view/post';
import type { ThemeDef } from '../../src/core/types';
import { qualityProfile } from '../../src/view/quality';
import { MOONWAKE } from '../../src/run/dungeons/moonwake';
import { EMBERFALL } from '../../src/run/dungeons/emberfall';
import { RELIQUARY } from '../../src/run/dungeons/reliquary';

import { STEPPE } from '../../src/run/dungeons/steppe';
import { TALLOWGATE } from '../../src/run/dungeons/tallowgate';
import { CRAGS } from '../../src/run/dungeons/crags';

/** All six shipped themes, straight from their dungeon blueprints. */
function themes(): ThemeDef[] {
  return [MOONWAKE, EMBERFALL, RELIQUARY, STEPPE, TALLOWGATE, CRAGS].map((b) => b.info.theme);
}

/** display sRGB 0..1 -> HSV hue in degrees and saturation */
function hueSat(c: RGB): { h: number; s: number } {
  const mx = Math.max(...c);
  const mn = Math.min(...c);
  const d = mx - mn;
  let h = 0;
  if (d > 0) {
    if (mx === c[0]) h = 60 * (((c[1] - c[2]) / d) % 6);
    else if (mx === c[1]) h = 60 * ((c[2] - c[0]) / d + 2);
    else h = 60 * ((c[0] - c[1]) / d + 4);
  }
  if (h < 0) h += 360;
  return { h, s: mx > 0 ? d / mx : 0 };
}
const hex = (h: number): RGB => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const hueDiff = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180);

test('postLook is finite and in range for every shipped theme', () => {
  for (const t of themes()) {
    const L = postLook(t);
    for (const [k, v] of Object.entries(L)) if (typeof v === 'number') assert.ok(Number.isFinite(v), t.id + '.' + k + ' finite');
    assert.ok(['neutral', 'aces', 'agx'].includes(L.toneMapping) && ['neutral', 'aces', 'agx'].includes(L.lowToneMapping));
    assert.ok(t.id==='theme.crags'?L.exposure===.29:L.exposure>.3 && L.exposure<3, t.id + ' exposure');
    assert.ok(t.id==='theme.crags'?L.lowExposure===.29:L.lowExposure>.3 && L.lowExposure<3, t.id + ' low exposure');
    assert.ok(L.bloom >= 0 && L.bloom <= 2 && L.bloomRadius >= 0 && L.bloomRadius <= 1);
    assert.ok(L.bloomThreshold > 0.2 && L.bloomKnee > 0 && L.bloomKnee <= 2, t.id + ' bloom must not catch the whole floor');
    assert.ok(L.contrast >= 1 && L.contrast <= 1.6, t.id + ' contrast');
    assert.ok(L.saturation >= 0.8 && L.saturation <= 1.5, t.id + ' saturation');
    assert.ok(L.vignette >= ((t.id === 'theme.steppe' || t.id === 'theme.emberfall') ? 0 : 0.2) && L.vignette <= 0.35, t.id + ' vignette');
    assert.ok(L.grain >= 0 && L.grain <= 0.03, t.id + ' grain');
    assert.ok(L.lift >= 0 && L.lift <= 0.04, t.id + ' lift');
    for (const c of [L.shadowTint, L.highlightTint, L.shaftColor]) assert.ok(Number.isInteger(c) && c >= 0 && c <= 0xffffff);
    // shafts only where there is a sky to cast them
    if (!t.sky) assert.equal(L.shafts, 0, t.id + ' enclosed: no shafts');
  }
});

test('only the composer tiers run shafts', () => {
  assert.equal(qualityProfile('low').shafts, false);
  assert.equal(qualityProfile('low').composer, false);
  assert.equal(qualityProfile('medium').shafts, true);
  assert.equal(qualityProfile('high').shafts, true);
});

test('s-curve fixes 0, pivot and 1 and is monotonic', () => {
  for (const k of [0.8, 1, 1.2, 1.5]) {
    assert.ok(Math.abs(sCurve(0, 0.4, k)) < 1e-9 && Math.abs(sCurve(1, 0.4, k) - 1) < 1e-9 && Math.abs(sCurve(0.4, 0.4, k) - 0.4) < 1e-9);
    let prev = -1;
    for (let i = 0; i <= 200; i++) {
      const y = sCurve(i / 200, 0.4, k);
      assert.ok(y >= prev - 1e-12);
      prev = y;
    }
  }
});

test('grade keeps black black-ish, white white-ish and is monotonic in luminance', () => {
  for (const t of themes()) {
    const g = gradeParams(postLook(t));
    const black = gradeColor([0, 0, 0], g);
    assert.ok(Math.max(...black) < 0.06 && luma(black) < 0.035, t.id + ' black stays dark: ' + black.map((x) => x.toFixed(3)));
    const white = gradeColor([1, 1, 1], g);
    assert.ok(luma(white) > 0.95 && Math.min(...white) > 0.85, t.id + ' white stays white: ' + white.map((x) => x.toFixed(3)));
    // greys and a few tinted ramps (navy, stone, ember, aqua) must never get darker as the input gets brighter
    for (const base of [[1, 1, 1], [0.3, 0.42, 0.75], [0.62, 0.58, 0.5], [0.9, 0.45, 0.2], [0.4, 0.85, 0.82]] as RGB[]) {
      let prev = -1;
      for (let i = 0; i <= 256; i++) {
        const k = i / 256;
        const y = luma(gradeColor([base[0] * k, base[1] * k, base[2] * k], g));
        assert.ok(y >= prev - 1e-6, t.id + ' monotonic at ' + k.toFixed(3) + ' on ' + base.join(','));
        prev = y;
      }
    }
  }
});

test('the danger colours survive the grade: hue within a few degrees, saturation stays high', () => {
  // the telegraph fill and rim as they leave the tone curve, at a few brightnesses (and over a dim floor)
  const fill = hex(0xff3a12);
  const rim = hex(0xff8a2a);
  for (const t of themes()) {
    const g = gradeParams(postLook(t));
    for (const src of [fill, rim]) {
      for (const k of [0.45, 0.7, 1]) {
        const c: RGB = [src[0] * k, src[1] * k, src[2] * k];
        const a = hueSat(c);
        const b = hueSat(gradeColor(c, g));
        assert.ok(hueDiff(a.h, b.h) < 4, t.id + ' hue ' + a.h.toFixed(1) + ' -> ' + b.h.toFixed(1));
        assert.ok(b.s > 0.75 && b.s >= a.s - 0.06, t.id + ' saturation ' + a.s.toFixed(2) + ' -> ' + b.s.toFixed(2));
      }
    }
    // a translucent fill over grey stone still reads as red-orange, not pink or brown
    const over: RGB = [0.5 * fill[0] + 0.5 * 0.35, 0.5 * fill[1] + 0.5 * 0.35, 0.5 * fill[2] + 0.5 * 0.37];
    const o = hueSat(gradeColor(over, g));
    assert.ok(o.h < 25 || o.h > 350, t.id + ' blended fill hue ' + o.h.toFixed(1));
    assert.ok(o.s > 0.45, t.id + ' blended fill saturation ' + o.s.toFixed(2));
  }
});

/**
 * Khronos PBR Neutral, the default tone curve (the formula three's NeutralToneMapping implements), so the whole
 * display chain can be checked: HDR telegraph colour -> exposure + tone curve -> sRGB -> grade.
 */
function neutral(c: RGB, exposure: number): RGB {
  let v = c.map((x) => x * exposure) as RGB;
  const start = 0.76;
  const desat = 0.15;
  const x = Math.min(...v);
  const offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  v = v.map((y) => y - offset) as RGB;
  const peak = Math.max(...v);
  if (peak < start) return v;
  const d = 1 - start;
  const np = 1 - (d * d) / (peak + d - start);
  v = v.map((y) => (y * np) / peak) as RGB;
  const g = 1 - 1 / (desat * (peak - np) + 1);
  return v.map((y) => y + (np - y) * g) as RGB;
}
const toLinear = (x: number): number => (x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
const toSRGB = (x: number): number => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);

test('through the whole display chain the telegraph fill stays red-orange', () => {
  const fill = hex(0xff3a12).map(toLinear) as RGB;
  const srcHue = hueSat(hex(0xff3a12)).h;
  for (const t of themes()) {
    const L = postLook(t);
    if (L.toneMapping !== 'neutral') continue;
    const g = gradeParams(L);
    for (const k of [0.3, 0.6, 1, 1.5]) {
      const display = neutral(fill.map((x) => x * k) as RGB, L.exposure).map((x) => toSRGB(Math.max(0, x))) as RGB;
      const out = hueSat(gradeColor(display, g));
      assert.ok(hueDiff(out.h, srcHue) < 6, t.id + ' x' + k + ' hue ' + srcHue.toFixed(1) + ' -> ' + out.h.toFixed(1));
      // the curve's shoulder whitens very hot pixels on purpose (a hot core); up to the fill's base brightness it must
      // stay strongly coloured
      assert.ok(out.s > (k <= 1 ? 0.7 : 0.5), t.id + ' x' + k + ' saturation ' + out.s.toFixed(2));
    }
  }
});

test('the split tone leans shadows and highlights toward the theme tints', () => {
  const moon = themes()[0];
  const g = gradeParams(postLook(moon));
  const sh = gradeColor([0.12, 0.12, 0.12], g);
  assert.ok(sh[2] > sh[0], 'Moonwake shadows lean blue: ' + sh.map((x) => x.toFixed(3)));
  const hi = gradeColor([0.8, 0.8, 0.8], g);
  assert.ok(hi[0] > hi[2], 'Moonwake highlights lean warm: ' + hi.map((x) => x.toFixed(3)));
});

test('vignette is 1 at the centre and darkens the corners by the amount', () => {
  assert.equal(vignetteAt(0.5, 0.5, 0.3), 1);
  const corner = vignetteAt(0, 0, 0.3);
  assert.ok(corner < 0.75 && corner >= 0.7 - 1e-9);
});
