import { cell, ModeData, TallyStore } from '../tally/store';
import { MODES } from '../tally/types';
import type { TallyWire } from './tallyWire';

export class TallyMirror extends TallyStore {
  readonly marker = 'DR_HOST_TALLY_MIRROR_V4';
  private receivedAt = 0;
  stale(now: number) {
    return this.headers.length > 1 && this.headers.at(-1)?.end === null && now - this.receivedAt > 3000;
  }
  apply(w: TallyWire, at: number) {
    this.receivedAt = at;
    if (!w.full && w.revision <= this.revision) return;
    if (w.full) {
      this.data.clear();
      this.headers.length = 0;
      this.deaths.length = 0;
    }
    for (let i = this.headers.length - 1; i >= 0; i--)
      if (!w.ids.includes(this.headers[i].id)) {
        this.data.delete(this.headers[i].id);
        this.headers.splice(i, 1);
      }
    for (const h of w.headers) {
      const data = this.data.get(h.id);
      if (!data) this.addSpan({ ...h });
      else {
        Object.assign(data.header, h);
        if (!h.detail)
          for (const mode of data.modes.values()) {
            mode.sources.clear();
            mode.peers.clear();
          }
      }
    }
    for (const [id, time] of w.clocks ?? []) {
      const span = this.data.get(id);
      if (span) span.header.fightTime = time;
    }
    for (const [id, actor, m, cells] of w.groups) {
      const span = this.data.get(id);
      if (!span) continue;
      const data = cell(span.modes, MODES[m], () => new ModeData());
      for (const [cut, key, total = 0, count = 0, crits = 0, biggest = 0, aux1 = 0, aux2 = 0] of cells) {
        const row = { total, count, crits, biggest, aux1, aux2 };
        if (cut === 0) data.totals.set(actor, row);
        else if (span.header.detail) cell(cut === 1 ? data.sources : data.peers, actor, () => new Map()).set(key, row);
      }
    }
    for (const [id, actor, k, r] of w.counts) {
      const data = this.data.get(id);
      if (data) {
        if (k) data.kills.set(actor, k);
        if (r) data.revives.set(actor, r);
      }
    }
    for (const r of w.recaps) if (!this.deaths.some((d) => d.id === r.id)) this.deaths.push(r);
    this.revision = w.revision;
  }
}
