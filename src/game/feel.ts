import { TUNING } from '../core/tuning';
import type { ISessionView, SimEvent } from '../core/types';

/** Pair all presentation consumers at the draw boundary, even on a capped display. */
export class PresentationBatch {
  private pending: SimEvent[] = [];

  take(events: SimEvent[], due: boolean): SimEvent[] | undefined {
    if (due && !this.pending.length) return events;
    for (const event of events) this.pending.push(event);
    if (!due) return;
    const batch = this.pending;
    this.pending = [];
    return batch;
  }

  clear(): void { this.pending.length = 0; }
}

/** Animation input borrowed from settled damage; never synthesize this from predicted windup. */
export type ContactFeedback = Readonly<Pick<Extract<SimEvent, {type:'damage'}>,
  'srcId' | 'targetId' | 'incomingYaw' | 'feel' | 'crit' | 'killed' | 'simTime' | 'simTick' |
  'amount' | 'primary' | 'dot' | 'pulseIndex' | 'castId' | 'abilityId'>>;

export function reactionWeight(hit: ContactFeedback, resistant: boolean): number {
  if (hit.amount <= 0 || hit.dot || hit.pulseIndex !== undefined) return 0;
  const base = hit.feel === 'large' ? .94 : hit.feel === 'medium' ? .78 : .52;
  return (hit.killed ? 1.2 : base + (hit.crit ? .13 : 0)) * (resistant ? .35 : 1);
}

/** Only one transient per presented batch. A local direct hit wins over its field or cleave. */
export function strongestContact(events: readonly SimEvent[], playerId: number) {
  let selected: Extract<SimEvent,{type:'damage'}> | undefined;
  let score = 0;
  for (const ev of events) {
    if (ev.type !== 'damage' || ev.primary === false || ev.feel === 'none' ||
        (ev.srcId !== playerId && ev.targetId !== playerId)) continue;
    const weight = reactionWeight(ev,false);
    if (weight > score) { selected = ev; score = weight; }
  }
  return selected;
}

export function contactSeconds(hit: ContactFeedback, playerId: number): number {
  if (hit.amount <= 0 || hit.dot || hit.pulseIndex !== undefined || hit.primary === false) return 0;
  const f = TUNING.feel;
  if (hit.srcId !== playerId && hit.targetId !== playerId) return 0;
  const base = hit.targetId === playerId ? f.hitStopPlayerHurt : f.hitStop[hit.feel];
  const weight = Math.min(.075, base) + (hit.crit && base > 0 ? .01 : 0);
  return Math.min(.09, hit.killed ? Math.max(f.hitStopKill, weight) : weight);
}

/** Per actor, in displayed seconds. Hold the newly evaluated pose, not the one before impact. */
export class ContactHold {
  remaining = 0;
  private fresh = false;
  private refractory = 0;
  private authored = false;

  hit(hit: ContactFeedback, playerId: number, highlight = false, holdMs?: number): void {
    if (this.refractory > 0) return;
    const seconds = contactSeconds(hit, playerId);
    if (seconds <= 0) return;
    const duration = holdMs === undefined ? (highlight ? Math.max(.067,seconds) : seconds) : Math.min(.09,holdMs / 1000);
    if (duration > 0) this.arm(duration, false);
  }
  pause(seconds: number): void {
    if (seconds > 0) this.arm(Math.min(.35, seconds), true);
  }
  private arm(seconds: number, authored: boolean): void {
    this.remaining = seconds;
    this.fresh = true;
    this.authored = authored;
    this.refractory = seconds + .12;
  }
  clear(): void {
    this.remaining = this.refractory = 0;
  }
  holdFrame(dt: number, windup: boolean, dashing: boolean): boolean {
    this.refractory = Math.max(0, this.refractory - dt);
    if (dashing || (windup && !this.authored)) this.remaining = 0;
    if (this.remaining <= 0) return false;
    if (this.fresh) {
      this.fresh = false;
      return false;
    }
    this.remaining = Math.max(0, this.remaining - dt);
    return this.remaining > 0;
  }
}

/** Aggregate impact envelope retained for study tools and diagnostics, not a scene clock. */
export class HitStop {
  private left = 0;

  trigger(seconds: number): void {
    if (seconds > this.left) this.left = Math.min(seconds, 0.35);
  }
  /** Advance by real seconds and sample the legacy envelope across this frame. */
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
        this.trigger(contactSeconds(ev, playerId));
      } else if (ev.type === 'bossDefeated') {
        this.trigger(f.hitStopBossKill);
      } else if (ev.type === 'combo' && ev.srcId === playerId && ev.pulseIndex===undefined) {
        this.trigger(f.hitStop.large);
      }
    }
  }
}

/** Neither scene time nor solo time consumes the diagnostic envelope. LAN ticks belong to the host. */
export function frameTimes(realDt: number, _impactScale: number, network: boolean) {
  return { simulation: network ? 0 : realDt, presentation: realDt };
}
