import {emptyFolio,readFolio} from './folio';
import {readPresets, presetKey, validSkills} from './presets';
import {specsFor,validateLoadout,specRole} from '../core/specs';
import {readBindSettings} from '../core/bindSettings';
/**
 * Profile persistence (save-systems pattern): JSON with an integer version, a migration chain, load-time validation
 * that repairs or drops bad fields, a backup of the last good save, and a corrupt-save fallback that never throws.
 *
 * Keys: PROFILE_KEY holds the live save, BACKUP_KEY the previous good one (copied before every overwrite),
 * UNREADABLE_KEY the raw text of a primary save that could not be loaded (corrupt or from a newer build),
 * so it is never silently destroyed.
 *
 * Classes (several per party seat) were added without a version bump, on purpose: the change is additive. `roles` keeps
 * its version-1 shape and the founding classes keep their role-name keys; later classes add keys, and `lastClass` /
 * `companions` are new fields beside the version-1 `lastRole`. A version-1 save loads here with nothing lost and fresh
 * progress for the new classes.
 *
 * Going back is NOT lossless and is not supported: an older (version-1) build still opens a save written here (it would
 * refuse a higher version and start a fresh profile), but it drops what it does not know — the progress and equipped
 * gear of the newer classes, their perks on any item, and the class and companion picks — and saving from that build
 * makes the loss permanent. An unknown newer-build companion class is repaired to that seat's default on load;
 * saving from the older build persists the repair. Keep PROFILE_VERSION at 1 while changes stay additive in the forward direction.
 */
import type { ClassKey, Item, PartyMode, Profile, Rarity, Role, RoleProgress, Settings, StatKey } from '../core/types';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS, PARTY_SEATS, seatRole, isClassKey } from '../core/types';
import { resolveCompanion, SEAT_DEFAULTS } from '../core/party';
import { TUNING } from '../core/tuning';
import { hasClass } from '../core/registry';
import { RARITY, getItemBase, getPerk, makeItem, perkFitsBase, registerClassContent } from '../data';
import { canWear, refreshItemStats, starterGear } from './gear';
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

export const defaultTally = (): import('../core/types').TallyPreferences => ({show:true,roleView:true,slips:true,mode:'damage',view:'party',span:'fight'});
export function defaultSettings(): Settings {
  return {
    companionLead:'auto',enemySigns:'all',folioEntries:'found',
    bindMode: 'classic',
    masterVolume: 0.8,
    sfxVolume: 0.9,
    musicVolume: 0.6,
    shake: 1,
    reduceFlash: false,
    mouseSensitivity: 1,
    invertY: false,
    quality: 'high',
    showDamageNumbers: true,
    numberMode: 'mine',
    fxDensity: 'focus',
    reduceMotion: false,
    fov: TUNING.camera.fov,
    tally: defaultTally(),
  };
}

export function newRoleProgress(cls: ClassKey): RoleProgress {
  return { spec:0, level: 1, xp: 0, talents: {}, gear: starterGear(cls) };
}

// Additive v1 migration: retain the original three keys; missing DPS 2 and 3 get their own defaults.
export const defaultCompanions = (): Profile['companions'] => ({ ...SEAT_DEFAULTS });

/** a class the game can field right now: a known key whose kit is registered */
export function isPlayableClass(v: unknown): v is ClassKey {
  registerClassContent();
  return isClassKey(v) && hasClass(v);
}

export function newProfile(settings: Settings = defaultSettings()): Profile {
  return {
    version: PROFILE_VERSION, lanApplied:[], folio:emptyFolio(),
    shards: 0,
    roles: Object.fromEntries(CLASS_KEYS.map((k) => [k, newRoleProgress(k)])) as Record<ClassKey, RoleProgress>,
    inventory: [],
    bestDepth: {},
    skillPresets: {}, sortiePreset: {}, records: {}, timedClears: 0,
    sealDepth: TUNING.seal.defaultDepth,
    lastRole: 'dps',
    lastClass: 'dps',
    companions: defaultCompanions(), companionSpecs:{},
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

const isRarity = (v: unknown): v is Rarity => typeof v === 'string' && Object.hasOwn(RARITY, v);

/** rebuild an item from its identifying fields; derived fields (name, stats, perk text) come from current tables */
export function sanitizeItem(v: unknown): Item | null {
  if (!isObj(v) || typeof v.uid !== 'string' || v.uid.length === 0 || typeof v.baseId !== 'string' || !isRarity(v.rarity)) return null;
  const base = getItemBase(v.baseId);
  if (!base) return null;
  const rarity = v.rarity;
  const upgrade = int(v.upgrade, 0, 0, RARITY[rarity].upgradeCap);
  const ilvl = int(v.ilvl, 10, 1, 999);
  const secondaries: StatKey[] = [];
  if (Array.isArray(v.stats)) {
    for (const line of v.stats.slice(1)) {
      if (!isObj(line) || typeof line.stat !== 'string') continue;
      const key = (line.stat === 'critMult' ? 'critBonus' : line.stat) as StatKey;
      if (base.secondaries.includes(key) && !secondaries.includes(key)) {
        secondaries.push(key);
      }
    }
  }
  const perkId = isObj(v.perk) && typeof v.perk.id === 'string' ? v.perk.id : null;
  const perk = perkId ? getPerk(perkId) : undefined;
  const item = makeItem(v.uid, base, rarity, ilvl, secondaries.slice(0, RARITY[rarity].lines - 1), perk && perkFitsBase(perk, base) ? perk : undefined);
  item.upgrade = upgrade;
  refreshItemStats(item);
  return item;
}

function sanitizeRole(v: unknown, cls: ClassKey, seen: Set<string>): RoleProgress {
  const out = newRoleProgress(cls);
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
  // an unregistered class (a kit this build does not ship) keeps its ranks unchecked until a build that has it validates them
  out.talents = !hasClass(cls) || talentsValid(classFor(cls), talents, out.level) ? talents : {};
  if (isObj(v.gear)) {
    for (const slot of GEAR_SLOTS) {
      const raw = v.gear[slot];
      const item = raw === null ? null : sanitizeItem(raw);
      if (item && item.slot === slot && canWear(item, cls) && !seen.has(item.uid)) {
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
  if(hasClass(cls)) {
    const def=classFor(cls), specs=specsFor(def);
    out.spec=specs.find(s=>s.index===v.spec)?.index ?? 0;
    if(isObj(v.specs))for(const spec of specs) {
      const raw=v.specs[spec.index];if(!isObj(raw))continue;
      const ranks=isObj(raw.talents)?raw.talents:{};
      const talents=Object.fromEntries(Object.entries(ranks).filter((pair):pair is [string,number]=>typeof pair[1]==='number'));
      (out.specs ??= {})[spec.index]={...raw,loadout:Array.isArray(raw.loadout)&&validateLoadout(def,spec.index,raw.loadout).ok?[...raw.loadout]:[...spec.defaultLoadout],talents:spec.index===0?out.talents:talentsValid(def,talents,out.level)?talents:{}};
    }
    if(isObj(v.gearByRole))for(const role of new Set(specs.map(s=>s.role))) {
      const raw=v.gearByRole[role];if(role===CLASS_ROLE[cls]||!isObj(raw))continue;
      const gear:RoleProgress['gear']=starterGear(cls,role);
      for(const slot of GEAR_SLOTS){const it=sanitizeItem(raw[slot]);if(raw[slot]===null)gear[slot]=null;else if(it&&it.slot===slot&&canWear(it,cls,role)&&!seen.has(it.uid))gear[slot]=it;if(gear[slot])seen.add(gear[slot]!.uid);}
      (out.gearByRole ??= {})[role]=gear;
    }
  }
  const {spec: _spec, specs: _specs, gearByRole: _gear, ...extensions}=v;
  return {...extensions,...out};
}

function sanitizeSettings(v: unknown): Settings {
  const d = defaultSettings();
  if (!isObj(v)) return d;
  const tally = defaultTally(), stored = v.tally;
  if (isObj(stored)) {
    for (const k of ['show','roleView','slips'] as const) if (typeof stored[k]==='boolean') tally[k]=stored[k];
    if (stored.view==='party'||stored.view==='mine'||stored.view==='hidden') tally.view=stored.view;
    if (stored.span==='fight'||stored.span==='run') tally.span=stored.span;
    for (const mode of ['damage','healing','taken','interrupts','combos','deaths','cleanses'] as const) if (stored.mode===mode)tally.mode=mode;
  }
  return {
    ...readBindSettings(v),
    companionLead:v.companionLead==='follow'?'follow':'auto',enemySigns:v.enemySigns==='elite'||v.enemySigns==='off'?v.enemySigns:'all',folioEntries:v.folioEntries==='all'?'all':'found',
    tally,
    masterVolume: num(v.masterVolume, d.masterVolume, 0, 1),
    sfxVolume: num(v.sfxVolume, d.sfxVolume, 0, 1),
    musicVolume: num(v.musicVolume, d.musicVolume, 0, 1),
    shake: num(v.shake, d.shake, 0, 1),
    reduceFlash: typeof v.reduceFlash === 'boolean' ? v.reduceFlash : d.reduceFlash,
    mouseSensitivity: num(v.mouseSensitivity, d.mouseSensitivity, 0.1, 5),
    invertY: typeof v.invertY === 'boolean' ? v.invertY : d.invertY,
    quality: v.quality === 'low' || v.quality === 'medium' || v.quality === 'high' ? v.quality : d.quality,
    numberMode:v.showDamageNumbers===false?'off':v.numberMode==='all'||v.numberMode==='key'||v.numberMode==='off'?v.numberMode:'mine',
    fxDensity:v.fxDensity==='full'||v.fxDensity==='essential'?v.fxDensity:'focus',reduceMotion:v.reduceMotion===true,
    showDamageNumbers: typeof v.showDamageNumbers === 'boolean' ? v.showDamageNumbers : d.showDamageNumbers,
    fov: num(v.fov, d.fov, 40, 110),
  };
}

/** validate and repair a current-version save object into a well-formed Profile */
export function sanitizeProfile(d: Json): Profile {
  // item perks and talents are checked against the class tables, so every kit must be registered first
  registerClassContent();
  const seen = new Set<string>();
  const rolesIn = isObj(d.roles) ? d.roles : {};
  // every known class gets an entry (missing ones start fresh at level 1 with starter gear); unknown keys are dropped
  const roles = {} as Record<ClassKey, RoleProgress>;
  for (const cls of CLASS_KEYS) roles[cls] = sanitizeRole(rolesIn[cls], cls, seen);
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
  const records: Profile['records'] = {};
  if (isObj(d.records)) for (const [id, r] of Object.entries(d.records)) {
    if (!isObj(r) || typeof r.depth !== 'number' || r.depth < 1 || r.depth !== bestDepth[id] ||
      typeof r.upgrade !== 'number' || !Number.isInteger(r.upgrade) || r.upgrade < 0 || r.upgrade > 3 ||
      typeof r.finalTime !== 'number' || !Number.isFinite(r.finalTime) || r.finalTime < 0 || !isClassKey(r.classKey) ||
      (r.mode !== 'solo' && r.mode !== 'party' && r.mode !== 'lan') || typeof r.at !== 'string' ||
      !Number.isFinite(Date.parse(r.at)) || new Date(r.at).toISOString() !== r.at) continue;
    records[id] = {...(Number.isInteger(r.tokens) && Number(r.tokens)>=0 && Number(r.tokens)<=4 ? {tokens:Number(r.tokens)}:{}),depth:r.depth, upgrade:r.upgrade, finalTime:r.finalTime, classKey:r.classKey, mode:r.mode, at:r.at};
  }
  const lastMode: PartyMode = d.lastPartyMode === 'solo' ? 'solo' : 'party';
  // lastClass wins when it is playable; a version-1 save only has lastRole, which names that seat's founding class
  const lastClass: ClassKey = isPlayableClass(d.lastClass) ? d.lastClass : isRole(d.lastRole) ? d.lastRole : 'dps';
  const companions = defaultCompanions();
  const compIn = isObj(d.companions) ? d.companions : {};
  for (const seat of PARTY_SEATS) {
    const saved = compIn[seat];
    const legacyWrongSeat = (!isObj(d.companionSpecs) || d.companionSpecs[seat]===undefined) && isClassKey(saved) && CLASS_ROLE[saved] !== seatRole(seat);
    companions[seat] = resolveCompanion(seat, legacyWrongSeat ? undefined : saved);
  }
  const companionSpecs:NonNullable<Profile['companionSpecs']>={};
  if(isObj(d.companionSpecs))for(const seat of PARTY_SEATS){
    const specs=specsFor(classFor(companions[seat])).filter(s=>s.role===seatRole(seat)&&s.ai==='ready');
    const index=(specs.find(s=>s.index===(d.companionSpecs as Json)[seat]) ?? specs[0])?.index;
    if(index)companionSpecs[seat]=index;
  }
  // Older Sortie saves kept the selected skills only in the named preset.
  const presets = readPresets(d);
  for (const cls of CLASS_KEYS) for (const spec of specsFor(classFor(cls))) {
    const key = presetKey(classFor(cls),spec.index);
    const selected = presets.skillPresets[key]?.find(pr => pr.id === presets.sortiePreset[key]);
    if (!selected) continue;
    const progress = roles[cls];
    const skills = validSkills(classFor(cls),selected.skills,spec.index) ? selected.skills : spec.defaultLoadout;
    (progress.specs ??= {})[spec.index] = {talents: spec.index === 0 ? progress.talents : {}, ...progress.specs?.[spec.index], loadout:[...skills]};
  }
  return {
    ...d,folio:readFolio(d.folio),companionSpecs,version: PROFILE_VERSION,lanApplied:Array.isArray(d.lanApplied)?[...new Set(d.lanApplied.filter((x):x is string=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)))].slice(-32):[],
    shards: int(d.shards, 0, 0, 1e9),
    roles,
    inventory,
    bestDepth,
    ...presets, records, timedClears: int(d.timedClears, 0, 0, Number.MAX_SAFE_INTEGER),
    sealDepth: typeof d.sealDepth === 'number' && d.sealDepth <= 999 ? int(d.sealDepth, TUNING.seal.defaultDepth, TUNING.seal.defaultDepth) : TUNING.seal.defaultDepth,
    lastRole: specRole({classKey:lastClass,spec:roles[lastClass].spec ?? 0}),
    lastClass,
    companions,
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

