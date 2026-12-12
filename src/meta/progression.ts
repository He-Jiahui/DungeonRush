import {growth} from '../data/progressionRules';
import {effectKeys} from '../timeline/axis';
import { bindLoadout } from '../montage/compile';
import {unitObject} from '../objects/catalog';
import {applyGrowth,sampleCurve} from '../objects/curve';
import { MAX_HERO_LEVEL } from '../data/gear/budget';
import { sealEquipment } from '../run/sealPressure';
import {powerBuild,permanentMods,bindAbility} from '../data/gear/build';
import {gearConversions} from '../data/gear/conversions';
import {mainPool} from '../data/gear/lines';
import {gradedItem} from '../data/items';
import { equippedSlots, specOf } from '../core/specs';
import {timingTags} from '../core/abilityTags';
import type { MemberOptions, SpecIndex } from '../core/types';
import type { Msg } from '../i18n/types';
/**
 * Levels, talents, sheet stats and party-member specs.
 *
 * Talent rules: 1 point per level (level 1 = 1 point, level cap 20). A node in tier r needs 2·r points already spent in
 * its branch; 'requires' needs at least one rank in the named node.
 *
 * Ability modifiers (talents and gear perks) are applied to a deep clone of the registry def:
 *  - cooldown / cost / castTime / recovery / gain / range / charges: value = (value + add·rank) · mul^rank.
 *    'range' moves top-level dash distances and projectile ranges by the same delta, so travel follows the stated range.
 *  - damage / healing / radius / duration: factor = (1 + add·rank) · mul^rank, applied recursively through every
 *    effect tree (onHit, onExpire, onTick, onArrive, bonus, channelEffects). 'healing' covers heal and shield amounts;
 *    'radius' scales circle radii, ring radii, cone ranges and line lengths (telegraph included);
 *    'duration' scales status, zone, shield and taunt durations.
 *  - addEffect appends a copy of the effect to the top-level effects once (rank ≥ 1); added effects are then
 *    subject to the numeric modifiers too.
 */
import type {
  Role, RoleSummary, AbilityDef, ClassDef, ClassKey, EffectDef, GearSlot, Item, PartyMemberSpec, Profile, Scaling, Shape, SlotKey, StatMod, Stats, TalentDef, TalentMod,
} from '../core/types';
import { rankedDamageMod, LEGACY_HIT_SHARE } from '../core/damage';
import { CLASS_APTITUDE, CLASS_ROLE, GEAR_SLOTS, EQUIPPED_SLOTS } from '../core/types';
import { getAbility, getClass, getStatus, hasStatusDef } from '../core/registry';
import { applyStatMods } from '../core/stats';
import { COMPANION_TALENT_ORDER, RARITY, STARTER_BASES, STARTER_ILVL, getItemBase, makeItem, perkActiveFor, registerClassContent } from '../data';
import { gearForRole, growClassSets, standardMain } from './gear';

export const LEVEL_CAP = MAX_HERO_LEVEL;
const TALENT_POINT_CAP = growth.talentPointCap;
/** per-level growth of the class base (not of gear) */
export const HP_PER_LEVEL = growth.healthPerLevel;
export const POWER_PER_LEVEL = growth.powerPerLevel;
/** companions get gear worth this fraction of the player's gear score */
export const COMPANION_GEAR_FRACTION = growth.companionGearFraction;

/** the registered class for a key (a Role names the founding class of that seat); throws for an unregistered class */
export function classFor(cls: ClassKey): ClassDef {
  registerClassContent();
  return getClass(cls);
}

/** XP needed to go from level to level + 1: 150 + 60·L^1.4 (210 at level 1, ≈1.7k at 10, ≈3.9k at 19) */
export function xpToNext(level: number): number {
  const l = Math.min(LEVEL_CAP, Math.max(1, Math.floor(Number.isFinite(level) ? level : 1)));
  return Math.round(growth.xpBase + growth.xpFactor * Math.pow(l, growth.xpExponent));
}

/** add XP to a class; returns levels gained. At the cap XP stays 0. */
export function addXp(p: Profile, cls: ClassKey, amount: number): number {
  const rp = p.roles[cls];
  if (!(amount > 0)) return 0;
  let gained = 0;
  rp.xp += amount;
  while (rp.level < LEVEL_CAP && rp.xp >= xpToNext(rp.level)) {
    rp.xp -= xpToNext(rp.level);
    rp.level += 1;
    gained += 1;
  }
  if (rp.level >= LEVEL_CAP) rp.xp = 0;
  if (gained) growClassSets(p, cls);
  return gained;
}

// ───────── talents ─────────

export function findTalent(cls: ClassDef, talentId: string): TalentDef | undefined {
  return cls.talents.find((t) => t.id === talentId);
}

function spentIn(cls: ClassDef, talents: Record<string, number>, branch: number): number {
  let n = 0;
  for (const t of cls.talents) if (t.branch === branch) n += talents[t.id] ?? 0;
  return n;
}

function totalSpent(talents: Record<string, number>): number {
  let n = 0;
  for (const k in talents) n += talents[k];
  return n;
}

export function ranksFor(p:Profile,cls:ClassKey,index=p.roles[cls].spec ?? 0):Record<string,number> {
  const rp=p.roles[cls];if(index===0)return rp.talents;
  const saved=rp.specs ??= {};return (saved[index] ??= {loadout:[...specOf({classKey:cls,spec:index}).defaultLoadout],talents:{}}).talents;
}
export function talentPoints(p: Profile, cls: ClassKey): { total: number; spent: number; free: number } {
  const rp = p.roles[cls];
  const total = Math.min(TALENT_POINT_CAP, rp.level);
  const spent = totalSpent(ranksFor(p,cls));
  return { total, spent, free: Math.max(0, total - spent) };
}

/** allocation check against an explicit talent map (shared by profiles and companion auto-builds) */
export function checkAllocate(cls: ClassDef, talents: Record<string, number>, level: number, talentId: string): { ok: boolean; reason?: Msg } {
  const t = findTalent(cls, talentId);
  if (!t) return { ok: false, reason: {key:'talents.reason.unknown'} };
  const rank = talents[t.id] ?? 0;
  if (rank >= t.maxRank) return { ok: false, reason: {key:'talents.reason.max',params:{talent:{content:'talent',id:t.id}}} };
  if (totalSpent(talents) >= Math.min(TALENT_POINT_CAP, level)) return { ok: false, reason: {key:'talents.reason.noPoints'} };
  if (t.requires && !(talents[t.requires] > 0)) {
    return { ok: false, reason: {key:'talents.reason.requires',params:{talent:{content:'talent',id:t.requires}}} };
  }
  const need = 2 * t.tier;
  const have = spentIn(cls, talents, t.branch);
  if (have < need) {
    const more = need - have;
    return { ok: false, reason: {key:'talents.reason.needBranch',params:{n:more,branch:{content:'class',id:cls.id,field:'branch.'+t.branch}}} };
  }
  return { ok: true };
}

export function canAllocate(p: Profile, cls: ClassKey, talentId: string): { ok: boolean; reason?: Msg } {
  const rp = p.roles[cls];
  return checkAllocate(classFor(cls), ranksFor(p,cls), rp.level, talentId);
}

export function allocate(p: Profile, cls: ClassKey, talentId: string): boolean {
  if (!canAllocate(p, cls, talentId).ok) return false;
  const talents = ranksFor(p,cls);
  talents[talentId] = (talents[talentId] ?? 0) + 1;
  return true;
}

export function refundTalents(p: Profile, cls: ClassKey): void {
  const ranks=ranksFor(p,cls);for(const id of Object.keys(ranks))delete ranks[id];
}

/** true if the talent map could have been built by legal allocations at this level */
export function talentsValid(cls: ClassDef, talents: Record<string, number>, level: number): boolean {
  if (totalSpent(talents) > Math.min(TALENT_POINT_CAP, level)) return false;
  for (const id in talents) {
    const t = findTalent(cls, id);
    const rank = talents[id];
    if (!t || !Number.isInteger(rank) || rank < 1 || rank > t.maxRank) return false;
    if (t.requires && !(talents[t.requires] > 0)) return false;
    // points spent in lower tiers of the branch must cover this tier's gate
    let lower = 0;
    for (const o of cls.talents) if (o.branch === t.branch && o.tier < t.tier) lower += talents[o.id] ?? 0;
    if (lower < 2 * t.tier) return false;
  }
  return true;
}

/** the default build for a class at a level, following its kit's companion build (COMPANION_TALENT_ORDER) */
export function autoTalents(key: ClassKey, level: number,index:SpecIndex=0): Record<string, number> {
  const cls = classFor(key);
  const talents: Record<string, number> = {};
  for (const id of cls.specs?.[index]?.companionBuild ?? COMPANION_TALENT_ORDER[key] ?? []) {
    if (checkAllocate(cls, talents, level, id).ok) talents[id] = (talents[id] ?? 0) + 1;
  }
  return talents;
}

// ───────── stats ─────────

function rankedStatMods(mods: readonly TalentMod[], rank: number, out: StatMod[]): void {
  for (const m of mods) {
    if (m.kind !== 'stat') continue;
    if (m.mod.add !== undefined) out.push({ stat: m.mod.stat, add: m.mod.add * rank });
    if (m.mod.mul !== undefined) out.push({ stat: m.mod.stat, mul: Math.pow(m.mod.mul, rank) });
  }
}

/** class base grown by level (gear and talents excluded) */
export function levelStats(cls: ClassDef, level: number, unit=unitObject(cls.key)): Stats {
  const l = Math.min(LEVEL_CAP, Math.max(1, level));
  const power = Math.round(cls.baseStats.power * (1 + POWER_PER_LEVEL * (l - 1)) * 10) / 10;
  const {coef} = CLASS_APTITUDE[cls.key];
  return applyGrowth({
    ...cls.baseStats,
    maxHp: Math.round(cls.baseStats.maxHp * (1 + HP_PER_LEVEL * (l - 1))),
    power, weaponHit: power * LEGACY_HIT_SHARE, mainAttr: coef, attrCoef: coef,
  },unit?.growth,l);
}

interface Build { cls: ClassDef; level: number; talents: Record<string, number>; gear: Item[] }

export function buildStats(b: Build,fixedReserve=false,index:SpecIndex=0,unit=unitObject(b.cls.key)): Stats {
  const mods:StatMod[]=permanentMods(b.gear,specOf({classKey:b.cls.key,spec:index}));
  for (const it of b.gear) {
    for (const m of it.stats) if (Number.isFinite(m.add ?? 0) && Number.isFinite(m.mul ?? 1)) mods.push(fixedReserve && !it.legacy && m.stat==='maxResource'?{stat:'resourceRegen',add:(m.add??0)*.04}:m);
    if (it.perk?.mods && perkActiveFor(it, b.cls.key)) rankedStatMods(it.perk.mods, 1, mods);
  }
  const beforeTalent=mods.length;
  for (const t of b.cls.talents) {
    const rank = b.talents[t.id] ?? 0;
    if (rank > 0) rankedStatMods(t.mods, rank, mods);
  }
  const contributions=unit?.contributions;
  const weighted=contributions?mods.map((mod,i)=>{
    const curve=contributions[i<beforeTalent?'gear':'talent'];
    if(!curve)return mod;
    const scale=Math.max(0,sampleCurve(curve,b.level));
    return {...mod,...(mod.add!==undefined?{add:mod.add*scale}:{}),...(mod.mul!==undefined?{mul:1+(mod.mul-1)*scale}:{})};
  }):mods;
  return applyStatMods(levelStats(b.cls, b.level,unit), gearConversions(weighted));
}

function equippedItems(gear: Record<GearSlot, Item | null>): Item[] {
  const out: Item[] = [];
  for (const slot of GEAR_SLOTS) {
    const it = gear[slot];
    if (it) out.push(it);
  }
  return out;
}

function playerBuild(p: Profile, cls: ClassKey, index=p.roles[cls].spec ?? 0): Build {
  const rp = p.roles[cls];
  return { cls: classFor(cls), level: rp.level, talents: ranksFor(p,cls,index), gear: equippedItems(gearForRole(p,cls,specOf({classKey:cls,spec:index}).role)) };
}

/** companions mirror the player's class level and ~90% of its gear score on their seat's starter bases */
export function companionBuild(p: Profile, cls: ClassKey, playerCls: ClassKey, index:SpecIndex=0, playerSeat?: Role): Build {
  return averageBuild(cls, p.roles[playerCls].level, [gearForRole(p,playerCls,playerSeat)],index);
}
function averageBuild(cls: ClassKey, level: number, loadouts: RoleSummary['gear'][],index:SpecIndex=0): Build {
  const score = loadouts.reduce((sum, items) => sum + sealEquipment(equippedItems(items)).level, 0) / loadouts.length;
  const ilvl = Math.max(STARTER_ILVL, Math.round(score * COMPANION_GEAR_FRACTION));
  const gear: Item[] = [];
  for (const slot of GEAR_SLOTS) {
    const improved = loadouts.filter(items => items[slot] && items[slot].grade !== 'white').length;
    const grade = ilvl > STARTER_ILVL && improved * 2 >= loadouts.length ? 'blue' : 'white';
    const base = getItemBase(STARTER_BASES[specOf({classKey:cls,spec:index}).role][slot]);
    if (!base) continue;
    const main=standardMain(cls,slot,specOf({classKey:cls,spec:index}).role,index);
    gear.push(gradedItem('companion-'+cls+'-'+slot,base,grade,ilvl,[{attr:main,q:1},...grade==='blue'?[{attr:'resolve' as const,q:1}]:[]]));
  }
  return { cls: classFor(cls), level, talents: autoTalents(cls, level,index), gear };
}

/** sheet stats: class base + level + gear + talent/perk stat mods. Passive statuses are applied by the sim at spawn, so they are not folded in here. */
export function computeStats(p: Profile, cls: ClassKey): Stats {
  const b=playerBuild(p,cls),spec=specOf({classKey:cls,spec:p.roles[cls].spec ?? 0});
  return buildStats({...b,cls:{...b.cls,baseStats:spec.baseStats}},spec.resourceCapFixed,spec.index);
}

// ───────── ability resolution ─────────

type AbilityMod = Extract<TalentMod, { kind: 'ability' }>;
type NumericField = 'cooldown' | 'cost' | 'castTime' | 'range' | 'charges' | 'recovery' | 'gain';

function cloneDeep<T>(v: T): T {
  if (Array.isArray(v)) return v.map(cloneDeep) as unknown as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = cloneDeep(x);
    const timelineKey=effectKeys.get(v);
    if(timelineKey)effectKeys.set(out,timelineKey);
    return out as T;
  }
  return v;
}

const finite = (x: number, fallback: number): number => (Number.isFinite(x) ? x : fallback);

function scaleScaling(s: Scaling, f: number): void {
  if (s.base !== undefined) s.base *= f;
  if (s.basePower !== undefined) s.basePower *= f;
  if (s.power !== undefined) s.power *= f;
  if (s.targetMaxHpPct !== undefined) s.targetMaxHpPct *= f;
  if (s.casterMaxHpPct !== undefined) s.casterMaxHpPct *= f;
  if (s.targetMissingHpPct !== undefined) s.targetMissingHpPct *= f;
}

function scaleShape(s: Shape, f: number): void {
  switch (s.kind) {
    case 'circle': s.radius *= f; break;
    case 'cone': s.range *= f; break;
    case 'line': s.length *= f; break;
    case 'ring': s.inner *= f; s.outer *= f; break;
    case 'target': break;
  }
}

function childLists(e: EffectDef): EffectDef[][] {
  switch (e.type) {
    case 'damage': return e.onHit ? [e.onHit] : [];
    case 'projectile': return [e.onHit ?? [], e.onExpire ?? []];
    case 'chain':case 'pulseWave':return [e.effects];
    case 'zone': return [e.onTick];
    case 'dash': return e.onArrive ? [e.onArrive] : [];
    case 'detonate': return [e.bonus];
    default: return [];
  }
}

function walkEffects(list: EffectDef[] | undefined, fn: (e: EffectDef) => void): void {
  if (!list) return;
  for (const e of list) {
    fn(e);
    for (const child of childLists(e)) walkEffects(child, fn);
  }
}

function walkAbility(def: AbilityDef, fn: (e: EffectDef) => void): void {
  walkEffects(def.effects, fn);
  walkEffects(def.channelEffects, fn);
  if(def.timedEffects)walkEffects(def.timedEffects.map(key=>key.effect),fn);
}

function applyFactorField(def: AbilityDef, field: 'damage' | 'healing' | 'radius' | 'duration', f: number): void {
  if (field === 'radius' && def.telegraph && typeof def.telegraph === 'object') scaleShape(def.telegraph, f);
  walkAbility(def, (e) => {
    if (field === 'damage') {
      if (e.type === 'damage') scaleScaling(e.amount, f);
    } else if (field === 'healing') {
      if (e.type === 'heal' || e.type === 'shield') scaleScaling(e.amount, f);
    } else if (field === 'radius') {
      if ('shape' in e && e.shape) scaleShape(e.shape, f);
    } else if (e.type === 'status') {
      const d = e.duration ?? (hasStatusDef(e.status) ? getStatus(e.status).duration : undefined);
      if (d !== undefined && Number.isFinite(d)) e.duration = d * f;
    } else if (e.type === 'zone' || e.type === 'shield' || e.type === 'taunt') {
      e.duration *= f;
    }
  });
}

function applyNumericField(def: AbilityDef, field: NumericField, add: number, mul: number): void {
  const fallback = field === 'charges' ? 1 : 0;
  const old = def[field] ?? fallback;
  let next = finite((old + add) * mul, old);
  if (field === 'charges') next = Math.max(1, Math.round(next));
  else next = Math.max(0, next);
  def[field] = next;
  if (field === 'range') {
    const delta = next - old;
    for (const e of def.effects) {
      if (e.type === 'dash') e.distance = Math.max(0, e.distance + delta);
      else if (e.type === 'projectile') e.range = Math.max(0, e.range + delta);
    }
  }
}

function applyAbilityMod(def: AbilityDef, m: AbilityMod, rank: number): void {
  const add = m.add ?? 0;
  const mul = m.mul ?? 1;
  switch (m.field) {
    case 'pierce': walkAbility(def,e=>{if(e.type==='projectile' && e.pierce!==-1) e.pierce=(e.pierce??0)+add*rank;});break;
    case 'damage': case 'healing': case 'radius': case 'duration': {
      const f = finite((1 + add * rank) * Math.pow(mul, rank), 1);
      applyFactorField(def, m.field, Math.max(0, f));
      break;
    }
    default:
      applyNumericField(def, m.field, add * rank, Math.pow(mul, rank));
  }
}

interface RankedMod { mod: TalentMod; rank: number }

function collectMods(b: Build): RankedMod[] {
  const out: RankedMod[] = [];
  for (const t of b.cls.talents) {
    const rank = b.talents[t.id] ?? 0;
    if (rank > 0) for (const mod of t.mods) out.push({ mod, rank });
  }
  // a perk of another class of the same seat is worn but inert
  for (const it of b.gear) if (perkActiveFor(it, b.cls.key)) for (const mod of it.perk?.mods ?? []) out.push({ mod, rank: 1 });
  return out;
}

/** deep-cloned registry def with every matching modifier applied (the registry def is never touched) */
export function resolveAbility(id: string, mods: readonly RankedMod[]): AbilityDef {
  const base = getAbility(id), def = cloneDeep(base);
  let rebuild = false;
  for (const { mod } of mods) if (mod.kind === 'addEffect' && mod.abilityId === id) {
    rebuild = true;
    def.effects.push(cloneDeep(mod.effect));
    if (mod.hudTags) def.hudTags = [...new Set([...(def.hudTags ?? []), ...mod.hudTags])];
  }
  for (const { mod, rank } of mods) if (mod.kind === 'ability' && mod.abilityId === id) {
    applyAbilityMod(def, mod, rank);
    if (!['cost', 'gain', 'charges', 'cooldown'].includes(mod.field)) rebuild = true;
  }
  if(def.hudTags)def.hudTags=timingTags(def);
  return bindLoadout(def, rebuild ? def : base);
}

/** Resolve pool skills as they would play when borrowed into this build. */
export function playerAbilityResolver(profile: Profile, cls: ClassKey, spec: SpecIndex) {
  const mods = collectMods(playerBuild(profile, cls, spec));
  return (id: string) => resolveAbility(id, mods);
}

/** loadout ability ids plus every basic-chain follow-up, in slot order */
export function kitAbilityIds(cls: ClassDef,slots:Partial<Record<SlotKey,string>>=cls.loadout): string[] {
  const ids: string[] = [];
  for (const slot of EQUIPPED_SLOTS) {
    let id: string | undefined = slots[slot];
    while (id && !ids.includes(id)) {
      ids.push(id);
      id = getAbility(id).comboNext;
    }
  }
  return ids;
}

export function buildMemberSpec(p: Profile, cls: ClassKey, opts: MemberOptions): PartyMemberSpec {
  const index = opts.spec ?? (opts.isPlayer ? p.roles[cls].spec ?? 0 : 0);
  const b = opts.isPlayer ? playerBuild(p, cls,index) : companionBuild(p, cls, opts.playerRole ?? p.lastClass ?? p.lastRole,index);
  if (!opts.isPlayer && opts.loan) b.gear = opts.loan;
  return memberSpec(cls,b,opts.isPlayer,index,opts.loadout ?? (opts.isPlayer?p.roles[cls].specs?.[index]?.loadout:undefined));
}
export function humanAverageBuild(summaries: RoleSummary[], cls: ClassKey,index:SpecIndex=0) {
  const level = Math.round(summaries.reduce((sum,s)=>sum+s.level,0)/summaries.length);
  return averageBuild(cls,level,summaries.map(s=>s.gear),index);
}
export function companionBuildFromHumans(summaries: RoleSummary[], cls: ClassKey, index:SpecIndex=0, loan?: Item[]) {
  const build = humanAverageBuild(summaries,cls,index);
  if (loan) build.gear = loan;
  return memberSpec(cls,build,false,index);
}
export function buildMemberSpecFromSummary(s: RoleSummary, cls: ClassKey) {
  return memberSpec(cls,{cls:classFor(cls),level:s.level,talents:s.talents,gear:equippedItems(s.gear)},true,s.spec??0,s.loadout);
}
function memberSpec(cls: ClassKey,b:Build,isPlayer:boolean,index:SpecIndex=0,ids?:readonly string[]): PartyMemberSpec {
  const spec=specOf({classKey:cls,spec:index});
  const loadout=equippedSlots(b.cls,spec,ids);
  const mods = collectMods(b);
  const flags: string[] = [];
  const passives: string[] = [...(spec.passives ?? (index===0?b.cls.passives:[]) ?? [])];
  for (const { mod } of mods) {
    if (mod.kind === 'flag' && !flags.includes(mod.flag)) flags.push(mod.flag);
    else if (mod.kind === 'passive' && !passives.includes(mod.status)) passives.push(mod.status);
  }
  const powers=powerBuild(b.gear,spec,ids);
  const abilities=kitAbilityIds(b.cls,loadout).map(id=>{const a=resolveAbility(id,mods);if(powers){bindAbility(a,powers);
    const anchor=powers.specials.some(s=>s.id==='sp.anticc.dropped-anchor');if(anchor&&a.id===loadout.dodge)a.charges=Math.max(1,(a.charges??1)-1);
    const borrow=powers.specials.find(s=>s.id==='sp.resource.borrowed-hands');if(borrow&&[loadout.a1,loadout.a2,loadout.a3,loadout.a4].includes(a.id)){if(spec.pool.includes(a.id))a.cost=(a.cost??0)*(1+.1*borrow.factor);else a.cooldown/=1+.2*borrow.factor;}
  }return a;});
  return {
    level:b.level,sealEquipment:sealEquipment(b.gear),
    ...(powers?{gearBuild:powers}:{}),classId: b.cls.id,
    classKey: b.cls.key,
    specId:spec.id,role:spec.role,
    ...(spec.resourceStart?{resourceStart:spec.resourceStart}:{}),
    // companions are renamed by the session; the class name is the neutral default
    name: b.cls.name,
    isPlayer,
    damageMods: mods.flatMap(({mod,rank}) => mod.kind === 'damage' ? [rankedDamageMod(mod.mod,rank)] : []),
    stats: buildStats({...b,cls:{...b.cls,baseStats:spec.baseStats}},spec.resourceCapFixed,spec.index),
    abilities,
    loadout,
    visual: cloneDeep({...b.cls.visual,...spec.visual}),
    flags,
    passives,
  };
}
