import { pointInShape } from '../core/math';
import type { ResolvedShape, Settings, Vec2 } from '../core/types';
import type { VfxSignature } from '../data/sigForms';
/** The native pass shares the dungeon depth buffer. Ground warnings composite immediately afterward. */
export const SOURCE_SPELL_ORDER=2000;
export const LADDER = ['act', 'danger', 'self', 'party', 'objective', 'own', 'ally', 'ambient'] as const;
export type AttentionState = 'calm' | 'engaged' | 'hush';
const scalars = { calm: [1, 1, 1], engaged: [0.7, 0.75, 0.5], hush: [0.45, 0.5, 0.25] };
export class Attention {
  state: AttentionState = 'calm';
  gain = 1;
  density = 1;
  motion = 1;
  private combat = 0;
  private urgent = 0;
  private elapsed = 0;
  private duration = 1;
  private start = [1, 1, 1];
  update(dt: number, combat: boolean, urgent: boolean) {
    this.combat = combat ? 2 : Math.max(0, this.combat - dt);
    this.urgent = urgent ? 0.8 : Math.max(0, this.urgent - dt);
    const next = this.urgent ? 'hush' : this.combat ? 'engaged' : 'calm';
    if (next !== this.state) {
      this.duration = next === 'hush' ? 0.2 : this.state === 'hush' ? 0.6 : next === 'calm' ? 1.5 : 0.4;
      this.start = [this.gain, this.density, this.motion];
      this.elapsed = 0;
      this.state = next;
    }
    const k = Math.min(1, (this.elapsed += dt) / this.duration),
      t = k * k * (3 - 2 * k),
      v = scalars[next];
    this.gain = this.start[0] + (v[0] - this.start[0]) * t;
    this.density = this.start[1] + (v[1] - this.start[1]) * t;
    this.motion = this.start[2] + (v[2] - this.start[2]) * t;
  }
}
export interface Hazard {
  shape: ResolvedShape;
  priority: 0 | 1;
}
export class ClarityGovernor {
  readonly attention = new Attention();
  readonly hazards: Hazard[] = [];
  private bursts: number[] = [];
  brightPixelShare = 0;
  get burstDecorative() {
    return this.bursts.length;
  }
  begin(t: number) {
    this.bursts = this.bursts.filter((end) => end > t);
    this.hazards.length = 0;
    this.brightPixelShare = 0;
  }
  burst(t: number, duration: number, quality: Settings['quality']) {
    this.bursts = this.bursts.filter((end) => end > t);
    if (this.bursts.length >= { low: 4, medium: 6, high: 8 }[quality]) return false;
    this.bursts.push(t + duration);
    return true;
  }
  overlap(p: Vec2, pad = 1) {
    let rank = 2;
    for (const h of this.hazards) if (h.priority < rank && pointInShape(h.shape, p, pad)) rank = h.priority;
    return rank;
  }
  signature(
    sig: VfxSignature,
    own: boolean,
    received: boolean,
    p: Vec2,
    r: number,
    distance: number,
    settings: Settings,
  ) {
    const priority = (received && ['ward', 'rise', 'mend'].includes(sig.form)) || sig.form === 'kick' ? 2 : own ? 5 : 6;
    const hazard = this.overlap(p, r + 1),
      ally = priority === 6,
      l = sig.loudness;
    let lod =
      priority === 2 || l === 3
        ? 0
        : ally
          ? distance > 22
            ? l < 2
              ? 3
              : 2
            : distance > 10
              ? l === 0
                ? 3
                : 2
              : 1
          : distance > 14
            ? 1
            : 0;
    if (priority >= 5) {
      if (settings.quality === 'low' || (ally && settings.fxDensity !== 'full' && this.attention.state === 'hush'))
        lod++;
      if (settings.fxDensity === 'essential') lod = Math.max(lod, 2);
      if (ally && hazard === 0) lod = 2;
      else if (ally && hazard === 1) lod++;
      if (!ally || l >= 2) lod = Math.min(2, lod);
      if (ally && l < 2 && this.overlap(p, r + 8) === 0) lod = 3;
    }
    const alpha =
      (ally
        ? (hazard === 0 ? 0.3 : hazard === 1 ? 0.45 : 1) * (this.attention.state === 'hush' ? 0.75 : 1)
        : priority === 5
          ? hazard === 0
            ? 0.5
            : hazard === 1
              ? 0.7
              : 1
          : 1) * (lod === 2 ? 0.6 : 1);
    return {
      priority,
      lod,
      alpha,
      fill: hazard === 0 ? 0 : hazard === 1 ? 0.5 : 1,
      rim: hazard === 0 ? 0.6 : 1,
      particles: lod >= 2 ? 0 : (ally ? 0.5 : 1) * (lod === 1 ? 0.5 : 1),
      peak: !settings.reduceFlash && hazard !== 0 && !ally,
    };
  }
  private get coverageLimit() {
    return this.attention.state === 'hush' ? 0.18 : this.attention.state === 'engaged' ? 0.25 : 1;
  }
  /** C7 claims only what remains after player and ally confirmation particles. */
  reserveAmbient(max: number) {
    const share = Math.max(0, Math.min(max, this.coverageLimit - this.brightPixelShare));
    this.brightPixelShare += share;
    return share;
  }
  /** Conservative sum of projected quad areas / lower 60% of viewport. No GPU readback. */
  admitCoverage(share: number) {
    const limit = this.coverageLimit;
    if (this.brightPixelShare + share > limit) return false;
    this.brightPixelShare += share;
    return true;
  }
}
export const AMBIENT_COUNTS: Record<string, readonly number[]> = {
  embers: [120, 260, 400],
  drips: [100, 220, 340],
  motes: [160, 340, 520],
  chaff: [160, 340, 520],
  drizzle: [110, 240, 360],
  petals: [140, 300, 460],
};
