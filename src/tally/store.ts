import type { DeathRecap, Span, TallyMode, TallyRow, TallyView } from './types';

export const emptyRow = (): TallyRow => ({ total: 0, count: 0, crits: 0, biggest: 0, aux1: 0, aux2: 0 });
const empty = new Map<never, never>();
export function cell<K, V>(map: Map<K, V>, key: K, make: () => V): V {
  let value = map.get(key);
  if (value === undefined) {
    value = make();
    map.set(key, value);
  }
  return value;
}
export class ModeData {
  readonly totals = new Map<number, TallyRow>();
  readonly sources = new Map<number, Map<string, TallyRow>>();
  readonly peers = new Map<number, Map<string, TallyRow>>();
}
export class SpanData {
  readonly modes = new Map<TallyMode, ModeData>();
  readonly kills = new Map<number, number>();
  readonly revives = new Map<number, number>();
  constructor(readonly header: Span) {}
  credit(
    actor: number,
    mode: TallyMode,
    source: string,
    peer: string,
    total: number,
    crit: boolean,
    aux1: number,
    aux2: number,
  ): void {
    const data = cell(this.modes, mode, () => new ModeData());
    const update = (row: TallyRow) => {
      row.total += total;
      row.count++;
      if (crit) row.crits++;
      row.biggest = Math.max(row.biggest, total);
      row.aux1 += aux1;
      row.aux2 += aux2;
    };
    update(cell(data.totals, actor, emptyRow));
    update(
      cell(
        cell(data.sources, actor, () => new Map()),
        source,
        emptyRow,
      ),
    );
    update(
      cell(
        cell(data.peers, actor, () => new Map()),
        peer,
        emptyRow,
      ),
    );
  }
}
/** The simulation and its replica expose identical read-only queries. */
export class TallyStore implements TallyView {
  revision = 0;
  protected readonly data = new Map<number, SpanData>();
  protected readonly headers: Span[] = [];
  protected readonly deaths: DeathRecap[] = [];
  spans() {
    return this.headers as readonly Span[];
  }
  currentSpanId() {
    return this.headers.length > 1 ? this.headers[this.headers.length - 1].id : null;
  }
  recaps() {
    return this.deaths as readonly DeathRecap[];
  }
  totals(span: number, mode: TallyMode): ReadonlyMap<number, TallyRow> {
    return this.data.get(span)?.modes.get(mode)?.totals ?? empty;
  }
  bySource(span: number, mode: TallyMode, actor: number): ReadonlyMap<string, TallyRow> {
    return this.data.get(span)?.modes.get(mode)?.sources.get(actor) ?? empty;
  }
  byPeer(span: number, mode: TallyMode, actor: number): ReadonlyMap<string, TallyRow> {
    return this.data.get(span)?.modes.get(mode)?.peers.get(actor) ?? empty;
  }
  kills(span: number): ReadonlyMap<number, number> {
    return this.data.get(span)?.kills ?? empty;
  }
  revives(span: number): ReadonlyMap<number, number> {
    return this.data.get(span)?.revives ?? empty;
  }
  protected addSpan(header: Span) {
    const data = new SpanData(header);
    this.data.set(header.id, data);
    this.headers.push(header);
    return data;
  }
}
