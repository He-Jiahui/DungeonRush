import {
  replicatedKeys,
  type DungeonLayout,
  type IGameSession,
  type ReplicatedEntity,
  type Projectile,
  type Zone,
  type RunState,
  type SimEvent,
  type RestoredCast,
} from '../core/types';
import { castHistory } from './castHistory';
import type { WireLayout } from './protocol';
import { TallyWriter, type TallyWire } from './tallyWire';
// Permanent statuses use Infinity. Preserve them across JSON without reserving a player-visible string.
export const stringify = (v: unknown) => JSON.stringify(v, (_k, x) => (x === Infinity ? { $infinity: 1 } : x));
export const parse = (s: string) =>
  s.includes('$infinity') || s.includes('\\u')
    ? JSON.parse(s, (_k, x) => (x?.$infinity === 1 ? Infinity : x))
    : JSON.parse(s);
export const wireLayout = (l: DungeonLayout): WireLayout => ({
  ...l,
  elevation: l.elevation && Array.from(l.elevation),
  solid: Array.from(l.solid),
  tiles: Array.from(l.tiles),
});
export type Rows<T> = { set: (Partial<T> & { id: number })[]; remove: number[] };
export interface Snapshot {
  tally?: TallyWire;
  full: boolean;
  tick: number;
  time: number;
  run: Partial<RunState>;
  entities: Rows<ReplicatedEntity>;
  clocks: [number, number[][]][];
  projectiles: Rows<Projectile>;
  zones: Rows<Zone>;
  doors: boolean[];
  retired: ReplicatedEntity[];
  events: SimEvent[];
  restoredCasts?: RestoredCast[];
}
type Cache = Map<string, unknown>;
const flatFields = new Set(['pos', 'vel', 'stats', 'meters', 'threat', 'loadout']);
function flatChanged(cache: Cache, key: string, value: Record<string, unknown>) {
  const prior = cache.get(key) as Record<string, unknown> | undefined;
  if (prior) {
    let equal = true;
    for (const k in value)
      if (value[k] !== prior[k] || !Object.hasOwn(prior, k)) {
        equal = false;
        break;
      }
    if (equal) {
      for (const k in prior)
        if (!Object.hasOwn(value, k)) {
          equal = false;
          break;
        }
      if (equal) return false;
    }
  }
  cache.set(key, { ...value });
  return true;
}
function changed(cache: Cache, key: string, value: unknown) {
  if (value && typeof value === 'object' && flatFields.has(key))
    return flatChanged(cache, key, value as Record<string, unknown>);
  const signature = value && typeof value === 'object' ? stringify(value) : value;
  if (cache.has(key) && cache.get(key) === signature) return false;
  cache.set(key, signature);
  return true;
}
class Table<T extends { id: number }> {
  private rows = new Map<number, Cache>();
  delta(
    rows: T[],
    keys?: readonly (keyof T)[],
    special?: (row: T, key: keyof T, cache: Cache) => boolean,
  ): Rows<T> {
    const absent = new Set(this.rows.keys());
    const set: Rows<T>['set'] = [];
    for (const row of rows) {
      absent.delete(row.id);
      let cache = this.rows.get(row.id);
      if (!cache) this.rows.set(row.id, (cache = new Map()));
      const patch: Partial<T> & { id: number } = { id: row.id } as Partial<T> & { id: number };
      let dirty = false;
      for (const k of keys ?? (Object.keys(row) as (keyof T)[])) {
        if (special?.(row, k, cache)) continue;
        if (changed(cache, String(k), row[k])) {
          patch[k] = row[k];
          dirty = true;
        }
      }
      if (dirty) set.push(patch);
    }
    for (const id of absent) this.rows.delete(id);
    return { set, remove: [...absent] };
  }
}
/** One writer per delivery baseline. A skipped consumer resumes with a full frame. */
export class Writer {
  private tallyWriter = new TallyWriter();
  private watching = false;
  private born = new Map<number, ReplicatedEntity>();
  constructor(private trackBirths = true) {}

  private ents = new Table<ReplicatedEntity>();
  private projectiles = new Table<Projectile>();
  private zones = new Table<Zone>();
  private state: Cache = new Map();
  snap(s: IGameSession, events: SimEvent[], force = false): Snapshot {
    if (this.trackBirths && !this.watching) {
      this.watching = true;
      s.world.onEvent((e) => {
        if (e.type === 'spawn') {
          const entity = s.world.getEntity(e.id);
          if (entity) this.born.set(e.id, entity);
        }
      });
    }
    const retired: ReplicatedEntity[] = [];
    for (const [id, actor] of this.born)
      if (!s.world.getEntity(id))
        retired.push(
          Object.fromEntries(replicatedKeys.map((k) => [k, actor[k]])) as unknown as ReplicatedEntity,
        );
    this.born.clear();
    const full = force || !this.state.size;
    const history = castHistory(s.world);
    if (full) {
      this.state.clear();
      this.ents = new Table();
      this.projectiles = new Table();
      this.zones = new Table();
    }
    const run: Partial<RunState> = {};
    for (const [key, v] of Object.entries(s.run))
      if (changed(this.state, key, v)) Object.assign(run, { [key]: v });
    const clocks: Snapshot['clocks'] = [];
    const entities = this.ents.delta(s.world.entities, replicatedKeys, (e, k, c) => {
      if (k !== 'abilities') return false;
      // Resolved definitions are immutable for the run. Only charge timers change per tick.
      const kit = c.get('@kit') as ReplicatedEntity['abilities'] | undefined;
      const priorDefs = c.get('@defs') as ReplicatedEntity['abilities'][number]['def'][] | undefined;
      const newKit =
        kit !== e.abilities ||
        !priorDefs ||
        priorDefs.length !== e.abilities.length ||
        e.abilities.some((a, i) => a.def !== priorDefs[i]);
      const prior = c.get('@clocks') as number[][] | undefined;
      const dirty =
        newKit ||
        !prior ||
        e.abilities.some(
          (a, i) => a.cooldownLeft !== prior[i][0] || a.charges !== prior[i][1] || a.lockout !== prior[i][2],
        );
      if (dirty) {
        const values = e.abilities.map((a) => [a.cooldownLeft, a.charges, a.lockout]);
        c.set('@clocks', values);
        if (!newKit) clocks.push([e.id, values]);
      }
      if (newKit) {
        c.set('@kit', e.abilities);
        c.set(
          '@defs',
          e.abilities.map((a) => a.def),
        );
        // The last clock-only patch may differ from the last full kit signature.
        c.delete('abilities');
        return false;
      }
      return true;
    });
    const tally = s.tally ? this.tallyWriter.snap(s.tally, s.world.tick, full) : undefined;
    return {
      full,
      ...(full ? { restoredCasts: history.at(s.world.time) } : {}),
      ...(tally ? { tally } : {}),
      retired,
      tick: s.world.tick,
      time: s.world.time,
      entities,
      clocks,
      run,
      projectiles: this.projectiles.delta(s.world.projectiles),
      zones: this.zones.delta(s.world.zones),
      doors: s.world.layout.doors.map((d) => d.open),
      events,
    };
  }
}
