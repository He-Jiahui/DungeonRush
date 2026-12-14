import { Input, Output } from './wireBytes';
import type { ClientMessage, ServerMessage } from './protocol';
import type { Intent, Vec2 } from '../core/types';

// Stable tags; append new message and field names to keep older definitions decodable.
export const CONTROL = 0xd2,
  BATCH = 0xd3;
const types = [
  'hello',
  'welcome',
  'lobby',
  'error',
  'runStart',
  'complete',
  'status',
  'seatChanged',
  'left',
  'serverClosing',
  'sit',
  'swap',
  'answer',
  'ready',
  'stand',
  'aiClass',
  'aiPicks',
  'moveWaiting',
  'leader',
  'settings',
  'start',
  'leave',
  'abandon',
  'ack',
  'assist',
  'autoplay',
  'bots',
  'idle',
  'seenSnapshot',
  'receivedResult',
  'input',
  'syncProbe',
  'syncPong',
] as const;
const fields =
  'protocol contentHash catalogHash code name token snapshotReceipts compactSnapshots id buildId state runId options playerId seats layout assisted seat humans seed result specId role classKey spec loadout summary bag ready online waiting seal canMove reserved people fielded host leader phase counts level gear uid baseId slot grade upgrade lines attr q nameKey hp power targetId tick seq fatal baseLevel depth dungeonId picks specs prefill accept session seatName scene x z y uidKey elapsed deaths deathLimit bossName human wireVersion'.split(
    ' ',
  );
const fieldIds = new Map(fields.map((s, i) => [s, i + 1]));
const enum Tag {
  Null,
  False,
  True,
  UInt,
  SInt,
  Double,
  String,
  Array,
  Record,
  Octets,
}
function put(out: Output, v: unknown, transform?: (key: string, v: unknown) => unknown, key = '') {
  if (transform) v = transform(key, v);
  if (v == null) {
    out.u(Tag.Null);
    return;
  }
  if (typeof v === 'boolean') {
    out.u(v ? Tag.True : Tag.False);
    return;
  }
  if (typeof v === 'number') {
    if (Number.isSafeInteger(v) && Math.abs(v) < 2 ** 48) {
      out.u(v < 0 ? Tag.SInt : Tag.UInt);
      if (v < 0) out.signed(v);
      else out.u(v);
    } else {
      out.u(Tag.Double);
      out.double(v);
    }
    return;
  }
  if (typeof v === 'string') {
    out.u(Tag.String);
    out.str(v);
    return;
  }
  if (Array.isArray(v)) {
    const octets = v.length >= 32 && v.every((x) => Number.isInteger(x) && x >= 0 && x <= 255);
    out.u(octets ? Tag.Octets : Tag.Array);
    out.u(v.length);
    for (const item of v)
      if (octets) out.bytes.push(item);
      else put(out, item, transform);
    return;
  }
  if (typeof v !== 'object') throw Error('Invalid wire value');
  const entries = Object.entries(v).filter(([, x]) => x !== undefined);
  out.u(Tag.Record);
  out.u(entries.length);
  for (const [k, x] of entries) {
    const field = fieldIds.get(k) ?? 0;
    out.u(field);
    if (!field) out.str(k);
    put(out, x, transform, k);
  }
}
function get(input: Input, depth = 0): unknown {
  if (depth > 48) throw Error('Wire nesting limit');
  const tag = input.u();
  switch (tag) {
    case Tag.Null:
      return null;
    case Tag.True:
      return true;
    case Tag.False:
      return false;
    case Tag.UInt:
      return input.u();
    case Tag.SInt:
      return input.signed();
    case Tag.Double:
      return input.double();
    case Tag.String:
      return input.str();
  }
  const count = input.u();
  if (count > input.bytes.length - input.pos) throw Error('Invalid wire count');
  if (tag === Tag.Octets) {
    const i = input.pos;
    input.pos += count;
    return Array.from(input.bytes.subarray(i, input.pos));
  }
  if (tag === Tag.Array) {
    const a = [];
    for (let i = 0; i < count; i++) a.push(get(input, depth + 1));
    return a;
  }
  if (tag !== Tag.Record) throw Error('Unknown wire tag');
  const obj: Record<string, unknown> = Object.create(null);
  for (let j = 0; j < count; j++) {
    const id = input.u(),
      k = id ? fields[id - 1] : input.str();
    if (!k || ['__proto__', 'prototype', 'constructor'].includes(k) || Object.hasOwn(obj, k))
      throw Error('Invalid wire field');
    obj[k] = get(input, depth + 1);
  }
  return obj;
}
function vec(out: Output, p: Vec2, scale: number) {
  out.signed(Math.round(p.x * scale));
  out.signed(Math.round(p.z * scale));
}
const point = (i: Input, scale: number): Vec2 => ({ x: i.signed() / scale, z: i.signed() / scale });
function writeInput(o: Output, i: Intent) {
  const flags =
    Number(!!i.jump) +
    2 * Number(!!i.interact) +
    4 * Number(!!i.aimPoint) +
    8 * Number(!!i.cursorPoint) +
    16 * Number(i.targetId != null) +
    32 * Number(!!i.use.length) +
    64 * Number(!!i.placements?.length) + 128 * (i.held ?? 0) + 32768 * Number(i.facingYaw !== undefined);
  o.u(flags);
  vec(o, i.move, 1024);
  o.signed(Math.round(Math.atan2(Math.sin(i.aimYaw), Math.cos(i.aimYaw)) * 8192));
  if (i.facingYaw !== undefined) o.signed(Math.round(Math.atan2(Math.sin(i.facingYaw), Math.cos(i.facingYaw)) * 8192));
  if (i.aimPoint) vec(o, i.aimPoint, 128);
  if (i.cursorPoint) vec(o, i.cursorPoint, 128);
  if (i.targetId != null) o.u(i.targetId);
  if (i.use.length) {
    o.u(i.use.length);
    for (const id of i.use) o.str(id);
  }
  if (i.placements?.length) {
    o.u(i.placements.length);
    for (const p of i.placements) {
      o.str(p.abilityId);
      vec(o, p.point, 128);
    }
  }
}
function readInput(i: Input): Intent {
  const flags = i.u();
  if (flags > 65535) throw Error('Unknown input flags');
  const move = point(i, 1024),
    aimYaw = i.signed() / 8192,
    facingYaw = flags & 32768 ? i.signed() / 8192 : undefined,
    aimPoint = flags & 4 ? point(i, 128) : null,
    cursorPoint = flags & 8 ? point(i, 128) : undefined,
    targetId = flags & 16 ? i.u() : null;
  const use: string[] = [];
  if (flags & 32) {
    const n = i.u();
    if (n > 8) throw Error('Too many actions');
    for (let j = 0; j < n; j++) use.push(i.str());
  }
  const placements: NonNullable<Intent['placements']> = [];
  if (flags & 64) {
    const n = i.u();
    if (n > use.length) throw Error('Invalid placements');
    for (let j = 0; j < n; j++) placements.push({ abilityId: i.str(), point: point(i, 128) });
  }
  return {
    move,
    aimYaw,
    aimPoint,
    targetId,
    use,
    ...(cursorPoint ? { cursorPoint } : {}),
    ...(flags & 1 ? { jump: true } : {}),
    ...(facingYaw !== undefined ? { facingYaw } : {}),
    ...(flags & 0x7f80 ? { held: (flags >> 7) & 255 } : {}),
    ...(flags & 2 ? { interact: true } : {}),
    ...(placements.length ? { placements } : {}),
  };
}
export function encodeControl(
  m: ClientMessage | Exclude<ServerMessage, { type: 'snap' }>,
  transform?: (k: string, v: unknown) => unknown,
) {
  const o = new Output();
  o.bytes.push(CONTROL);
  const id = types.indexOf(m.type);
  if (id < 0) throw Error('Unknown message');
  o.u(id);
  if (m.type === 'input') {
    o.u(m.seq);
    writeInput(o, m.intent);
  } else if (m.type === 'idle') o.u(m.seq);
  else if (m.type === 'seenSnapshot' || m.type === 'syncPong') o.u(m.tick);
  else {
    const { type, ...rest } = m;
    put(o, rest, transform);
  }
  return Uint8Array.from(o.bytes);
}
export function decodeControl(bytes: Uint8Array): ClientMessage | Exclude<ServerMessage, { type: 'snap' }> {
  const i = new Input(bytes);
  if (i.view.getUint8(i.pos++) !== CONTROL) throw Error('Unknown control envelope');
  const type = types[i.u()];
  if (!type) throw Error('Unknown message');
  let fields: object;
  if (type === 'input') fields = { seq: i.u(), intent: readInput(i) };
  else if (type === 'idle') fields = { seq: i.u() };
  else if (type === 'seenSnapshot' || type === 'syncPong') fields = { tick: i.u() };
  else {
    const obj = get(i);
    if (!obj || Array.isArray(obj) || typeof obj !== 'object' || 'type' in obj)
      throw Error('Invalid control body');
    fields = obj;
  }
  if (i.pos !== bytes.length) throw Error('Trailing control data');
  return { ...fields, type } as ReturnType<typeof decodeControl>;
}
export function batchPackets(frames: Uint8Array[]) {
  if (frames.length === 1) return frames[0];
  const o = new Output();
  o.bytes.push(BATCH);
  o.u(frames.length);
  for (const f of frames) o.u(f.length);
  const result = new Uint8Array(o.bytes.length + frames.reduce((s, f) => s + f.length, 0));
  result.set(o.bytes);
  let pos = o.bytes.length;
  for (const f of frames) {
    result.set(f, pos);
    pos += f.length;
  }
  return result;
}
export function unbatch(bytes: Uint8Array) {
  if (bytes[0] !== BATCH) return [bytes];
  const i = new Input(bytes);
  i.pos++;
  const count = i.u();
  if (count < 1 || count > 64) throw Error('Invalid snapshot batch');
  const sizes = Array.from({ length: count }, () => i.u());
  if (sizes.some((n) => !n) || sizes.reduce((a, b) => a + b, i.pos) !== bytes.length)
    throw Error('Invalid snapshot lengths');
  return sizes.map((n) => {
    const start = i.pos;
    i.pos += n;
    return bytes.subarray(start, i.pos);
  });
}
