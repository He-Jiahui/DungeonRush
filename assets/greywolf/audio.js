// Extracted from Grey Wolf Contract 3cdc62b300d0e6f6571bbb155a6bdbfff4230f8d21798474b111baa16fff1207 by scripts/scene-bake/greywolf-systems.mjs.
const __m176_audio_js = (function(){
// 《灰狼猎约》 Grey Wolf Contract — fully procedural WebAudio sound engine.
// No assets, no network, no libraries: every sound is synthesized in JS.
//
//   const audio = createAudio();   // safe before any user gesture
//   audio.unlock();                // from a user gesture
//   audio.play('swing1'); audio.setAmbience({ rain: 0.8, wind: 0.5, shelter: 0 }); audio.setMusic('explore');
//
// Layout of this file:
//   1. DSP kit (pure Float32Array math: noise, TPT state-variable filters, modal banks, Karplus-Strong, envelopes)
//   2. Sound recipes (one function per sound, 1-4 seeded variants each)
//   3. Registry + synthSound() (pure, also used by the Node test)
//   4. Runtime engine: buses, master chain, reverb, voice pool, ambience, thunder, music sequencer
//
// Everything internal lives inside one closure so the bundle exposes exactly two top-level functions.

var GWA_AUDIO_CORE = (function () {
  'use strict';

  var PI = Math.PI, TAU = Math.PI * 2;
  var sin = Math.sin, cos = Math.cos, exp = Math.exp, pow = Math.pow;
  var min = Math.min, max = Math.max, floor = Math.floor, sqrt = Math.sqrt;

  // ---------------------------------------------------------------- utils
  function mkRng(seed) {
    var s = (seed | 0) || 0x2545f491;
    return function () {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      return (s >>> 0) / 4294967296;
    };
  }
  function hashStr(str) {
    var h = 2166136261 | 0;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h | 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mtof(m) { return 440 * pow(2, (m - 69) / 12); }
  function nowMs() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }

  // ================================================================ 1. DSP KIT
  // A kit is bound to a sample rate and a seeded RNG, so recipes stay terse and deterministic.
  function makeKit(sr, seed) {
    var rnd = mkRng(seed);
    var K = { sr: sr, rnd: rnd };

    K.R = function (a, b) { return a + (b - a) * rnd(); };
    K.buf = function (sec) { return new Float32Array(max(16, Math.round(sec * sr))); };

    // color: 0 white, 1 pink, 2 brown
    K.noise = function (sec, color) {
      var x = K.buf(sec), n = x.length, i, w;
      if (!color) {
        for (i = 0; i < n; i++) x[i] = rnd() * 2 - 1;
      } else if (color === 1) {
        var b0 = 0, b1 = 0, b2 = 0;
        for (i = 0; i < n; i++) {
          w = rnd() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.0990460;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          x[i] = (b0 + b1 + b2 + w * 0.1848) * 0.25;
        }
      } else {
        var acc = 0;
        for (i = 0; i < n; i++) { w = rnd() * 2 - 1; acc = (acc + 0.04 * w) * 0.996; x[i] = acc * 5; }
      }
      return x;
    };

    // Zero-delay-feedback state variable filter, in place.
    // mode: 0 lowpass, 1 highpass, 2 bandpass (unity peak), 3 bandpass (peak gain = q)
    // f0 may be a number (optionally swept exponentially to f1) or a per-sample control array in Hz.
    K.svf = function (x, mode, f0, f1, q) {
      var n = x.length, k = 1 / (q || 0.707), ic1 = 0, ic2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0;
      var ctl = typeof f0 !== 'number' ? f0 : null;
      var sweep = !ctl && typeof f1 === 'number' && f1 > 0 && f1 !== f0;
      var ratio = sweep ? pow(f1 / f0, 32 / n) : 1, f = ctl ? ctl[0] : f0, fmax = sr * 0.46;
      for (var i = 0; i < n; i++) {
        if ((i & 31) === 0) {
          if (ctl) f = ctl[i]; else if (i) f *= ratio;
          g = Math.tan(PI * (f < 12 ? 12 : f > fmax ? fmax : f) / sr);
          a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
        }
        var v0 = x[i], v3 = v0 - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
        ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
        x[i] = mode === 0 ? v2 : mode === 1 ? v0 - k * v1 - v2 : mode === 2 ? k * v1 : v1;
      }
      return x;
    };
    K.lp = function (x, f0, f1, q) { return K.svf(x, 0, f0, f1, q); };
    K.hp = function (x, f0, f1, q) { return K.svf(x, 1, f0, f1, q); };
    K.bp = function (x, f0, f1, q) { return K.svf(x, 2, f0, f1, q); };

    // linear attack (sec), optional hold, then exponential decay with time constant tau (sec)
    K.ad = function (x, a, tau, hold) {
      var n = x.length, na = max(1, floor(a * sr)), nh = na + floor((hold || 0) * sr);
      var c = exp(-1 / (max(1e-4, tau) * sr)), e = 1;
      for (var i = 0; i < n; i++) {
        if (i < na) x[i] *= i / na;
        else if (i >= nh) { x[i] *= e; e *= c; }
      }
      return x;
    };

    // multiply by a piecewise-linear envelope p = [t0,v0, t1,v1, ...] (seconds); optional power curve
    K.pts = function (x, p, curve) {
      var n = x.length, m = p.length >> 1, seg = 0;
      for (var i = 0; i < n; i++) {
        var t = i / sr;
        while (seg < m - 2 && t >= p[(seg + 1) * 2]) seg++;
        var t0 = p[seg * 2], v0 = p[seg * 2 + 1], t1 = p[seg * 2 + 2], v1 = p[seg * 2 + 3];
        var u = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        var v = v0 + (v1 - v0) * u;
        x[i] *= curve ? pow(v, curve) : v;
      }
      return x;
    };
    // control curve (same point format) as a buffer of n samples
    K.ctl = function (n, p, curve) {
      var c = new Float32Array(n); c.fill(1);
      return K.pts(c, p, curve);
    };
    K.fade = function (x, fin, fout) {
      var n = x.length, a = min(n, floor((fin || 0) * sr)), b = min(n, floor((fout || 0) * sr)), i;
      for (i = 0; i < a; i++) x[i] *= i / a;
      for (i = 0; i < b; i++) x[n - 1 - i] *= i / b;
      return x;
    };
    K.mul = function (x, g) { for (var i = 0; i < x.length; i++) x[i] *= g; return x; };
    K.peak = function (x) {
      var pk = 0;
      for (var i = 0; i < x.length; i++) { var a = x[i] < 0 ? -x[i] : x[i]; if (a > pk) pk = a; }
      return pk;
    };
    K.norm = function (x, level) {
      var pk = K.peak(x);
      return pk > 1e-9 ? K.mul(x, (level || 1) / pk) : x;
    };
    // tanh saturation of a peak-normalised signal
    K.drive = function (x, amt) {
      K.norm(x, 1);
      for (var i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * amt);
      return x;
    };
    // amplitude modulation: depth 0..1, hz may drift to hz1
    K.am = function (x, hz, depth, hz1) {
      var n = x.length, p = rnd() * TAU, f = hz, r = hz1 ? pow(hz1 / hz, 1 / n) : 1;
      for (var i = 0; i < n; i++) { x[i] *= 1 - depth * (0.5 + 0.5 * sin(p)); p += TAU * f / sr; f *= r; }
      return x;
    };
    // x[i] *= a + b * y[i]
    K.mulBy = function (x, y, a, b) {
      for (var i = 0; i < x.length; i++) x[i] *= a + b * y[i];
      return x;
    };
    // slow gain swell 1-depth..1 (block-rate LFO, linearly interpolated)
    K.swell = function (x, hz, depth, phase) {
      var n = x.length, B = 128, p = phase === undefined ? rnd() * TAU : phase, w = TAU * hz / sr;
      var g0 = 1 - depth * (0.5 + 0.5 * sin(p));
      for (var i = 0; i < n; i += B) {
        var g1 = 1 - depth * (0.5 + 0.5 * sin(p + w * (i + B))), m = min(n, i + B), dg = (g1 - g0) / B;
        for (var j = i; j < m; j++) { x[j] *= g0; g0 += dg; }
        g0 = g1;
      }
      return x;
    };
    // sparse random impulses (mean gap in samples), amplitude skewed towards small by `skew`
    K.sparse = function (sec, gap, skew) {
      var x = K.buf(sec), n = x.length;
      for (var i = floor(rnd() * gap); i < n; i += 1 + floor(-Math.log(1 - rnd()) * gap)) x[i] = (rnd() * 2 - 1) * pow(rnd(), skew);
      return x;
    };
    // add src into dst at time `at` (sec). src is peak-normalised first (so gain = relative layer level) unless raw.
    K.add = function (dst, src, gain, at, raw) {
      var g = gain === undefined ? 1 : gain, n = src.length, i;
      if (!raw) { var pk = K.peak(src); g = pk > 1e-9 ? g / pk : 0; }
      var o = floor((at || 0) * sr), m = min(n, dst.length - o);
      for (i = o < 0 ? -o : 0; i < m; i++) dst[o + i] += src[i] * g;
      return dst;
    };
    // recirculating echo (in place): each repeat is `gain` times the previous one
    K.echo = function (x, delay, gain) {
      var d = max(1, floor(delay * sr));
      for (var i = d; i < x.length; i++) x[i] += x[i - d] * gain;
      return x;
    };

    // ---- sources
    K.sine = function (sec, f0, f1, ph) {
      var x = K.buf(sec), n = x.length, p = ph || 0, f = f0, r = f1 && f1 !== f0 ? pow(f1 / f0, 1 / n) : 1, w = TAU / sr;
      for (var i = 0; i < n; i++) { x[i] = sin(p); p += w * f; f *= r; }
      return x;
    };
    // pitched body thump: sine falling f0 -> f1 (drop = pitch time constant), exponential decay tau
    K.thump = function (sec, f0, f1, tau, drop) {
      var x = K.buf(sec), n = x.length, p = 0, w = TAU / sr, d = f0 - f1, e = 1;
      var cd = exp(-1 / ((drop || 0.03) * sr)), ce = exp(-1 / (tau * sr));
      for (var i = 0; i < n; i++) { x[i] = sin(p) * e; p += w * (f1 + d); d *= cd; e *= ce; }
      return x;
    };
    // short band-limited click
    K.tick = function (ms, fc, q) {
      var x = K.noise(ms * 0.005 + 0.004, 0);
      K.ad(x, 0.0002, ms * 0.001);
      return K.svf(x, 2, fc, 0, q || 1);
    };
    // water drop "plip": fast upward sine glide
    K.drop = function (f0, f1, ms) {
      var x = K.sine(ms * 0.004, f0, f1);
      return K.ad(x, 0.0006, ms * 0.001);
    };
    // Modal resonator bank. modes = flat [freq, t60, amp, ...].
    // exc: excitation buffer, or a number = strike softness in ms (noise burst length), default 1.5 ms.
    K.modal = function (sec, modes, exc, pitch) {
      var out = K.buf(sec), n = out.length, e, ne, i;
      if (exc && exc.length) e = exc;
      else {
        ne = max(2, floor((exc || 1.5) * 0.001 * sr)); e = new Float32Array(ne);
        for (i = 0; i < ne; i++) { var u = 1 - i / ne; e[i] = (rnd() * 2 - 1) * u * u; }
        e[0] = 1;
      }
      ne = min(e.length, n);
      var pm = pitch || 1;
      for (var m = 0; m < modes.length; m += 3) {
        var f = modes[m] * pm;
        if (f > sr * 0.45) continue;
        var w = TAU * f / sr, r = exp(-6.908 / (max(0.004, modes[m + 1]) * sr));
        var c1 = 2 * r * cos(w), c2 = -r * r, b = modes[m + 2] * sin(w), y1 = 0, y2 = 0, y;
        for (i = 0; i < ne; i++) { y = b * e[i] + c1 * y1 + c2 * y2; y2 = y1; y1 = y; out[i] += y; }
        for (; i < n; i++) { y = c1 * y1 + c2 * y2; y2 = y1; y1 = y; out[i] += y; }
      }
      return out;
    };
    // Karplus-Strong plucked/struck string with fractional delay, optional glide f0 -> f1; damp 0..1
    K.ks = function (sec, f0, t60, damp, f1) {
      var x = K.buf(sec), n = x.length, fl = min(f0, f1 || f0), size = floor(sr / fl) + 8;
      var d = new Float32Array(size), init = floor(sr / f0), z = 0, i;
      for (i = 0; i < init; i++) { z += 0.6 * ((rnd() * 2 - 1) - z); d[i] = z; }
      var w = init, prev = 0, s = 0.5 * (damp === undefined ? 0.5 : damp);
      var f = f0, fr = f1 ? pow(f1 / f0, 1 / n) : 1, g = 0, L = 0;
      for (i = 0; i < n; i++) {
        if ((i & 63) === 0) { g = pow(0.001, 1 / (f * t60)); L = sr / f; }
        var rp = w - L; if (rp < 0) rp += size;
        var i0 = floor(rp), frac = rp - i0, i1 = i0 + 1; if (i1 >= size) i1 -= size;
        var y = d[i0] + (d[i1] - d[i0]) * frac;
        d[w] = g * ((1 - s) * y + s * prev); prev = y;
        if (++w >= size) w = 0;
        x[i] = y; f *= fr;
      }
      return x;
    };
    // Bell-shaped band-passed noise sweep: centre f0 -> fp (at fraction tp of the duration) -> f1
    K.whoosh = function (sec, f0, fp, f1, tp, q, sharp, color) {
      var x = K.noise(sec, color === undefined ? 1 : color), n = x.length;
      var c = new Float32Array(n), a = new Float32Array(n), np = max(1, floor(tp * n)), i;
      for (i = 0; i < n; i++) {
        var u = i < np ? i / np : 1 - (i - np) / (n - np);
        var s = u * u * (3 - 2 * u);
        if ((i & 31) === 0) c[i] = i < np ? f0 * pow(fp / f0, s) : f1 * pow(fp / f1, s);   // the filter reads every 32nd
        a[i] = pow(s, sharp || 1.5);
      }
      K.svf(x, 2, c, 0, q || 1.5);
      for (i = 0; i < n; i++) x[i] *= a[i];
      return x;
    };
    // Irregular grainy noise (cloth, leather, grit): `rate` grains/sec of mean length gl (sec), band flo..fhi
    K.rustle = function (sec, rate, gl, flo, fhi, color) {
      var x = K.noise(sec, color || 0), n = x.length, e = new Float32Array(n), i;
      var cnt = max(1, Math.round(sec * rate));
      for (var g = 0; g < cnt; g++) {
        var len = min(n, max(8, floor(gl * sr * (0.4 + rnd() * 1.2))));
        var at = floor(rnd() * max(1, n - len)), amp = 0.2 + rnd() * rnd();
        for (i = 0; i < len; i++) { var sn = sin(PI * i / len); e[at + i] += amp * sn * sn; }
      }
      for (i = 0; i < n; i++) x[i] *= e[i];
      K.hp(x, flo, 0, 0.7);
      return K.lp(x, fhi, 0, 0.7);
    };
    // Stick-slip creak: irregular pulse train (r0 -> r1 Hz) exciting short wooden/leather resonances
    K.creak = function (sec, r0, r1, modes, irregular, pitch) {
      var e = K.buf(sec), n = e.length, t = rnd() * 40, ir = irregular === undefined ? 0.5 : irregular;
      while (t < n - 2) {
        var rate = r0 + (r1 - r0) * (t / n), a = 0.35 + 0.65 * rnd(), i0 = floor(t);
        e[i0] += a; e[i0 + 1] -= a * 0.5;
        t += sr / rate * (1 + (rnd() - 0.5) * 2 * ir);
      }
      return K.modal(sec, modes, e, pitch);
    };
    // Rough glottal source. fp = f0 contour points [t,hz,...]; jit = pitch random-walk depth;
    // rough = sub-harmonic AM depth (growl); breath = aspiration noise mix; roughHz overrides the AM rate.
    K.glot = function (sec, fp, jit, rough, breath, roughHz) {
      var x = K.buf(sec), n = x.length, fc = K.ctl(n, fp), ph = rnd(), ph2 = rnd(), j = 0, z = 0;
      for (var i = 0; i < n; i++) {
        if ((i & 63) === 0) j += (rnd() - 0.5) * (jit || 0) - j * 0.2;
        var f = fc[i] * (1 + j);
        ph += f / sr; if (ph >= 1) ph -= 1;
        ph2 += (roughHz || f * 0.5) / sr; if (ph2 >= 1) ph2 -= 1;
        var s = 2 * ph - 1;
        z += 0.3 * (s - z);
        var am = 1 - (rough || 0) * (0.5 + 0.5 * sin(TAU * ph2));
        x[i] = z * am + (rnd() * 2 - 1) * (breath || 0) * (0.55 + 0.45 * s);
      }
      return x;
    };
    // Parallel formant bank: fm = flat [fStart, fEnd, q, gain, ...]
    K.formants = function (x, fm) {
      var n = x.length, out = new Float32Array(n);
      for (var k = 0; k < fm.length; k += 4) {
        var y = K.svf(x.slice(), 2, fm[k], fm[k + 1], fm[k + 2]), g = fm[k + 3];
        for (var i = 0; i < n; i++) out[i] += y[i] * g;
      }
      return out;
    };
    // Bowed-string-ish tone for baked stingers: detuned saw pair + vibrato through body resonances
    K.bowed = function (sec, f, bright, vib) {
      var x = K.buf(sec), n = x.length, p1 = rnd(), p2 = rnd(), pv = rnd() * TAU, d = 1.004;
      for (var i = 0; i < n; i++) {
        var v = 1 + (vib || 0) * sin(pv) * min(1, i / (0.25 * sr)); pv += TAU * 5.3 / sr;
        p1 += f * v / sr; if (p1 >= 1) p1 -= 1;
        p2 += f * v * d / sr; if (p2 >= 1) p2 -= 1;
        x[i] = (p1 + p2 - 1) + (rnd() - 0.5) * 0.06;
      }
      K.lp(x, min(sr * 0.4, f * (bright || 5)), 0, 0.8);
      var y = K.formants(x, [280, 280, 3, 0.7, 520, 520, 3, 0.5, 1150, 1150, 2.5, 0.35, 2600, 2600, 2, 0.3]);
      for (i = 0; i < n; i++) y[i] += x[i] * 0.5;
      return y;
    };
    return K;
  }

  // ================================================================ 2. SOUND RECIPES
  // Each recipe is fn(K, variant) -> Float32Array (mono) or [L, R]; long ones are generators that
  // yield between stages so the runtime can time-slice them.
  var DEFS = {};
  var ORDER = [];
  function def(name, variants, o, fn) {
    o = o || {};
    DEFS[name] = {
      name: name, v: variants, fn: fn,
      bus: o.bus || 'near',                       // bus used when played without a position
      vol: o.vol === undefined ? 0.6 : o.vol,     // mix level
      poly: o.poly || 3,                          // max simultaneous voices of this sound
      prio: o.prio || 3,                          // 1 (cosmetic) .. 9 (must be heard)
      pj: o.pj === undefined ? 0.05 : o.pj,       // random pitch jitter (+-)
      ref: o.ref || 4, roll: o.roll || 1.1,       // distance model
      loop: o.loop || 0,                          // loop crossfade length in seconds (0 = one-shot)
      div: o.div || 1,                            // synthesize at sampleRate / div (dark, long sounds)
      heavy: !!o.heavy,                           // too slow to synthesize on demand inside play()
      internal: !!o.internal                      // not part of the public sound contract
    };
    ORDER.push(name);
  }

  // material mode tables: [freq, t60, amp, ...]
  var STEEL = [2310, 0.5, 1, 3740, 0.45, 0.8, 5230, 0.4, 0.7, 6890, 0.3, 0.5, 8770, 0.25, 0.35];
  var IRON = [820, 0.3, 1, 1370, 0.28, 0.8, 2210, 0.25, 0.7, 3150, 0.2, 0.5, 4480, 0.15, 0.35, 5900, 0.1, 0.2];
  var WOOD = [190, 0.1, 1, 330, 0.08, 0.7, 520, 0.06, 0.5, 790, 0.04, 0.3];

  // ---------------------------------------------------------------- footsteps & movement
  def('step_mud', 4, { vol: 0.38, poly: 4, prio: 1, pj: 0.08 }, function (K, v) {
    var o = K.buf(0.34);
    K.add(o, K.thump(0.2, K.R(95, 120), K.R(48, 60), 0.045, 0.02), 0.8);
    K.add(o, K.ad(K.lp(K.noise(0.2, 2), 320, 0, 0.8), 0.004, 0.05), 0.5);
    var sq = K.noise(0.22, 1);                       // squelch: rising resonant slurp as the boot lifts
    K.svf(sq, 2, K.R(380, 520), K.R(1300, 1900), 3.5);
    K.pts(sq, [0, 0, 0.03, 1, 0.09, 0.45, 0.14, 0.8, 0.22, 0]);
    K.add(o, sq, 0.55, K.R(0.03, 0.06));
    for (var i = 0; i < 3 + (v & 1); i++) {          // bubbles
      K.add(o, K.tick(K.R(2, 5), K.R(1800, 4200), 3), K.R(0.1, 0.25), K.R(0.04, 0.2));
    }
    return o;
  });
  def('step_stone', 4, { vol: 0.5, poly: 4, prio: 1, pj: 0.08 }, function (K) {
    var o = K.buf(0.24);
    K.add(o, K.modal(0.12, [K.R(160, 200), 0.05, 1, K.R(380, 460), 0.035, 0.6, K.R(850, 1000), 0.02, 0.35], 2.5), 0.8);
    K.add(o, K.tick(3, K.R(2200, 3200), 1.2), 0.7);
    K.add(o, K.ad(K.bp(K.noise(0.12, 0), K.R(2500, 3800), 0, 0.9), 0.003, 0.03), 0.3, 0.004);   // grit scuff
    K.add(o, K.ad(K.hp(K.noise(0.1, 0), 5500), 0.002, 0.02), 0.16, 0.006);                      // wet film
    K.add(o, K.thump(0.1, 120, 70, 0.025), 0.22);
    return o;
  });
  def('step_wood', 4, { vol: 0.5, poly: 4, prio: 1, pj: 0.07 }, function (K, v) {
    var o = K.buf(0.32), p = K.R(0.9, 1.15);
    K.add(o, K.modal(0.3, [128, 0.13, 0.8, 236, 0.11, 1, 371, 0.08, 0.8, 560, 0.05, 0.5, 840, 0.035, 0.3, 1270, 0.02, 0.15], 3, p), 0.9);
    K.add(o, K.ad(K.lp(K.noise(0.1, 1), 1100), 0.002, 0.025), 0.5);
    K.add(o, K.tick(4, K.R(1700, 2400), 1.5), 0.3);                                             // wet slap
    if (v & 1) K.add(o, K.creak(0.16, 30, 55, [620, 0.02, 1, 980, 0.015, 0.6], 0.5, p), 0.1, 0.05);
    return o;
  });
  def('step_grass', 4, { vol: 0.32, poly: 4, prio: 1, pj: 0.08 }, function (K) {
    var o = K.buf(0.32);
    var sw = K.rustle(0.28, 60, 0.05, 2200, 7500);
    K.pts(sw, [0, 0, 0.03, 1, 0.12, 0.5, 0.28, 0]);
    K.add(o, sw, 0.8);
    K.add(o, K.ad(K.lp(K.noise(0.12, 2), 220), 0.004, 0.035), 0.35);
    K.add(o, K.ad(K.bp(K.noise(0.12, 1), K.R(700, 1100), 0, 2), 0.01, 0.04), 0.2, 0.02);
    return o;
  });
  def('step_water', 4, { vol: 0.4, poly: 4, prio: 1, pj: 0.08 }, function (K, v) {
    var o = K.buf(0.46);
    var sp = K.noise(0.3, 0);
    K.svf(sp, 2, K.R(900, 1300), K.R(3000, 4200), 1.1); K.ad(sp, 0.004, 0.07);
    K.add(o, sp, 0.8);
    K.add(o, K.ad(K.hp(K.noise(0.3, 0), 5000), 0.006, 0.09), 0.3, 0.01);
    K.add(o, K.thump(0.12, 300, 110, 0.03, 0.015), 0.5);
    for (var i = 0; i < 4 + v; i++) {
      K.add(o, K.drop(K.R(600, 1100), K.R(1400, 2600), K.R(8, 16)), K.R(0.12, 0.35), K.R(0.05, 0.36));
    }
    return o;
  });
  def('jump', 2, { vol: 0.4, prio: 2 }, function (K) {
    var o = K.buf(0.3);
    var sc = K.noise(0.14, 1);
    K.svf(sc, 2, 600, 1700, 1.4); K.ad(sc, 0.01, 0.035);
    K.add(o, sc, 0.7);
    K.add(o, K.thump(0.12, 120, 60, 0.035), 0.5);
    K.add(o, K.rustle(0.28, 40, 0.04, 700, 4200), 0.45, 0.01);
    K.add(o, K.modal(0.1, [K.R(2400, 3200), 0.05, 1, K.R(4100, 5200), 0.04, 0.6], 1), 0.08, K.R(0.03, 0.08));
    return o;
  });
  def('land', 3, { vol: 0.55, prio: 3 }, function (K) {
    var o = K.buf(0.48);
    K.add(o, K.thump(0.3, K.R(115, 135), 44, 0.07, 0.03), 1);
    K.add(o, K.ad(K.lp(K.noise(0.25, 2), 420), 0.003, 0.06), 0.6);
    var sq = K.noise(0.2, 1);
    K.svf(sq, 2, 420, 1300, 3); K.pts(sq, [0, 0, 0.02, 1, 0.2, 0]);
    K.add(o, sq, 0.35, 0.03);
    for (var i = 0; i < 4; i++) {                    // gear rattle
      K.add(o, K.modal(0.12, [K.R(2100, 3400), 0.06, 1, K.R(3900, 5600), 0.04, 0.5], 1), K.R(0.05, 0.12), K.R(0.01, 0.14));
    }
    K.add(o, K.rustle(0.4, 45, 0.05, 600, 3800), 0.4, 0.02);
    return o;
  });
  def('cloth', 3, { vol: 0.3, prio: 1, pj: 0.1 }, function (K) {
    var o = K.buf(0.32);
    var r = K.rustle(0.3, 50, 0.05, K.R(500, 800), K.R(3200, 4500));
    K.pts(r, [0, 0, 0.05, 1, 0.3, 0]);
    K.add(o, r, 0.9);
    K.add(o, K.creak(0.2, 40, 70, [520, 0.015, 1, 880, 0.012, 0.7, 1400, 0.01, 0.4], 0.6), 0.18, K.R(0.02, 0.08));
    return o;
  });
  def('crouch', 2, { vol: 0.3, prio: 1 }, function (K) {
    var o = K.buf(0.42);
    var r = K.rustle(0.4, 35, 0.07, 400, 3000);
    K.pts(r, [0, 0, 0.12, 1, 0.4, 0]);
    K.add(o, r, 0.8);
    K.add(o, K.creak(0.3, 25, 50, [430, 0.02, 1, 760, 0.015, 0.7, 1250, 0.012, 0.4], 0.6), 0.3, 0.05);
    K.add(o, K.modal(0.1, [2600, 0.05, 1, 4300, 0.03, 0.5], 1), 0.06, K.R(0.1, 0.2));
    return o;
  });

  // ---------------------------------------------------------------- weapons: handling & swings
  def('sword_draw', 2, { vol: 0.55, prio: 4, pj: 0.03 }, function (K) {
    var o = K.buf(0.8), p = K.R(0.95, 1.06);
    var sc = K.noise(0.36, 0);                       // blade sliding along the scabbard throat
    K.svf(sc, 2, 2300 * p, 6200 * p, 3.5);
    K.am(sc, 90, 0.5, 150); K.pts(sc, [0, 0, 0.05, 0.35, 0.3, 1, 0.36, 0], 1.5);
    K.add(o, sc, 0.55);
    var ex = K.noise(0.34, 0);                       // the "shing": blade modes driven by the scrape
    K.hp(ex, 1500); K.pts(ex, [0, 0, 0.26, 0.4, 0.33, 1, 0.34, 0], 2);
    K.add(o, K.modal(0.78, [2890, 0.75, 1, 4310, 0.7, 0.9, 5740, 0.6, 0.7, 7420, 0.5, 0.5, 9130, 0.4, 0.35, 11200, 0.3, 0.2], ex, p), 0.8);
    K.add(o, K.rustle(0.3, 30, 0.05, 500, 2500), 0.15);
    return o;
  });
  def('sword_sheathe', 2, { vol: 0.45, prio: 3, pj: 0.03 }, function (K) {
    var o = K.buf(0.62), p = K.R(0.95, 1.05);
    var sc = K.noise(0.4, 0);
    K.svf(sc, 2, 5200 * p, 1900 * p, 3); K.am(sc, 120, 0.45, 70);
    K.pts(sc, [0, 0, 0.04, 0.8, 0.3, 0.5, 0.4, 0]);
    K.add(o, sc, 0.5);
    var ex = K.noise(0.1, 0);
    K.hp(ex, 2000); K.ad(ex, 0.01, 0.03);
    K.add(o, K.modal(0.4, [2890, 0.25, 1, 4310, 0.2, 0.7, 5740, 0.15, 0.5], ex, p), 0.3);
    K.add(o, K.modal(0.15, [310, 0.06, 1, 690, 0.04, 0.6, 1250, 0.03, 0.3], 2), 0.7, 0.4);   // guard seats on the locket
    K.add(o, K.tick(2, 3200, 2), 0.3, 0.4);
    return o;
  });
  def('bow_equip', 2, { vol: 0.42, prio: 3 }, function (K) {
    var o = K.buf(0.5);
    K.add(o, K.modal(0.2, [K.R(380, 440), 0.07, 1, 910, 0.05, 0.6, 1480, 0.035, 0.35], 2), 0.7, 0.06);
    K.add(o, K.ks(0.3, K.R(98, 112), 0.25, 0.7), 0.22, 0.07);
    K.add(o, K.rustle(0.45, 40, 0.05, 500, 3500), 0.45);
    K.add(o, K.creak(0.2, 35, 60, [700, 0.02, 1, 1250, 0.015, 0.6], 0.5), 0.15, 0.25);
    return o;
  });
  function swing(K, sec, f0, fp, f1, tp, q, sharp) {
    var o = K.buf(sec);
    K.add(o, K.whoosh(sec, f0, fp, f1, tp, q, sharp, 1), 1);
    K.add(o, K.whoosh(sec, f0 * 3.2, fp * 3, f1 * 3.5, tp * 0.95, 1.0, sharp * 1.6, 0), 0.32);   // air
    K.add(o, K.whoosh(sec, f0 * 0.4, fp * 0.3, f1 * 0.4, min(0.9, tp * 1.05), 1.2, sharp, 2), 0.3); // body
    K.add(o, K.whoosh(sec, 5200, K.R(6200, 7400), 5600, tp, 14, sharp * 2.2, 0), 0.07);          // blade sing
    return o;
  }
  def('swing1', 3, { vol: 0.5, prio: 4, pj: 0.07 }, function (K) {
    return swing(K, K.R(0.38, 0.44), K.R(300, 380), K.R(1250, 1500), K.R(430, 520), 0.48, 1.6, 1.6);
  });
  def('swing2', 3, { vol: 0.5, prio: 4, pj: 0.07 }, function (K) {
    return swing(K, K.R(0.42, 0.48), K.R(420, 520), K.R(1800, 2200), K.R(520, 640), 0.4, 1.5, 1.4);
  });
  def('swing3', 3, { vol: 0.48, prio: 4, pj: 0.07 }, function (K) {
    return swing(K, K.R(0.24, 0.28), K.R(800, 950), K.R(2900, 3500), K.R(1300, 1600), 0.35, 2.4, 2.2);
  });
  ['longsword_swing1', 'longsword_swing2', 'longsword_swing3'].forEach(function (name, i) {
    def(name, 3, { vol: .58, prio: 4, pj: .07 }, function (K) {
      return swing(K, [.16,.31,.31][i], 260 + i * 80, 1180 + i * 210, 370 + i * 90, .42, 1.3, 1.65);
    });
  });
  def('dash', 2, { vol: 0.5, prio: 4 }, function (K) {
    var o = K.buf(0.52);
    K.add(o, K.whoosh(0.5, 190, K.R(820, 980), 280, 0.4, 1.3, 1.3, 1), 1);
    K.add(o, K.whoosh(0.45, 900, 2800, 1200, 0.38, 0.9, 2, 0), 0.25);
    K.add(o, K.rustle(0.45, 50, 0.05, 600, 4000), 0.4, 0.03);
    var sc = K.noise(0.1, 1);
    K.svf(sc, 2, 700, 1500, 1.3); K.ad(sc, 0.005, 0.03);
    K.add(o, sc, 0.45);
    return o;
  });
  def('backstep', 2, { vol: 0.42, prio: 3 }, function (K) {
    var o = K.buf(0.36);
    K.add(o, K.whoosh(0.32, 240, K.R(700, 850), 320, 0.35, 1.2, 1.4, 1), 0.8);
    K.add(o, K.rustle(0.3, 50, 0.04, 700, 4200), 0.5, 0.02);
    var sc = K.noise(0.12, 1);
    K.svf(sc, 2, 1400, 600, 1.3); K.ad(sc, 0.004, 0.035);
    K.add(o, sc, 0.6);
    return o;
  });
  def('shield_bash', 3, { vol: 0.85, prio: 6, ref: 5 }, function (K) {
    var o = K.buf(0.52), p = K.R(0.93, 1.08), t = 0.07;
    K.add(o, K.whoosh(0.12, 300, 900, 500, 0.7, 1.4, 1.5, 1), 0.35);
    K.add(o, K.thump(0.3, 150, 60, 0.05, 0.025), 0.7, t);
    K.add(o, K.modal(0.3, WOOD, 3, p), 0.8, t);
    K.add(o, K.modal(0.4, IRON, 1.5, p * 1.25), 0.6, t);
    K.add(o, K.ad(K.lp(K.noise(0.15, 1), 1500, 350), 0.002, 0.035), 0.7, t);
    return o;
  });

  // ---------------------------------------------------------------- impacts
  ['hit_flesh_longsword', 'hit_flesh_longsword_heavy'].forEach(function (name, heavy) {
    def(name, 3, { vol: .86, prio: 7, ref: 6 }, function (K) {
      var o = K.buf(heavy ? .48 : .34);
      K.add(o, K.ad(K.lp(K.noise(.22, 1), 1300, 170, .95), .0015, heavy ? .063 : .044), .86);
      K.add(o, K.ad(K.hp(K.noise(.09, 0), 3100), .001, .021), .26);
      K.add(o, K.thump(.23, heavy ? 94 : 88, 58, .045, .019), .45);
      K.add(o, K.rustle(.17, 80, .022, 320, 1080, 1), .26, .014);
      return o;
    });
  });
  def('longsword_bass', 2, { vol: .58, prio: 6, ref: 6 }, function (K) {
    return K.ad(K.sine(.19, K.R(76, 95), 55), .006, .047);
  });
  def('hit_head_crack', 3, { vol: .48, prio: 8, ref: 5 }, function (K) {
    var o = K.buf(.12);
    K.add(o, K.tick(4, K.R(2500, 3350), 2), .65);
    K.add(o, K.ad(K.hp(K.noise(.065, 0), 1250), .001, .016), .33);
    return o;
  });
  def('hit_flesh', 4, { vol: 0.85, prio: 6, pj: 0.08, ref: 5 }, function (K) {
    var o = K.buf(0.3);
    K.add(o, K.ad(K.lp(K.noise(0.2, 1), K.R(1600, 2100), 300, 0.9), 0.0015, 0.04), 1);        // thwack
    K.add(o, K.thump(0.2, K.R(150, 175), 65, 0.035, 0.02), 0.5);
    K.add(o, K.tick(5, K.R(2400, 3800), 1.2), 0.6);                                            // wet slap
    K.add(o, K.ad(K.hp(K.noise(0.08, 0), 5000), 0.001, 0.012), 0.2);                            // slice
    var sq = K.rustle(0.16, 70, 0.02, 450, 1400, 1);
    K.pts(sq, [0, 0.3, 0.03, 1, 0.16, 0]);
    K.add(o, sq, 0.4, 0.02);                                                                    // squish tail
    return o;
  });
  def('hit_flesh_heavy', 3, { vol: 0.9, prio: 7, pj: 0.06, ref: 6 }, function (K) {
    var o = K.buf(0.52);
    K.add(o, K.ad(K.lp(K.noise(0.3, 1), 1500, 220, 0.9), 0.0015, 0.06), 1);
    K.add(o, K.thump(0.4, K.R(115, 130), 45, 0.075, 0.035), 0.75);
    K.add(o, K.tick(6, 2800, 1), 0.5);
    for (var i = 0; i < 7; i++) {                                                              // bone crunch
      K.add(o, K.tick(K.R(1.5, 5), K.R(1400, 3600), 2.5), K.R(0.3, 0.65), K.R(0.004, 0.1));
    }
    var sq = K.rustle(0.3, 60, 0.03, 350, 1300, 1);
    K.pts(sq, [0, 0.3, 0.05, 1, 0.3, 0]);
    K.add(o, sq, 0.35, 0.03);
    return o;
  });
  def('hit_shield', 3, { vol: 0.8, prio: 6, ref: 6 }, function (K) {
    var o = K.buf(0.62), p = K.R(0.9, 1.12);
    K.add(o, K.modal(0.6, IRON, 1, p), 0.9);
    K.add(o, K.modal(0.6, [1215 * p, 0.35, 1, 1228 * p, 0.3, 0.8, 2905 * p, 0.2, 0.5], 1), 0.25);   // beating pair
    K.add(o, K.modal(0.3, WOOD, 2.5, K.R(0.95, 1.1)), 0.75);
    K.add(o, K.tick(2, 4200, 0.8), 0.5);
    K.add(o, K.thump(0.15, 140, 70, 0.035), 0.4);
    return o;
  });
  def('hit_stone', 3, { vol: 0.8, prio: 5, ref: 6 }, function (K) {
    var o = K.buf(0.5), p = K.R(0.92, 1.1), i;
    K.add(o, K.modal(0.48, STEEL, 0.8, p), 0.8);
    K.add(o, K.modal(0.1, [K.R(560, 680), 0.035, 1, K.R(1050, 1250), 0.025, 0.7, 1900, 0.02, 0.4], 1.5), 0.6);
    K.add(o, K.tick(1.5, 5200, 0.7), 0.6);
    for (i = 0; i < 12; i++) K.add(o, K.tick(K.R(1, 3), K.R(3000, 7000), 1.5), K.R(0.05, 0.2), K.R(0.005, 0.16));  // grit
    var sc = K.noise(0.1, 0);                                                                  // glancing scrape
    K.svf(sc, 2, 4200, 2600, 2); K.ad(sc, 0.002, 0.025);
    K.add(o, sc, 0.3);
    return o;
  });
  def('hit_wood', 3, { vol: 0.85, prio: 5, ref: 5 }, function (K) {
    var o = K.buf(0.36), p = K.R(0.85, 1.15), i;
    K.add(o, K.modal(0.34, [140, 0.13, 1, 262, 0.1, 0.8, 431, 0.08, 0.5, 705, 0.05, 0.3, 1130, 0.03, 0.15], 2, p), 1);
    K.add(o, K.ad(K.lp(K.noise(0.1, 1), 900), 0.001, 0.02), 0.6);
    K.add(o, K.tick(3, 2100, 1.2), 0.5);
    for (i = 0; i < 4; i++) K.add(o, K.tick(K.R(1, 3), K.R(1500, 4000), 3), K.R(0.08, 0.2), K.R(0.01, 0.09));     // splinters
    return o;
  });
  def('block', 3, { vol: 0.85, prio: 7, ref: 6 }, function (K) {
    var o = K.buf(0.56), p = K.R(0.9, 1.08);
    K.add(o, K.thump(0.3, 135, 55, 0.05, 0.025), 0.7);
    K.add(o, K.ad(K.lp(K.noise(0.2, 1), 700), 0.002, 0.04), 0.6);
    K.add(o, K.modal(0.35, [170, 0.14, 1, 290, 0.11, 0.8, 470, 0.08, 0.6, 760, 0.05, 0.35], 3, p), 0.85);
    K.add(o, K.modal(0.5, [950, 0.32, 1, 1620, 0.3, 0.8, 2480, 0.25, 0.6, 3400, 0.18, 0.4, 4700, 0.12, 0.2], 1.2, p), 0.62);
    K.add(o, K.rustle(0.3, 50, 0.03, 800, 4000), 0.14, 0.03);
    return o;
  });
  def('longsword_parry', 3, { vol: 0.95, prio: 8, ref: 7 }, function (K) {
    var duration = K.R(0.52, 0.61), out = K.buf(duration);
    var pitch = K.R(0.975, 1.025), beating = K.R(9, 16);
    K.add(out, K.tick(1.3, 4600, 1.1), 0.48);
    K.add(out, K.modal(duration, [
      2210, 0.55, 1, 2210 + beating, 0.42, 0.38,
      3470, 0.34, 0.49, 4920, 0.24, 0.30, 6410, 0.17, 0.18
    ], 0.65, pitch), 0.88);
    return out;
  });
  def('guard_break', 2, { vol: 1.0, prio: 8, ref: 7 }, function (K) {
    var o = K.buf(0.85), p = K.R(0.92, 1.05), i;
    K.add(o, K.ad(K.hp(K.noise(0.05, 0), 1000), 0.0005, 0.006), 0.9);                           // crack
    K.add(o, K.ad(K.bp(K.noise(0.12, 0), 2200, 900, 1.2), 0.001, 0.03), 0.7);
    for (i = 0; i < 6; i++) K.add(o, K.tick(K.R(1.5, 4), K.R(1200, 3500), 2.5), K.R(0.2, 0.5), K.R(0.005, 0.12)); // splintering
    K.add(o, K.thump(0.3, 160, 50, 0.06, 0.03), 0.55);
    K.add(o, K.modal(0.8, [612, 0.6, 1, 631, 0.55, 0.9, 1040, 0.5, 0.7, 1730, 0.4, 0.5, 2590, 0.3, 0.35, 3320, 0.2, 0.2], 1.2, p), 0.7);
    K.add(o, K.whoosh(0.5, 200, 600, 180, 0.3, 1.2, 1.2, 1), 0.3, 0.12);                        // reeling
    for (i = 0; i < 5; i++) {
      K.add(o, K.modal(0.12, [K.R(2000, 3300), 0.06, 1, K.R(3800, 5400), 0.04, 0.5], 1), K.R(0.05, 0.14), K.R(0.15, 0.6));
    }
    return o;
  });

  // ---------------------------------------------------------------- bow & arrows
  def('bow_draw', 2, { vol: 0.5, prio: 4, pj: 0.03 }, function (K) {
    var sec = 0.86, o = K.buf(sec);
    var cr = K.creak(sec, K.R(22, 28), K.R(62, 78),                                             // limbs under rising tension
      [700, 0.022, 1, 1250, 0.018, 0.7, 1900, 0.014, 0.45, 2700, 0.01, 0.2], 0.55, K.R(0.95, 1.08));
    K.pts(cr, [0, 0.15, 0.25, 0.5, 0.8, 1, sec, 0.6]);
    K.add(o, cr, 0.8);
    var st = K.noise(sec, 1);                                                                   // sinew string tightening
    K.svf(st, 2, 290, 400, 18); K.pts(st, [0, 0, 0.3, 0.5, 0.8, 1, sec, 0]);
    K.add(o, st, 0.14);
    var gl = K.rustle(sec, 40, 0.03, 1800, 5000);                                               // glove + fletching
    K.pts(gl, [0, 0.6, 0.4, 0.3, sec, 0.15]);
    K.add(o, gl, 0.14);
    return o;
  });
  def('bow_full', 2, { vol: 0.55, prio: 3 }, function (K) {
    var o = K.buf(0.15);
    K.add(o, K.tick(1.5, 3300, 1.6), 0.65);                                   // arrowhead click
    K.add(o, K.modal(0.149, [
      K.R(1940, 2060), 0.124, 1, K.R(3030, 3170), 0.10, 0.68,
      4580, 0.05, 0.18, 5630, 0.035, 0.08
    ], 1), 0.78, 0.0007);                                                     // metal and tight string
    K.add(o, K.modal(0.08, [410, 0.053, 1, 715, 0.042, 0.48], 2.5), 0.17, 0.001); // string settles under tension
    return o;
  });
  def('bow_release', 3, { vol: 0.65, prio: 5, pj: 0.05, ref: 5 }, function (K) {
    var o = K.buf(0.46), f = K.R(96, 112);
    var tw = K.ks(0.42, f * 1.06, K.R(0.22, 0.3), 0.9, f);                                      // thrum settling as the string slackens
    K.hp(tw, 70); K.lp(tw, 2200, 700, 0.7);
    K.add(o, tw, 1);
    K.add(o, K.lp(K.ks(0.2, f * 3.02, 0.1, 0.6), 3000), 0.3);                                   // upper partial snap
    K.add(o, K.tick(5, K.R(1600, 2100), 1.3), 0.45, 0.004);                                     // string slap on the bracer
    K.add(o, K.modal(0.2, [180, 0.09, 1, 320, 0.07, 0.7, 610, 0.04, 0.35], 2.5), 0.6);          // limb thunk
    K.add(o, K.whoosh(0.14, 1500, 4200, 2600, 0.25, 1, 1.8, 0), 0.22, 0.005);                   // arrow leaving
    return o;
  });
  def('arrow_fly', 3, { vol: 0.5, prio: 3, pj: 0.08, ref: 3 }, function (K) {
    var sec = K.R(0.4, 0.44), o = K.buf(sec), f = K.R(3100, 3700);
    K.add(o, K.whoosh(sec, f, f * 0.93, f * 0.62, 0.42, 9, 1.3, 0), 0.8);                       // doppler whistle
    K.add(o, K.whoosh(sec, 5000, 7000, 4200, 0.42, 0.9, 1.8, 0), 0.4);                          // air hiss
    K.add(o, K.whoosh(sec, 500, 900, 380, 0.42, 1.2, 1.5, 1), 0.35);
    return K.am(o, K.R(48, 62), 0.4);                                                           // fletching flutter
  });
  def('arrow_hit_flesh', 3, { vol: 0.7, prio: 6, ref: 5 }, function (K) {
    var o = K.buf(0.3);
    K.add(o, K.ad(K.lp(K.noise(0.15, 1), 1500, 350, 0.9), 0.001, 0.028), 1);
    K.add(o, K.thump(0.15, K.R(170, 200), 80, 0.03, 0.015), 0.7);
    K.add(o, K.tick(3, K.R(2600, 3600), 1.4), 0.4);
    var sq = K.rustle(0.14, 70, 0.02, 500, 1500, 1);
    K.pts(sq, [0, 0.4, 0.03, 1, 0.14, 0]);
    K.add(o, sq, 0.25, 0.015);
    K.add(o, K.am(K.ad(K.sine(0.25, K.R(150, 180)), 0.002, 0.05), 31, 0.8), 0.12);              // muted shaft quiver
    return o;
  });
  function quiver(K, sec, tau) {                                                                // shaft vibrating after it sticks
    var f = K.R(118, 142), x = K.sine(sec, f, f * 0.97), y = K.sine(sec, f * 2.76, f * 2.7);
    for (var i = 0; i < x.length; i++) x[i] += y[i] * 0.35;
    K.ad(x, 0.003, tau);
    return K.am(x, K.R(24, 32), 0.85, 40);
  }
  def('arrow_hit_wood', 3, { vol: 0.7, prio: 5, ref: 5 }, function (K) {
    var o = K.buf(0.52), p = K.R(0.9, 1.15);
    K.add(o, K.modal(0.25, [240, 0.11, 1, 460, 0.08, 0.7, 780, 0.05, 0.45, 1340, 0.03, 0.2], 1.5, p), 1);   // thock
    K.add(o, K.tick(2, 2600, 1.2), 0.5);
    K.add(o, K.ad(K.lp(K.noise(0.08, 1), 800), 0.001, 0.015), 0.5);
    K.add(o, quiver(K, 0.5, 0.11), 0.3, 0.004);
    return o;
  });
  def('arrow_hit_stone', 3, { vol: 0.6, prio: 4, ref: 5 }, function (K) {
    var o = K.buf(0.46), t = 0.07, g = 0.5, i;
    K.add(o, K.modal(0.12, [K.R(2900, 3300), 0.05, 1, 4700, 0.04, 0.7, 6300, 0.03, 0.5], 0.8), 0.9);        // head on stone
    K.add(o, K.tick(1.5, 5000, 0.8), 0.5);
    K.add(o, K.modal(0.08, [K.R(850, 1000), 0.03, 1, 1500, 0.025, 0.6], 1.5), 0.6);                         // shaft snap
    for (i = 0; i < 3; i++) {                                                                               // clatter
      t += K.R(0.05, 0.11);
      K.add(o, K.modal(0.08, [K.R(700, 1300), 0.03, 1, K.R(1700, 2600), 0.02, 0.5], 1.5), g, t);
      g *= 0.55;
    }
    for (i = 0; i < 6; i++) K.add(o, K.tick(K.R(1, 2.5), K.R(3500, 7000), 1.5), K.R(0.05, 0.15), K.R(0.005, 0.1));
    return o;
  });
  def('arrow_hit_shield', 3, { vol: 0.7, prio: 5, ref: 5 }, function (K) {
    var o = K.buf(0.46), p = K.R(0.92, 1.1);
    K.add(o, K.modal(0.25, WOOD, 1.5, p * 1.2), 1);
    K.add(o, K.modal(0.4, IRON, 1, p * 1.3), 0.3);
    K.add(o, K.tick(2, 3000, 1.2), 0.5);
    K.add(o, K.thump(0.1, 150, 80, 0.025), 0.4);
    K.add(o, quiver(K, 0.42, 0.08), 0.22, 0.004);
    return o;
  });

  // Mage: airy windup, two distinct launches, and layered ice impacts.
  const ICE_RINGS = [1860,.15,.55, 2720,.12,1, 3930,.18,.84, 5880,.13,.56, 8040,.08,.32];
  def('frost_charge', 2, {vol:.40,prio:4,ref:5}, function (K) {
    const out=K.buf(1.08), air=K.svf(K.noise(1.04,1),2,440,2900,1.3);
    K.add(out,K.ad(air,.65,.09),.8);
    K.add(out,K.ad(K.sine(.88,388,840),.45,.16),.27,.16);
    K.add(out,K.modal(.34,ICE_RINGS,.28),.25,.66);
    return out;
  });
  def('frost_release', 2, {vol:.62,prio:5,ref:7}, function (K) {
    const out=K.buf(.37);
    K.add(out,K.whoosh(.31,410,2180,670,.24,1.3,1.25,1),.83);
    K.add(out,K.modal(.24,ICE_RINGS,1.3,.81),.38,.04);
    K.add(out,K.thump(.16,142,63,.026,.033),.28,.04);
    return out;
  });
  def('frost_lance', 2, {vol:.64,prio:5,ref:7}, function (K) {
    const out=K.buf(.26);
    K.add(out,K.whoosh(.23,1290,5500,1660,.22,2.3,1.4,0),.83);
    K.add(out,K.tick(5,K.R(3700,4400),1.6),.37,.021);
    K.add(out,K.modal(.14,ICE_RINGS,.7,1.22),.34,.032);
    return out;
  });
  def('frost_hit', 3, {vol:.68,prio:6,ref:6}, function (K) {
    const out=K.buf(.34);
    K.add(out,K.modal(.27,ICE_RINGS,1.4,K.R(.83,1.08)),.66);
    K.add(out,K.ad(K.hp(K.noise(.17,0),1950),.003,.027),.56);
    K.add(out,K.thump(.18,177,82,.038,.033),.37,.003);
    return out;
  });
  def('frost_shatter', 3, {vol:.90,prio:8,ref:7}, function (K) {
    const out=K.buf(.44);
    K.add(out,K.modal(.31,ICE_RINGS,.55,K.R(.85,1.12)),.84);
    K.add(out,K.ad(K.hp(K.noise(.16,0),2740),.001,.035),.77);
    K.add(out,K.thump(.26,166,65,.052,.022),.68,.003);
    for (let i=0;i<7;i++) {
      K.add(out,K.modal(.20,ICE_RINGS,.4,K.R(.88,1.27)),K.R(.085,.24),.019+i*.021);
    }
    return out;
  });
  def('frost_nova', 2, {vol:.72,prio:6,ref:8}, function (K) {
    const out=K.buf(.54);
    K.add(out,K.thump(.35,152,54,.075,.043),.85);
    K.add(out,K.whoosh(.46,900,2900,710,.23,1.3,1.6,1),.67);
    K.add(out,K.modal(.32,ICE_RINGS,1.3,.70),.42,.05);
    return out;
  });
  def('frost_blink', 2, {vol:.64,prio:6,ref:6}, function (K) {
    const out=K.buf(.34);
    K.add(out,K.whoosh(.30,1000,3640,780,.19,2.5,1.5,1),.78);
    K.add(out,K.modal(.21,[802,.15,1, 1410,.15,.79, 2490,.13,.62, 4050,.12,.36],.55),.55,.058);
    return out;
  });
  const trapMetal=[830,.09,1,1450,.12,.64,2380,.08,.42,4370,.05,.23];
  def('silence_release', 2, {vol:.68,prio:6,ref:8}, K=>{
    const out=K.buf(.31);
    K.add(out,K.whoosh(.29,1000,3900,550,.13,2.9,1.8,1),.78);
    K.add(out,K.tick(6,1880,1.8),.85);
    return out;
  });
  def('silence_hit', 2, {vol:.72,prio:7,ref:7}, K=>{
    const out=K.buf(.31);
    K.add(out,K.thump(.24,170,73,.05,.035),.76);
    K.add(out,K.modal(.21,[240,.21,1,400,.17,.53,710,.08,.25,1390,.04,.17],.66),.73,.012);
    K.add(out,K.ad(K.bp(K.noise(.16,0),1300,950,1.6),.003,.024),.52);
    return out;
  });
  def('steel_trap_place',2,{vol:.5,prio:5,ref:4},K=>{
    const out=K.buf(.29);
    K.add(out,K.thump(.24,101,52,.054,.055),.63);
    K.add(out,K.modal(.24,trapMetal,.8,.68),.52,.027);
    return out;
  });
  def('steel_trap_arm',2,{vol:.63,prio:6,ref:5},K=>{
    const out=K.buf(.23);
    K.add(out,K.tick(4,2450,1.38),.71);
    K.add(out,K.modal(.16,trapMetal,.8,1.18),.75,.017);
    return out;
  });
  def('steel_trap_snap',2,{vol:.82,prio:7,ref:7},K=>{
    const out=K.buf(.4);
    K.add(out,K.thump(.28,160,57,.066,.053),.81);
    K.add(out,K.modal(.34,trapMetal,.64),.84);
    K.add(out,K.tick(8,1660,2.5),.72,.02);
    return out;
  });
  def('hunter_volley',3,{vol:.77,prio:7,ref:7},K=>{
    const out=K.buf(.34);
    K.add(out,K.whoosh(.29,850,3200,510,.19,1.9,1.4,1),.73);
    K.add(out,K.thump(.16,189,98,.031,.036),.68);
    K.add(out,K.tick(4,1770,1.9),.67,.008);
    return out;
  });
  def('hunter_volley_ready',2,{vol:.57,prio:6,ref:5},K=>{
    const out=K.buf(.32);
    K.add(out,K.modal(.24,trapMetal,.86,.62),.71);
    K.add(out,K.tick(5,1190,1.14),.64,.046);
    K.add(out,K.tick(4,1650,1.25),.41,.093);
    return out;
  });
  def('hunter_mark',2,{vol:.53,prio:6,ref:5},K=>{
    const out=K.buf(.33);
    K.add(out,K.modal(.30,[294,.14,1,392,.16,.72,587,.13,.5,1174,.08,.36],.72),.78);
    K.add(out,K.tick(4,2600,1.2),.43,.02);
    return out;
  });

  // ---------------------------------------------------------------- voices (non-verbal formant synthesis)
  function voice(K, sec, f0pts, jit, rough, breath, fm, env, driveAmt, roughHz) {
    var y = K.formants(K.glot(sec, f0pts, jit, rough, breath, roughHz), fm);
    K.pts(y, env);
    if (driveAmt) K.drive(y, driveAmt);
    return y;
  }
  def('player_hurt', 3, { vol: 0.5, prio: 7, pj: 0.04, poly: 2 }, function (K, v) {
    var sec = K.R(0.3, 0.36), f = K.R(138, 160) * (1 + v * 0.04), o = K.buf(sec + 0.02);
    K.add(o, voice(K, sec, [0, f * 1.12, 0.05, f, sec, f * 0.68], 0.03, 0.25, 0.12,
      [650, 480, 5, 1, 1150, 950, 6, 0.6, 2500, 2300, 7, 0.25, 3400, 3300, 8, 0.1],
      [0, 0, 0.018, 1, 0.1, 0.7, sec, 0], 2.2), 1);
    K.add(o, K.ad(K.bp(K.noise(0.08, 0), 1800, 900, 1.5), 0.004, 0.02), 0.22);                   // breath burst
    return o;
  });
  def('player_death', 2, { vol: 0.6, prio: 9, pj: 0.02, poly: 1 }, function (K) {
    var sec = 1.35, f = K.R(150, 168), o = K.buf(sec + 0.05);
    K.add(o, voice(K, sec, [0, f * 1.1, 0.12, f, 0.6, f * 0.72, sec, f * 0.48], 0.04, 0.35, 0.18,
      [760, 420, 5, 1, 1220, 850, 6, 0.6, 2550, 2200, 7, 0.22],
      [0, 0, 0.03, 1, 0.35, 0.8, 0.8, 0.35, sec, 0], 2), 1);
    var br = K.formants(K.noise(0.7, 1), [600, 400, 3, 1, 1400, 1000, 4, 0.6, 2600, 2200, 5, 0.3]);  // last breath
    K.pts(br, [0, 0, 0.25, 1, 0.7, 0]);
    K.add(o, br, 0.22, 0.62);
    return o;
  });
  def('gob_alert', 3, { vol: 0.3, prio: 7, pj: 0.06, poly: 2, ref: 8 }, function (K) {
    var sec = K.R(0.55, 0.65), f = K.R(300, 360);
    return voice(K, sec, [0, f, 0.12, f * 1.6, 0.3, f * 1.45, sec, f * 1.05], 0.09, 0.7, 0.3,
      [950, 1100, 5, 1, 2100, 2400, 6, 0.8, 3400, 3600, 7, 0.5, 5200, 5200, 6, 0.2],
      [0, 0, 0.03, 0.7, 0.14, 1, 0.4, 0.8, sec, 0], 3.5, K.R(62, 78));
  });
  def('gob_attack', 3, { vol: 0.45, prio: 6, pj: 0.07, poly: 3, ref: 6 }, function (K) {
    var sec = K.R(0.42, 0.5), f = K.R(105, 125);
    return voice(K, sec, [0, f, 0.15, f * 1.45, sec, f * 0.85], 0.07, 0.8, 0.22,
      [520, 720, 4, 1, 1500, 1750, 5, 0.7, 2600, 2900, 6, 0.4],
      [0, 0, 0.05, 0.6, 0.18, 1, sec, 0], 3.2, K.R(32, 44));
  });
  def('gob_hurt', 3, { vol: 0.36, prio: 6, pj: 0.08, poly: 3, ref: 6 }, function (K) {
    var sec = K.R(0.26, 0.32), f = K.R(400, 460);
    return voice(K, sec, [0, f, 0.05, f * 1.5, sec, f * 0.7], 0.06, 0.5, 0.25,
      [1000, 850, 5, 1, 2300, 2000, 6, 0.8, 3600, 3300, 7, 0.4],
      [0, 0, 0.012, 1, 0.1, 0.75, sec, 0], 2.8, 85);
  });
  def('gob_death', 2, { vol: 0.5, prio: 7, pj: 0.06, poly: 2, ref: 6 }, function (K) {
    var sec = 1.2, f = K.R(240, 280), o = K.buf(sec + 0.03), i;
    var y = voice(K, sec, [0, f * 1.15, 0.15, f, 0.7, f * 0.55, sec, f * 0.33], 0.08, 0.6, 0.3,
      [900, 500, 4, 1, 2000, 1300, 5, 0.7, 3300, 2500, 6, 0.35],
      [0, 0, 0.03, 1, 0.4, 0.8, 0.9, 0.4, sec, 0], 2.6, 48);
    var n = y.length, ph = 0;                              // gurgle: bubbling AM deepening as the breath gives out
    for (i = 0; i < n; i++) {
      var u = i / n;
      ph += TAU * (22 - 10 * u) / K.sr;
      y[i] *= 1 - (0.25 + 0.6 * u) * (0.5 + 0.5 * sin(ph));
    }
    K.add(o, y, 1);
    for (i = 0; i < 9; i++) K.add(o, K.drop(K.R(250, 500), K.R(500, 900), K.R(10, 22)), K.R(0.08, 0.2), K.R(0.3, 1.05));
    return o;
  });
  def('gob_idle', 3, { vol: 0.45, prio: 2, pj: 0.08, poly: 2, ref: 4 }, function (K, v) {
    var o = K.buf(0.92), t = 0, f = K.R(115, 140), syl = 2 + (v % 2);
    for (var s = 0; s < syl; s++) {                        // low mutter
      var d = K.R(0.11, 0.18), ff = f * K.R(0.9, 1.2), f1 = K.R(450, 700), f2 = K.R(1300, 1900);
      K.add(o, voice(K, d, [0, ff, d * 0.4, ff * 1.12, d, ff * 0.9], 0.05, 0.6, 0.2,
        [f1, f1 * 1.1, 4, 1, f2, f2 * 0.9, 5, 0.6, 2700, 2700, 6, 0.3],
        [0, 0, 0.02, 1, d * 0.6, 0.7, d, 0], 2.2, K.R(30, 40)), K.R(0.6, 1), t);
      t += d + K.R(0.02, 0.06);
    }
    var sn = K.noise(0.12, 0);                             // sniff
    K.svf(sn, 2, 2200, 4200, 2.5); K.pts(sn, [0, 0, 0.07, 1, 0.12, 0]);
    K.add(o, sn, 0.3, t + 0.03);
    return o;
  });

  // ---------------------------------------------------------------- world
  def('bone_hit',4,{vol:.64,prio:2},function* (K){return K.modal(.26,[570,.12,.7,1420,.066,.4,2840,.031,.22],1);});
  def('undead_groan', 3, { vol: .39, prio: 6, poly: 3, ref: 7 }, function (K) {
    var sec = K.R(.57, .73), f = K.R(69, 91);
    return voice(K, sec, [0, f, .16, f * 1.24, sec, f * .72], .07, .72, .16,
      [390, 295, 4, 1, 1030, 790, 5, .62, 2190, 1800, 6, .25],
      [0, 0, .08, .7, .20, 1, sec, 0], 1.8, K.R(23, 31));
  });
  def('beast_hiss', 3, { vol: .35, prio: 6, poly: 3, ref: 7 }, function (K) {
    var sec = K.R(.37, .47), o = K.bp(K.noise(sec, 0), K.R(2250, 2800), 1350, .9);
    K.pts(o, [0, 0, .04, .75, .12, 1, sec, 0]);
    K.add(o, K.tick(6, K.R(1850, 2300), 2), .6, .014);
    K.add(o, K.tick(4, K.R(2500, 3050), 2), .42, K.R(.07, .11));
    return o;
  });
  def('wing_shriek', 3, { vol: .33, prio: 6, poly: 3, ref: 7 }, function (K) {
    var sec = K.R(.36, .48), f = K.R(1200, 1570), o = K.sine(sec, f * 1.5, f * .78);
    K.pts(o, [0, 0, .035, .68, .12, 1, sec, 0]);
    K.add(o, K.am(K.whoosh(sec, 950, 2300, 650, .14, .8, 2, 1), K.R(29, 38), .82), .55);
    return o;
  });
  def('bone_rattle',3,{vol:.52,prio:1},function* (K){return K.creak(.32,51,24,[670,.066,.6,1550,.044,.38,2620,.021,.13],.62,1);});
  def('mine_drop',2,{vol:.55,prio:1},function* (K){var o=K.buf(.27);K.add(o,K.modal(.23,[920,.06,.65,1420,.025,.2],1),.43);return o;});
  def('mine_bell',1,{vol:.65,prio:1},function* (K){return K.modal(2.5,[139,1.1,.5,348,.8,.36,602,.46,.09,873,.31,.08],1);});
  def('mine_rope',2,{vol:.50,prio:1},function* (K){return K.creak(.42,18,38,[470,.032,1,790,.02,.5],.6,1);});
  def('chest_open', 2, { vol: 0.6, prio: 5 }, function (K) {
    var o = K.buf(1.12), p = K.R(0.92, 1.1);
    K.add(o, K.modal(0.2, [1300, 0.09, 1, 2100, 0.07, 0.7, 3300, 0.05, 0.5, 640, 0.05, 0.5], 1, p), 0.7);   // iron latch
    K.add(o, K.tick(2, 3500, 1), 0.4);
    var cr = K.creak(0.8, 18, 46, [380, 0.03, 1, 720, 0.025, 0.8, 1150, 0.02, 0.5, 1800, 0.012, 0.25], 0.6, p);
    K.pts(cr, [0, 0, 0.1, 0.8, 0.5, 1, 0.8, 0]);
    K.add(o, cr, 0.55, 0.14);
    K.add(o, K.modal(0.2, [118, 0.12, 1, 212, 0.09, 0.6, 390, 0.05, 0.3], 4), 0.6, 0.92);                   // lid comes to rest
    return o;
  });
  def('loot', 3, { vol: 0.5, prio: 5, pj: 0.06 }, function (K, v) {
    var o = K.buf(0.44), t = 0, g = 1;
    for (var i = 0; i < 3 + (v % 2); i++) {
      var f = K.R(2900, 3900);
      K.add(o, K.modal(0.22, [f, K.R(0.12, 0.2), 1, f * 1.59, 0.14, 0.7, f * 2.31, 0.1, 0.5, f * 2.96, 0.07, 0.3], 0.6), g, t);
      t += K.R(0.045, 0.085); g *= 0.75;
    }
    K.add(o, K.rustle(0.3, 40, 0.04, 600, 3500), 0.25);
    return o;
  });
  def('relic', 1, { vol: 0.6, prio: 7, pj: 0 }, function* (K) {
    var sec = 2.0, o = K.buf(sec), notes = [62, 69, 74, 77, 81, 88], mA = [], mB = [], k, i;
    for (k = 0; k < notes.length; k++) {                   // detuned sine trios = slow cold beating
      for (var dd = -1; dd <= 1; dd++) {
        (k & 1 ? mB : mA).push(mtof(notes[k]) * (1 + dd * 0.0035 * K.R(0.6, 1.4)), 60, 1 / (1 + k * 0.22));
      }
    }
    K.add(o, K.am(K.modal(sec, mA, 0.1), 0.8, 0.35), 1);
    yield;
    K.add(o, K.am(K.modal(sec, mB, 0.1), 1.3, 0.35), 0.8);
    yield;
    K.add(o, K.formants(K.noise(sec, 1), [800, 800, 6, 1, 1150, 1150, 7, 0.7, 2900, 2900, 8, 0.4]), 0.2);   // choir air
    K.pts(o, [0, 0, 0.9, 1, 1.25, 0.85, sec, 0], 1.6);
    yield;
    var tw = [0, 2, 5, 7, 12];
    for (i = 0; i < 10; i++) {                             // glassy twinkles
      K.add(o, K.modal(0.35, [mtof(86 + tw[floor(K.rnd() * 5)]), 0.3, 1], 0.5), K.R(0.07, 0.16), K.R(0.3, 1.6));
    }
    return o;
  });
  // distant war-horn: saw pair, brass filter that opens with lip pressure
  function hornOsc(K, n, fc, env, cut) {
    var x = new Float32Array(n), ph = 0, ph2 = 0.37;
    for (var i = 0; i < n; i++) {
      var f = fc[i] * (1 + 0.004 * sin(TAU * 4.6 * i / K.sr));
      ph += f / K.sr; if (ph >= 1) ph -= 1;
      ph2 += f * 1.003 / K.sr; if (ph2 >= 1) ph2 -= 1;
      x[i] = (ph + ph2 - 1) + (K.rnd() - 0.5) * 0.08;
      cut[i] = 300 + 1100 * env[i] * env[i];
    }
    return x;
  }
  function* horn(K, sec, fpts, envPts) {
    var n = floor(sec * K.sr), fc = K.ctl(n, fpts), env = K.ctl(n, envPts), cut = new Float32Array(n);
    yield;
    var x = hornOsc(K, n, fc, env, cut);
    yield;
    K.svf(x, 0, cut, 0, 1.1);
    K.mulBy(x, env, 0, 1);
    yield;
    var y = K.formants(x, [450, 450, 2.5, 1, 900, 900, 3, 0.5]);
    return K.add(y, x, 0.4, 0, true);
  }
  def('extract_ready', 1, { vol: 0.6, prio: 8, pj: 0, poly: 1, ref: 30 }, function* (K) {
    var sec = 2.5, fA = mtof(45), fD = mtof(50), o = K.buf(sec);
    var h = yield* horn(K, 2.15, [0, fA * 0.97, 0.08, fA, 0.85, fA, 0.98, fD, 2.15, fD * 0.995],
      [0, 0, 0.1, 0.8, 0.6, 0.7, 0.85, 0.55, 1.05, 1, 1.7, 0.8, 2.15, 0]);
    yield;
    K.add(o, h, 1);
    K.lp(o, 1700);                                         // air absorption
    return K.echo(o, 0.31, 0.32);                          // slap-back off the far curtain wall
  });
  def('extract_done', 1, { vol: 0.6, prio: 8, pj: 0, poly: 1, ref: 30 }, function* (K) {
    var sec = 2.2, o = K.buf(sec), fD = mtof(50), fA = mtof(57);
    var h = yield* horn(K, 1.8, [0, fD, 0.5, fD, 0.6, fA, 1.8, fA], [0, 0, 0.07, 0.9, 0.45, 0.7, 0.62, 1, 1.2, 0.8, 1.8, 0]);
    yield;
    K.add(o, K.lp(h, 2000), 0.8, 0.05);
    K.add(o, K.thump(0.8, 82, 44, 0.22, 0.05), 0.9);                                                        // deep drum
    K.add(o, K.ad(K.lp(K.noise(0.2, 1), 400), 0.002, 0.04), 0.3);
    yield;
    var pad = K.modal(sec, [mtof(50), 60, 1, mtof(57), 60, 0.7, mtof(62), 60, 0.6, mtof(66), 60, 0.45, mtof(69), 60, 0.3], 0.1);
    K.pts(pad, [0, 0, 0.7, 1, 1.3, 0.8, sec, 0]);
    K.add(o, pad, 0.35);                                                                                    // warm D major
    return K.echo(o, 0.29, 0.25);
  });
  def('heal_start', 2, { vol: 0.5, prio: 4 }, function (K) {
    var o = K.buf(0.52);
    K.add(o, K.creak(0.05, 200, 400, [1800, 0.01, 1, 2900, 0.008, 0.6], 0.3), 0.2);                         // cork twisting
    K.add(o, K.thump(0.08, K.R(850, 1000), 300, 0.018, 0.012), 0.9, 0.05);                                  // pop
    K.add(o, K.modal(0.15, [K.R(480, 560), 0.09, 1, 1480, 0.04, 0.3], 1), 0.6, 0.05);                       // bottle neck
    K.add(o, K.tick(2, 2500, 1), 0.4, 0.05);
    K.add(o, K.rustle(0.4, 45, 0.05, 600, 3800), 0.4, 0.1);
    return o;
  });
  def('heal_done', 1, { vol: 0.32, prio: 5, pj: 0 }, function (K) {
    var sec = 1.3, o = K.buf(sec), d = mtof(62), a = mtof(69);
    var pad = K.modal(sec, [d, 60, 1, d * 1.004, 60, 0.6, mtof(66), 60, 0.7, a, 60, 0.7, a * 0.997, 60, 0.4, d * 2, 60, 0.35, a * 2, 60, 0.12], 0.1);
    K.pts(pad, [0, 0, 0.45, 1, 0.7, 0.8, sec, 0], 1.4);
    K.add(o, pad, 1);
    var br = K.formants(K.noise(0.9, 1), [600, 500, 3, 1, 1300, 1100, 4, 0.5]);
    K.pts(br, [0, 0, 0.3, 1, 0.9, 0]);
    K.add(o, br, 0.12, 0.1);
    return o;
  });
  def('spark', 3, { vol: 0.35, prio: 2, pj: 0.12, poly: 4 }, function (K) {
    var o = K.buf(0.1);
    K.add(o, K.ad(K.hp(K.noise(0.02, 0), 4000), 0.0002, 0.002), 0.9);
    K.add(o, K.modal(0.09, [K.R(5200, 6400), 0.04, 1, K.R(7600, 9200), 0.03, 0.7, K.R(3300, 4100), 0.03, 0.4], 0.5), 0.6);
    return o;
  });

  // ---------------------------------------------------------------- UI
  def('ui_hover', 1, { bus: 'ui', vol: 0.22, prio: 2, pj: 0.03, poly: 2 }, function (K) {
    var o = K.buf(0.045);
    K.add(o, K.modal(0.04, [1900, 0.022, 1, 2850, 0.015, 0.4], 0.6), 0.8);
    K.add(o, K.tick(1, 1400, 1), 0.3);
    return o;
  });
  def('ui_click', 1, { bus: 'ui', vol: 0.4, prio: 5, pj: 0.02, poly: 2 }, function (K) {
    var o = K.buf(0.1);
    K.add(o, K.modal(0.09, [700, 0.05, 1, 1500, 0.035, 0.7, 2600, 0.025, 0.4], 1), 0.9);
    K.add(o, K.tick(2, 3000, 1), 0.4);
    K.add(o, K.thump(0.05, 240, 150, 0.012), 0.4);
    return o;
  });

  // Loot trial: dry interface playback on the existing SFX bus. Every cue is a short one-shot.
  def('trial_scan', 2, { bus: 'ui', vol: 0.20, prio: 3, poly: 1 }, function (K) {
    var o = K.buf(0.14);
    var rustle = K.bp(K.noise(0.14, 1), 980, 1750, 0.8);
    K.pts(rustle, [0, 0, 0.011, 0.8, 0.043, 0.12, 0.066, 1, 0.14, 0]);
    K.add(o, rustle, 0.75);
    K.add(o, K.tick(2, 1700, 0.8), 0.28, 0.058);
    return o;
  });
  var trialNotes = [[55], [60, 67], [62, 69, 74], [57, 64, 72], [55, 62, 67, 74], [43, 50, 62, 77]];
  ['common','uncommon','rare','epic','legendary','secret'].forEach(function (rarity, rank) {
    def('trial_reveal_' + rarity, 1, { bus: 'ui', vol: 0.18 + 0.046 * rank, prio: 5 + (rank > 3 ? 2 : 0), pj: 0, poly: 1 }, function (K) {
      var length = [0.085, 0.13, 0.19, 0.24, 0.33, 0.42][rank];
      var notes = trialNotes[rank], o = K.buf(length);
      for (var i = 0; i < notes.length; i++) {
        var start = i * length * 0.16, noteLength = length - start, f = mtof(notes[i]);
        var bell = K.modal(noteLength, [f, noteLength * 0.85, 1, f * 2.01, noteLength * 0.56, 0.43,
          f * (rank === 5 ? 3.14 : 3.02), noteLength * 0.35, 0.22], 1);
        K.add(o, bell, 0.65 + i * 0.08, start);
      }
      K.add(o, K.tick(2, 1100 + rank * 320), 0.34);
      if (rank === 5) K.add(o, K.fade(K.thump(0.34, 83, 46, 0.096), 0.006, 0.05), 0.92);
      return o;
    });
  });
  def('trial_grab', 1, { bus: 'ui', vol: 0.19, prio: 4 }, function (K) {
    return K.ad(K.bp(K.noise(0.075, 1), 520, 1300, 1), 0.007, 0.018);
  });
  def('trial_drop', 1, { bus: 'ui', vol: 0.26, prio: 4 }, function (K) {
    var o = K.buf(0.09);
    K.add(o, K.thump(0.085, 370, 128, 0.016), 0.8);
    K.add(o, K.tick(2, 1420), 0.45);
    return o;
  });
  def('trial_pickup', 1, { bus: 'ui', vol: 0.27, prio: 4 }, function (K) {
    var o = K.buf(0.13);
    K.add(o, K.ad(K.bp(K.noise(0.11, 1), 890, 1690, 1), 0.004, 0.02), 0.48);
    K.add(o, K.drop(475, 680, 15), 0.68, 0.018);
    K.add(o, K.tick(2, 1780), 0.35, 0.034);
    return o;
  });
  def('ui_back', 1, { bus: 'ui', vol: 0.34, prio: 5, pj: 0.02, poly: 2 }, function (K) {
    var o = K.buf(0.14);
    K.add(o, K.modal(0.13, [420, 0.07, 1, 900, 0.045, 0.5, 1650, 0.03, 0.2], 1.5), 0.9);
    K.add(o, K.ad(K.sine(0.1, 600, 340), 0.002, 0.03), 0.4);
    K.add(o, K.tick(2, 1800, 1), 0.25);
    return o;
  });
  def('ui_start', 1, { bus: 'ui', vol: 0.7, prio: 8, pj: 0, poly: 1 }, function* (K) {
    var sec = 1.6, o = K.buf(sec), st = K.buf(1.5), nn = [38, 45, 50], lv = [1, 0.7, 0.6];
    K.add(o, K.thump(1.0, 92, 48, 0.22, 0.06), 0.8);                                            // deep drum
    K.add(o, K.ad(K.lp(K.noise(0.4, 1), 500), 0.003, 0.08), 0.45);
    K.add(o, K.tick(4, 1500, 0.8), 0.4);
    for (var k = 0; k < 3; k++) {                                                               // low string hit
      yield;
      K.add(st, K.bowed(1.5, mtof(nn[k]), 14, 0.004), lv[k]);
    }
    K.pts(st, [0, 0, 0.015, 1, 0.12, 0.6, 1.5, 0], 1.5);
    K.add(o, st, 1);
    return o;
  });
  def('hitmarker', 2, { bus: 'ui', vol: 0.6, prio: 6, pj: 0.03, poly: 3 }, function (K) {
    var o = K.buf(0.065);
    K.add(o, K.tick(2.5, 2400, 1.4), 0.9);
    K.add(o, K.ad(K.sine(0.05, K.R(1200, 1300)), 0.0005, 0.009), 0.55);
    K.add(o, K.thump(0.04, 330, 240, 0.008), 0.5);
    return o;
  });
  def('hitmarker_head', 1, { bus: 'ui', vol: 0.55, prio: 7, pj: 0.02, poly: 2 }, function (K) {
    var o = K.buf(0.24);
    K.add(o, K.tick(2, 3400, 1.3), 0.9);
    K.add(o, K.ad(K.sine(0.05, 1750), 0.0005, 0.009), 0.5);
    K.add(o, K.modal(0.22, [2900, 0.16, 1, 4400, 0.13, 0.7, 6100, 0.1, 0.45], 0.6), 0.45);
    return o;
  });
  def('killmarker', 1, { bus: 'ui', vol: 0.65, prio: 7, pj: 0.02, poly: 2 }, function (K) {
    var o = K.buf(0.3);
    K.add(o, K.thump(0.28, 150, 68, 0.05, 0.03), 0.9);
    K.add(o, K.tick(2.5, 2200, 1.3), 0.8);
    K.add(o, K.ad(K.sine(0.2, 880, 520), 0.001, 0.05), 0.3);
    return o;
  });
  def('bow_far_confirm', 2, { bus: 'ui', vol: .64, prio: 7, pj: .015, poly: 2 }, function (K) {
    var o = K.buf(.12), core = K.R(1550, 1770);
    K.add(o, K.tick(3.5, core, 1.7), .7);
    K.add(o, K.ad(K.lp(K.noise(.058, 0), 2700, 900, .85), .001, .011), .54);
    K.add(o, K.modal(.10, [core, .020, .75, 2580, .014, .24], 2), .28, .003);
    return o;
  });
  def('bow_far_headshot', 2, { bus: 'ui', vol: .70, prio: 8, pj: .012, poly: 2 }, function (K) {
    var o = K.buf(.155), steel = K.R(2870, 3040);
    K.add(o, K.tick(3, steel, 1.9), .66);
    K.add(o, K.ad(K.hp(K.noise(.065, 0), 1650), .001, .010), .37);
    K.add(o, K.modal(.15, [steel, .028, .68, 4400, .018, .25, 970, .021, .38], 1.8), .63, .002);
    return o;
  });
  def('spotted', 1, { bus: 'ui', vol: 0.6, prio: 7, pj: 0, poly: 1 }, function* (K) {
    var sec = 0.72, o = K.buf(sec), nn = [62, 63, 69], lv = [1, 0.8, 0.7];
    for (var k = 0; k < 3; k++) {                                                               // D + Eb + A: tense semitone
      K.add(o, K.bowed(sec, mtof(nn[k]), 22, 0.003), lv[k]);
      yield;
    }
    K.hp(o, 520, 0, 0.8); K.am(o, 13, 0.35);
    return K.pts(o, [0, 0, 0.012, 1, 0.1, 0.65, sec, 0], 1.6);
  });
  def('lost', 1, { bus: 'ui', vol: 0.28, prio: 5, pj: 0, poly: 1 }, function (K) {
    var o = K.buf(0.95), nn = [69, 65];
    for (var k = 0; k < 2; k++) {
      var f = mtof(nn[k]), a = K.modal(0.6, [f, 60, 1, f * 2, 60, 0.25, f * 3, 60, 0.08], 0.1);
      K.pts(a, [0, 0, 0.08, 1, 0.3, 0.6, 0.6, 0]);
      K.add(o, a, 0.8 - k * 0.1, k * 0.34);
    }
    return o;
  });
  def('stamina_out', 2, { bus: 'ui', vol: 0.4, prio: 4, poly: 1 }, function (K) {
    var sec = 0.5;
    var y = K.formants(K.noise(sec, 1), [650, 500, 3, 1, 1450, 1150, 4, 0.7, 2700, 2300, 5, 0.4, 4200, 3800, 4, 0.2]);
    return K.pts(y, [0, 0, 0.07, 1, 0.2, 0.6, sec, 0], 1.3);
  });
  def('denied', 1, { bus: 'ui', vol: 0.4, prio: 5, pj: 0.02, poly: 1 }, function (K) {
    var o = K.buf(0.22);
    K.add(o, K.modal(0.1, [180, 0.05, 1, 262, 0.04, 0.7, 520, 0.02, 0.3], 3), 0.9);
    K.add(o, K.modal(0.1, [165, 0.05, 1, 240, 0.04, 0.7, 480, 0.02, 0.3], 3), 0.75, 0.085);
    K.add(o, K.tick(3, 900, 1), 0.2);
    return o;
  });

  // ---------------------------------------------------------------- loops
  def('fire', 1, { vol: 0.7, prio: 4, pj: 0.03, loop: 0.3, heavy: true, ref: 2.5, roll: 1.4, poly: 6 }, function* (K) {
    var sec = 4.3, o = K.buf(sec), t = 0, k = 0;
    var roar = K.lp(K.noise(sec, 2), 260, 0, 0.8);
    yield;
    var fl = K.norm(K.lp(K.noise(sec, 2), 7), 1);                                               // slow flame flutter
    K.add(o, K.mulBy(roar, fl, 0.65, 0.35), 0.4);
    yield;
    var mid = K.svf(K.noise(sec, 1), 2, 520, 0, 0.8);
    K.add(o, K.mulBy(mid, fl, 0.6, -0.4), 0.3);
    yield;
    var cr = K.buf(sec);                                                                        // crackle: Poisson pops
    while (t < sec - 0.02) {
      var a = pow(K.rnd(), 4);                                                                  // mostly small, sometimes a snap
      K.add(cr, K.tick(K.R(0.4, 2.5) + a * 3, K.R(1500, 6500), K.R(0.8, 3)), 0.15 + a, t);
      t += -Math.log(1 - K.rnd() * 0.999) / 16;
      if ((++k & 15) === 0) yield;
    }
    K.add(o, cr, 0.7);
    yield;
    K.add(o, K.rustle(sec, 5, 0.09, 4500, 11000), 0.12);                                        // rain sizzling on the coals
    return o;
  });
  def('heal_loop', 1, { vol: 0.4, prio: 3, pj: 0.03, loop: 0.15 }, function (K) {
    var sec = 1.75, o = K.buf(sec);
    for (var w = 0; w < 2; w++) {                                                               // two wraps per cycle
      var sw = K.rustle(0.6, 55, 0.04, 700, 5000);
      K.pts(sw, [0, 0, 0.25, 1, 0.45, 0.5, 0.6, 0]);
      K.add(o, sw, 0.8, w * 0.8 + K.R(0, 0.06));
      var pull = K.noise(0.25, 1);                                                              // cloth pulled taut
      K.svf(pull, 2, 900, 2200, 2); K.pts(pull, [0, 0, 0.18, 1, 0.25, 0]);
      K.add(o, pull, 0.35, w * 0.8 + 0.5);
    }
    K.add(o, K.rustle(sec, 25, 0.05, 500, 3000), 0.3);
    return o;
  });

  // ---------------------------------------------------------------- ambience beds (internal)
  // gust curve, periodic in the loop length Lp: band centre, whistle centre and gain (block rate)
  function windCurves(K, Lp, cf, wf, g) {
    var n = cf.length, p1 = K.rnd() * TAU, p2 = K.rnd() * TAU, p3 = K.rnd() * TAU;
    for (var i = 0; i < n; i += 32) {
      var t = i / K.sr / Lp * TAU;
      var m = clamp(0.5 + 0.28 * sin(t + p1) + 0.16 * sin(2 * t + p2) + 0.1 * sin(5 * t + p3), 0, 1);
      for (var j = i; j < i + 32 && j < n; j++) { cf[j] = 240 + 520 * m; wf[j] = 850 + 700 * m; g[j] = 0.35 + 0.65 * m * m; }
    }
  }
  // overlapping thunder rolls: fast attack, long exponential tails, fading with time
  function thunderEnv(K, n, rolls) {
    var e = new Float32Array(n), t = 0;
    for (var r = 0; r < rolls; r++) {
      var a = (r === 0 ? 1 : K.R(0.25, 0.8)) * exp(-t / 2.6), dc = K.R(0.35, 1.1);
      var i0 = floor(t * K.sr), na = floor(K.R(0.03, 0.14) * K.sr), c = exp(-1 / (dc * K.sr)), ev = 1;
      for (var i = 0; i0 + i < n && ev > 0.002; i++) {
        if (i < na) e[i0 + i] += a * i / na; else { e[i0 + i] += a * ev; ev *= c; }
      }
      t += K.R(0.15, 0.9);
    }
    return e;
  }
  def('amb_rain', 1, { internal: true, bus: 'amb', loop: 0.6, heavy: true, pj: 0 }, function* (K) {
    var sec = 6.6, ch = [];                                                                     // 6.0 s loop + crossfade
    for (var c = 0; c < 2; c++) {
      var o = K.buf(sec), bed = K.noise(sec, 0);                                                // hiss of rain in the air
      yield;
      K.hp(bed, 1200, 0, 0.7);
      yield;
      K.add(o, K.lp(bed, 7000, 0, 0.7), 0.4);
      yield;
      K.add(o, K.svf(K.sparse(sec, 83, 2), 2, 3200, 0, 1.2), 0.55);                             // patter: droplets through a band
      yield;
      K.add(o, K.svf(K.sparse(sec, 400, 3), 2, 1100, 0, 2), 0.35);                              // heavier drops on mud and stone
      yield;
      K.add(o, K.svf(K.noise(sec, 1), 2, 420, 0, 0.7), 0.4);                                    // distant wash
      ch.push(K.swell(o, (1 + c) / 6, 0.14));                                                   // slow drift, periodic in the loop
      yield;
    }
    return ch;
  });
  def('amb_drips', 1, { internal: true, bus: 'amb', loop: 0.4, heavy: true, pj: 0 }, function* (K) {
    var sec = 5.4, L = K.buf(sec), Rr = K.buf(sec), t = 0.05, d, k = 0;
    while (t < sec - 0.1) {
      var pan = K.rnd(), g = K.R(0.25, 1), kind = K.rnd();
      if (kind < 0.45) {                                                                        // on stone: tick + tiny plip
        d = K.buf(0.05);
        K.add(d, K.tick(K.R(0.8, 2), K.R(2500, 5000), 1.5), 1);
        K.add(d, K.drop(K.R(1500, 2600), K.R(2400, 3800), K.R(4, 8)), 0.5, 0.002);
      } else if (kind < 0.8) {                                                                  // into a puddle
        d = K.buf(0.09);
        K.add(d, K.drop(K.R(500, 900), K.R(1200, 2000), K.R(10, 18)), 1);
        K.add(d, K.ad(K.hp(K.noise(0.04, 0), 4000), 0.001, 0.008), 0.25, 0.004);
      } else {                                                                                  // on leather / timber
        d = K.modal(0.06, [K.R(300, 600), 0.03, 1, K.R(900, 1500), 0.02, 0.5], 1.5);
      }
      K.add(L, d, g * sqrt(1 - pan), t);
      K.add(Rr, d, g * sqrt(pan), t);
      t += -Math.log(1 - K.rnd() * 0.999) / 7 + 0.02;
      if ((++k & 7) === 0) yield;
    }
    return [L, Rr];
  });
  def('amb_wind', 1, { internal: true, bus: 'amb', loop: 1.0, heavy: true, div: 2, pj: 0 }, function* (K) {
    var Lp = 10, sec = Lp + 1.0, n = K.buf(sec).length, ch = [];
    var cf = new Float32Array(n), wf = new Float32Array(n), g = new Float32Array(n);
    windCurves(K, Lp, cf, wf, g);
    for (var c = 0; c < 2; c++) {
      yield;
      var x = K.noise(sec, 1), o = K.buf(sec);
      yield;
      K.add(o, K.svf(x.slice(), 2, cf, 0, 1.3), 1);                                             // body of the wind
      yield;
      K.add(o, K.svf(x, 2, wf, 0, 9), 0.16);                                                    // whistle through arrow slits
      yield;
      var low = K.noise(sec, 2);
      yield;
      K.add(o, K.lp(low, 110), 0.35);                                                           // low buffeting
      ch.push(K.mulBy(o, g, 0, 1));
    }
    return ch;
  });
  def('amb_grass', 2, { internal: true, bus: 'amb', vol: 0.5, pj: 0.1, heavy: true, poly: 2, prio: 1 }, function* (K) {
    var sec = K.R(2.4, 2.9), o = K.buf(sec), x = K.noise(sec, 0);
    K.hp(x, 2600, 0, 0.7);
    yield;
    K.svf(x, 2, K.R(4200, 5200), K.R(5500, 6800), 0.8);
    yield;
    K.am(x, K.R(5, 8), 0.35, K.R(9, 13));                                                       // blades fluttering
    K.add(o, K.pts(x, [0, 0, sec * 0.2, 0.2, sec * 0.4, 1, sec * 0.6, 0.6, sec * 0.8, 0.15, sec, 0]), 1);
    yield;
    K.add(o, K.pts(K.rustle(sec, 30, 0.06, 1800, 6000), [0, 0, sec * 0.45, 1, sec, 0]), 0.4);
    return o;
  });

  // ---------------------------------------------------------------- thunder (internal, 3 rumbles + 2 cracks)
  def('thunder', 3, { internal: true, bus: 'amb', heavy: true, div: 2, pj: 0.06, poly: 2, prio: 8 }, function* (K, v) {
    var sec = K.R(6.5, 7.5), x = K.noise(sec, 2), e = thunderEnv(K, x.length, 6 + v * 2);
    yield;
    var gr = K.noise(sec, 1);
    yield;
    K.mulBy(x, e, 0, 1); K.mulBy(K.mulBy(gr, e, 0, 1), e, 0, 1);
    yield;
    K.lp(x, 900, 110, 0.8);                                                                     // rolls darken as they recede
    yield;
    var o = K.buf(sec);
    K.add(o, x, 1);
    K.add(o, K.thump(1.6, 62, 31, 0.5, 0.15), 0.5);                                             // sub boom
    yield;
    K.add(o, K.svf(gr, 2, 420, 160, 0.7), 0.55);                                                // mid grit for small speakers
    return K.fade(K.drive(o, 1.8), 0.01, 2.0);
  });
  def('thunder_crack', 2, { internal: true, bus: 'amb', heavy: true, pj: 0.08, poly: 2, prio: 9 }, function (K) {
    var sec = 1.5, o = K.buf(sec), t = 0;
    for (var i = 0; i < 4; i++) {                                                               // leader strokes
      K.add(o, K.ad(K.hp(K.noise(0.12, 0), K.R(500, 1200)), 0.0005, K.R(0.008, 0.03)), K.R(0.5, 1), t);
      t += K.R(0.015, 0.07);
    }
    var tear = K.svf(K.noise(1.3, 0), 2, 2600, 500, 0.7);                                       // the sky tearing
    K.am(tear, 38, 0.7, 14); K.ad(tear, 0.002, 0.28);
    K.add(o, tear, 0.8, 0.02);
    K.add(o, K.ad(K.lp(K.noise(1.4, 2), 400, 100), 0.01, 0.4), 0.6, 0.03);
    K.add(o, K.thump(1.0, 90, 40, 0.3, 0.08), 0.4, 0.02);
    return o;
  });

  // ---------------------------------------------------------------- music one-shots / beds (internal)
  def('mus_drum', 2, { internal: true, bus: 'music', pj: 0.02, poly: 4 }, function (K) {
    var o = K.buf(0.9), f = K.R(80, 90);                                                        // big frame drum "dum"
    K.add(o, K.thump(0.9, f * 1.5, f, 0.13, 0.03), 0.65);
    K.add(o, K.modal(0.8, [f * 1.59, 0.6, 1, f * 2.14, 0.5, 0.9, f * 2.65, 0.4, 0.7, f * 3.16, 0.3, 0.55, f * 3.6, 0.22, 0.4, f * 4.9, 0.15, 0.3], 4), 0.9);
    K.add(o, K.ad(K.bp(K.noise(0.1, 1), 700, 0, 0.7), 0.001, 0.014), 0.6);                      // skin slap of the beater
    return o;
  });
  def('mus_tek', 2, { internal: true, bus: 'music', pj: 0.03, poly: 4 }, function (K) {
    var o = K.buf(0.22), f = K.R(300, 340);                                                     // fingertip / rim "tek"
    K.add(o, K.modal(0.2, [f, 0.09, 1, f * 1.59, 0.07, 0.8, f * 2.3, 0.05, 0.6, f * 3.6, 0.04, 0.4, f * 5.1, 0.03, 0.25], 1.2), 1);
    K.add(o, K.tick(2, 2600, 1), 0.4);
    return o;
  });
  def('mus_heart', 1, { internal: true, bus: 'music', pj: 0.01, poly: 2 }, function (K) {
    var o = K.buf(0.6);
    K.add(o, K.thump(0.3, 96, 52, 0.07, 0.03), 1);                                              // lub
    K.add(o, K.thump(0.3, 84, 46, 0.06, 0.03), 0.7, 0.24);                                      // dub
    K.add(o, K.ad(K.lp(K.noise(0.1, 1), 500), 0.004, 0.02), 0.25);
    K.add(o, K.ad(K.lp(K.noise(0.1, 1), 400), 0.004, 0.02), 0.16, 0.24);
    return K.lp(K.drive(o, 2.2), 480);                                                          // harmonics so it reads on small speakers
  });
  def('mus_bow', 1, { internal: true, bus: 'music', loop: 0.2, pj: 0 }, function (K) {
    var x = K.svf(K.noise(1.7, 1), 2, 2400, 0, 0.6);                                            // rosin / bow-hair noise bed
    return K.am(x, 23, 0.3, 31);
  });

  // ---------------------------------------------------------------- outdoor impulse response (internal)
  def('ir_outdoor', 1, { internal: true, heavy: true }, function* (K) {
    var sec = 1.25, ch = [];
    for (var c = 0; c < 2; c++) {
      var x = K.noise(sec, 0);
      // frequency dependent decay: highs die fast in wet air, lows hang between the walls
      var hi = K.ad(K.hp(x.slice(), 2200), 0.004, 0.09), lo = K.ad(K.lp(x, 900, 350), 0.012, 0.21);
      yield;
      var mid = K.ad(K.svf(K.noise(sec, 0), 2, 1400, 0, 0.6), 0.008, 0.15), o = K.buf(sec);
      K.add(o, lo, 0.5); K.add(o, mid, 0.5); K.add(o, hi, 0.3);
      K.pts(o, [0, 0, 0.012, 0.15, 0.05, 1, sec, 1]);                                           // diffuse field builds late
      var t = 0.009 + c * 0.004, g = 0.9;
      for (var i = 0; i < 7; i++) {                                                             // early reflections, walls 4-15 m away
        K.add(o, K.ad(K.lp(K.noise(0.004, 0), 5000 - i * 500), 0.0002, 0.0008), g * (K.rnd() < 0.5 ? -1 : 1), t);
        t += K.R(0.007, 0.019); g *= 0.78;
      }
      ch.push(K.fade(o, 0, 0.25));
      yield;
    }
    return ch;
  });

  // ================================================================ 3. REGISTRY / PURE SYNTH
  // Equal-power crossfade of the tail into the head, then rotate the (now seamless) ring so the
  // buffer boundary lands on the quietest adjacent pair of samples.
  function loopify(ch, xf) {
    var n = ch[0].length, m = n - xf, out = [], c, i;
    for (c = 0; c < ch.length; c++) {
      var x = ch[c], y = new Float32Array(m);
      for (i = 0; i < m; i++) y[i] = x[i];
      for (i = 0; i < xf; i++) {
        var u = i / xf * PI / 2;
        y[i] = x[i] * sin(u) + x[m + i] * cos(u);
      }
      out.push(y);
    }
    var best = 1, bv = Infinity;
    for (i = 1; i < m; i++) {
      var s = 0;
      for (c = 0; c < out.length; c++) s += Math.abs(out[c][i]) + Math.abs(out[c][i - 1]);
      if (s < bv) { bv = s; best = i; }
    }
    for (c = 0; c < out.length; c++) {
      var z = new Float32Array(m);
      z.set(out[c].subarray(best), 0);
      z.set(out[c].subarray(0, best), m - best);
      out[c] = z;
    }
    return out;
  }
  function finish(d, res, sr) {
    var ch = (res instanceof Float32Array) ? [res] : res, c, i, pk = 0;
    var r = 1 - TAU * 18 / sr;
    for (c = 0; c < ch.length; c++) {                                                           // DC blocker
      var x = ch[c], x1 = 0, y1 = 0;
      for (i = 0; i < x.length; i++) { var y = x[i] - x1 + r * y1; x1 = x[i]; y1 = y; x[i] = y; }
    }
    if (d.loop) ch = loopify(ch, floor(d.loop * sr));
    else {
      for (c = 0; c < ch.length; c++) {                                                         // de-click the tail
        var b = ch[c], nf = min(b.length, floor(0.004 * sr));
        for (i = 0; i < nf; i++) b[b.length - 1 - i] *= i / nf;
      }
    }
    for (c = 0; c < ch.length; c++) {
      for (i = 0; i < ch[c].length; i++) { var a = ch[c][i] < 0 ? -ch[c][i] : ch[c][i]; if (a > pk) pk = a; }
    }
    var g = pk > 1e-9 ? 0.9 / pk : 0;
    for (c = 0; c < ch.length; c++) for (i = 0; i < ch[c].length; i++) ch[c][i] *= g;
    return { sr: sr, ch: ch, variants: d.v, loop: !!d.loop };
  }
  // Incremental synthesis job: step() returns the finished {sr, ch} or null if more slices are needed.
  function startJob(name, variant, sampleRate) {
    var d = DEFS[name];
    var v = (((variant | 0) % d.v) + d.v) % d.v;
    var sr0 = sampleRate || 44100, div = sr0 / d.div >= 22050 ? d.div : 1;                // never below 22.05 kHz
    var K = makeKit(sr0 / div, hashStr(name) + v * 7919 + 17);
    var r = d.fn(K, v), it = (r && typeof r.next === 'function') ? r : null, out = null;
    return {
      step: function () {
        if (out) return out;
        if (it) {                                          // generator recipe: one stage per call
          var st = it.next();
          if (st.done) { r = st.value; it = null; }
          return null;
        }
        out = finish(d, r, K.sr);                          // DC block, loop crossfade / tail fade, normalise
        return out;
      }
    };
  }
  function synth(name, variant, sampleRate) {
    if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(DEFS, name)) return null;
    var job = startJob(name, variant, sampleRate), res = job.step();
    while (!res) res = job.step();
    return res;
  }
  function listSounds() {
    return ORDER.map(function (n) {
      var d = DEFS[n];
      return { name: n, variants: d.v, loop: !!d.loop, internal: d.internal };
    });
  }

  // ================================================================ 4. RUNTIME ENGINE
  // Synthesized first after unlock: UI, footsteps, swings, then the ambience beds and the reverb IR.
  var BOOT_ORDER = ['ui_hover', 'ui_click', 'ui_back', 'ui_start', 'step_mud', 'step_stone', 'step_wood',
    'step_grass', 'step_water', 'swing1', 'swing2', 'swing3', 'cloth', 'amb_rain', 'amb_wind', 'ir_outdoor',
    'mus_bow', 'amb_drips', 'hitmarker', 'hit_flesh', 'block', 'fire'];
  var TOTAL_VARIANTS = 0;
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function inertHandle() { return { setPos: function () {}, setGain: function () {}, stop: function () {} }; }

  function createEngine(opts) {
    opts = opts || {};
    var root = (typeof globalThis !== 'undefined') ? globalThis : (typeof window !== 'undefined' ? window : {});
    var Ctor = opts.AudioContext || root.AudioContext || root.webkitAudioContext || null;
    var dead = !Ctor;                       // no WebAudio: every method is a silent no-op
    var ctx = null, rnd = Math.random;
    var MAX_VOICES = opts.maxVoices || 28, SLICE_MS = opts.sliceMs || 6;
    var vol = { master: 0.85, music: 0.6, sfx: 0.85 };
    var paused = false;
    var bus = {}, master = null, fxVol = null, worldDuck = null, musVol = null, ambFilter = null;
    var thunderBus = null, revWorld = null, revMusic = null, ambImpact = null, musicImpact = null;
    var bufs = {}, queue = [], job = null, timer = null, synthesized = 0;
    var voices = [], chains = {}, loops = [], lastVar = {}, failed = {};
    var lis = { x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: -1 };
    var amb = { tgt: { rain: 0, wind: 0, shelter: 0 }, cur: { rain: 0, wind: 0, shelter: 0 }, beds: {}, ph: rnd() * 100, grassT: 3, thunderQ: null };
    var mus = { req: 'none', want: 'none', cur: null, fading: [], body: null };

    if (opts.volume) setVolume(opts.volume);
    if (!TOTAL_VARIANTS) for (var q = 0; q < ORDER.length; q++) TOTAL_VARIANTS += DEFS[ORDER[q]].v;

    function running() { return !!ctx && ctx.state === 'running'; }
    function G(v) { var n = ctx.createGain(); n.gain.value = v; return n; }
    function glide(param, v, tau) {
      var t = ctx.currentTime;
      if (param.setTargetAtTime) param.setTargetAtTime(v, t, tau || 0.05); else param.value = v;
    }
    var lastSet = {};
    function glideIf(key, param, v, tau) {                // skip redundant automation events (called every frame)
      var prev = lastSet[key];
      if (prev !== undefined && Math.abs(prev - v) <= 0.002 * Math.abs(prev) + 1e-5) return;
      lastSet[key] = v;
      glide(param, v, tau);
    }

    // ---------------------------------------------------------------- graph
    function build() {
      var comp = ctx.createDynamicsCompressor(), shaper = ctx.createWaveShaper(), i;
      comp.threshold.value = -10; comp.knee.value = 10; comp.ratio.value = 2.5;
      comp.attack.value = 0.008; comp.release.value = 0.25;
      var curve = new Float32Array(2049);                 // transparent below 0.6, soft knee above
      for (i = 0; i < 2049; i++) {
        var x = i / 1024 - 1, a = x < 0 ? -x : x, y = a <= 0.6 ? a : 0.6 + 0.38 * Math.tanh((a - 0.6) / 0.38);
        curve[i] = x < 0 ? -y : y;
      }
      shaper.curve = curve; shaper.oversample = '2x';
      master = G(vol.master);
      master.connect(comp); comp.connect(shaper); shaper.connect(ctx.destination);

      fxVol = G(vol.sfx); fxVol.connect(master);
      worldDuck = G(paused ? 0 : 1); worldDuck.connect(fxVol);
      musVol = G(vol.music * (paused ? 0.55 : 1)); musVol.connect(master);
      bus.sfx = G(1); bus.near = G(1); bus.amb = G(1); bus.ui = G(1); bus.music = G(1);
      ambImpact = G(1); ambImpact.connect(worldDuck);
      musicImpact = G(1); musicImpact.connect(musVol);
      bus.sfx.connect(worldDuck); bus.near.connect(worldDuck); bus.ui.connect(fxVol); bus.music.connect(musicImpact);
      ambFilter = ctx.createBiquadFilter();               // shelter: muffle the weather under cover
      ambFilter.type = 'lowpass'; ambFilter.frequency.value = 18000; ambFilter.Q.value = 0.5;
      bus.amb.connect(ambFilter); ambFilter.connect(ambImpact);
      thunderBus = G(1); thunderBus.connect(bus.amb);

      // outdoor reverb sends (one IR, two convolvers so world reverb follows the world duck / sfx volume)
      revWorld = ctx.createConvolver(); revMusic = ctx.createConvolver();
      var sS = G(0.16), sN = G(0.08), sT = G(0.3), sM = G(0.4), rW = G(1), rM = G(0.9);
      bus.sfx.connect(sS); bus.near.connect(sN); thunderBus.connect(sT); bus.music.connect(sM);
      sS.connect(revWorld); sN.connect(revWorld); sT.connect(revWorld); sM.connect(revMusic);
      revWorld.connect(rW); rW.connect(worldDuck);
      revMusic.connect(rM); rM.connect(musicImpact);

      mus.body = {
        cello: makeBody([110, 2, 3, 185, 3, 5, 300, 3, 3, 520, 2, 3, 1250, 1.2, -5, 2500, 1.5, 3], 3600, -9),
        viola: makeBody([230, 3, 4, 300, 3, 3, 480, 2.5, 4, 1000, 2, 2, 1700, 1.5, -3, 2800, 1.5, 4], 4500, -7),
        perc: bus.music
      };
      applyListener();
    }
    // instrument body: series of peaking resonances + high shelf, feeding the music bus
    function makeBody(peaks, shelfHz, shelfDb) {
      var input = G(1), node = input;
      for (var i = 0; i < peaks.length; i += 3) {
        var f = ctx.createBiquadFilter();
        f.type = 'peaking'; f.frequency.value = peaks[i]; f.Q.value = peaks[i + 1]; f.gain.value = peaks[i + 2];
        node.connect(f); node = f;
      }
      var hs = ctx.createBiquadFilter();
      hs.type = 'highshelf'; hs.frequency.value = shelfHz; hs.gain.value = shelfDb;
      node.connect(hs); hs.connect(bus.music);
      return input;
    }

    // ---------------------------------------------------------------- background synthesis
    function ready(name, v) { return !!(bufs[name] && bufs[name][v]); }
    function store(name, v, res) {
      var b = ctx.createBuffer(res.ch.length, res.ch[0].length, res.sr);
      for (var c = 0; c < res.ch.length; c++) {
        if (b.copyToChannel) b.copyToChannel(res.ch[c], c); else b.getChannelData(c).set(res.ch[c]);
      }
      (bufs[name] || (bufs[name] = []))[v] = b;
      synthesized++;
      if (name === 'ir_outdoor') { revWorld.buffer = b; revMusic.buffer = b; }
      return b;
    }
    function enqueueAll() {
      var seen = {}, names = BOOT_ORDER.concat(ORDER), i, v;
      for (i = 0; i < names.length; i++) {
        if (seen[names[i]] || !has(DEFS, names[i])) continue;
        seen[names[i]] = true;
        for (v = 0; v < DEFS[names[i]].v; v++) queue.push({ name: names[i], v: v });
      }
    }
    function pump() {
      timer = null;
      if (!ctx) return;
      var t0 = nowMs(), budget = max(1, SLICE_MS - 2.5);   // headroom for the stage that is in flight
      while (nowMs() - t0 < budget) {
        if (!job) {
          var q = queue.shift();
          if (!q) break;
          if (ready(q.name, q.v)) continue;
          try { job = { q: q, j: startJob(q.name, q.v, ctx.sampleRate) }; } catch (e) { job = null; fail(q); }
          continue;                                       // re-check the budget before the next stage
        }
        try {
          var res = job.j.step();
          if (res) { store(job.q.name, job.q.v, res); job = null; }
        } catch (e2) { fail(job.q); job = null; }         // skip a sound that cannot be built; never stall the queue
      }
      if (job || queue.length) timer = setTimeout(pump, 5);
    }
    function fail(q) { failed[q.name + '#' + q.v] = true; synthesized++; }
    // move a wanted sound to the front of the queue
    function bump(name, v) {
      for (var i = 0; i < queue.length; i++) {
        if (queue[i].name === name && queue[i].v === v) { queue.unshift(queue.splice(i, 1)[0]); return; }
      }
    }
    // buffer for (def, variant): cheap sounds are synthesized on demand, heavy ones are skipped until ready
    function getBuffer(d, v) {
      var arr = bufs[d.name];
      if (arr && arr[v]) return arr[v];
      if (failed[d.name + '#' + v]) return null;
      if (d.heavy || (job && job.q.name === d.name && job.q.v === v)) { bump(d.name, v); return null; }
      try { return store(d.name, v, synth(d.name, v, ctx.sampleRate)); } catch (e) { fail({ name: d.name, v: v }); return null; }
    }
    function pickVariant(d) {
      if (d.v < 2) return 0;
      var v = floor(rnd() * d.v) % d.v;
      if (v === lastVar[d.name]) v = (v + 1 + floor(rnd() * (d.v - 1))) % d.v;
      lastVar[d.name] = v;
      return v;
    }

    // ---------------------------------------------------------------- voice pool
    function getChain(kind) {                             // 'pos' (3D), 'pan' (stereo, ambience) or a bus name
      var pool = chains[kind] || (chains[kind] = []), c = pool.pop();
      if (c) return c;
      c = { kind: kind, gain: ctx.createGain(), pan: null };
      if (kind === 'pos') {
        c.pan = ctx.createPanner();
        c.pan.panningModel = 'equalpower'; c.pan.distanceModel = 'inverse'; c.pan.maxDistance = 150;
        c.gain.connect(c.pan); c.pan.connect(bus.sfx);
      } else if (kind === 'pan') {
        if (ctx.createStereoPanner) { c.pan = ctx.createStereoPanner(); c.gain.connect(c.pan); c.pan.connect(bus.amb); }
        else c.gain.connect(bus.amb);
      } else c.gain.connect(bus[kind] || bus.near);
      return c;
    }
    function placePanner(p, pos, d) {
      p.refDistance = d.ref; p.rolloffFactor = d.roll;
      if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; }
      else if (p.setPosition) p.setPosition(pos.x, pos.y, pos.z);
    }
    function setGainNow(chain, g, t) {
      var p = chain.gain.gain;
      if (p.cancelScheduledValues) p.cancelScheduledValues(t);
      if (p.setValueAtTime) p.setValueAtTime(g, t); else p.value = g;
    }
    function release(v) {
      var i = voices.indexOf(v);
      if (i < 0) return;
      voices.splice(i, 1);
      v.src.onended = null;
      try { v.src.disconnect(); } catch (e) {}
      (chains[v.chain.kind] || (chains[v.chain.kind] = [])).push(v.chain);
    }
    function kill(v, fade) {
      if (v.dying) return;
      v.dying = true;
      var t = ctx.currentTime, p = v.chain.gain.gain;
      if (p.cancelScheduledValues) p.cancelScheduledValues(t);
      if (p.setTargetAtTime) p.setTargetAtTime(0, t, fade / 3); else p.value = 0;
      try { v.src.stop(t + fade + 0.01); } catch (e) {}
      v.tEnd = t + fade + 0.02;
    }
    // make room for a new voice of sound d; false if its priority is too low to steal one
    function makeRoom(d, prio) {
      var same = 0, oldest = null, live = 0, victim = null, i, v;
      for (i = 0; i < voices.length; i++) {
        v = voices[i];
        if (v.dying) continue;
        live++;
        if (v.name === d.name) { same++; if (!oldest || v.t0 < oldest.t0) oldest = v; }
        if (!victim || v.prio < victim.prio || (v.prio === victim.prio && v.t0 < victim.t0)) victim = v;
      }
      if (same >= d.poly && oldest) { kill(oldest, 0.03); live--; }
      if (live >= MAX_VOICES) {
        if (!victim || victim.dying || victim.prio > prio) return false;
        kill(victim, 0.03);
      }
      return true;
    }
    function vec(p) {
      if (!p || typeof p !== 'object') return null;
      var x = +p.x, y = +p.y, z = +p.z;
      if (!isFinite(x) || !isFinite(z)) return null;
      return { x: x, y: isFinite(y) ? y : 0, z: z };
    }
    // o: { pos, gain, pitch, delay } + internal { pan }
    function playInner(name, o) {
      if (typeof name !== 'string' || !has(DEFS, name) || !running()) return false;
      var d = DEFS[name];
      o = o || {};
      if (paused && d.bus !== 'ui' && d.bus !== 'music') return false;
      var gain = (o.gain === undefined ? 1 : +o.gain) * d.vol, pos = vec(o.pos), dist = 0;
      if (!(gain > 0)) return false;
      if (pos) {
        dist = sqrt((pos.x - lis.x) * (pos.x - lis.x) + (pos.y - lis.y) * (pos.y - lis.y) + (pos.z - lis.z) * (pos.z - lis.z));
        if (gain * d.ref / (d.ref + d.roll * max(0, dist - d.ref)) < 0.004) return false;   // inaudible: cull
      }
      var prio = d.prio - (pos ? min(3, dist / 20) : 0);
      var buf = getBuffer(d, pickVariant(d));
      if (!buf || !makeRoom(d, prio)) return false;
      var t = ctx.currentTime + max(0, +o.delay || 0);
      var rate = clamp((+o.pitch || 1) * (1 + (rnd() * 2 - 1) * d.pj), 0.25, 4);
      var chain = getChain(pos ? 'pos' : (o.pan !== undefined ? 'pan' : d.bus));
      if (pos) placePanner(chain.pan, pos, d);
      else if (o.pan !== undefined && chain.pan) chain.pan.pan.value = clamp(o.pan, -1, 1);
      setGainNow(chain, gain * (1 + (rnd() * 2 - 1) * 0.08), ctx.currentTime);
      var src = ctx.createBufferSource();
      src.buffer = buf; src.playbackRate.value = rate;
      src.connect(chain.gain);
      var v = { name: name, prio: prio, t0: t, tEnd: t + buf.duration / rate, src: src, chain: chain, dying: false };
      src.onended = function () { release(v); };
      voices.push(v);
      src.start(t);
      return true;
    }

    // ---------------------------------------------------------------- loops
    function startLoop(h) {
      if (h.src || h.stopped || !running()) return;
      var buf = getBuffer(h.d, 0);
      if (!buf) return;
      var t = ctx.currentTime;
      h.chain = getChain(h.pos ? 'pos' : h.d.bus);
      if (h.pos) placePanner(h.chain.pan, h.pos, h.d);
      setGainNow(h.chain, 0, t);
      h.chain.gain.gain.linearRampToValueAtTime(h.gain * h.d.vol, t + 0.3);
      h.src = ctx.createBufferSource();
      h.src.buffer = buf; h.src.loop = true; h.src.playbackRate.value = h.pitch;
      h.src.connect(h.chain.gain);
      h.src.start(t, rnd() * buf.duration);
    }
    function endLoop(h) {
      var i = loops.indexOf(h);
      if (i >= 0) loops.splice(i, 1);
      if (!h.src) return;
      try { h.src.stop(); } catch (e) {}
      try { h.src.disconnect(); } catch (e2) {}
      chains[h.chain.kind].push(h.chain);
      h.src = null; h.chain = null;
    }
    function loop(name, o) {
      if (dead || typeof name !== 'string' || !has(DEFS, name)) return inertHandle();
      o = o || {};
      var h = {
        d: DEFS[name], pos: vec(o.pos), gain: o.gain === undefined ? 1 : max(0, +o.gain || 0),
        pitch: clamp(+o.pitch || 1, 0.25, 4), src: null, chain: null, stopped: false, killAt: 0
      };
      loops.push(h);
      startLoop(h);
      return {
        setPos: function (p) {
          var q2 = vec(p);
          if (!q2 || !h.pos) return;                      // a loop stays positional or flat for its whole life
          h.pos = q2;
          if (h.src && h.chain.pan) placePanner(h.chain.pan, q2, h.d);
        },
        setGain: function (g) {
          h.gain = max(0, +g || 0);
          if (!h.src || h.stopped) return;
          var p = h.chain.gain.gain;
          if (p.cancelScheduledValues) p.cancelScheduledValues(ctx.currentTime);   // drop a pending fade-in ramp
          glide(p, h.gain * h.d.vol, 0.06);
        },
        stop: function (fadeSec) {
          if (h.stopped) return;
          h.stopped = true;
          var f = max(0.02, +fadeSec || 0.15);
          if (!h.src) { endLoop(h); return; }
          var p = h.chain.gain.gain, t = ctx.currentTime;
          if (p.cancelScheduledValues) p.cancelScheduledValues(t);
          p.setTargetAtTime(0, t, f / 3.5);
          h.killAt = t + f + 0.05;                        // reaped in update()
        }
      };
    }

    // ---------------------------------------------------------------- listener
    function applyListener() {
      if (!ctx || !ctx.listener) return;
      var l = ctx.listener, d = lis.fy;                   // up = world up made orthogonal to forward
      var ux = -lis.fx * d, uy = 1 - lis.fy * d, uz = -lis.fz * d, n = sqrt(ux * ux + uy * uy + uz * uz);
      if (n < 1e-4) { ux = 0; uy = 0; uz = 1; n = 1; }
      ux /= n; uy /= n; uz /= n;
      if (l.positionX) {
        l.positionX.value = lis.x; l.positionY.value = lis.y; l.positionZ.value = lis.z;
        l.forwardX.value = lis.fx; l.forwardY.value = lis.fy; l.forwardZ.value = lis.fz;
        l.upX.value = ux; l.upY.value = uy; l.upZ.value = uz;
      } else {
        if (l.setPosition) l.setPosition(lis.x, lis.y, lis.z);
        if (l.setOrientation) l.setOrientation(lis.fx, lis.fy, lis.fz, ux, uy, uz);
      }
    }
    function setListener(pos, fwd) {
      var p = vec(pos), f = vec(fwd);
      if (p) { lis.x = p.x; lis.y = p.y; lis.z = p.z; }
      if (f) {
        var n = sqrt(f.x * f.x + f.y * f.y + f.z * f.z);
        if (n > 1e-6) { lis.fx = f.x / n; lis.fy = f.y / n; lis.fz = f.z / n; }
      }
      applyListener();
    }

    // ---------------------------------------------------------------- ambience
    function bed(name) {                                  // stereo weather loop, started once its buffer exists
      var b = amb.beds[name];
      if (b) return b;
      if (!ready(name, 0)) return null;
      var buf = bufs[name][0];
      b = { src: ctx.createBufferSource(), g: G(0) };
      b.src.buffer = buf; b.src.loop = true;
      b.src.connect(b.g); b.g.connect(bus.amb);
      b.src.start(ctx.currentTime, rnd() * buf.duration);
      amb.beds[name] = b;
      return b;
    }
    function updateAmbience(dt, now) {
      var c = amb.cur, t = amb.tgt, k = 1 - exp(-dt / 0.7), ks = 1 - exp(-dt / 0.3), sh, b;
      c.rain += (t.rain - c.rain) * k; c.wind += (t.wind - c.wind) * k; c.shelter += (t.shelter - c.shelter) * ks;
      sh = c.shelter;
      amb.ph += dt;
      var gust = 0.5 + 0.5 * sin(amb.ph * 0.31) * sin(amb.ph * 0.083 + 1.7);    // slow swell that never quite repeats
      if ((b = bed('amb_rain'))) glideIf('rain', b.g.gain, pow(c.rain, 1.3) * 0.6 * (1 - 0.4 * sh), 0.1);
      if ((b = bed('amb_drips'))) glideIf('drips', b.g.gain, pow(c.rain, 0.7) * 0.32 * (1 - 0.15 * sh), 0.1);   // eaves keep dripping under cover
      if ((b = bed('amb_wind'))) {
        glideIf('wind', b.g.gain, pow(c.wind, 1.2) * 0.45 * (0.7 + 0.3 * gust) * (1 - 0.5 * sh), 0.1);
        glideIf('windRate', b.src.playbackRate, 0.88 + 0.2 * c.wind + 0.06 * gust, 0.3);
      }
      glideIf('shelter', ambFilter.frequency, 18000 * pow(0.05, sh), 0.1);                   // 18 kHz in the open -> 900 Hz under a roof
      if (!paused && c.wind > 0.12) {                                           // occasional hiss through the grass
        amb.grassT -= dt * (0.4 + c.wind);
        if (amb.grassT <= 0) {
          amb.grassT = 3 + rnd() * 7;
          playInner('amb_grass', { gain: c.wind * (0.5 + 0.5 * rnd()) * (1 - 0.7 * sh), pan: rnd() * 1.6 - 0.8 });
        }
      }
      if (amb.thunderQ) {                                                       // thunder asked for before it was synthesized
        var tq = amb.thunderQ;
        if (now > tq.until) amb.thunderQ = null;
        else if (ready('thunder', 0)) { amb.thunderQ = null; thunder(tq.d); }
      }
    }
    function setAmbience(a) {
      if (!a || typeof a !== 'object') return;
      var keys = ['rain', 'wind', 'shelter'];
      for (var i = 0; i < 3; i++) {
        var v = +a[keys[i]];
        if (a[keys[i]] !== undefined && isFinite(v)) amb.tgt[keys[i]] = clamp(v, 0, 1);
      }
    }

    // ---------------------------------------------------------------- thunder
    // dedicated disposable chain: source -> lowpass (distance) -> gain -> stereo pan -> thunder bus
    function shot(name, gain, cutoff, delay, rate, pan) {
      var d = DEFS[name], v0 = floor(rnd() * d.v), buf = null, i;
      for (i = 0; i < d.v && !buf; i++) if (ready(name, (v0 + i) % d.v)) buf = bufs[name][(v0 + i) % d.v];
      if (!buf) return false;
      var t = ctx.currentTime + delay, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = G(gain), out = g;
      src.buffer = buf; src.playbackRate.value = rate * (1 + (rnd() * 2 - 1) * d.pj);
      f.type = 'lowpass'; f.frequency.value = clamp(cutoff, 120, 18000); f.Q.value = 0.5;
      src.connect(f); f.connect(g);
      if (ctx.createStereoPanner) { out = ctx.createStereoPanner(); out.pan.value = clamp(pan, -1, 1); g.connect(out); }
      out.connect(thunderBus);
      src.onended = function () { try { out.disconnect(); } catch (e) {} };
      src.start(t);
      return true;
    }
    function thunder(dist01) {
      if (!running() || paused) return false;
      var d = clamp(+dist01 || 0, 0, 1), i;
      if (!ready('thunder', 0)) {                         // still baking: fire it as soon as it exists
        for (i = DEFS.thunder.v - 1; i >= 0; i--) bump('thunder', i);
        bump('thunder_crack', 0);
        amb.thunderQ = { d: d, until: ctx.currentTime + 6 };
        return false;
      }
      var lag = d * 2.4, pan = rnd() * 1.4 - 0.7, g = 1 - 0.3 * amb.cur.shelter;
      if (d < 0.55) shot('thunder_crack', (1 - d / 0.55) * 1.5 * g, 14000 - 18000 * d, lag, 1 - 0.1 * d, pan);
      return shot('thunder', 1.6 * (1 - 0.6 * d) * g, 6000 * pow(0.045, d), lag + (d < 0.55 ? 0.04 : 0), 1 - 0.14 * d, pan * 0.6);
    }

    // ---------------------------------------------------------------- music: bowed-string voices
    function osc(type, f, cents, t0, t1) {
      var o = ctx.createOscillator();
      o.type = type; o.frequency.value = f;
      if (o.detune) o.detune.value = cents;
      o.start(t0); o.stop(t1);
      return o;
    }
    // One bowed note. o: { atk, rel, sus, vib (cents), bright (cutoff as a multiple of f0), trem (Hz), noise }
    function bow(L, inst, midi, t, dur, vel, o) {
      o = o || {};
      var f = mtof(midi), atk = min(o.atk || 0.18, dur * 0.6), rel = o.rel || 0.35, end = t + dur + rel * 2.2 + 0.05;
      var sus = o.sus === undefined ? 0.8 : o.sus, peak = vel * 0.7;
      var fc = clamp(f * (o.bright || 5), 250, 10000);
      var filt = ctx.createBiquadFilter(), env = G(0), head = filt;
      filt.type = 'lowpass'; filt.Q.value = 0.8;
      filt.frequency.setValueAtTime(fc * 0.45, t);                        // the bow bites as pressure builds
      filt.frequency.linearRampToValueAtTime(fc, t + atk * 1.2);
      filt.frequency.setTargetAtTime(fc * 0.55, t + max(dur, atk * 1.2), rel * 0.6);
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(peak, t + atk);
      env.gain.setTargetAtTime(peak * sus, t + atk, max(0.04, dur * 0.4));
      env.gain.setTargetAtTime(0, t + dur, rel / 3);
      var o1 = osc('sawtooth', f, -4 - rnd() * 3, t, end), o2 = osc('sawtooth', f, 4 + rnd() * 3, t, end);
      o1.connect(filt); o2.connect(filt);
      if (o.vib && o1.detune) {                                           // delayed vibrato
        var lfo = osc('sine', 4.9 + rnd() * 0.8, 0, t, end), lg = G(0);
        lg.gain.setValueAtTime(0, t + atk * 0.7);
        lg.gain.linearRampToValueAtTime(o.vib, t + atk + 0.45);
        lfo.connect(lg); lg.connect(o1.detune); lg.connect(o2.detune);
      }
      if (o.trem) {                                                       // sul ponticello tremolo
        var tg = G(0.55), tl = osc('sine', o.trem, 0, t, end), tlg = G(0.45);
        tl.connect(tlg); tlg.connect(tg.gain);
        filt.connect(tg); head = tg;
      }
      head.connect(env);
      if (ready('mus_bow', 0)) {                                          // rosin noise rides on the tone
        var ns = ctx.createBufferSource(), ng = G(o.noise === undefined ? 0.07 : o.noise);
        ns.buffer = bufs.mus_bow[0]; ns.loop = true; ns.playbackRate.value = 0.8 + rnd() * 0.5;
        ns.connect(ng); ng.connect(env);
        ns.start(t, rnd()); ns.stop(end);
      }
      env.connect(L.g[inst]);
      o1.onended = function () { try { env.disconnect(); } catch (e) {} };
    }
    function hit(L, name, t, gain, rate) {
      var d = DEFS[name], v = floor(rnd() * d.v) % d.v;
      if (!ready(name, v)) { bump(name, v); return; }
      var src = ctx.createBufferSource(), g = G(gain);
      src.buffer = bufs[name][v]; src.playbackRate.value = (rate || 1) * (1 + (rnd() * 2 - 1) * d.pj);
      src.connect(g); g.connect(L.g.perc);
      src.onended = function () { try { g.disconnect(); } catch (e) {} };
      src.start(t);
    }
    // phrase = flat [midi, beats, ...] (midi 0 = rest); returns its length in seconds
    function phrase(L, inst, ph, t, beat, vel, o, transpose) {
      var x = t, total = 0, i;
      for (i = 1; i < ph.length; i += 2) total += ph[i];
      for (i = 0; i < ph.length; i += 2) {
        var d = ph[i + 1] * beat, hair = 0.78 + 0.22 * sin(PI * (x - t + d * 0.5) / (total * beat));   // hairpin
        if (ph[i]) bow(L, inst, ph[i] + (transpose || 0), x + rnd() * 0.02, d * 0.97, vel * hair, o);
        x += d;
      }
      return x - t;
    }

    // ---------------------------------------------------------------- music: sequencers (one step = one phrase/bar)
    var STEP = {
      // slow lament, solo cello answered by viola over a D drone, ~60 bpm
      menu: function (L, t) {
        var s = MENU_FORM[L.pos], beat = 1.0, len = 0;
        if (s.c >= 0) len = phrase(L, 'cello', MENU_CELLO[s.c], t, beat, 0.2, { atk: 0.22, rel: 0.5, vib: 16, bright: 5 });
        if (s.v >= 0) len = max(len, s.off * beat + phrase(L, 'viola', MENU_VIOLA[s.v], t + s.off * beat, beat, 0.13, { atk: 0.3, rel: 0.6, vib: 14, bright: 4.5 }));
        var total = len + (2 + floor(rnd() * 3)) * beat;                  // breathing space
        bow(L, 'cello', 38, t, total + 1.5, 0.11, { atk: 2.5, rel: 3, bright: 3, sus: 1 });
        if (rnd() < 0.6) bow(L, 'cello', 45, t + 1, total, 0.06, { atk: 3, rel: 3, bright: 3, sus: 1 });
        L.pos = s.next[rnd() < 0.65 ? 0 : 1];
        return total;
      },
      // very sparse: low drone, one harmonic or short fragment per 14-22 s
      explore: function (L, t) {
        var dur = 14 + rnd() * 8, at = t + 3 + rnd() * (dur - 9), r = rnd();
        bow(L, 'cello', 38, t, dur + 2, 0.1, { atk: 4, rel: 4, bright: 2.5, sus: 1 });
        if (rnd() < 0.4) bow(L, 'cello', 45, t + 3, dur - 3, 0.05, { atk: 4, rel: 4, bright: 3, sus: 1 });
        if (r < 0.45) bow(L, 'viola', EXPLORE_HARM[floor(rnd() * EXPLORE_HARM.length)], at, 4 + rnd() * 3, 0.05, { atk: 1.5, rel: 2.5, bright: 2, noise: 0.12 });
        else if (r < 0.75) phrase(L, 'viola', EXPLORE_FRAG[floor(rnd() * EXPLORE_FRAG.length)], at, 1.1, 0.09, { atk: 0.5, rel: 1.2, vib: 10, bright: 4 });
        else phrase(L, 'cello', EXPLORE_FRAG[floor(rnd() * EXPLORE_FRAG.length)], at, 1.2, 0.12, { atk: 0.5, rel: 1.2, vib: 12, bright: 4 }, -12);
        return dur;
      },
      // sul-pont tremolo cluster over a slow heartbeat
      tension: function (L, t) {
        var i;
        for (i = 0; i < 4; i++) hit(L, 'mus_heart', t + i * 1.1 + rnd() * 0.015, 0.55, 1);
        if (L.n % 2 === 0) {
          var cl = TENSION_CLUSTERS[(L.n >> 1) % TENSION_CLUSTERS.length];
          for (i = 0; i < cl.length; i++) {
            bow(L, 'viola', cl[i], t + i * 0.45, 8.8, 0.07, { atk: 2.5, rel: 2.5, bright: 14, trem: 10 + rnd() * 3, sus: 1, noise: 0.14 });
          }
          bow(L, 'cello', 38, t, 8.8, 0.12, { atk: 2, rel: 2.5, bright: 3, sus: 1 });
        }
        L.n++;
        return 4.4;
      },
      // driving low-string ostinato in D minor + frame drum, 132 bpm
      combat: function (L, t) {
        var e = 60 / 132 / 2, bar = L.n % 8, pat = COMBAT_OST[COMBAT_FORM[bar]], dr = (bar % 4 === 3) ? COMBAT_FILL : COMBAT_DRUM, i;
        for (i = 0; i < 8; i++) {
          var acc = (i === 0 || i === 4) ? 1 : (i & 1 ? 0.62 : 0.8);
          bow(L, 'cello', pat[i], t + i * e + (rnd() - 0.5) * 0.008, e * 0.72, 0.26 * acc, { atk: 0.012, rel: 0.09, bright: 7, sus: 0.5, noise: 0.12 });
          if (dr[i] === 1) hit(L, 'mus_drum', t + i * e, i === 0 ? 0.75 : 0.6, 1);
          else if (dr[i] === 2) hit(L, 'mus_tek', t + i * e, 0.38 + rnd() * 0.14, 1);
        }
        if (L.n >= 4) bow(L, 'viola', COMBAT_LINE[bar], t, e * 8 * 0.98, 0.1, { atk: 0.25, rel: 0.4, vib: 12, bright: 6 });
        L.n++;
        return e * 8;
      },
      // one warm cadence (Bb - C - D major), then silence
      victory: function (L, t) {
        if (L.n++ > 0) { mus.want = 'none'; return 60; }
        var o = { atk: 0.5, rel: 1.2, vib: 10, bright: 4.5 }, o2 = { atk: 0.9, rel: 3.5, vib: 12, bright: 4.5, sus: 0.9 };
        bow(L, 'cello', 46, t, 2.5, 0.16, o); bow(L, 'cello', 53, t, 2.5, 0.12, o); bow(L, 'viola', 62, t, 2.5, 0.1, o); bow(L, 'viola', 65, t + 0.3, 2.2, 0.08, o);
        bow(L, 'cello', 48, t + 2.5, 2.5, 0.16, o); bow(L, 'cello', 55, t + 2.5, 2.5, 0.12, o); bow(L, 'viola', 64, t + 2.5, 2.5, 0.1, o); bow(L, 'viola', 67, t + 2.8, 2.2, 0.08, o);
        bow(L, 'cello', 38, t + 5, 6, 0.17, o2); bow(L, 'cello', 50, t + 5, 6, 0.13, o2); bow(L, 'cello', 57, t + 5, 6, 0.1, o2);
        bow(L, 'viola', 66, t + 5, 6, 0.1, o2); bow(L, 'viola', 69, t + 5.2, 5.8, 0.08, o2); bow(L, 'viola', 74, t + 5.6, 5.4, 0.06, o2);
        return 15.5;
      },
      // falling minor phrase, then silence
      death: function (L, t) {
        if (L.n++ > 0) { mus.want = 'none'; return 60; }
        phrase(L, 'viola', [69, 1.3, 65, 1.3, 64, 1.3, 62, 3.4], t + 0.2, 1, 0.16, { atk: 0.4, rel: 1.5, vib: 16, bright: 4 });
        phrase(L, 'cello', [50, 2.6, 46, 1.3, 45, 1.3, 38, 4.5], t + 0.2, 1, 0.15, { atk: 0.6, rel: 3, vib: 8, bright: 3.5 });
        return 13;
      }
    };
    function newLayer(state, fadeIn) {
      var L = { state: state, g: {}, t: ctx.currentTime + 0.12, n: 0, pos: 0, killAt: 0 };
      for (var k in mus.body) {
        L.g[k] = G(0); L.g[k].connect(mus.body[k]);
        glide(L.g[k].gain, 1, fadeIn / 3);
      }
      return L;
    }
    function dropLayer(L, fade) {
      for (var k in L.g) glide(L.g[k].gain, 0, fade / 3);
      L.killAt = ctx.currentTime + fade * 2 + 0.5;
      mus.fading.push(L);
    }
    function musicTick(now) {
      var i, k, to = mus.want, from = mus.cur;
      if ((from ? from.state : 'none') !== to) {          // crossfade to the requested state
        var quick = to === 'combat' || to === 'death' || to === 'victory';
        if (from) dropLayer(from, from.state === 'combat' ? 2.2 : quick ? 1.0 : 3.0);
        mus.cur = to === 'none' ? null : newLayer(to, to === 'combat' ? 0.35 : (quick || to === 'tension') ? 0.6 : 2.0);
      }
      for (i = mus.fading.length - 1; i >= 0; i--) {
        if (now > mus.fading[i].killAt) {
          for (k in mus.fading[i].g) { try { mus.fading[i].g[k].disconnect(); } catch (e) {} }
          mus.fading.splice(i, 1);
        }
      }
      var L = mus.cur, guard = 0;
      if (!L) return;
      if (L.t < now - 0.05) L.t = now + 0.1;              // resync after a stall (hidden tab, breakpoint)
      while (mus.cur === L && mus.want === L.state && L.t < now + 0.4 && guard++ < 6) L.t += STEP[L.state](L, L.t);
    }
    function setMusic(state) {
      if (typeof state !== 'string' || (state !== 'none' && !has(STEP, state)) || state === mus.req) return;
      mus.req = state;                                    // calling it every frame with the same state is a no-op,
      mus.want = state;                                   // so victory / death play once per transition
    }

    // ---------------------------------------------------------------- public API
    function unlock() {
      if (dead) return;
      if (!ctx) {
        try { ctx = new Ctor({ latencyHint: 'interactive' }); } catch (e) {
          try { ctx = new Ctor(); } catch (e2) { ctx = null; dead = true; return; }
        }
        try { build(); } catch (e3) { ctx = null; dead = true; return; }
        enqueueAll();
        timer = setTimeout(pump, 0);
      }
      if (ctx.state !== 'running' && ctx.resume) {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function () {});
      }
    }
    function setVolume(v) {
      if (!v || typeof v !== 'object') return;
      var keys = ['master', 'music', 'sfx'];
      for (var i = 0; i < 3; i++) {
        var x = +v[keys[i]];
        if (v[keys[i]] !== undefined && isFinite(x)) vol[keys[i]] = clamp(x, 0, 1);
      }
      if (!ctx) return;
      glide(master.gain, vol.master, 0.03);
      glide(fxVol.gain, vol.sfx, 0.03);
      glide(musVol.gain, vol.music * (paused ? 0.55 : 1), 0.03);
    }
    function setPaused(p) {
      paused = !!p;
      if (!ctx) return;
      glide(worldDuck.gain, paused ? 0 : 1, paused ? 0.05 : 0.12);     // world falls silent, UI + music stay
      glide(musVol.gain, vol.music * (paused ? 0.55 : 1), 0.25);
    }
    function impactDuck(db, releaseS) {
      if (!running() || !(db > 0)) return;
      var now = ctx.currentTime, depth = pow(10, -clamp(db, 0, 12) / 20);
      var end = now + .038 + clamp(+releaseS || .16, .05, .4);
      [ambImpact.gain, musicImpact.gain].forEach(function (gain) {
        if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
        else { gain.cancelScheduledValues(now); gain.setValueAtTime(gain.value, now); }
        gain.linearRampToValueAtTime(depth, now + .008);
        gain.setValueAtTime(depth, now + .038);
        gain.linearRampToValueAtTime(1, end);
      });
    }
    function update(dt) {
      if (!running()) return;
      dt = clamp(+dt || 0, 0, 0.25);
      var now = ctx.currentTime, i;
      for (i = voices.length - 1; i >= 0; i--) {          // safety net if an ended event was missed
        if (now > voices[i].tEnd + 0.08) { try { voices[i].src.stop(); } catch (e) {} release(voices[i]); }
      }
      for (i = loops.length - 1; i >= 0; i--) {
        var h = loops[i];
        if (h.stopped) { if (!h.src || now > h.killAt) endLoop(h); }
        else if (!h.src) startLoop(h);
      }
      updateAmbience(dt, now);
      musicTick(now);
    }
    function stats() {
      return { ready: running(), synthesized: synthesized, pending: dead ? 0 : TOTAL_VARIANTS - synthesized, voices: voices.length };
    }
    function guard(fn, fallback) {                        // audio must never take the game down
      return function (a, b) {
        try { return fn(a, b); } catch (e) { return typeof fallback === 'function' ? fallback() : fallback; }
      };
    }
    var api = {
      unlock: guard(unlock), setVolume: guard(setVolume), setListener: guard(setListener), update: guard(update),
      play: guard(playInner, false), loop: guard(loop, inertHandle), setAmbience: guard(setAmbience),
      thunder: guard(thunder, false), setMusic: guard(setMusic), setPaused: guard(setPaused), impactDuck: guard(impactDuck),
      stats: guard(stats, function () { return { ready: false, synthesized: 0, pending: 0, voices: 0 }; }),
      createScoreLayer: function () {
        var L = newLayer('score', 0.09);
        return {
          output: L.g.perc,
          bow: function (inst, midi, t, dur, vel, opts) { bow(L, inst, midi, t, dur, vel, opts); },
          hit: function (name, t, gain, rate) { hit(L, name, t, gain, rate); },
          fade: function (seconds) { dropLayer(L, seconds); }
        };
      },
      list: listSounds
    };
    Object.defineProperty(api, 'ready', { enumerable: true, get: function () { return running(); } });
    return api;
  }

  // ---------------------------------------------------------------- music data (D minor; midi numbers, beats)
  var MENU_CELLO = [
    [50, 2, 53, 1, 52, 1, 50, 2, 45, 2],
    [57, 3, 55, 1, 53, 2, 52, 1, 50, 3],
    [50, 1, 52, 1, 53, 2, 57, 2, 55, 1, 53, 1, 52, 4],
    [53, 2, 55, 1, 57, 1, 58, 3, 57, 1, 55, 2, 53, 2],
    [62, 3, 60, 1, 58, 2, 57, 4],
    [57, 2, 58, 1, 57, 1, 55, 1, 53, 1, 52, 2, 50, 4],
    [57, 1, 58, 1, 61, 1, 62, 3, 57, 2, 50, 4]
  ];
  var MENU_VIOLA = [
    [69, 2, 67, 1, 65, 1, 64, 2, 62, 3],
    [65, 3, 64, 1, 62, 4],
    [74, 2, 72, 1, 70, 1, 69, 4],
    [69, 1, 70, 1, 69, 2, 67, 2, 65, 3],
    [62, 4, 65, 4],
    [69, 4, 67, 2, 65, 2, 64, 4]
  ];
  // c = cello phrase, v = viola phrase (-1 = tacet), off = viola entry in beats, next = allowed followers
  var MENU_FORM = [
    { c: 0, v: -1, off: 0, next: [1, 2] },
    { c: 1, v: 0, off: 4, next: [2, 3] },
    { c: 2, v: -1, off: 0, next: [3, 4] },
    { c: 3, v: 1, off: 6, next: [4, 5] },
    { c: 4, v: 2, off: 5, next: [5, 6] },
    { c: 5, v: 3, off: 3, next: [0, 6] },
    { c: 6, v: 4, off: 2, next: [0, 7] },
    { c: -1, v: 5, off: 0, next: [0, 1] }
  ];
  var EXPLORE_HARM = [81, 86, 88, 93];
  var EXPLORE_FRAG = [[62, 2, 65, 2, 64, 4], [69, 2, 67, 4], [74, 1.5, 72, 1.5, 69, 4], [65, 2, 64, 2, 62, 4], [57, 2, 62, 5], [62, 3, 60, 3]];
  var TENSION_CLUSTERS = [[62, 63, 69], [62, 63, 70], [61, 62, 69], [62, 65, 66]];
  var COMBAT_OST = [
    [38, 38, 45, 38, 41, 38, 45, 48],
    [38, 38, 45, 38, 41, 38, 48, 45],
    [41, 41, 48, 41, 45, 41, 48, 45],
    [36, 36, 43, 36, 40, 43, 45, 37]
  ];
  var COMBAT_FORM = [0, 0, 1, 0, 0, 0, 2, 3];
  var COMBAT_DRUM = [1, 0, 0, 2, 1, 0, 2, 0];
  var COMBAT_FILL = [1, 0, 2, 2, 1, 0, 2, 2];
  var COMBAT_LINE = [62, 65, 64, 62, 69, 67, 65, 64];

  return { create: createEngine, synth: synth, list: listSounds };
})();

function createAudio(opts) {
  return GWA_AUDIO_CORE.create(opts);
}

function synthSound(name, variant, sampleRate) {
  return GWA_AUDIO_CORE.synth(name, variant, sampleRate);
}

return { createAudio, synthSound };
})();
export const {createAudio, synthSound} = __m176_audio_js;
