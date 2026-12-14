import { MAX_SEAL_DEPTH } from '../core/sealDepth';
import { areaSkill } from '../core/groundCast';
import { sanitizeItem } from '../meta/profile';
import { INVENTORY_CAP } from '../meta/gear';
import type { Item,RoleSummary } from '../core/types';
import type { Entity, Intent, IWorld, PartySeat, Vec2 } from '../core/types';
import { integer, object, readSummary } from '../meta/summary';
import type { ClientMessage } from './protocol';
import { EQUIPPED_SLOTS, PARTY_SEATS, seatRole, isClassKey } from '../core/types';
import {specsFor,validateLoadout} from '../core/specs';
import {getClass, hasClass } from '../core/registry';
const seat = (x: unknown): x is PartySeat => PARTY_SEATS.includes(x as PartySeat);
const index = (x:unknown):x is 0|1|2=>x===0||x===1||x===2;
function wireBuild(v: Record<string, unknown>, seat: PartySeat) {
  const {classKey, spec, loadout} = v;
  if (!isClassKey(classKey) || !hasClass(classKey) || !index(spec) || !Array.isArray(loadout)) return null;
  const cls = getClass(classKey);
  const selected = specsFor(cls).find(s => s.index === spec);
  if (selected?.role !== seatRole(seat) || !validateLoadout(cls, spec, loadout).ok) return null;
  const summary = readSummary(v.summary, classKey, spec);
  if (!summary || summary.loadout?.some((id,i) => id !== loadout[i])) return null;
  const bag = readBag(v.bag, summary);
  if (!bag) return null;
  return {classKey, spec, loadout: [...loadout] as string[], summary, bag};
}
const text = (x: unknown, max: number): x is string => typeof x === 'string' && x.length <= max;
const finite = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const vec = (v: unknown): v is Vec2 => object(v) && finite(v.x) && finite(v.z);
const only = (v: Record<string, unknown>, ...keys: string[]) =>
  Object.keys(v).every((k) => k === 'type' || keys.includes(k));
function intent(v: unknown): v is Intent {
  return (
    object(v) &&
    only(v, 'move', 'aimPoint', 'aimYaw', 'facingYaw', 'cursorPoint', 'targetId', 'use','jump','interact','placements','held') && (v.interact===undefined||typeof v.interact==='boolean') && (v.jump===undefined||typeof v.jump==='boolean') &&
    (v.facingYaw === undefined || finite(v.facingYaw)) &&
    (v.held === undefined || integer(v.held, 0, 255)) &&
    (v.cursorPoint===undefined || vec(v.cursorPoint)) && vec(v.move) &&
    finite(v.aimYaw) &&
    (v.aimPoint === null || vec(v.aimPoint)) &&
    (v.targetId === null || integer(v.targetId, 0, 0x7fffffff)) &&
    Array.isArray(v.use) &&
    v.use.length <= 8 &&
    v.use.every((x) => text(x, 128)) &&
    (v.placements===undefined || (Array.isArray(v.placements) && v.placements.length<=v.use.length &&
      v.placements.every(p=>object(p) && only(p,'abilityId','point') && text(p.abilityId,128) && vec(p.point))))
  );
}
export function validatedIntent(v: unknown, p: Entity, world: IWorld): Intent | null {
  if (!intent(v) || v.use.some((id) => !Object.values(p.loadout).includes(id))) return null;
  const n = Math.max(1, Math.hypot(v.move.x, v.move.z));
  const pt = v.aimPoint;
  if (v.placements?.some(({abilityId,point}) => !v.use.includes(abilityId) ||
    !p.abilities.some(({def}) => def.id === abilityId &&
      EQUIPPED_SLOTS.some(slot => p.loadout[slot] === abilityId && areaSkill(def, slot))) ||
    Math.hypot(point.x-p.pos.x,point.z-p.pos.z)>48)) return null;
  return {
    move: { x: v.move.x / n, z: v.move.z / n },
    ...(v.cursorPoint&&Math.hypot(v.cursorPoint.x-p.pos.x,v.cursorPoint.z-p.pos.z)<=120?{cursorPoint:v.cursorPoint}:{}),
    aimYaw: Math.atan2(Math.sin(v.aimYaw), Math.cos(v.aimYaw)),
    ...(v.facingYaw !== undefined ? {facingYaw:Math.atan2(Math.sin(v.facingYaw), Math.cos(v.facingYaw))} : {}),
    aimPoint: pt && Math.hypot(pt.x - p.pos.x, pt.z - p.pos.z) <= 40 ? pt : null,
    targetId: v.targetId !== null && world.getEntity(v.targetId) ? v.targetId : null,
    use: v.use.slice(),
    ...(v.held ? { held: v.held } : {}),
    ...(v.placements?.length ? {placements:v.placements.map(p=>({...p,point:{...p.point}}))} : {}),
    ...(v.interact?{interact:true}:{}),
    ...(v.jump?{jump:true}:{}),
  };
}
function readBag(raw:unknown, summary:RoleSummary):Item[]|null {
  if (!Array.isArray(raw) || raw.length > INVENTORY_CAP) return null;
  const seen = new Set(Object.values(summary.gear).map(item => item?.uid));
  const bag:Item[] = [];
  for (const entry of raw) {
    const item = sanitizeItem(entry);
    if (!item) return null;
    if (!seen.has(item.uid)) { bag.push(item); seen.add(item.uid); }
  }
  return bag;
}
export function readMessage(v: unknown, swapSeat?: PartySeat): ClientMessage | null {
  if (!object(v)) return null;
  const stack: unknown[] = [v];
  while (stack.length) {
    const node = stack.pop();
    if (node && typeof node === 'object')
      for (const [key, child] of Object.entries(node)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') return null;
        if (child && typeof child === 'object') stack.push(child);
      }
  }
  const t = v.type;
  switch (t) {
    case 'hello':
      if (
        only(v, 'protocol', 'contentHash', 'catalogHash', 'code', 'name', 'token', 'snapshotReceipts','compactSnapshots') &&
        (v.compactSnapshots === undefined || v.compactSnapshots===1 || v.compactSnapshots===2) &&
        (v.snapshotReceipts === undefined || v.snapshotReceipts === true) &&
        integer(v.protocol, 0, 65535) &&
        text(v.contentHash, 128) &&
        text(v.catalogHash, 128) &&
        text(v.code, 16) &&
        text(v.name, 20) &&
        v.name.trim() &&
        !/[\p{Cc}\p{Cf}]/u.test(v.name) &&
        (v.token === undefined || text(v.token, 64))
      )
        return {
          type: t,
          protocol: v.protocol,
          contentHash: v.contentHash,
          catalogHash: v.catalogHash,
          code: v.code,
          name: v.name.trim(),
          token: v.token,
          ...(v.compactSnapshots===1||v.compactSnapshots===2?{compactSnapshots:v.compactSnapshots}:{}),
          ...(v.snapshotReceipts === true ? {snapshotReceipts:true} : {}),
        };
      break;
    case 'sit': case 'swap': {
      if(!seat(v.seat)||!only(v,'seat','classKey','spec','loadout','summary','bag'))break;
      const build=wireBuild(v,v.seat);
      if(build)return {type:t,seat:v.seat,...build};
      break;
    }
    case 'answer': {
      if(only(v,'accept')&&v.accept===false)return {type:t,accept:false};
      if(!swapSeat||v.accept!==true||!only(v,'accept','classKey','spec','loadout','summary','bag'))break;
      const build=wireBuild(v,swapSeat);
      if(build)return {type:t,accept:true,...build};
      break;
    }
    case 'aiClass':
      if(only(v,'classKey','seat','spec')&&seat(v.seat)&&isClassKey(v.classKey)&&index(v.spec))return {type:t,seat:v.seat,classKey:v.classKey,spec:v.spec};
      break;
    case 'aiPicks':
      if(only(v,'picks','prefill','specs')&&typeof v.prefill==='boolean'&&object(v.picks)&&object(v.specs)&&Object.entries(v.picks).every(([s,c])=>seat(s)&&text(c,64))&&Object.entries(v.specs).every(([s,i])=>seat(s)&&index(i)))return {type:t,picks:v.picks,prefill:v.prefill,specs:v.specs};
      break;
    case 'idle':
      if (only(v, 'seq') && integer(v.seq, 0, Number.MAX_SAFE_INTEGER)) return { type: t, seq: v.seq };
      break;
    case 'syncProbe':if(only(v))return {type:'syncProbe'};break;
    case 'seenSnapshot':
      if (only(v, 'tick') && integer(v.tick, 0, Number.MAX_SAFE_INTEGER)) return {type:t, tick:v.tick};
      break;
    case 'receivedResult':
      if (only(v, 'runId') && text(v.runId,64)) return {type:t, runId:v.runId};
      break;
    case 'input':
      if (only(v, 'seq', 'intent') && integer(v.seq, 0, Number.MAX_SAFE_INTEGER) && intent(v.intent))
        return { type: t, seq: v.seq, intent: v.intent };
      break;
    case 'settings':
      if (only(v, 'dungeonId', 'depth') && text(v.dungeonId, 64) && integer(v.depth, 1, MAX_SEAL_DEPTH))
        return { type: t, depth: v.depth, dungeonId: v.dungeonId };
      break;
    case 'moveWaiting':
    case 'leader':
      if (only(v, 'id') && integer(v.id, 1, Number.MAX_SAFE_INTEGER)) return { type: t, id: v.id };
      break;
    case 'ready':
      if (only(v, 'ready') && typeof v.ready === 'boolean') return { type: t, ready: v.ready };
      break;
    case 'stand':
    case 'start':
    case 'abandon':
    case 'leave':
    case 'ack':
    case 'assist':
    case 'autoplay':
    case 'bots':
      if (only(v)) return { type: t };
      break;
  }
  return null;
}
