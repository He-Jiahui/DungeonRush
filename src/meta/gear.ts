import {specOf} from '../core/specs';
/**
 * Equipment rules: equip / unequip, shard upgrades, salvage, gear score and loot rolls.
 * Inventory holds unequipped items only; equipped items live in RoleProgress.gear.
 */
import type { ClassKey, GearSlot, Item, Profile, Rarity, Rng, Role, StatKey } from '../core/types';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS, ROLES } from '../core/types';
import {
  ITEM_BASES, RARITY, RARITY_ORDER, STARTER_BASES, STARTER_ILVL, UPGRADE_ILVL,
  deriveItemStats, getItemBase, makeItem, perkPoolFor,
} from '../data/items';
import type { ItemBase } from '../data/items';

export { ROLES };
/** unequipped items kept; loot beyond this is salvaged automatically */
export const INVENTORY_CAP = 40;

/**
 * Starter piece of a class: the seat's starter base. The uid carries the class key, so two classes of one seat never
 * share a uid (the founding classes keep their version-1 uids, 'starter-<role>-<slot>').
 */
export function starterItem(cls: ClassKey, slot: GearSlot,role=CLASS_ROLE[cls]): Item {
  const base = getItemBase(STARTER_BASES[role][slot]);
  if (!base) throw new Error('missing starter base for ' + role + '/' + slot);
  return makeItem('starter-' + cls + (role===CLASS_ROLE[cls]?'':'-'+role) + '-' + slot, base, 'common', STARTER_ILVL);
}

export function starterGear(cls: ClassKey,role=CLASS_ROLE[cls]): Record<GearSlot, Item> {
  return { weapon: starterItem(cls, 'weapon',role), armor: starterItem(cls, 'armor',role), charm: starterItem(cls, 'charm',role), relic: starterItem(cls, 'relic',role) };
}

/**
 * may this class wear the item? Gear is seat-based: role-flavoured bases are restricted to the classes of their
 * seat (a class perk on another class of the seat is inert; see perkActiveFor).
 */
export function gearForRole(p:Profile,cls:ClassKey,role=specOf({classKey:cls,spec:p.roles[cls].spec ?? 0}).role) {
  const rp=p.roles[cls];if(role===CLASS_ROLE[cls])return rp.gear;
  return (rp.gearByRole ??= {})[role] ??= starterGear(cls,role);
}
export function canWear(item: Item, cls: ClassKey,role=CLASS_ROLE[cls]): boolean {
  const base = getItemBase(item.baseId);
  return !!base && base.slot === item.slot && (base.role === undefined || base.role === role);
}

export interface ItemLocation { item: Item; cls: ClassKey | null; slot: GearSlot | null; index: number }

export function findItem(p: Profile, uid: string): ItemLocation | null {
  const index = p.inventory.findIndex((it) => it.uid === uid);
  if (index >= 0) return { item: p.inventory[index], cls: null, slot: null, index };
  for (const cls of CLASS_KEYS) {
    const sets = [p.roles[cls]?.gear,...Object.values(p.roles[cls]?.gearByRole ?? {})];
    for(const gear of sets) if(gear) for (const slot of GEAR_SLOTS) {
      const it = gear[slot];
      if (it && it.uid === uid) return { item: it, cls, slot, index: -1 };
    }
  }
  return null;
}

export function equip(p: Profile, cls: ClassKey, uid: string): boolean {
  const index = p.inventory.findIndex((it) => it.uid === uid);
  if (index < 0) return false;
  const item = p.inventory[index];
  if (!canWear(item, cls,specOf({classKey:cls,spec:p.roles[cls].spec ?? 0}).role)) return false;
  p.inventory.splice(index, 1);
  const gear = gearForRole(p,cls);
  const prev = gear[item.slot];
  if (prev) p.inventory.push(prev);
  gear[item.slot] = item;
  return true;
}

export function unequip(p: Profile, cls: ClassKey, slot: GearSlot): boolean {
  const gear = gearForRole(p,cls);
  const item = gear[slot];
  if (!item) return false;
  gear[slot] = null;
  p.inventory.push(item);
  return true;
}

/** item level before upgrades */
export function baseIlvl(item: Item): number {
  return Math.max(1, item.ilvl - item.upgrade * UPGRADE_ILVL);
}

export function upgradeCap(item: Item): number {
  return RARITY[item.rarity].upgradeCap;
}

/** shard cost of the given upgrade step (0-based) for an item */
function stepCost(item: Item, step: number): number {
  return Math.round((10 + baseIlvl(item) * 0.6) * (1 + 0.6 * step) * RARITY[item.rarity].costMult);
}

/** shard cost of the next upgrade step; 0 when the item is already at its cap */
export function upgradeCost(item: Item): number {
  return item.upgrade >= upgradeCap(item) ? 0 : stepCost(item, item.upgrade);
}

/** secondary stat keys of an item (every line after the main one) */
export function secondariesOf(item: Item): StatKey[] {
  return item.stats.slice(1).map((m) => m.stat);
}

/** re-derive every stat line from base, rarity and current item level */
export function refreshItemStats(item: Item): void {
  const base = getItemBase(item.baseId);
  if (base) item.stats = deriveItemStats(base, secondariesOf(item), item.ilvl, item.rarity);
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
  return Math.round(RARITY[item.rarity].salvageBase * (1 + baseIlvl(item) / 20)) + Math.round(invested * 0.5);
}

/** salvage an unequipped item; returns the shards gained (0 if the item is not in the inventory) */
export function salvage(p: Profile, uid: string): number {
  const index = p.inventory.findIndex((it) => it.uid === uid);
  if (index < 0) return 0;
  const value = salvageValue(p.inventory[index]);
  p.inventory.splice(index, 1);
  p.shards += value;
  return value;
}

/** average equipped item level; empty slots count as 0 */
export function gearScore(p: Profile, cls: ClassKey, role?: Role): number {
  const gear = gearForRole(p,cls,role);
  let sum = 0;
  for (const slot of GEAR_SLOTS) sum += gear[slot]?.ilvl ?? 0;
  return sum / GEAR_SLOTS.length;
}

// ───────── loot ─────────

export function lootIlvl(depth: number, rarity: Rarity): number {
  return 10 + 5 * Math.max(1, depth) + RARITY[rarity].ilvlBonus;
}

/**
 * Rarity weights. luck grows with depth, seal upgrade and a timed clear, moving weight from common to the top tiers.
 * luck 0 → 62 / 30 / 7 / 1 %; luck 10 → 27 / 40 / 23 / 5 % (before normalisation).
 */
export function rarityWeights(luck: number): Record<Rarity, number> {
  const l = Math.max(0, Number.isFinite(luck) ? luck : 0);
  return { common: Math.max(8, 62 - 3.5 * l), rare: 30 + l, epic: 7 + 1.6 * l, mythic: 1 + 0.4 * l };
}

export function rollRarity(rng: Rng, luck: number, minRarity: Rarity = 'common'): Rarity {
  const w = rarityWeights(luck);
  const allowed = RARITY_ORDER.slice(RARITY_ORDER.indexOf(minRarity));
  let total = 0;
  for (const r of allowed) total += w[r];
  let roll = rng.next() * total;
  for (const r of allowed) {
    roll -= w[r];
    if (roll < 0) return r;
  }
  return allowed[allowed.length - 1];
}

function allUids(p: Profile): Set<string> {
  const out = new Set<string>();
  for (const it of p.inventory) out.add(it.uid);
  for (const cls of CLASS_KEYS) for (const slot of GEAR_SLOTS) {
    for(const gear of [p.roles[cls]?.gear,...Object.values(p.roles[cls]?.gearByRole ?? {})]) { const it=gear?.[slot];if(it)out.add(it.uid); }
  }
  return out;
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

function pickDistinct<T>(rng: Rng, pool: readonly T[], n: number): T[] {
  const bag = [...pool];
  const out: T[] = [];
  while (out.length < n && bag.length > 0) out.push(bag.splice(rng.int(0, bag.length - 1), 1)[0]);
  return out;
}

export function basesFor(role: Role, slot?: GearSlot): ItemBase[] {
  return ITEM_BASES.filter((b) => (slot === undefined || b.slot === slot) && (b.role === undefined || b.role === role));
}

/**
 * roll one item for a seat at a depth with a given rarity. With `cls` the perk comes from that class's pool (loot for
 * the class that was played); without it, from the pool of every class of the seat. Either way one rng draw picks it.
 */
export function rollItem(rng: Rng, role: Role, depth: number, rarity: Rarity, taken: Set<string>, cls?: ClassKey): Item {
  const slot = rng.pick(GEAR_SLOTS);
  const base = rng.pick(basesFor(role, slot));
  const secondaries = pickDistinct(rng, base.secondaries, RARITY[rarity].lines - 1);
  const perk = rng.chance(RARITY[rarity].perkChance) ? rng.pick(perkPoolFor(base, cls)) : undefined;
  return makeItem(newUid(rng, taken), base, rarity, lootIlvl(depth, rarity), secondaries, perk);
}

export interface LootRequest { cls: ClassKey; role?: Role; depth: number; count: number; luck: number; guaranteeRare: boolean }

/** roll loot: mostly for the played class's seat and perks (75%), the rest for the other seats */
export function rollLoot(p: Profile, rng: Rng, req: LootRequest): Item[] {
  const taken = allUids(p);
  const items: Item[] = [];
  const seat = req.role ?? CLASS_ROLE[req.cls];
  for (let i = 0; i < req.count; i++) {
    const own = rng.chance(0.75);
    const role = own ? seat : rng.pick(ROLES.filter((r) => r !== seat));
    const rarity = rollRarity(rng, req.luck, i === 0 && req.guaranteeRare ? 'rare' : 'common');
    items.push(rollItem(rng, role, req.depth, rarity, taken, own ? req.cls : undefined));
  }
  return items;
}
