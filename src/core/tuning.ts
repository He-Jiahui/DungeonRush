/**
 * Live-tunable feel / balance knobs. Defaults live here; public/tuning.json may override any leaf at boot
 * and window.__omGame.tuning.set(path, value) changes them at runtime (no reload).
 * Modules read TUNING.<section>.<knob> every time they need a value (do not cache at module load).
 */
import {bindGameplay} from '../objects/gameplayData';
export const TUNING = bindGameplay('rules','tuning',{
  seal: { defaultDepth: 6 },
  feel: {
    /** hit-stop seconds per tier (game time is scaled to hitStopScale while it runs) */
    hitStop: { none: 0, small: 0.027, medium: 0.05, large: 0.11 },
    hitStopKill: 0.09,
    hitStopBossKill: 0.3,
    hitStopPlayerHurt: 0.06,
    hitStopScale: 0.06,
    /** camera trauma added per tier (shake = trauma², decays in real time) */
    trauma: { none: 0, small: 0.12, medium: 0.32, large: 0.6 },
    traumaDecay: 1.6,
    traumaPlayerHurt: 0.45,
    /** hits further than this from the player shake less */
    feelFalloffDist: 24,
    damageNumberLife: 0.95,
    flashDecay: 6,
  },
  camera: {
    distance: 8.5,
    minDistance: 4,
    maxDistance: 14,
    height: 1.7,
    pitch: 0.42,
    minPitch: -0.15,
    maxPitch: 1.25,
    shoulder: 0.9,
    followRate: 12,
    fov: 62,
    bossDistanceMult: 1.22,
  },
  player: {
    jump:{airtime:.5,clearStart:.05,clearEnd:.45,cooldown:.35,buffer:.15,apex:1.1},
    /** degrees: soft-lock cone for auto-acquiring a target around the aim direction */
    softLockArc: 60,
    turnRate: 14,
    accel: 60,
    sprintMult: 1,
  },
  run: {
    /** seconds removed from the clock per party death */
    deathPenalty: 10,
    wipePenalty: 15,
    respawnDelay: 8,
    /** enemy scaling per depth */
    hpPerDepth: 1.2,
    dmgPerDepth: 1.13,
    /** Five-seat groups have two additional damage dealers; keep enemy hit strength unchanged. */
    partyHpMult: 1.65,
    partyBossHpMult: 1.95,
    /** enemy hp multiplier in solo mode (relative to authored values) */
    soloHpMult: 0.95,
    soloDmgMult: 0.7,
    /** boss and mini-boss hp multiplier in solo mode (replaces soloHpMult for them) */
    soloBossHpMult: 0.58,
    /** adaptive difficulty range (±) applied to spawn budgets and enemy aggression */
    adaptiveRange: 0.2,
  },
});
export type Tuning = typeof TUNING;

/** set a leaf by dotted path, e.g. setTuning('feel.hitStop.large', 0.14). Returns false for unknown paths. */
export function setTuning(path: string, value: number): boolean {
  const parts = path.split('.');
  let node: Record<string, unknown> = TUNING as unknown as Record<string, unknown>;
  for (let i = 0; i < parts.length - 1; i++) {
    const next = node[parts[i]];
    if (typeof next !== 'object' || next === null) return false;
    node = next as Record<string, unknown>;
  }
  const leaf = parts[parts.length - 1];
  if (typeof node[leaf] !== 'number' || !Number.isFinite(value)) return false;
  node[leaf] = value;
  return true;
}
export function getTuning(path: string): number | undefined {
  let node: unknown = TUNING;
  for (const part of path.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === 'number' ? node : undefined;
}
/** deep-merge numeric leaves from a parsed tuning.json */
export function applyTuning(patch: unknown, prefix = ''): void {
  if (typeof patch !== 'object' || patch === null) return;
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    const path = prefix ? prefix + '.' + k : k;
    if (typeof v === 'number') setTuning(path, v);
    else applyTuning(v, path);
  }
}
