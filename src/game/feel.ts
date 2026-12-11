/**
 * Hit-stop (game-feel skill, pattern 2): game time is scaled down for a short REAL-time window on impacts that
 * involve the player. One max-based timer makes overlapping hits safe — a second hit can only extend the freeze,
 * and time scale always returns to exactly 1. Whiffs, DoT ticks and companion-only hits never freeze the game.
 */
import { TUNING } from '../core/tuning';
import type { ISessionView, SimEvent } from '../core/types';

export class HitStop {
  private left = 0;

  trigger(seconds: number): void {
    if (seconds > this.left) this.left = Math.min(seconds, 0.35);
  }
  /** advance by real seconds; returns the time scale to apply to this frame's sim time */
  update(realDt: number): number {
    if (this.left <= 0) return 1;
    if (realDt <= 0) return TUNING.feel.hitStopScale;
    const held = Math.min(this.left, realDt);
    this.left -= held;
    return 1 - (held / realDt) * (1 - TUNING.feel.hitStopScale);
  }
  get active(): boolean {
    return this.left > 0;
  }
  /** real seconds of freeze still pending (always ≤ 0.35) */
  get remaining(): number {
    return this.left;
  }
  reset(): void {
    this.left = 0;
  }

  onEvents(events: readonly SimEvent[], session: Pick<ISessionView,'playerId'>): void {
    const playerId = session.playerId;
    const f = TUNING.feel;
    for (const ev of events) {
      if(ev.type==='presentationCue'&&ev.cue.type==='hitPause'&&ev.id===playerId)this.trigger(ev.cue.duration);
      if (ev.type === 'damage') {
        if (ev.dot || ev.pulseIndex!==undefined || !(ev.amount>0 || ev.absorbed>0)) continue;
        if (ev.targetId === playerId) this.trigger(f.hitStopPlayerHurt);
        else if (ev.srcId === playerId) {
          if(ev.primary!==false)this.trigger(f.hitStop[ev.feel]);
          if (ev.killed) this.trigger(f.hitStopKill);
        }
      } else if (ev.type === 'bossDefeated') {
        this.trigger(f.hitStopBossKill);
      } else if (ev.type === 'combo' && ev.srcId === playerId && ev.pulseIndex===undefined) {
        this.trigger(f.hitStop.large);
      }
    }
  }
}

/** The network clock belongs to the host; only presentation consumes the impact scale there. */
export function frameTimes(realDt: number, impactScale: number, network: boolean) {
  return { simulation: network ? 0 : realDt * impactScale, presentation: realDt * impactScale };
}
