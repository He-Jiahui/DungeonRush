import { MAX_SEAL_DEPTH } from '../core/sealDepth';
import { GEAR_SLOTS, type ClassKey, type Profile, type SpecIndex,type RoleSummary } from '../core/types';
import { sanitizeItem } from './profile';
import {specOf,validateLoadout} from '../core/specs';
import { canWear,gearForRole,growSetItem,INVENTORY_CAP } from './gear';
import { classFor,ranksFor, talentsValid, LEVEL_CAP } from './progression';
export function summaryFromProfile(p: Profile, cls: ClassKey, index:SpecIndex=p.roles[cls].spec??0):RoleSummary {
  const {level,xp}=p.roles[cls], spec=specOf({classKey:cls,spec:index});
  return {level,xp,talents:ranksFor(p,cls,index),gear:gearForRole(p,cls,spec.role),sealDepth:p.sealDepth};
}
export function seatBuild(p:Profile,cls:ClassKey,index:SpecIndex=p.roles[cls].spec??0) {
  // The LAN packet has a fixed loan limit. Keep the best candidates without
  // sorting or trimming the player's actual inventory.
  const bag = p.inventory.length > INVENTORY_CAP
    ? [...p.inventory].sort((a,b) => b.ilvl - a.ilvl).slice(0, INVENTORY_CAP)
    : p.inventory;
  return {bag,spec:index,loadout:p.roles[cls].specs?.[index]?.loadout??specOf({classKey:cls,spec:index}).defaultLoadout,summary:summaryFromProfile(p,cls,index)};
}
export const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const integer = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= lo && v <= hi;
export function readSummary(v: unknown, role: ClassKey,index:SpecIndex=0): RoleSummary | null {
  if (
    !object(v) ||
    (v.spec !== undefined && v.spec !== index) ||
    !integer(v.level, 1, LEVEL_CAP) ||
    !integer(v.xp, 0, 1e8) ||
    !integer(v.sealDepth, 1, MAX_SEAL_DEPTH) ||
    !object(v.gear) ||
    !object(v.talents)
  )
    return null;
  const talents: Record<string, number> = Object.create(null);
  for (const [id, rank] of Object.entries(v.talents)) {
    if (!integer(rank, 1, LEVEL_CAP)) return null;
    talents[id] = rank;
  }
  if (!talentsValid(classFor(role), talents, v.level)) return null;
  const gear = {} as RoleSummary['gear'];
  const seen = new Set<string>();
  for (const slot of GEAR_SLOTS) {
    const raw = v.gear[slot];
    if (raw === null) {
      gear[slot] = null;
      continue;
    }
    const item = sanitizeItem(raw);
    if (!item || item.slot !== slot || !canWear(item, role,specOf({classKey:role,spec:index}).role) || seen.has(item.uid)) return null;
    if (item.cls===role) growSetItem(item,v.level);
    gear[slot] = item;
    seen.add(item.uid);
  }
  if (v.loadout !== undefined && (!Array.isArray(v.loadout) || !validateLoadout(classFor(role),index,v.loadout).ok)) return null;
  return { ...(v.loadout ? {loadout:[...v.loadout]} : {}), level: v.level, xp: v.xp, sealDepth: v.sealDepth, talents, gear };
}
