import { resolvePreset, validSkills } from './presets';
import { GEAR_SLOTS, type ClassKey, type Profile, type RoleSummary } from '../core/types';
import { sanitizeItem } from './profile';
import { canWear } from './gear';
import { classFor, talentsValid, LEVEL_CAP } from './progression';
export function summaryFromProfile(p: Profile, role: ClassKey): RoleSummary {
  const { level, xp, talents, gear } = p.roles[role];
  return { level, xp, talents, gear, sealDepth: p.sealDepth, loadout:resolvePreset(p,classFor(role)).skills };
}
export const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export const integer = (v: unknown, lo: number, hi: number): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= lo && v <= hi;
export function readSummary(v: unknown, role: ClassKey): RoleSummary | null {
  if (
    !object(v) ||
    !integer(v.level, 1, LEVEL_CAP) ||
    !integer(v.xp, 0, 1e8) ||
    !integer(v.sealDepth, 1, 999) ||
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
    if (!item || item.slot !== slot || !canWear(item, role) || seen.has(item.uid)) return null;
    gear[slot] = item;
    seen.add(item.uid);
  }
  if (v.loadout !== undefined && (!Array.isArray(v.loadout) || !validSkills(classFor(role),v.loadout))) return null;
  return { ...(v.loadout ? {loadout:[...v.loadout]} : {}), level: v.level, xp: v.xp, sealDepth: v.sealDepth, talents, gear };
}
