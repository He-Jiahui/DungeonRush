import { sealDepth } from '../core/sealDepth';
/**
 * Difficulty scaling: depth and party-size multipliers, the death limit, and the adaptive director that nudges wave
 * budgets and enemy attack cadence toward how the run is going. Everything is a pure function of sim state, so a run
 * stays deterministic.
 */
import { AUTHORED_PARTY, MAX_PARTY } from '../core/party';
import { clamp } from '../core/math';
import type { PartyMode } from '../core/types';
import { TUNING } from '../core/tuning';

/** wave budget multiplier in solo mode (packs keep their size; their hp/damage use the solo multipliers instead) */
export const SOLO_WAVE_SCALE = 0.6;

export interface BaseScaling {
  hpMult: number;
  dmgMult: number;
  partyScale: number;
}

/** Keep the opening two depths introductory, then increase pack and guardian budgets together. */
function deepThreat(depth: number): number { return Math.min(10, Math.max(0, depth - 2)); }
// Past ten, gear and health grow by level; exponential enemy growth would outrun both.
function depthBudget(depth: number, perDepth: number, perLateFloor: number): number {
  return perDepth ** Math.min(depth - 1, 9) * (1 + perLateFloor * Math.max(0, depth - 10));
}
export function baseScaling(depth: number, partyMode: PartyMode): BaseScaling {
  const d = sealDepth(depth);
  const solo = partyMode === 'solo';
  return {
    hpMult: (1 + .035 * deepThreat(d)) * depthBudget(d, TUNING.run.hpPerDepth, .055) * (solo ? TUNING.run.soloHpMult : TUNING.run.partyHpMult),
    dmgMult: (1 + .085 * deepThreat(d)) * depthBudget(d, TUNING.run.dmgPerDepth, .028) * (solo ? TUNING.run.soloDmgMult : 1),
    partyScale: solo ? SOLO_WAVE_SCALE : 1,
  };
}

/**
 * Hp multiplier for bosses and mini-bosses. Solo uses its own share: the Lone Vigil, the party-size scaling
 * of boss mechanics and the fewer adds already carry part of the load a party's numbers would.
 */
export function bossHpMult(depth: number, partyMode: PartyMode): number {
  const d = sealDepth(depth);
  return (1 + .035 * deepThreat(d)) * depthBudget(d, TUNING.run.hpPerDepth, .055) * (partyMode === 'solo' ? TUNING.run.soloBossHpMult : TUNING.run.partyBossHpMult);
}

/** the run fails when deaths exceed this */
export function deathLimitFor(depth: number, mode: PartyMode): number {
  const authored = depth >= 10 ? 5 : depth >= 5 ? 6 : 8;
  return mode === 'party' ? Math.round(authored * MAX_PARTY / AUTHORED_PARTY) : authored;
}

/** hp samples kept for the rolling average (one every SAMPLE_EVERY seconds of combat ≈ the last 20 s) */
const HP_SAMPLES = 40;
const SAMPLE_EVERY = 0.5;
/** deaths older than this stop counting against the party */
const DEATH_WINDOW = 90;
/** fastest the adaptive value may move, per second (full swing over ~25 s) */
const DRIFT_RATE = 0.016;

/**
 * Rolling performance score → adaptive value in [−range, +range]. Positive = the party is cruising (more enemies,
 * faster attacks); negative = the party is struggling. Inputs: recent deaths, average party hp fraction over the last
 * ~20 s of combat, and room clear speed against each room's expected time.
 */
export class AdaptiveDirector {
  constructor(private readonly mode: PartyMode) {}

  value = 0;
  private readonly hp = new Float64Array(HP_SAMPLES);
  private hpCount = 0;
  private hpHead = 0;
  private sampleTimer = 0;
  private readonly deaths: number[] = [];
  /** exponential average of log2(expected / actual) clear time, in [−1, 1] */
  private speed = 0;

  /** partyHpFrac: average hp fraction of the party while it is in combat, or null out of combat */
  update(dt: number, now: number, partyHpFrac: number | null): void {
    if (partyHpFrac !== null && Number.isFinite(partyHpFrac)) {
      this.sampleTimer -= dt;
      if (this.sampleTimer <= 0) {
        this.sampleTimer += SAMPLE_EVERY;
        this.hp[this.hpHead] = clamp(partyHpFrac, 0, 1);
        this.hpHead = (this.hpHead + 1) % HP_SAMPLES;
        this.hpCount = Math.min(HP_SAMPLES, this.hpCount + 1);
      }
    }
    while (this.deaths.length > 0 && now - this.deaths[0] > DEATH_WINDOW) this.deaths.shift();
    const range = Math.max(0, TUNING.run.adaptiveRange);
    const target = this.score() * range;
    const step = DRIFT_RATE * dt;
    this.value = clamp(this.value + clamp(target - this.value, -step, step), -range, range);
  }

  recordDeath(now: number): void {
    this.deaths.push(now);
  }

  recordClear(expected: number, actual: number): void {
    if (!(expected > 0) || !(actual > 0)) return;
    const r = clamp(Math.log2(expected / actual), -1, 1);
    this.speed = this.speed * 0.5 + r * 0.5;
  }

  /** performance in [−1, 1] */
  score(): number {
    let hpTerm = 0;
    if (this.hpCount > 0) {
      let sum = 0;
      for (let i = 0; i < this.hpCount; i++) sum += this.hp[i];
      hpTerm = clamp((sum / this.hpCount - 0.6) / 0.3, -1, 1);
    }
    const deathWeight = this.mode === 'party' ? 0.3 * AUTHORED_PARTY / MAX_PARTY : 0.3;
    return clamp(0.55 * hpTerm + 0.35 * this.speed - deathWeight * this.deaths.length, -1, 1);
  }
}
