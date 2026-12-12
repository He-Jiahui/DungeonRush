import {pickSet,missingSlot,setClass,setSpec,fillSpecials,powerName} from './powerLoot';
import { SETS, SPECIALS } from '../data/gear/powers';
import { getClass, getAbility, hasAbility, hasClass } from '../core/registry';
import { specsFor, specOf } from '../core/specs';
import { GRADE, setBaseLevel, LEGACY_GRADE, SLOT_WEIGHT, dropLevel, drawGrade, gradeWeights } from '../data/gear/budget';
import { MAX_REFINEMENT } from '../data/gear/attributes';
import { rollLines, mainPool, valueLines, shownLevel } from '../data/gear/lines';
import { gradedItem,equipmentTemplates,getRolledItemBase } from '../data/items';
/**
 * Equipment rules: equip / unequip, shard upgrades, salvage, gear score and loot rolls.
 * Inventory stores loose items. Several loadouts may reference the same equipped
 * item. The backpack shows the union of the two, keyed by item UID.
 */
import type { ClassKey, GearSlot, Item, Profile, Rarity, Rng, Role, StatKey } from '../core/types';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS, ROLES } from '../core/types';
import {
  ITEM_BASES,
  STARTER_BASES,
  STARTER_ILVL,
  UPGRADE_ILVL,
  deriveItemStats,
  getItemBase,
  perkPoolFor,
} from '../data/items';
import type { ItemBase } from '../data/items';

export { ROLES };
/** Loose loot beyond this limit is salvaged. Sharing a full set across
 * classes can return more than 60 free starter pieces to the backpack. */
export const INVENTORY_CAP = 60;
export function storedLootCount(p: Profile) {
  return p.inventory.filter(item => !item.uid.startsWith('starter-')).length;
}

/** Pick the starter's main attribute using the ability schools of the specialization. */
export function standardMain(cls: ClassKey, slot: GearSlot, role: Role, index?: 0 | 1 | 2) {
  if (slot !== 'grips' && slot !== 'weapon' && slot !== 'signet' && slot !== 'charm')
    return mainPool(slot, role, 'white')[0];
  const i = index ?? (hasClass(cls) ? specsFor(getClass(cls)).find((s) => s.role === role)?.index : 0) ?? 0;
  const physical = schoolMix(cls, i) >= 0.5;
  if (slot === 'weapon') return role === 'healer' ? 'healAtk' : physical ? 'physAtk' : 'magAtk';
  if (slot === 'grips') return role === 'healer' ? 'acuity' : physical ? 'physAtk' : 'magAtk';
  if (role === 'tank') return slot === 'signet' ? 'attunement' : 'resolve';
  if (slot === 'signet') return cls === 'priest' ? 'acuity' : 'attunement';
  return role === 'healer' ? 'acuity' : 'upwell';
}
export function starterItem(cls: ClassKey, slot: GearSlot, role = CLASS_ROLE[cls]): Item {
  const base = getItemBase(STARTER_BASES[role][slot]);
  if (!base) throw new Error('missing starter base for ' + role + '/' + slot);
  return gradedItem(
    'starter-' + cls + (role === CLASS_ROLE[cls] ? '' : '-' + role) + '-' + slot,
    base,
    'white',
    STARTER_ILVL,
    [{ attr: standardMain(cls, slot, role), q: 1 }],
  );
}

export function starterGear(cls: ClassKey, role = CLASS_ROLE[cls]): Record<GearSlot, Item> {
  return Object.fromEntries(GEAR_SLOTS.map((slot) => [slot, starterItem(cls, slot, role)])) as Record<
    GearSlot,
    Item
  >;
}

export function gearForRole(
  p: Profile,
  cls: ClassKey,
  role = specOf({ classKey: cls, spec: p.roles[cls].spec ?? 0 }).role,
) {
  const rp = p.roles[cls];
  if (role === CLASS_ROLE[cls]) return rp.gear;
  return ((rp.gearByRole ??= {})[role] ??= starterGear(cls, role));
}
export function canWear(item: Item, cls: ClassKey, role = CLASS_ROLE[cls]): boolean {
  const base = getItemBase(item.baseId);
  return (
    !!base &&
    base.slot === item.slot &&
    (!item.cls || item.cls === cls) && (!item.setId||SETS.some(set=>set.id===item.setId&&setSpec(set).role===role)) &&
    (base.role === undefined || base.role === role)
  );
}

export interface BackpackEntry {
  item: Item;
  wearers: {cls: ClassKey; role: Role}[];
}

/** Include inactive roles without creating new starter gear for them. */
export function backpack(p: Profile): Map<string, BackpackEntry> {
  const items = new Map<string, BackpackEntry>();
  for (const cls of CLASS_KEYS) {
    const progress = p.roles[cls];
    if (!progress) continue;
    for (const role of ROLES) {
      const gear = role === CLASS_ROLE[cls] ? progress.gear : progress.gearByRole?.[role];
      if (!gear) continue;
      for (const item of Object.values(gear)) {
        if (!item) continue;
        const entry: BackpackEntry = items.get(item.uid) ?? {item, wearers: []};
        entry.wearers.push({cls, role});
        items.set(item.uid, entry);
      }
    }
  }
  for (const item of p.inventory) {
    if (!items.has(item.uid)) items.set(item.uid, {item, wearers: []});
  }
  return items;
}

export interface ItemLocation {
  item: Item;
  cls: ClassKey | null;
  slot: GearSlot | null;
  index: number;
}

export function findItem(p: Profile, uid: string): ItemLocation | null {
  const entry = backpack(p).get(uid);
  if (!entry) return null;
  const cls = entry.wearers[0]?.cls ?? null;
  return {item: entry.item, cls, slot: cls ? entry.item.slot : null,
    index: cls ? -1 : p.inventory.indexOf(entry.item)};
}

function returnIfUnused(p: Profile, item: Item) {
  if (!backpack(p).has(item.uid)) p.inventory.push(item);
}

export function equip(p: Profile, cls: ClassKey, uid: string): boolean {
  const loc = findItem(p, uid);
  if (!loc) return false;
  const { item, index } = loc;
  if (!canWear(item, cls, specOf({ classKey: cls, spec: p.roles[cls].spec ?? 0 }).role)) return false;
  const gear = gearForRole(p, cls);
  const prev = gear[item.slot];
  if (prev?.uid === uid) return false;
  if (item.cls === cls) growSetItem(item, p.roles[cls].level);
  if (index >= 0) p.inventory.splice(index, 1);
  gear[item.slot] = item;
  if (prev) returnIfUnused(p, prev);
  return true;
}

export function unequip(p: Profile, cls: ClassKey, slot: GearSlot): boolean {
  const gear = gearForRole(p, cls);
  const item = gear[slot];
  if (!item) return false;
  gear[slot] = null;
  returnIfUnused(p, item);
  return true;
}

/** item level before upgrades */
export function baseIlvl(item: Item): number {
  return item.dropIlvl;
}

export function upgradeCap(item: Item): number {
  return GRADE[item.grade].upgradeCap;
}

/** shard cost of the given upgrade step (0-based) for an item */
function stepCost(item: Item, step: number): number {
  return Math.round((10 + baseIlvl(item) * 0.6) * (1 + 0.6 * step) * GRADE[item.grade].costMult);
}

/** shard cost of the next upgrade step; 0 when the item is already at its cap */
export function upgradeCost(item: Item): number {
  return item.upgrade >= upgradeCap(item) ? 0 : stepCost(item, item.upgrade);
}

/** Shards improve a single rolled secondary without changing the item's level or its other lines. */
export function refinementCost(item: Item, index: number): number | null {
  const line = item.lines[index];
  if (item.legacy || index < 1 || !line || line.attr === 'kit' || (line.rank ?? 0) >= MAX_REFINEMENT) return null;
  return Math.ceil((8 + item.dropIlvl / 2) * (1 + (line.rank ?? 0)));
}
export function refineItem(profile: Profile, uid: string, index: number): boolean {
  const item = findItem(profile, uid)?.item;
  if (!item) return false;
  const price = refinementCost(item, index), line = item.lines[index];
  if (price === null || profile.shards < price || line.attr === 'kit') return false;
  profile.shards -= price;
  line.rank = (line.rank ?? 0) + 1;
  refreshItemStats(item);
  return true;
}

/** secondary stat keys of an item (every line after the main one) */
export function secondariesOf(item: Item): StatKey[] {
  return item.stats.slice(1).map((m) => m.stat);
}

/** Raise the same bound piece, keeping its UID, set, rolls and purchased upgrades. */
export function growSetItem(item: Item, level: number): void {
  if (item.grade !== 'green' || !item.setId) return;
  const budget = setBaseLevel(level) + GRADE.green.ilvlBonus;
  if (budget <= item.dropIlvl) return;
  item.dropIlvl = budget;
  item.ilvl = shownLevel(budget, item.upgrade, item.lines);
  refreshItemStats(item);
}
export function growClassSets(profile: Pick<Profile,'roles'|'inventory'>, cls: ClassKey): void {
  const role = profile.roles[cls];
  for (const item of profile.inventory) if (item.cls === cls) growSetItem(item, role.level);
  for (const gear of [role.gear, ...Object.values(role.gearByRole ?? {})]) {
    if (gear) for (const item of Object.values(gear)) if (item?.cls === cls) growSetItem(item, role.level);
  }
}

/** re-derive every stat line from base, rarity and current item level */
export function refreshItemStats(item: Item): void {
  const base = getRolledItemBase(item.baseId);
  if (!base) return;
  if (!item.legacy) {
    item.stats = valueLines(item.slot, item.grade, item.dropIlvl + 2 * item.upgrade, item.lines, base.role);
    return;
  }
  const old = (Object.keys(LEGACY_GRADE) as Rarity[]).find((k) => LEGACY_GRADE[k] === item.grade)!;
  item.stats = deriveItemStats(base, secondariesOf(item), item.ilvl, old);
}

export function upgradeItem(p: Profile, uid: string): boolean {
  const loc = findItem(p, uid);
  if (!loc) return false;
  const item = loc.item;
  if (item.upgrade >= upgradeCap(item)) return false;
  const cost = stepCost(item, item.upgrade);
  if (p.shards < cost) return false;
  p.shards -= cost;
  item.upgrade += 1;
  item.ilvl += UPGRADE_ILVL;
  refreshItemStats(item);
  return true;
}

/** base value by rarity and item level, plus half of the shards invested in upgrades */
export function salvageValue(item: Item): number {
  let invested = 0;
  for (let s = 0; s < item.upgrade; s++) invested += stepCost(item, s);
  return Math.round(GRADE[item.grade].salvageBase * (1 + baseIlvl(item) / 20)) + Math.round(invested * 0.5);
}

/** salvage an unequipped item; returns the shards gained (0 if the item is not in the inventory) */
export function salvage(p: Profile, uid: string): number {
  const index = findItem(p, uid)?.index ?? -1;
  if (index < 0) return 0;
  const value = salvageValue(p.inventory[index]);
  p.inventory.splice(index, 1);
  p.shards += value;
  return value;
}

/** average equipped item level; empty slots count as 0 */
export function gearScore(p: Profile, cls: ClassKey, role?: Role): number {
  const gear = gearForRole(p, cls, role);
  let sum = 0;
  for (const slot of GEAR_SLOTS) sum += (gear[slot]?.ilvl ?? 0) * SLOT_WEIGHT[slot];
  return sum / 4.8;
}

// ───────── loot ─────────

function allUids(p: Profile): Set<string> {
  return new Set(backpack(p).keys());
}

export function newUid(rng: Rng, taken: Set<string>): string {
  for (;;) {
    const uid = 'it-' + rng.int(0, 0x7fffffff).toString(36) + rng.int(0, 0xffff).toString(36);
    if (!taken.has(uid)) {
      taken.add(uid);
      return uid;
    }
  }
}

export function basesFor(role: Role, slot?: GearSlot): ItemBase[] {
  return ITEM_BASES.filter(
    (b) => (slot === undefined || b.slot === slot) && (b.role === undefined || b.role === role),
  );
}

/**
 * roll one item for a seat at a depth with a given rarity. With `cls` the perk comes from that class's pool (loot for
 * the class that was played); without it, from the pool of every class of the seat. Either way one rng draw picks it.
 */
export interface LootRequest {
  cls: ClassKey;
  role?: Role;
  depth: number;
  count: number;
  luck: number;
  guaranteeRare: boolean;
  sealUpgrade?: number;
  sources?: readonly (0 | 2 | 4)[];
  specId?: string;
}
const mixes = new WeakMap<import('../core/types').SpecDef, number>();
export function schoolMix(cls: ClassKey, index: 0 | 1 | 2): number {
  if (!hasClass(cls)) return 1;
  const spec = specOf({ classKey: cls, spec: index }),
    ids = new Set([...Object.values(spec.kit), ...spec.pool]);
  const prior = mixes.get(spec);
  if (prior !== undefined) return prior;
  let physical = 0,
    total = 0;
  function visit(x: unknown, school: string) {
    if (!x || typeof x !== 'object') return;
    const e = x as Record<string, unknown>;
    const local = typeof e.school === 'string' ? e.school : school;
    if (e.type === 'damage') {
      const w = (e.amount as { power?: number })?.power ?? 0;
      total += w;
      if (local === 'physical') physical += w;
    }
    for (const v of Object.values(e)) if (v && typeof v === 'object') visit(v, local);
  }
  for (const id of ids)
    if (hasAbility(id)) {
      const a = getAbility(id);
      visit(a, a.school ?? 'physical');
      if (a.comboNext) ids.add(a.comboNext);
    }
  const ratio = total ? physical / total : 1;
  mixes.set(spec, ratio);
  return ratio;
}
export function rollLoot(p: Profile, rng: Rng, req: LootRequest): Item[] {
  const taken = allUids(p),
    seat = req.role ?? CLASS_ROLE[req.cls],
    items: Item[] = [];
  for (let i = 0; i < req.count; i++) {
    const own = rng.chance(0.75),
      role = own ? seat : rng.pick(ROLES.filter((r) => r !== seat));
    const weights = gradeWeights(req.depth, req.luck);
    // No green or special item may drop without its required authored content.
    if (!SETS.length) weights.green = 0;
    for (const g of ['orange', 'gold'] as const)
      if (!SPECIALS.some((s) => s.grades.includes(g))) weights[g] = 0;
    const grade = drawGrade(rng.next(), weights, p.pity, i === 0 && req.guaranteeRare);
    const specId=req.specId??specOf({classKey:req.cls,spec:p.roles[req.cls].spec??0}).id;
    const set=grade==='green'?pickSet(rng,req.cls,specId,role,own):undefined;
    const slot=set?missingSlot(rng,p,set,items):rng.pick(grade==='orange'||grade==='gold'?[...GEAR_SLOTS,'weapon','relic'] as GearSlot[]:GEAR_SLOTS);
    const pool=basesFor(role,slot);
    const authoredDrop=pool.some(b=>equipmentTemplates.has(b.id));
    let base;
    if(authoredDrop){
      const weighted=pool.map(b=>{
        const t=equipmentTemplates.get(b.id),d=t?.drop;
        const eligible=!d || (req.depth>=d.minDepth&&req.depth<=d.maxDepth&&(d.source==='any'||Number(d.source)===(req.sources?.[i]??0))&&(!t?.grade||grade===t.grade)&&(!t?.setId||set?.id===t.setId));
        return {b,w:eligible?(d?.weight??1):0};
      }).filter(v=>v.w>0);
      if(!weighted.length)continue;
      let roll=rng.next()*weighted.reduce((sum,v)=>sum+v.w,0);
      base=(weighted.find(v=>(roll-=v.w)<0)??weighted[weighted.length-1]).b;
    }else base=rng.pick(pool);
    const template=equipmentTemplates.get(base.id);
    const kit = rng.chance(GRADE[grade].perkChance)
      ? rng.pick(perkPoolFor(base, own ? req.cls : undefined)).id
      : undefined;
    const cls = own ? req.cls : role;
    const spec = hasClass(cls)
      ? (specsFor(getClass(cls)).find((s) => s.id === req.specId && s.role === role) ??
        specsFor(getClass(cls)).find((s) => s.role === role))
      : undefined;
    const lines = rollLines(rng, slot, role, grade, schoolMix(cls, spec?.index ?? 0), kit);
      if(template?.lines?.length)for(const [index,attr] of template.lines.slice(0,lines.length).entries())lines[index]={attr,q:lines[index].q};
    if(set&&!lines.some(l=>l.attr===set.setLine.attr))lines[1]={attr:set.setLine.attr,q:lines[1].q};
    const budget = set ? setBaseLevel(p.roles[setClass(set)].level) + GRADE.green.ilvlBonus
      : dropLevel(req.depth, req.sealUpgrade ?? 0, req.sources?.[i] ?? 0, grade);
    const item=gradedItem(newUid(rng,taken),base,grade,budget,lines);
    if(set){item.setId=set.id;item.cls=setClass(set);}else fillSpecials(item,role,spec?.id,rng);
    if(template?.specialId && SPECIALS.some(s=>s.id===template.specialId&&s.grades.some(g=>g===grade)&&(!s.roles||s.roles.includes(role))&&(!s.slots||s.slots.includes(slot)))) {
      item.specials=[{id:template.specialId,roll:rng.next()},...(item.specials??[]).filter(s=>s.id!==template.specialId).slice(0,Math.max(0,(item.specials?.length??1)-1))];
    }
    item.name=powerName(item);items.push(item);
  }
  return items;
}
