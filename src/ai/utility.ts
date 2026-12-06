/**
 * Utility scoring: response curves, considerations with the compensation factor, and a selector with
 * commitment (inertia bonus + minimum commit time) so near-ties do not flip-flop every decision.
 * See .claude/skills/ai-behavior-trees-utility-ai (references/utility-ai-system.md).
 */

export const clamp01 = (x: number): number => (x > 0 ? (x < 1 ? x : 1) : 0);

/** Response curves. Inputs are clamped to 0..1, outputs are 0..1, NaN maps to 0. */
export const Curves = {
  /** normalise a raw fact: a → 0, b → 1 (inverted when a > b) */
  inverseLerp(x: number, a: number, b: number): number {
    if (!Number.isFinite(x)) return 0;
    if (a === b) return x >= b ? 1 : 0;
    return clamp01((x - a) / (b - a));
  },
  linear: (t: number): number => clamp01(t || 0),
  polynomial: (t: number, exponent: number): number => clamp01(Math.pow(clamp01(t || 0), exponent)),
  quadratic: (t: number): number => clamp01((t || 0) * (t || 0)),
  inverseQuadratic(t: number): number {
    const u = 1 - clamp01(t || 0);
    return clamp01(1 - u * u);
  },
  /** S-curve with steepness k crossing 0.5 at mid */
  sigmoid: (t: number, k = 8, mid = 0.5): number => clamp01(1 / (1 + Math.exp(-k * (clamp01(t || 0) - mid)))),
  smoothstep(t: number): number {
    const u = clamp01(t || 0);
    return u * u * (3 - 2 * u);
  },
  /**
   * Compensation for a product of `count` factors (Dave Mark): adds back part of what extra factors removed
   * so scores stay comparable across actions with different consideration counts. An exact 0 stays 0 (veto).
   */
  compensate(product: number, count: number): number {
    const p = clamp01(product);
    if (count <= 1) return p;
    const makeUp = (1 - p) * (1 - 1 / count);
    return clamp01(p + makeUp * p);
  },
};

/** One fact mapped through one curve to 0..1. Built once; holds no per-tick state. */
export interface Consideration<C> {
  readonly name: string;
  score(ctx: C): number;
}
export function consideration<C>(name: string, score: (ctx: C) => number): Consideration<C> {
  return { name, score: (ctx) => clamp01(score(ctx)) };
}

export class UtilityAction<C> {
  constructor(
    readonly name: string,
    readonly considerations: Consideration<C>[],
    readonly weight = 1,
  ) {}
  /** weight × compensated product of the considerations; 0 when any consideration vetoes */
  score(ctx: C): number {
    const n = this.considerations.length;
    if (n === 0) return this.weight;
    let product = 1;
    for (let i = 0; i < n && product > 0; i++) product *= this.considerations[i].score(ctx);
    const s = this.weight * Curves.compensate(product, n);
    return Number.isFinite(s) && s > 0 ? s : 0;
  }
}

export interface UtilitySelectorOpts {
  /** score bonus for the currently committed action (only when its raw score is positive) */
  inertia?: number;
  /** seconds a chosen action is kept unless it is vetoed or beaten by more than `overrideMargin` */
  minCommit?: number;
  overrideMargin?: number;
}

/**
 * Argmax with commitment. select() returns null when every action scores 0 (the caller must cope);
 * the last raw scores are kept in `scores` for debugging overlays.
 */
export class UtilitySelector<C> {
  readonly scores: number[];
  private current: UtilityAction<C> | null = null;
  private committedAt = -Infinity;
  private readonly inertia: number;
  private readonly minCommit: number;
  private readonly overrideMargin: number;

  constructor(readonly actions: UtilityAction<C>[], opts: UtilitySelectorOpts = {}) {
    this.scores = actions.map(() => 0);
    this.inertia = opts.inertia ?? 0.1;
    this.minCommit = opts.minCommit ?? 0.5;
    this.overrideMargin = opts.overrideMargin ?? 0.25;
  }

  get active(): UtilityAction<C> | null {
    return this.current;
  }

  select(ctx: C, now: number): UtilityAction<C> | null {
    let best: UtilityAction<C> | null = null;
    let bestScore = 0;
    let currentRaw = 0;
    let rawBest: UtilityAction<C> | null = null;
    let rawBestScore = 0;
    for (let i = 0; i < this.actions.length; i++) {
      const a = this.actions[i];
      const raw = a.score(ctx);
      this.scores[i] = raw;
      if (raw <= 0) continue;
      if (raw > rawBestScore) {
        rawBestScore = raw;
        rawBest = a;
      }
      const s = a === this.current ? raw + this.inertia : raw;
      if (a === this.current) currentRaw = raw;
      if (s > bestScore) {
        bestScore = s;
        best = a;
      }
    }
    // inside the commit window the current action is kept unless vetoed or clearly beaten
    if (this.current && currentRaw > 0 && now - this.committedAt < this.minCommit && rawBest && rawBestScore < currentRaw + this.overrideMargin) {
      best = this.current;
    }
    if (best !== this.current) {
      this.current = best;
      this.committedAt = now;
    }
    return best;
  }

  /** forget the committed action (e.g. when leaving combat) */
  clear(): void {
    this.current = null;
    this.committedAt = -Infinity;
  }
}

/**
 * Two-threshold latch for a scalar (e.g. "this ally needs healing" turns on above 0.25 missing hp and only
 * turns off below 0.08), so a value hovering near one threshold does not toggle every tick.
 */
export class Hysteresis {
  on = false;
  constructor(readonly onAbove: number, readonly offBelow: number) {}
  update(value: number): boolean {
    if (!Number.isFinite(value)) return this.on;
    if (this.on) {
      if (value < this.offBelow) this.on = false;
    } else if (value > this.onAbove) this.on = true;
    return this.on;
  }
}
