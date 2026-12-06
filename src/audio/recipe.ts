/**
 * Synth recipe data model. A recipe is a short stack of layers (transient / body / tail) described as plain data,
 * so the sound library and the music instruments can be inspected and validated under node without WebAudio.
 * Frequencies are absolute Hz at pitch 1; playback multiplies every frequency (oscillators, FM, filters) by the
 * requested pitch, so music instruments are written at A4 = 440 Hz and played at noteHz / 440.
 */

/** attack, hold and decay in seconds; the decay is exponential toward silence */
export interface Env {
  a: number;
  h?: number;
  d: number;
}

interface LayerBase {
  /** peak amplitude of this layer (before the recipe and request gains) */
  gain: number;
  env: Env;
  /** start offset in seconds from the recipe start */
  at?: number;
  /** add PlayOpts.hold to this layer's hold (sustained casts, pads, long notes) */
  stretch?: boolean;
  /** waveshaper drive (1 = gentle saturation, 4 = heavy grit) */
  drive?: number;
}

export interface ToneLayer extends LayerBase {
  kind: 'tone';
  wave: OscillatorType;
  f0: number;
  /** glide target; the glide lasts `glide` seconds (default: the whole envelope) */
  f1?: number;
  glide?: number;
  /** frequency modulation: modulator at f × ratio, depth index × f, decaying to 10% over `decay` seconds */
  fm?: { ratio: number; index: number; decay?: number };
  /** a second oscillator detuned by this many cents (thickness / dissonance) */
  detune?: number;
  /** lowpass cutoff in Hz (scaled by pitch) */
  lp?: number;
}

export interface NoiseLayer extends LayerBase {
  kind: 'noise';
  filter: BiquadFilterType;
  f0: number;
  f1?: number;
  q?: number;
}

export type Layer = ToneLayer | NoiseLayer;

export interface Recipe {
  layers: Layer[];
  /** recipe-level gain (default 1) */
  gain?: number;
}

export type SoundKind = 'sfx' | 'sting' | 'ui';

/** voice priorities used by the voice budget */
export const PRI = { LOW: 0, NORMAL: 1, HIGH: 2, CRITICAL: 3 } as const;
export type Priority = (typeof PRI)[keyof typeof PRI];

export interface Preset {
  key: string;
  kind: SoundKind;
  recipe: Recipe;
  /** minimum seconds between two plays of this preset */
  gap: number;
  priority: Priority;
  /** random pitch / gain variation fraction per play (0.05 = ±5% pitch); musical stingers use 0 */
  vary: number;
}

export function tone(wave: OscillatorType, f0: number, gain: number, env: Env, extra: Partial<Omit<ToneLayer, 'kind' | 'wave' | 'f0' | 'gain' | 'env'>> = {}): ToneLayer {
  return { kind: 'tone', wave, f0, gain, env, ...extra };
}

export function noise(filter: BiquadFilterType, f0: number, gain: number, env: Env, extra: Partial<Omit<NoiseLayer, 'kind' | 'filter' | 'f0' | 'gain' | 'env'>> = {}): NoiseLayer {
  return { kind: 'noise', filter, f0, gain, env, ...extra };
}

export const env = (a: number, d: number, h = 0): Env => ({ a, h, d });

/** seconds from the recipe start to the end of the last layer, given extra hold on stretch layers */
export function layerEnd(l: Layer, hold = 0): number {
  return (l.at ?? 0) + l.env.a + (l.env.h ?? 0) + (l.stretch ? Math.max(0, hold) : 0) + l.env.d;
}

export function recipeDuration(r: Recipe, hold = 0): number {
  let end = 0;
  for (const l of r.layers) end = Math.max(end, layerEnd(l, hold));
  return end;
}
