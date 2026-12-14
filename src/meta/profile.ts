import { MAX_REFINEMENT } from '../data/gear/attributes';
import { MAX_SEAL_DEPTH } from '../core/sealDepth';
import {emptyFolio,readFolio} from './folio';
import {powerName,setSpec} from './powerLoot';
import {itemRecord} from '../data/gear/record';
import {GRADE,LEGACY_GRADE,specialRange,type Grade} from '../data/gear/budget';
import {isAttribute,isAdvanced,type ItemLine} from '../data/gear/attributes';
import {advancedLimit,mainPool} from '../data/gear/lines';
import {SETS,SPECIALS} from '../data/gear/powers';
import {gradedItem} from '../data/items';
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
 * Version 2 migrates equipment while preserving additive spec and sortie fields. The storage key stays
 * stable so existing profiles are found. Older builds reject the newer version; the backup retains the
 * last good save under the same backup key as before.
 */
import type { ClassKey, Item, PartyMode, Profile, Rarity, Role, RoleProgress, Settings, StatKey } from '../core/types';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS, PARTY_SEATS, seatRole, isClassKey } from '../core/types';
import { resolveCompanion, SEAT_DEFAULTS } from '../core/party';
import { TUNING } from '../core/tuning';
import { hasClass } from '../core/registry';
import { RARITY, getItemBase, getPerk, makeItem, perkFitsBase, registerClassContent } from '../data';
import {getRolledItemBase} from '../data/items';
import { canWear, refreshItemStats, growClassSets, starterGear } from './gear';
import { LEVEL_CAP, classFor, talentsValid, xpToNext } from './progression';
import { getStore } from './storage';

export const PROFILE_VERSION = 2;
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
  1: (d) => {
    // Convert the original four slots and the bag, including off-role equipment. Missing new slots
    // are filled by sanitizeRole; an explicitly unequipped slot stays empty.
    const migrate = upgradeV1Item;
    const gear = (x:unknown) => isObj(x)?Object.fromEntries(Object.entries(x).map(([slot,item])=>[slot,migrate(item)])):x;
    const roles = isObj(d.roles)?Object.fromEntries(Object.entries(d.roles).map(([cls,r])=>[cls,isObj(r)?{...r,gear:gear(r.gear),
      gearByRole:isObj(r.gearByRole)?Object.fromEntries(Object.entries(r.gearByRole).map(([role,g])=>[role,gear(g)])):undefined}:r])):d.roles;
    return {...d,roles,inventory:Array.isArray(d.inventory)?d.inventory.map(migrate):[]};
  },
};

export const defaultTally = (): import('../core/types').TallyPreferences => ({show:true,roleView:true,slips:true,mode:'damage',view:'party',span:'fight'});
const WEB_RESOLUTION = .75;
export function defaultSettings(): Settings {
  return {
    companionLead:'auto',enemySigns:'all',folioEntries:'found',
    bindMode: 'numbers', areaTargeting: 'auto', cameraMode: 'auto',
    masterVolume: 0.8,
    sfxVolume: 0.9,
    musicVolume: 0.6,
    shake: .25,
    reduceFlash: false,
    controllerRumble: false,
    mouseSensitivity: 1,
    invertY: false,
    graphicsVersion: 1,
    quality: 'low',
    deviceQuality: false,
    frameRate: 'adaptive',
    resolutionScale: WEB_RESOLUTION,
    actorContour: 'soft',
    textureDetail: 'auto',
    dynamicShadows: 'auto',
    postEffects: 'auto',
    edgeAA: 'auto',
    showDamageNumbers: true,
    numberMode: 'mine',
    fxDensity: 'focus',
    reduceMotion: false,
    threatProximity: false,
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
  registerClassContent();
  return {
    version: PROFILE_VERSION, lanApplied:[], folio:emptyFolio(), pity:{orange:0,gold:0},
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

export function upgradeV1Item(v:unknown):unknown {
  if(!isObj(v)||!isRarity(v.rarity)||typeof v.baseId!=='string')return v;
  const upgrade=int(v.upgrade,0,0,RARITY[v.rarity].upgradeCap);
  return {...v,slot:getItemBase(v.baseId)?.slot,grade:LEGACY_GRADE[v.rarity],legacy:true,upgrade,dropIlvl:Math.max(1,int(v.ilvl,10,1,999)-2*upgrade)};
}
/** rebuild an item from its identifying fields; derived fields (name, stats, perk text) come from current tables */
export function sanitizeItem(v: unknown): Item | null {
  if (!isObj(v) || typeof v.uid !== 'string' || v.uid.length === 0 || typeof v.baseId !== 'string') return null;
  const base = getRolledItemBase(v.baseId);
  if (!base || typeof v.grade!=='string'||!Object.hasOwn(GRADE,v.grade)||v.slot!==base.slot)return null;
  const grade=v.grade as Grade, row=GRADE[grade];
  const validInt=(n:unknown,lo:number,hi:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=lo&&n<=hi;
  // Read both the historical combined budget and the independent base/grade format.
  if (v.baseLevel !== undefined && (!validInt(v.baseLevel,1,5050) || v.legacy || v.dropIlvl !== undefined)) return null;
  const dropLevel = typeof v.baseLevel === 'number' ? v.baseLevel + row.ilvlBonus : v.dropIlvl;
  if(!validInt(dropLevel,1,5050)||!validInt(v.upgrade,0,row.upgradeCap))return null;
  const upgrade=v.upgrade,ilvl=dropLevel+2*upgrade;
  if(!v.legacy){
    if(!Array.isArray(v.lines)||v.lines.length<row.min||v.lines.length>row.max)return null;
    const lines:ItemLine[]=[];
    for(const line of v.lines){
      if(!isObj(line)||typeof line.q!=='number'||!Number.isFinite(line.q)||line.q<.85||line.q>1.15||Math.abs(line.q*1000-Math.round(line.q*1000))>1e-8||typeof line.attr!=='string'||lines.some(l=>l.attr===line.attr))return null;
      if(line.rank!==undefined && (!validInt(line.rank,1,MAX_REFINEMENT) || !lines.length || line.attr==='kit'))return null;
      if(line.attr==='kit'){
        const perk=typeof line.perkId==='string'?getPerk(line.perkId):undefined;
        if(!perk||!row.perkChance||!lines.length||!perkFitsBase(perk,base))return null;
        lines.push({attr:'kit',q:line.q,perkId:perk.id});
      }else if(isAttribute(line.attr))lines.push({attr:line.attr,q:line.q,...(line.rank ? {rank:line.rank}: {})});else return null;
    }
    const main=lines[0];if(main.attr==='kit'||!mainPool(base.slot,base.role??'dps',grade).includes(main.attr)||lines.filter(l=>isAdvanced(l.attr)).length>advancedLimit(base.slot,grade))return null;
    const item=gradedItem(v.uid,base,grade,dropLevel,lines,upgrade);
    if(grade==='green'){
      const set=SETS.find(s=>s.id===v.setId);if(!set||!Object.hasOwn(set.pieces,base.slot)||!isClassKey(v.cls)||set.spec.split('.')[0]!==v.cls||!lines.some(l=>l.attr===set.setLine.attr))return null;
      if(base.role&&base.role!==setSpec(set).role)return null;
      item.setId=set.id;item.cls=v.cls;
    }else if(v.setId!==undefined||v.cls!==undefined)return null;
    const [min,max]=specialRange(grade,dropLevel);const specials=v.specials??[];
    if(!Array.isArray(specials)||specials.length<min||specials.length>max||specials.length+lines.length>7)return null;
    for(const sp of specials){
      if(!isObj(sp)||typeof sp.id!=='string'||typeof sp.roll!=='number'||!Number.isFinite(sp.roll)||sp.roll<0||sp.roll>1||
        !SPECIALS.some(s=>s.id===sp.id&&s.grades.some(g=>g===grade)&&(!s.slots||s.slots.includes(base.slot)))||item.specials?.some(s=>s.id===sp.id))return null;
      (item.specials??=[]).push({id:sp.id,roll:sp.roll});
    }
    item.name=powerName(item);return item;
  }
  const rarity=(Object.keys(LEGACY_GRADE) as Rarity[]).find(k=>LEGACY_GRADE[k]===grade);
  if (!rarity||v.legacy!==true||!['armor','weapon','charm','relic'].includes(base.slot)||v.specials!==undefined||v.setId!==undefined||v.cls!==undefined)return null;
  const secondaries: StatKey[] = [];
  const frozen=Array.isArray(v.lines)&&v.lines.length?v.lines.map(l=>isObj(l)?{stat:l.attr}:{}):v.stats;
  if (Array.isArray(frozen)) {
    for (const line of frozen.slice(1)) {
      if (!isObj(line) || typeof line.stat !== 'string') continue;
      const key = (line.stat === 'critMult' ? 'critBonus' : line.stat) as StatKey;
      if (base.secondaries.includes(key) && !secondaries.includes(key)) {
        secondaries.push(key);
      }
    }
  }
  const kit=Array.isArray(v.lines)?v.lines.find(l=>isObj(l)&&l.attr==='kit'):null;
  const perkId=kit&&typeof kit.perkId==='string'?kit.perkId:isObj(v.perk)&&typeof v.perk.id==='string'?v.perk.id:null;
  const perk = perkId ? getPerk(perkId) : undefined;
  const item = makeItem(v.uid, base, rarity, ilvl, secondaries.slice(0, RARITY[rarity].lines - 1), perk && perkFitsBase(perk, base) ? perk : undefined);
  item.upgrade = upgrade;item.dropIlvl=dropLevel;
  refreshItemStats(item);
  return item;
}

/** JSON repeats worn items in every saved loadout. Restore a single object for
 * every UID, checking both slot and eligibility against the first valid copy. */
function readGear(raw: unknown, cls: ClassKey, role: Role, seen: Map<string, Item>,
  gear: RoleProgress['gear'] = starterGear(cls, role)) {
  for (const slot of GEAR_SLOTS) {
    const value = isObj(raw) ? raw[slot] : undefined;
    if (value === null) {
      gear[slot] = null;
      continue;
    }
    const parsed = sanitizeItem(value);
    const item = parsed && parsed.slot === slot && canWear(parsed, cls, role) ? parsed : gear[slot]!;
    const original = seen.get(item.uid);
    if (original) {
      gear[slot] = original.baseId === item.baseId && original.slot === slot && canWear(original, cls, role)
        ? original : null;
    } else {
      gear[slot] = item;
      seen.set(item.uid, item);
    }
  }
  return gear;
}

function sanitizeRole(v: unknown, cls: ClassKey, seen: Map<string, Item>): RoleProgress {
  const out = newRoleProgress(cls);
  readGear(isObj(v) ? v.gear : undefined, cls, CLASS_ROLE[cls], seen, out.gear);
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
      (out.gearByRole ??= {})[role]=readGear(raw,cls,role,seen);
    }
  }
  const {spec: _spec, specs: _specs, gearByRole: _gear, ...extensions}=v;
  return {...extensions,...out};
}

function sanitizeSettings(v: unknown): Settings {
  const d = defaultSettings();
  if (!isObj(v)) return d;
  // Existing automatic profiles used the GPU recommendation at full resolution.
  // Apply the web defaults once, preserving manual presets and smaller scales.
  const oldAuto = v.graphicsVersion === undefined && v.deviceQuality === true;
  const tally = defaultTally(), stored = v.tally;
  if (isObj(stored)) {
    for (const k of ['show','roleView','slips'] as const) if (typeof stored[k]==='boolean') tally[k]=stored[k];
    if (stored.view==='party'||stored.view==='mine'||stored.view==='hidden') tally.view=stored.view;
    if (stored.span==='fight'||stored.span==='run') tally.span=stored.span;
    for (const mode of ['damage','healing','taken','interrupts','combos','deaths','cleanses'] as const) if (stored.mode===mode)tally.mode=mode;
  }
  return {
    ...readBindSettings(v),
    areaTargeting: v.areaTargeting === 'manual' ? 'manual' : 'auto',
    cameraMode: v.cameraMode === 'manual' || v.cameraMode === 'movement' || v.cameraMode === 'target' ? v.cameraMode : 'auto',
    companionLead:v.companionLead==='follow'?'follow':'auto',enemySigns:v.enemySigns==='elite'||v.enemySigns==='off'?v.enemySigns:'all',folioEntries:v.folioEntries==='all'?'all':'found',
    tally,
    masterVolume: num(v.masterVolume, d.masterVolume, 0, 1),
    sfxVolume: num(v.sfxVolume, d.sfxVolume, 0, 1),
    musicVolume: num(v.musicVolume, d.musicVolume, 0, 1),
    shake: num(v.shake, d.shake, 0, 1),
    threatProximity:v.threatProximity===true,
    reduceFlash: typeof v.reduceFlash === 'boolean' ? v.reduceFlash : d.reduceFlash,
    controllerRumble: v.controllerRumble === true,
    mouseSensitivity: num(v.mouseSensitivity, d.mouseSensitivity, 0.1, 5),
    invertY: typeof v.invertY === 'boolean' ? v.invertY : d.invertY,
    graphicsVersion: d.graphicsVersion,
    quality: !oldAuto && (v.quality === 'low' || v.quality === 'medium' || v.quality === 'high') ? v.quality : d.quality,
    deviceQuality: !oldAuto && v.deviceQuality === true,
    frameRate: v.frameRate === 30 || v.frameRate === 60 || v.frameRate === 90 || v.frameRate === 'display' ? v.frameRate : 'adaptive',
    resolutionScale: num(v.resolutionScale,WEB_RESOLUTION,.5,oldAuto ? WEB_RESOLUTION : 1),
    actorContour: v.actorContour==='off'||v.actorContour==='strong'?v.actorContour:'soft',
    textureDetail: v.textureDetail==='compact'||v.textureDetail==='full'?v.textureDetail:'auto',
    dynamicShadows: v.dynamicShadows==='on'||v.dynamicShadows==='off'?v.dynamicShadows:'auto',
    postEffects: v.postEffects==='on'||v.postEffects==='off'?v.postEffects:'auto',
    edgeAA: v.edgeAA==='fxaa'||v.edgeAA==='off'?v.edgeAA:'auto',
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
  const seen = new Map<string, Item>();
  const rolesIn = isObj(d.roles) ? d.roles : {};
  // every known class gets an entry (missing ones start fresh at level 1 with starter gear); unknown keys are dropped
  const roles = {} as Record<ClassKey, RoleProgress>;
  for (const cls of CLASS_KEYS) roles[cls] = sanitizeRole(rolesIn[cls], cls, seen);
  const inventory: Item[] = [];
  if (Array.isArray(d.inventory)) {
    for (const raw of d.inventory) {
      const item = sanitizeItem(raw);
      if (item && !seen.has(item.uid)) {
        seen.set(item.uid, item);
        inventory.push(item);
      }
    }
  }
  for (const cls of CLASS_KEYS) growClassSets({roles,inventory},cls);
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
    ...d,folio:readFolio(d.folio),pity:{orange:int(isObj(d.pity)?d.pity.orange:0,0,0,80),gold:int(isObj(d.pity)?d.pity.gold:0,0,0,80)},companionSpecs,version: PROFILE_VERSION,lanApplied:Array.isArray(d.lanApplied)?[...new Set(d.lanApplied.filter((x):x is string=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x)))].slice(-32):[],
    shards: int(d.shards, 0, 0, 1e9),
    roles,
    inventory,
    bestDepth,
    ...presets, records, timedClears: int(d.timedClears, 0, 0, Number.MAX_SAFE_INTEGER),
    sealDepth: typeof d.sealDepth === 'number' && d.sealDepth <= 999 ? int(d.sealDepth, TUNING.seal.defaultDepth, TUNING.seal.defaultDepth, MAX_SEAL_DEPTH) : TUNING.seal.defaultDepth,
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
    store.set(PROFILE_KEY, JSON.stringify({ ...p, version: PROFILE_VERSION },itemRecord));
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

