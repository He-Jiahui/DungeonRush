import type { Intent } from '../core/types';

/** Continuous input is held by the authority. One-shot inputs must always be delivered. */
export class InputUpdates {
  private previous = '';
  private sentAt = -Infinity;

  shouldSend(intent: Intent, now: number): boolean {
    const signature = JSON.stringify(intent);
    if (
      !intent.use.length &&
      !intent.placements?.length &&
      !intent.jump &&
      !intent.interact &&
      signature === this.previous &&
      now - this.sentAt < 250
    )
      return false;
    this.previous = signature;
    this.sentAt = now;
    return true;
  }

  reset() {
    this.previous = '';
    this.sentAt = -Infinity;
  }
}
