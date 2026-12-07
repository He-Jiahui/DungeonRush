/**
 * Profile persistence (save-systems pattern): JSON with an integer version, a migration chain, load-time validation
 * that repairs or drops bad fields, a backup of the last good save, and a corrupt-save fallback that never throws.
 *
 * Keys: PROFILE_KEY holds the live save, BACKUP_KEY the previous good one (copied before every overwrite),
 * UNREADABLE_KEY the raw text of a primary save that could not be loaded (corrupt or from a newer build),
 * so it is never silently destroyed.
 */
import type { ClassKey, Item, PartyMode, Profile, Rarity, Role, RoleProgress, Settings, StatKey } from '../core/types';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS } from '../core/types';
import { TUNING } from '../core/tuning';
import { RARITY, getItemBase, getPerk, makeItem } from '../data/items';
import { ROLES, canWear, refreshItemStats, starterGear } from './gear';
import { LEVEL_CAP, classFor, talentsValid, xpToNext } from './progression';
import { getStore } from './storage';

export const PROFILE_VERSION = 1;
export const PROFILE_KEY = 'dungeonrush.profile.v1';
export const BACKUP_KEY = PROFILE_KEY + '.bak';
export const UNREADABLE_KEY = PROFILE_KEY + '.unreadable';

type Json = Record<string, unknown>;

/**
 * Migration chain: MIGRATIONS[v] turns a version-v save into version v+1. Keep every step forever.
 * 0 → 1: saves written before the version stamp existed share the v1 field layout; validation fills anything missing.
 */
const MIGRATIONS: Record<number, (d: Json) => Json> = {
  0: (d) => ({ ...d }),
};

export function defaultSettings(): Settings {
  return {
    masterVolume: 0.8, sfxVolume: 0.9, musicVolume: 0.6, shake: 1, reduceFlash: false, mouseSensitivity: 1,
    invertY: false, quality: 'high', showDamageNumbers: true, fov: TUNING.camera.fov,
  };
}

export function newRoleProgress(role: Role): RoleProgress {
  return { level: 1, xp: 0, talents: {}, gear: starterGear(role) };
}

export function newProfile(settings: Settings = defaultSettings()): Profile {
  return {
    version: PROFILE_VERSION,
    shards: 0,
    roles: Object.fromEntries(CLASS_KEYS.map((k) => [k, newRoleProgress(CLASS_ROLE[k])])) as Record<ClassKey, RoleProgress>,
    inventory: [],
    bestDepth: {},
    sealDepth: 1,
    lastRole: 'dps',
    lastClass: 'dps',
    companions: { tank: 'tank', dps: 'dps', healer: 'healer' },
    lastDungeon: null,
    lastPartyMode: 'party',
    runsCompleted: 0,
    settings,
  };
}

// ───────── validation ─────────

const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown, fallback: number, lo = -Infinity, hi = Infinity): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
const int = (v: unknown, fallback: number, lo = -Infinity, hi = Infinity): number => Math.round(num(v, fallback, lo, hi));
const isRole = (v: unknown): v is Role => v === 'tank' || v === 'dps' || v === 'healer';
const isRarity = (v: unknown): v is Rarity => typeof v === 'string' && v in RARITY;

/** rebuild an item from its identifying fields; derived fields (name, stats, perk text) come from current tables */
function sanitizeItem(v: unknown): Item | null {
  if (!isObj(v) || typeof v.uid !== 'string' || v.uid.length === 0 || typeof v.baseId !== 'string' || !isRarity(v.rarity)) return null;
  const base = getItemBase(v.baseId);
  if (!base) return null;
  const rarity = v.rarity;
  const upgrade = int(v.upgrade, 0, 0, RARITY[rarity].upgradeCap);
  const ilvl = int(v.ilvl, 10, 1, 999);
  const secondaries: StatKey[] = [];
  if (Array.isArray(v.stats)) {
    for (const line of v.stats.slice(1)) {
      if (isObj(line) && typeof line.stat === 'string' && base.secondaries.includes(line.stat as StatKey) && !secondaries.includes(line.stat as StatKey)) {
        secondaries.push(line.stat as StatKey);
      }
    }
  }
  const perkId = isObj(v.perk) && typeof v.perk.id === 'string' ? v.perk.id : null;
  const perk = perkId ? getPerk(perkId) : undefined;
  const item = makeItem(v.uid, base, rarity, ilvl, secondaries.slice(0, RARITY[rarity].lines - 1), perk && (perk.role === undefined || perk.role === base.role) ? perk : undefined);
  item.upgrade = upgrade;
  refreshItemStats(item);
  return item;
}

function sanitizeRole(v: unknown, role: Role, seen: Set<string>): RoleProgress {
  const out = newRoleProgress(role);
  if (!isObj(v)) return out;
  out.level = int(v.level, 1, 1, LEVEL_CAP);
  out.xp = out.level >= LEVEL_CAP ? 0 : int(v.xp, 0, 0, xpToNext(out.level) - 1);
  const talents: Record<string, number> = {};
  if (isObj(v.talents)) {
    for (const [id, rank] of Object.entries(v.talents)) {
      const r = int(rank, 0);
      if (r > 0) talents[id] = r;
    }
  }
  out.talents = talentsValid(classFor(role), talents, out.level) ? talents : {};
  if (isObj(v.gear)) {
    for (const slot of GEAR_SLOTS) {
      const raw = v.gear[slot];
      const item = raw === null ? null : sanitizeItem(raw);
      if (item && item.slot === slot && canWear(item, role) && !seen.has(item.uid)) {
        out.gear[slot] = item;
        seen.add(item.uid);
      } else if (raw === null) {
        out.gear[slot] = null;
      } else {
        // unreadable entry: fall back to the starter piece already in place
        seen.add(out.gear[slot]!.uid);
      }
    }
  }
  return out;
}

function sanitizeSettings(v: unknown): Settings {
  const d = defaultSettings();
  if (!isObj(v)) return d;
  return {
    masterVolume: num(v.masterVolume, d.masterVolume, 0, 1),
    sfxVolume: num(v.sfxVolume, d.sfxVolume, 0, 1),
    musicVolume: num(v.musicVolume, d.musicVolume, 0, 1),
    shake: num(v.shake, d.shake, 0, 1),
    reduceFlash: typeof v.reduceFlash === 'boolean' ? v.reduceFlash : d.reduceFlash,
    mouseSensitivity: num(v.mouseSensitivity, d.mouseSensitivity, 0.1, 5),
    invertY: typeof v.invertY === 'boolean' ? v.invertY : d.invertY,
    quality: v.quality === 'low' || v.quality === 'medium' || v.quality === 'high' ? v.quality : d.quality,
    showDamageNumbers: typeof v.showDamageNumbers === 'boolean' ? v.showDamageNumbers : d.showDamageNumbers,
    fov: num(v.fov, d.fov, 40, 110),
  };
}

/** validate and repair a current-version save object into a well-formed Profile */
export function sanitizeProfile(d: Json): Profile {
  const seen = new Set<string>();
  const rolesIn = isObj(d.roles) ? d.roles : {};
  // TODO(classes): the class plumbing pass replaces this with per-class sanitising of every registered class
  const roles = Object.fromEntries(CLASS_KEYS.map((k) => [k, newRoleProgress(CLASS_ROLE[k])])) as Record<ClassKey, RoleProgress>;
  for (const role of ROLES) roles[role] = sanitizeRole(rolesIn[role], role, seen);
  const inventory: Item[] = [];
  if (Array.isArray(d.inventory)) {
    for (const raw of d.inventory) {
      const item = sanitizeItem(raw);
      if (item && !seen.has(item.uid)) {
        seen.add(item.uid);
        inventory.push(item);
      }
    }
  }
  const bestDepth: Record<string, number> = {};
  if (isObj(d.bestDepth)) for (const [k, depth] of Object.entries(d.bestDepth)) bestDepth[k] = int(depth, 0, 0, 999);
  const lastMode: PartyMode = d.lastPartyMode === 'solo' ? 'solo' : 'party';
  return {
    version: PROFILE_VERSION,
    shards: int(d.shards, 0, 0, 1e9),
    roles,
    inventory,
    bestDepth,
    sealDepth: int(d.sealDepth, 1, 1, 999),
    lastRole: isRole(d.lastRole) ? d.lastRole : 'dps',
    lastClass: isRole(d.lastRole) ? d.lastRole : 'dps',
    companions: { tank: 'tank', dps: 'dps', healer: 'healer' },
    lastDungeon: typeof d.lastDungeon === 'string' ? d.lastDungeon : null,
    lastPartyMode: lastMode,
    runsCompleted: int(d.runsCompleted, 0, 0, 1e9),
    settings: sanitizeSettings(d.settings),
  };
}

export type ParseResult = { ok: true; profile: Profile } | { ok: false; reason: string };

/** parse, migrate and validate raw save text. Never throws. */
export function parseProfile(raw: string): ParseResult {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'unparseable JSON' };
  }
  if (!isObj(data)) return { ok: false, reason: 'not an object' };
  let v = data.version === undefined ? 0 : data.version;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0) return { ok: false, reason: 'bad version field' };
  if (v > PROFILE_VERSION) return { ok: false, reason: 'save is from a newer version (' + v + ')' };
  try {
    let d: Json = data;
    while (v < PROFILE_VERSION) {
      const step = MIGRATIONS[v];
      if (!step) return { ok: false, reason: 'no migration from version ' + v };
      d = step(d);
      v += 1;
      d.version = v;
    }
    return { ok: true, profile: sanitizeProfile(d) };
  } catch (err) {
    return { ok: false, reason: 'invalid save: ' + (err instanceof Error ? err.message : String(err)) };
  }
}

export function loadProfile(): Profile {
  try {
    const store = getStore();
    const primary = store.get(PROFILE_KEY);
    if (primary !== null) {
      const res = parseProfile(primary);
      if (res.ok) return res.profile;
      store.set(UNREADABLE_KEY, primary);
      console.warn('[meta] profile could not be loaded (' + res.reason + '); kept a copy under ' + UNREADABLE_KEY);
    }
    const backup = store.get(BACKUP_KEY);
    if (backup !== null) {
      const res = parseProfile(backup);
      if (res.ok) return res.profile;
    }
  } catch (err) {
    console.warn('[meta] profile storage unavailable:', err);
  }
  return newProfile();
}

export function saveProfile(p: Profile): void {
  try {
    const store = getStore();
    const current = store.get(PROFILE_KEY);
    if (current !== null && parseProfile(current).ok) store.set(BACKUP_KEY, current);
    store.set(PROFILE_KEY, JSON.stringify({ ...p, version: PROFILE_VERSION }));
  } catch (err) {
    console.warn('[meta] profile could not be saved:', err);
  }
}

/** wipe progress (settings are kept) and persist the fresh profile */
export function resetProfile(): Profile {
  const fresh = newProfile(loadProfile().settings);
  saveProfile(fresh);
  return fresh;
}

