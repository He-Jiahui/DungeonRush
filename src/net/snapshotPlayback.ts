import type { ServerMessage } from './protocol';
type Frame = Extract<ServerMessage, { type: 'snap' }>;
/** Spread a recovered burst over a few paint intervals. Ordinary single frames have no added delay. */
export class SnapshotPlayback {
  private queue: Frame[] = [];
  private nextAt = 0;
  constructor(private deliver: (frames: Frame[]) => void) {}
  add(frames: Frame[], now: number) {
    this.queue.push(...frames);
    this.pump(now);
  }
  pump(now: number) {
    if (!this.queue.length || now < this.nextAt) return;
    // About six paint intervals to catch up, including queues that built during tab throttling.
    const n = Math.max(1, Math.ceil(this.queue.length / 6));
    this.deliver(this.queue.splice(0, n));
    this.nextAt = this.queue.length ? now + 1000 / 60 : now;
  }
  get pending() {
    return this.queue.length;
  }
  finish() {
    if (this.queue.length) this.deliver(this.queue.splice(0));
    this.nextAt = 0;
  }
}
