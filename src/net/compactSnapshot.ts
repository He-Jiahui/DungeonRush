// Reliable, ordered snapshot stream. The first frame and every resync reset all dictionaries.
import type { Snapshot } from './replicate';
import type { ServerMessage } from './protocol';
type Packet = Extract<ServerMessage, { type: 'snap' }>;
type Value = null | boolean | number | string | Value[] | { [key: string]: Value };
const utf8 = new TextEncoder(),
  text = new TextDecoder();
// Unsigned LEB128 for sizes/IDs; signed differences use zigzag. Doubles are little endian.
class Output {
  bytes: number[] = [];
  u(n: number) {
    if (!Number.isSafeInteger(n) || n < 0) throw Error('Invalid snapshot integer');
    while (n >= 128) {
      this.bytes.push((n % 128) + 128);
      n = Math.floor(n / 128);
    }
    this.bytes.push(n);
  }
  signed(n: number) {
    this.u(n >= 0 ? n * 2 : -n * 2 - 1);
  }
  str(s: string) {
    const b = utf8.encode(s);
    this.u(b.length);
    for (const v of b) this.bytes.push(v);
  }
  double(n: number) {
    const d = new DataView(new ArrayBuffer(8));
    d.setFloat64(0, n, true);
    for (let i = 0; i < 8; i++) this.bytes.push(d.getUint8(i));
  }
}
class Input {
  pos = 0;
  view: DataView;
  constructor(readonly bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  u() {
    let n = 0,
      m = 1;
    for (let i = 0; i < 8; i++) {
      const b = this.view.getUint8(this.pos++);
      n += (b % 128) * m;
      if (b < 128 && Number.isSafeInteger(n)) return n;
      m *= 128;
    }
    throw Error('Invalid snapshot integer');
  }
  signed() {
    const n = this.u();
    return n % 2 ? -(n + 1) / 2 : n / 2;
  }
  str() {
    const size = this.u();
    if (size > this.bytes.length - this.pos) throw Error('Truncated snapshot');
    const start = this.pos;
    this.pos += size;
    return text.decode(this.bytes.subarray(start, this.pos));
  }
  double() {
    const n = this.view.getFloat64(this.pos, true);
    this.pos += 8;
    return n;
  }
}
// Lossless special values and dictionary references. A shape is an ordered list of key names.
const enum Op {
  Same,
  StepUp,
  StepDown,
  Zero,
  Null,
  False,
  True,
  Number,
  Integer,
  String,
  Array,
  Object,
  Delta,
  Linear,
  Undefined,
  Small = 16,
}
interface Cell {
  value?: Value;
  delta?: number;
  shape?: string;
  keys?: string[];
  children?: Cell[];
}
const step = 1 / 60;
function clock(v: number, dt: number, ticks: number) {
  for (let i = 0; i < ticks; i++) v += dt;
  return v;
}
function linear(c: Cell) {
  return (typeof c.value === 'number' ? c.value : 0) + (c.delta ?? 0);
}
function assign(c: Cell, value: Value | undefined) {
  c.delta = typeof c.value === 'number' && typeof value === 'number' ? value - c.value : undefined;
  c.value = value;
  return value;
}
/** Visual coordinates/rates tolerate 1/32 per axis and yaw 1/128 radian.
 * Simulation state, definitions, resources and timers take the exact number path. */
function precision(key: string) {
  return key === 'yaw' || key === 'aimYaw' || key === 'incomingYaw'
    ? 128
    : ['x', 'y', 'z'].includes(key)
      ? 32
      : 0;
}
class State {
  rows = new Map<string, Map<string, Cell>>();
  row(group: string, id: number) {
    const key = group + id;
    let cells = this.rows.get(key);
    if (!cells) {
      cells = new Map();
      this.rows.set(key, cells);
    }
    return cells;
  }
  forget(group: string, id: number) {
    this.rows.delete(group + id);
    if (group === 'entities') this.cells.delete('clocks' + id);
  }
  strings: string[] = [];
  ids = new Map<string, number>();
  cells = new Map<string, Cell>();
  last = -1;
  cell(path: string) {
    let c = this.cells.get(path);
    if (!c) {
      c = {};
      this.cells.set(path, c);
    }
    return c;
  }
  writeName(out: Output, s: string) {
    let id = this.ids.get(s);
    if (id === undefined) {
      id = this.strings.length;
      this.ids.set(s, id);
      this.strings.push(s);
      out.u(0);
      out.str(s);
    } else out.u(id + 1);
  }
  readName(input: Input) {
    const id = input.u();
    if (id) {
      if (id > this.strings.length) throw Error('Invalid snapshot dictionary');
      return this.strings[id - 1];
    }
    const s = input.str();
    this.strings.push(s);
    return s;
  }
  children(c: Cell, shape: string, length: number) {
    if (c.shape !== shape) {
      c.shape = shape;
      c.children = Array.from({ length }, () => ({}));
    }
    return c.children!;
  }
  write(out: Output, c: Cell, v: Value | undefined, key: string, ticks: number, spatial = false) {
    if (typeof v === 'number') {
      const scale = spatial ? precision(key) : 0;
      if (scale && v !== 0 && Number.isFinite(v)) {
        const epsilon = 1 / scale,
          prior = c.value;
        if (typeof prior === 'number' && Math.abs(v - prior) <= epsilon) v = prior;
        else if (typeof prior === 'number' && Math.abs(v - linear(c)) <= epsilon) v = linear(c);
        else v = Math.round(v * scale) / scale;
      }
      if (c.value === v) {
        out.u(Op.Same);
        assign(c, v);
        return;
      }
      if (v === 0) out.u(Op.Zero);
      else if (typeof c.value === 'number' && v === linear(c)) out.u(Op.Linear);
      else if (typeof c.value === 'number' && v === clock(c.value, step, ticks)) out.u(Op.StepUp);
      else if (typeof c.value === 'number' && v === clock(c.value, -step, ticks)) out.u(Op.StepDown);
      else if (
        scale &&
        Number.isSafeInteger(v * scale) &&
        Math.abs((v - Number(c.value ?? 0)) * scale) < 2 ** 31
      ) {
        out.u(Op.Delta);
        out.signed(Math.round((v - Number(c.value ?? 0)) * scale));
      } else if (Number.isSafeInteger(v) && v >= 0 && v < 96) out.u(Op.Small + v);
      else if (Number.isSafeInteger(v) && Math.abs(v) < 2 ** 40) {
        out.u(Op.Integer);
        out.signed(v);
      } else {
        out.u(Op.Number);
        out.double(v);
      }
      assign(c, v);
      return;
    }
    if (v === null || typeof v !== 'object') {
      if (c.value === v) out.u(Op.Same);
      else if (typeof v === 'string') {
        out.u(Op.String);
        this.writeName(out, v);
      } else out.u(v === null ? Op.Null : v === true ? Op.True : v === false ? Op.False : Op.Undefined);
      assign(c, v);
      return;
    }
    const isArray = Array.isArray(v),
      keys = isArray ? [] : Object.keys(v).filter((k) => Reflect.get(v, k) !== undefined),
      shape = Array.isArray(v) ? '#' + v.length : JSON.stringify(keys),
      n = Array.isArray(v) ? v.length : keys.length;
    const same = c.shape === shape;
    out.u(isArray ? Op.Array : Op.Object);
    if (same) out.u(0);
    else if (isArray) out.u(n + 1);
    else {
      out.u(1);
      this.writeName(out, shape);
    }
    const children = this.children(c, shape, n);
    for (let i = 0; i < n; i++) {
      const k = isArray ? '' : keys[i];
      this.write(out, children[i], Reflect.get(v, isArray ? i : k), k, ticks, spatial);
    }
    c.value = undefined;
  }
  read(input: Input, c: Cell, key: string, ticks: number): Value | undefined {
    const op = input.u();
    switch (op) {
      case Op.Same:
        return assign(c, c.value);
      case Op.Zero:
        return assign(c, 0);
      case Op.StepUp:
        return assign(c, clock(Number(c.value), step, ticks));
      case Op.StepDown:
        return assign(c, clock(Number(c.value), -step, ticks));
      case Op.Linear:
        return assign(c, linear(c));
      case Op.Delta:
        return assign(c, Number(c.value ?? 0) + input.signed() / precision(key));
      case Op.Number:
        return assign(c, input.double());
      case Op.Integer:
        return assign(c, input.signed());
      case Op.String:
        return assign(c, this.readName(input));
      case Op.True:
        return assign(c, true);
      case Op.False:
        return assign(c, false);
      case Op.Null:
        return assign(c, null);
      case Op.Undefined:
        return assign(c, undefined);
      case Op.Array:
      case Op.Object: {
        const a = op === Op.Array,
          marker = input.u();
        const shape = marker ? (a ? '#' + (marker - 1) : this.readName(input)) : c.shape;
        if (shape === undefined) throw Error('Missing snapshot shape');
        const keys: string[] = a ? [] : marker || !c.keys ? (c.keys = JSON.parse(shape)) : c.keys;
        const n = a ? Number(shape.slice(1)) : keys.length;
        if (n > 1000000) throw Error('Invalid snapshot shape');
        const children = this.children(c, shape, n),
          result = a ? ([] as Value[]) : Object.create(null);
        for (let i = 0; i < n; i++) {
          const k = a ? '' : keys[i];
          result[a ? i : k] = this.read(input, children[i], k, ticks);
        }
        c.value = undefined;
        return result;
      }
      default:
        if (op >= Op.Small && op < Op.Small + 96) return assign(c, op - Op.Small);
        throw Error('Invalid snapshot value');
    }
  }
}
// Wire order is fixed: flags, per-seat ack, tick, baseline tick, time, three entity
// tables, ability clocks, run, doors, retired actors, tally, restored casts, events.
// Array cells are tracked by index, object cells by ordered shape, rows by entity ID.
const groups = ['entities', 'projectiles', 'zones'] as const;
export class SnapshotEncoder {
  private state = new State();
  encode(m: Packet): Uint8Array<ArrayBufferLike> {
    const s = m.snap;
    if (s.full) this.state = new State();
    const st = this.state,
      out = new Output();
    const renew = st.strings.length > 8192;
    out.u((s.full ? 1 : 0) | (renew ? 2 : 0));
    if (renew) {
      st.strings = [];
      st.ids.clear();
    }
    out.signed(m.ack);
    out.u(s.tick);
    out.u(s.full ? 0 : st.last);
    const ticks = s.full ? 0 : s.tick - st.last;
    if (!s.full && (st.last < 0 || ticks <= 0 || ticks > 120)) throw Error('Missing snapshot baseline');
    const lastTime = Number(st.cell('time').value ?? 0),
      lastTick = st.last;
    st.last = s.tick;
    const put = (path: string, value: unknown, key = '', spatial = false) =>
      st.write(out, st.cell(path), value as Value, key, ticks, spatial);
    put('time', s.time);
    for (const group of groups) {
      const rows = s[group];
      out.u(rows.set.length);
      let prev = 0;
      for (const row of rows.set) {
        out.signed(row.id - prev);
        prev = row.id;
        const keys = Object.keys(row).filter(
          (k) => k !== 'id' && (!s.full || Reflect.get(row, k) !== undefined),
        );
        st.writeName(out, JSON.stringify(keys));
        const cells = st.row(group, row.id);
        for (const k of keys) {
          let c = cells.get(k);
          if (!c) {
            c = {};
            cells.set(k, c);
          }
          st.write(out, c, Reflect.get(row, k), k, ticks, ['pos', 'vel', 'yaw', 'action', 'shape'].includes(k));
        }
      }
      out.u(rows.remove.length);
      for (const id of rows.remove) {
        out.u(id);
        st.forget(group, id);
      }
    }
    out.u(s.clocks.length);
    let prev = 0;
    for (const [id, v] of s.clocks) {
      out.signed(id - prev);
      prev = id;
      put('clocks' + id, v);
    }
    put('run', s.run);
    put('doors', s.doors);
    put('retired', s.retired);
    put('tally', s.tally);
    if (s.full) put('restored', s.restoredCasts);
    out.u(s.events.length);
    for (const e of s.events) {
      st.writeName(out, e.type);
      const { type, simTick, simTime, ...fields } = e;
      if (
        simTick !== undefined &&
        !s.full &&
        simTick >= lastTick &&
        simTick <= s.tick &&
        clock(lastTime, step, simTick - lastTick) === simTime
      ) {
        out.u(1 + s.tick - simTick);
      } else {
        out.u(0);
        Object.assign(fields, { simTick, simTime });
      }
      put('event/' + type, fields, '', true);
    }
    return Uint8Array.from(out.bytes);
  }
}
export class SnapshotDecoder {
  private state = new State();
  decode(bytes: Uint8Array): Packet {
    const input = new Input(bytes),
      flags = input.u(),
      full = !!(flags & 1),
      ack = input.signed(),
      tick = input.u(),
      base = input.u();
    if (full) this.state = new State();
    const st = this.state,
      ticks = full ? 0 : tick - st.last;
    if (flags & 2) st.strings = [];
    if (!full && base !== st.last) throw Error('Snapshot baseline mismatch');
    if (!full && (st.last < 0 || ticks <= 0 || ticks > 120)) throw Error('Missing snapshot baseline');
    const lastTime = Number(st.cell('time').value ?? 0),
      lastTick = st.last;
    st.last = tick;
    const get = (path: string, key = '') => st.read(input, st.cell(path), key, ticks);
    const time = get('time');
    const s = { full, tick, time } as Snapshot;
    for (const group of groups) {
      const set = [];
      let id = 0;
      for (let n = input.u(); n > 0; n--) {
        id += input.signed();
        const keys: string[] = JSON.parse(st.readName(input));
        const row = Object.create(null);
        row.id = id;
        const cells = st.row(group, id);
        for (const k of keys) {
          let c = cells.get(k);
          if (!c) {
            c = {};
            cells.set(k, c);
          }
          row[k] = st.read(input, c, k, ticks);
        }
        set.push(row);
      }
      const remove = [];
      for (let n = input.u(); n > 0; n--) {
        const id = input.u();
        remove.push(id);
        st.forget(group, id);
      }
      s[group] = { set, remove };
    }
    s.clocks = [];
    let id = 0;
    for (let n = input.u(); n > 0; n--) {
      id += input.signed();
      s.clocks.push([id, get('clocks' + id) as number[][]]);
    }
    s.run = get('run') as Snapshot['run'];
    s.doors = get('doors') as boolean[];
    s.retired = get('retired') as unknown as Snapshot['retired'];
    const tally = get('tally') as Snapshot['tally'];
    if (tally) s.tally = tally;
    if (full) s.restoredCasts = get('restored') as Snapshot['restoredCasts'];
    s.events = [];
    for (let n = input.u(); n > 0; n--) {
      const type = st.readName(input);
      const stamp = input.u();
      const fields = get('event/' + type) as object;
      const simTick = tick - stamp + 1;
      s.events.push({
        ...fields,
        type,
        ...(stamp ? { simTick, simTime: clock(lastTime, step, simTick - lastTick) } : {}),
      } as Snapshot['events'][number]);
    }
    if (input.pos !== bytes.length) throw Error('Trailing snapshot bytes');
    return { type: 'snap', ack, snap: s };
  }
}

/** Room peers share a writer while consuming the same ordered sequence. A full frame
 * starts a new cohort; slow clients cannot advance another cohort's dictionary. */
interface Cohort {
  writer: SnapshotEncoder;
  last?: Snapshot;
  packet?: Uint8Array<ArrayBufferLike>;
}
const fullFrames = new WeakMap<Snapshot, Cohort>();
export class PeerSnapshotEncoder {
  private cohort?: Cohort;
  encode(message: Packet) {
    const { snap, ack } = message;
    if (snap.full) {
      this.cohort = fullFrames.get(snap);
      if (!this.cohort) {
        this.cohort = { writer: new SnapshotEncoder() };
        fullFrames.set(snap, this.cohort);
      }
    }
    const group = this.cohort;
    if (!group) throw Error('Compact session needs a full frame');
    if (group.last !== snap) {
      group.packet = group.writer.encode({ type: 'snap', snap, ack: 0 });
      group.last = snap;
    }
    const body = group.packet!;
    const header = new Output();
    header.u(body[0]);
    header.signed(ack);
    const result = new Uint8Array(header.bytes.length + body.length - 2);
    result.set(header.bytes);
    result.set(body.subarray(2), header.bytes.length);
    return result;
  }
}
