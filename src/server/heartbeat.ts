/** A host that has not had a chance to send its probe cannot yet measure a missing reply. */
export class PeerHeartbeat {
  private firstProbe: number | null = null;
  constructor(private lastPong: number) {}

  acknowledge(now: number) {
    this.firstProbe = null;
    this.lastPong = now;
  }
  probe(now: number) {
    this.firstProbe ??= now;
  }
  expired(now: number) {
    return this.firstProbe !== null && now - this.lastPong >= 15000 && now - this.firstProbe >= 10000;
  }
}
