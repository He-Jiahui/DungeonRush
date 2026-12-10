/** A host that has not had a chance to send its probe cannot yet measure a missing reply. */
export class PeerHeartbeat {
  private firstProbe: number | null = null;
  private loadingDeadline: number | null = null;
  constructor(private lastPong: number) {}

  acknowledge(now: number) {
    this.firstProbe = null;
    this.lastPong = now;
  }
  probe(now: number) {
    this.firstProbe ??= now;
  }
  resumePolling() {
    // The host's clock advanced during a missed probe cycle. Wait for a reply to a fresh ping.
    this.firstProbe = null;
  }
  /** Two cold clients on the same GPU can spend over 170 seconds inside the native map builder. */
  sceneStarted(now:number) {
    this.loadingDeadline=now+240_000;
  }
  receivedInput(now:number) {
    this.loadingDeadline=null;
    this.acknowledge(now);
  }
  expired(now: number) {
    if(this.loadingDeadline!==null && now<this.loadingDeadline) return false;
    return this.firstProbe !== null && now - this.lastPong >= 15000 && now - this.firstProbe >= 10000;
  }
}
