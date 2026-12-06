/**
 * Mixing maths (pure). Volume sliders are mapped through decibels: the 0..1 slider is squared before it becomes
 * a linear gain, so the audible change spreads over the whole slider travel and 0 is true silence.
 */

/** a settings slider value as a clean 0..1 number; missing / non-finite values count as "unset" (full) */
export function sanitizeSlider(v: unknown): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 1;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export const dbToGain = (db: number): number => (db === -Infinity || Number.isNaN(db) ? 0 : Math.pow(10, db / 20));
export const gainToDb = (g: number): number => (g > 0 && Number.isFinite(g) ? 20 * Math.log10(g) : -Infinity);

/** slider → decibels (-Infinity at 0, -12.04 dB at 0.5, 0 dB at 1) */
export function sliderToDb(v: unknown): number {
  const s = sanitizeSlider(v);
  return s <= 0 ? -Infinity : 20 * Math.log10(s * s);
}

/** slider → linear gain for a GainNode */
export const sliderToGain = (v: unknown): number => dbToGain(sliderToDb(v));

/**
 * Fixed bus trims (headroom), in dB below the slider gain. Measured offline: medium hits peak around -12 dBFS,
 * large hits / combos around -8, and the combat music bed peaks near -8 with RMS near -22, so the action sits on
 * top of the score and stacked hits leave room before the master limiter.
 */
export const BUS_TRIM_DB = { master: -2, sfx: -4, music: -17, ui: -6 } as const;

/** music duck settings for big moments: depth in dB, seconds held at depth before the release ramp */
export interface DuckSpec {
  db: number;
  hold: number;
}
export const DUCK = {
  bossEngage: { db: -11, hold: 1.8 },
  bossDefeated: { db: -10, hold: 2.2 },
  playerDeath: { db: -8, hold: 1.4 },
  wipe: { db: -12, hold: 2.0 },
  results: { db: -12, hold: 2.6 },
  danger: { db: -5, hold: 0.6 },
} as const satisfies Record<string, DuckSpec>;
export const DUCK_ATTACK = 0.08;
export const DUCK_RELEASE = 0.9;

/**
 * Overlapping ducks: the deeper target wins while both are active, and the hold extends to the later end time.
 * Returns the resolved {db, until} for a new duck request at time now.
 */
export function mergeDuck(active: { db: number; until: number } | null, req: DuckSpec, now: number): { db: number; until: number } {
  const until = now + DUCK_ATTACK + Math.max(0, req.hold);
  if (!active || active.until <= now) return { db: req.db, until };
  return { db: Math.min(active.db, req.db), until: Math.max(active.until, until) };
}

/**
 * Soft-clip transfer curve used as the final safety stage after the compressor/limiter.
 * Input is pre-scaled by 1/2, so the curve covers signals up to ±2 (+6 dBFS); it is linear below 0.7 and
 * bends smoothly into a ceiling, so the output can never exceed `ceiling` (WaveShaper clamps beyond ±1 input).
 */
export function softClipCurve(n = 2048, ceiling = 0.98, knee = 0.7): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(n);
  const span = ceiling - knee;
  for (let i = 0; i < n; i++) {
    const x = ((i / (n - 1)) * 2 - 1) * 2;
    const ax = Math.abs(x);
    const y = ax <= knee ? ax : knee + span * Math.tanh((ax - knee) / span);
    curve[i] = Math.sign(x) * Math.min(y, ceiling);
  }
  return curve;
}
