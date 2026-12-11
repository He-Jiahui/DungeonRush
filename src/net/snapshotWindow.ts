import { batchPackets } from './wireMessages';
export const SNAPSHOT_WINDOW_MS = 2000;
const snapshotMs = 1000 / 30;
interface QueuedFrame {
  tick: number;
  at: number;
  bytes: Uint8Array;
}
/** Retain already-encoded deltas: the room writer reuses live gameplay objects after each tick. */
export class SnapshotWindow {
  private queued: QueuedFrame[] = [];
  private flight: { tick: number; at: number }[] = [];
  private rtt = 0;
  private expired = false;
  constructor(
    private send: (packet: Uint8Array) => void,
    private congested: () => boolean,
    private reconnect: () => void,
  ) {}
  reset() {
    this.queued = [];
    this.flight = [];
    this.rtt = 0;
    this.expired = false;
  }
  push(tick: number, bytes: Uint8Array, full: boolean, now: number) {
    if (full) this.reset();
    if (this.expired) return;
    this.queued.push({ tick, bytes, at: now });
    this.flush(now);
  }
  receipt(tick: number, now: number) {
    const i = this.flight.findIndex((f) => f.tick === tick);
    if (i < 0) return;
    const elapsed = Math.max(0, now - this.flight[i].at);
    this.rtt = this.rtt ? this.rtt * 0.8 + elapsed * 0.2 : elapsed;
    this.flight.splice(0, i + 1);
    this.flush(now);
  }
  flush(now: number, terminal = false) {
    if (this.expired) return;
    // TCP owns frames already submitted. Only retained, unsent delta history can overflow.
    const oldest = this.queued[0]?.at ?? Infinity;
    if (
      !terminal &&
      (now - oldest > SNAPSHOT_WINDOW_MS || this.queued.length > Math.ceil(SNAPSHOT_WINDOW_MS / snapshotMs) + 1)
    ) {
      this.expired = true;
      this.queued = [];
      this.flight = [];
      this.reconnect();
      return;
    }
    const limit = Math.max(4, Math.min(40, Math.ceil(this.rtt / snapshotMs) + 3));
    while (this.queued.length) {
      if (!terminal && (this.congested() || this.flight.length >= limit)) return;
      // On a high-RTT link amortize one WS header across three adjacent samples. Never hold the opening baseline.
      if (
        !terminal &&
        this.flight.length &&
        this.rtt >= 140 &&
        this.queued.length < 3 &&
        now - this.queued[0].at < 75
      )
        return;
      const n = Math.min(this.queued.length, 8, terminal ? 8 : limit - this.flight.length);
      const frames = this.queued.splice(0, n);
      this.send(batchPackets(frames.map((f) => f.bytes)));
      this.flight.push(...frames.map((f) => ({ tick: f.tick, at: now })));
    }
  }
}
