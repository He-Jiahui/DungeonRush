/**
 * Voice gating (pure, time is injected). Two rules keep 30-enemy fights readable:
 *  - a per-preset minimum retrigger gap (the same sound cannot machine-gun), and
 *  - a global voice budget: as live voices or the recent start rate climb, low-priority sounds are dropped first.
 * Critical sounds (stingers, UI) are always admitted.
 */
import { PRI, type Priority } from './recipe';

export interface GateConfig {
  /** hard cap on simultaneously sounding voices (non-critical) */
  maxVoices: number;
  /** fraction of maxVoices above which LOW sounds are dropped */
  lowShare: number;
  /** fraction of maxVoices above which NORMAL sounds are dropped */
  normalShare: number;
  /** burst window in seconds and the number of starts inside it that counts as a burst */
  burstWindow: number;
  burstLimit: number;
}

export const DEFAULT_GATE: GateConfig = { maxVoices: 26, lowShare: 0.45, normalShare: 0.75, burstWindow: 0.12, burstLimit: 9 };

export type GateVerdict = 'ok' | 'gap' | 'budget' | 'burst';

export class VoiceGate {
  private readonly lastPlay = new Map<string, number>();
  /** end times of live voices */
  private ends: number[] = [];
  /** recent start times (ring trimmed on use) */
  private starts: number[] = [];

  constructor(readonly cfg: GateConfig = DEFAULT_GATE) {}

  /** number of voices still sounding at time now */
  live(now: number): number {
    this.prune(now);
    return this.ends.length;
  }

  check(key: string, gap: number, priority: Priority, now: number): GateVerdict {
    const last = this.lastPlay.get(key);
    if (last !== undefined && now - last < gap && now >= last) return 'gap';
    if (priority >= PRI.CRITICAL) return 'ok';
    this.prune(now);
    const live = this.ends.length;
    const { maxVoices, lowShare, normalShare, burstLimit } = this.cfg;
    if (live >= maxVoices) return 'budget';
    if (priority <= PRI.LOW && live >= maxVoices * lowShare) return 'budget';
    if (priority <= PRI.NORMAL && live >= maxVoices * normalShare) return 'budget';
    const burst = this.starts.length;
    if (priority <= PRI.LOW && burst >= Math.ceil(burstLimit * 0.6)) return 'burst';
    if (priority <= PRI.NORMAL && burst >= burstLimit) return 'burst';
    return 'ok';
  }

  /** check and, when admitted, record the voice. duration = seconds the voice will sound. */
  admit(key: string, gap: number, priority: Priority, now: number, duration: number): boolean {
    if (this.check(key, gap, priority, now) !== 'ok') return false;
    this.lastPlay.set(key, now);
    this.ends.push(now + (Number.isFinite(duration) && duration > 0 ? duration : 0.05));
    this.starts.push(now);
    return true;
  }

  reset(): void {
    this.lastPlay.clear();
    this.ends = [];
    this.starts = [];
  }

  private prune(now: number): void {
    if (this.ends.length) this.ends = this.ends.filter((t) => t > now);
    const from = now - this.cfg.burstWindow;
    if (this.starts.length && this.starts[0] <= from) this.starts = this.starts.filter((t) => t > from);
  }
}
