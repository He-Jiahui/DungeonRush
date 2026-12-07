import { MODES, type DeathRecap, type Span, type TallyRow, type TallyView } from '../tally/types';

// Each cell carries absolute values; trailing zeros are implicit. Names are catalog ids.
export type WireCell = [cut: 0 | 1 | 2, key: string, ...values: number[]];
export type WireGroup = [span: number, actor: number, mode: number, cells: WireCell[]];
export interface TallyWire {
  full: boolean;
  revision: number;
  ids: number[];
  headers: Span[];
  groups: WireGroup[];
  clocks?: [span: number, fightTime: number][];
  counts: [span: number, actor: number, kills: number, revives: number][];
  recaps: DeathRecap[];
}
const pack = (r: TallyRow) => {
  const a = [r.total, r.count, r.crits, r.biggest, r.aux1, r.aux2];
  while (a.length && a[a.length - 1] === 0) a.pop();
  return a;
};

/** One baseline per snapshot writer, independent of every late joiner's full frame. */
export class TallyWriter {
  private lastTick = -Infinity;
  private revision = -1;
  private boundary = '';
  private recapId = 0;
  private cache = new Map<number, Map<string, string>>();
  snap(view: TallyView, tick: number, full: boolean): TallyWire | undefined {
    const spans = view.spans(),
      last = spans.at(-1),
      recaps = view.recaps();
    const boundary = [last?.id, last?.kind, last?.end, recaps.length, spans[0]?.end].join(':');
    if (!full && (this.revision === view.revision || (boundary === this.boundary && tick - this.lastTick < 30))) return;
    this.lastTick = tick;
    this.revision = view.revision;
    this.boundary = boundary;
    if (full) {
      this.cache.clear();
      this.recapId = 0;
    }
    const wire: TallyWire = {
      full,
      revision: view.revision,
      ids: spans.map((s) => s.id),
      headers: [],
      groups: [],
      counts: [],
      recaps: [],
    };
    for (const id of this.cache.keys()) if (!wire.ids.includes(id)) this.cache.delete(id);
    for (const span of spans) {
      let cache = this.cache.get(span.id);
      if (!cache) this.cache.set(span.id, (cache = new Map()));
      const { fightTime, ...metadata } = span;
      const header = JSON.stringify(metadata),
        changed = cache.get('@') !== header;
      if (!changed && span.end !== null) continue;
      if (changed) {
        wire.headers.push({ ...span });
        cache.set('@', header);
      } else if (cache.get('@clock') !== String(fightTime)) (wire.clocks ??= []).push([span.id, fightTime]);
      cache.set('@clock', String(fightTime));
      for (const [index, mode] of MODES.entries())
        for (const [actor, r] of view.totals(span.id, mode)) {
          const cells: WireCell[] = [];
          const emit = (cut: 0 | 1 | 2, key: string, row: TallyRow) => {
            const values = pack(row),
              sig = values.join(','),
              id = actor + '/' + index + '/' + cut + '/' + key;
            if (cache!.get(id) === sig) return;
            cache!.set(id, sig);
            cells.push([cut, key, ...values]);
          };
          emit(0, '', r);
          if (span.detail) {
            for (const [k, v] of view.bySource(span.id, mode, actor)) emit(1, k, v);
            for (const [k, v] of view.byPeer(span.id, mode, actor)) emit(2, k, v);
          }
          if (cells.length) wire.groups.push([span.id, actor, index, cells]);
        }
      const kills = view.kills(span.id),
        revives = view.revives(span.id);
      for (const actor of new Set([...kills.keys(), ...revives.keys()])) {
        const k = kills.get(actor) ?? 0,
          r = revives.get(actor) ?? 0,
          key = 'c:' + actor,
          sig = k + ',' + r;
        if (cache.get(key) !== sig) {
          cache.set(key, sig);
          wire.counts.push([span.id, actor, k, r]);
        }
      }
    }
    for (const recap of recaps)
      if (recap.id > this.recapId) {
        wire.recaps.push(recap);
        this.recapId = recap.id;
      }
    return wire;
  }
}
