/**
 * WebAudio graph builders for recipes. Everything takes a BaseAudioContext so the same code renders live and in
 * an OfflineAudioContext (verification harness). Nothing here runs at module load.
 */
import type { Env, Layer, Recipe } from './recipe';

const NOISE_SECONDS = 2;
const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();
const driveCache = new Map<number, Float32Array<ArrayBuffer>>();

/** shared white-noise buffer per context (deterministic LCG; content need not be random per run) */
export function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buf = noiseCache.get(ctx);
  if (buf) return buf;
  const len = Math.max(1, Math.floor(ctx.sampleRate * NOISE_SECONDS));
  buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let s = 0x2545f491;
  for (let i = 0; i < len; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    d[i] = (s / 4294967296) * 2 - 1;
  }
  noiseCache.set(ctx, buf);
  return buf;
}

/** tanh saturation curve, normalised so ±1 in stays ±1 out */
function driveCurve(drive: number): Float32Array<ArrayBuffer> {
  const k = Math.round(Math.max(0.5, Math.min(8, drive)) * 4) / 4;
  let c = driveCache.get(k);
  if (c) return c;
  const n = 1024;
  c = new Float32Array(n);
  const norm = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    c[i] = Math.tanh(k * x) / norm;
  }
  driveCache.set(k, c);
  return c;
}

const clampHz = (f: number, ctx: BaseAudioContext): number => {
  const nyq = ctx.sampleRate / 2 - 100;
  return !Number.isFinite(f) ? 440 : f < 10 ? 10 : f > nyq ? nyq : f;
};
const safe = (x: number, fallback: number): number => (Number.isFinite(x) ? x : fallback);

/** schedules an attack / hold / exponential-decay envelope on a gain param; returns the end time */
function applyEnv(p: AudioParam, t0: number, e: Env, peak: number, hold: number): number {
  const a = Math.max(0.001, e.a);
  const h = Math.max(0, (e.h ?? 0) + hold);
  const d = Math.max(0.005, e.d);
  p.setValueAtTime(0, t0);
  p.linearRampToValueAtTime(peak, t0 + a);
  if (h > 0) p.setValueAtTime(peak, t0 + a + h);
  // exponential approach to -60 dB, then a short linear tail to true zero (no click at stop)
  p.exponentialRampToValueAtTime(Math.max(1e-4, peak * 1e-3), t0 + a + h + d);
  p.linearRampToValueAtTime(0, t0 + a + h + d + 0.015);
  return t0 + a + h + d + 0.015;
}

export interface PlayOpts {
  pitch?: number;
  gain?: number;
  /** stereo position -1..1; 0 skips the panner node */
  pan?: number;
  /** extra sustain for layers marked stretch */
  hold?: number;
}

export interface VoiceHandle {
  /** time the voice stops sounding on its own */
  readonly end: number;
  /** fade out from time `at` over `fade` seconds and stop all sources */
  release(at: number, fade?: number): void;
}

/** builds and schedules one recipe into dest. Safe for any finite inputs; non-finite ones fall back to neutral values. */
export function playRecipe(ctx: BaseAudioContext, dest: AudioNode, recipe: Recipe, when: number, opts: PlayOpts = {}): VoiceHandle {
  const pitch = Math.max(0.05, safe(opts.pitch ?? 1, 1));
  const gain = Math.max(0, safe((opts.gain ?? 1) * (recipe.gain ?? 1), 0));
  const hold = Math.max(0, safe(opts.hold ?? 0, 0));
  const pan = Math.max(-1, Math.min(1, safe(opts.pan ?? 0, 0)));
  const t = Math.max(ctx.currentTime, safe(when, ctx.currentTime));

  const out = ctx.createGain();
  out.gain.value = gain;
  if (Math.abs(pan) > 0.01) {
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    out.connect(p);
    p.connect(dest);
  } else out.connect(dest);

  const sources: AudioScheduledSourceNode[] = [];
  let end = t;
  let last: AudioScheduledSourceNode | null = null;
  for (const layer of recipe.layers) {
    const r = buildLayer(ctx, out, layer, t, pitch, hold, sources);
    if (r.end >= end) {
      end = r.end;
      last = r.src;
    }
  }
  if (last) last.onended = () => out.disconnect();

  let released = false;
  return {
    end,
    release(at: number, fade = 0.05): void {
      if (released) return;
      released = true;
      const s = Math.max(ctx.currentTime, safe(at, ctx.currentTime));
      if (s >= end) return;
      out.gain.cancelScheduledValues(s);
      out.gain.setValueAtTime(gain, s);
      out.gain.linearRampToValueAtTime(0, s + fade);
      for (const src of sources) {
        try {
          src.stop(s + fade + 0.01);
        } catch {
          // already stopped: nothing left to cut
        }
      }
    },
  };
}

function buildLayer(ctx: BaseAudioContext, out: AudioNode, l: Layer, start: number, pitch: number, hold: number, sources: AudioScheduledSourceNode[]): { end: number; src: AudioScheduledSourceNode } {
  const t0 = start + Math.max(0, safe(l.at ?? 0, 0));
  const layerHold = l.stretch ? hold : 0;
  const env = ctx.createGain();
  env.connect(out);
  const end = applyEnv(env.gain, t0, l.env, Math.max(0, safe(l.gain, 0)), layerHold);
  const span = end - t0;

  let head: AudioNode = env;
  if (l.drive && l.drive > 0) {
    const sh = ctx.createWaveShaper();
    sh.curve = driveCurve(l.drive);
    sh.connect(head);
    head = sh;
  }

  if (l.kind === 'noise') {
    const f = ctx.createBiquadFilter();
    f.type = l.filter;
    f.Q.value = safe(l.q ?? 0.9, 0.9);
    f.frequency.setValueAtTime(clampHz(l.f0 * pitch, ctx), t0);
    if (l.f1 !== undefined) f.frequency.exponentialRampToValueAtTime(clampHz(l.f1 * pitch, ctx), t0 + Math.max(0.01, span - 0.015));
    f.connect(head);
    const src = ctx.createBufferSource();
    const buf = noiseBuffer(ctx);
    src.buffer = buf;
    src.loop = true;
    src.connect(f);
    src.start(t0, Math.random() * (buf.duration - 0.1));
    src.stop(end + 0.01);
    sources.push(src);
    return { end, src };
  }

  if (l.lp !== undefined) {
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 0.7;
    f.frequency.value = clampHz(l.lp * pitch, ctx);
    f.connect(head);
    head = f;
  }
  const f0 = clampHz(l.f0 * pitch, ctx);
  const f1 = l.f1 !== undefined ? clampHz(l.f1 * pitch, ctx) : undefined;
  const glide = Math.max(0.01, l.glide ?? span - 0.015);
  const oscs: OscillatorNode[] = [];
  const count = l.detune ? 2 : 1;
  for (let i = 0; i < count; i++) {
    const o = ctx.createOscillator();
    o.type = l.wave;
    o.frequency.setValueAtTime(f0, t0);
    if (f1 !== undefined) o.frequency.exponentialRampToValueAtTime(f1, t0 + glide);
    if (i === 1) o.detune.value = safe(l.detune ?? 0, 0);
    o.connect(head);
    oscs.push(o);
  }
  if (l.fm) {
    const mod = ctx.createOscillator();
    const ratio = Math.max(0.001, safe(l.fm.ratio, 1));
    mod.frequency.setValueAtTime(clampHz(f0 * ratio, ctx), t0);
    if (f1 !== undefined) mod.frequency.exponentialRampToValueAtTime(clampHz(f1 * ratio, ctx), t0 + glide);
    const depth = ctx.createGain();
    const d0 = Math.max(0, safe(l.fm.index, 0)) * f0;
    depth.gain.setValueAtTime(d0, t0);
    depth.gain.exponentialRampToValueAtTime(Math.max(0.01, d0 * 0.1), t0 + Math.max(0.01, l.fm.decay ?? span));
    mod.connect(depth);
    for (const o of oscs) depth.connect(o.frequency);
    mod.start(t0);
    mod.stop(end + 0.01);
    sources.push(mod);
  }
  for (const o of oscs) {
    o.start(t0);
    o.stop(end + 0.01);
    sources.push(o);
  }
  return { end, src: oscs[0] };
}
