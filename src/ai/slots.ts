/**
 * Melee attack slots: at most MELEE_SLOT_CAP weight of melee engagers per target; the rest circle at range
 * until a slot frees. Tables live per world. Holders refresh every tick they still want the slot; entries not
 * refreshed for STALE seconds (dead, retargeted, reset) are purged lazily.
 */
import type { Entity, IWorld } from '../core/types';

export const MELEE_SLOT_CAP = 3;
const STALE = 0.25;

interface SlotEntry {
  holder: number;
  weight: number;
  t: number;
}

const tables = new WeakMap<IWorld, Map<number, SlotEntry[]>>();

function tableFor(world: IWorld): Map<number, SlotEntry[]> {
  let t = tables.get(world);
  if (!t) {
    t = new Map();
    tables.set(world, t);
  }
  return t;
}

function purge(world: IWorld, list: SlotEntry[]): void {
  const now = world.time;
  for (let i = list.length - 1; i >= 0; i--) {
    const e = list[i];
    const h = world.getEntity(e.holder);
    if (!h || !h.alive || now - e.t > STALE) list.splice(i, 1);
  }
}

/**
 * Ask for (or keep) a melee slot on target. Returns true while the caller holds one.
 * A caller holding a slot on a different target gives it up first.
 */
export function requestMeleeSlot(world: IWorld, self: Entity, targetId: number, weight = 1, cap = MELEE_SLOT_CAP): boolean {
  const prev = self.custom.meleeSlot;
  if (typeof prev === 'number' && prev !== targetId) releaseMeleeSlot(world, self);
  const table = tableFor(world);
  let list = table.get(targetId);
  if (!list) {
    list = [];
    table.set(targetId, list);
  }
  purge(world, list);
  let used = 0;
  for (const e of list) {
    if (e.holder === self.id) {
      e.t = world.time;
      return true;
    }
    used += e.weight;
  }
  if (used + weight > cap + 1e-6) return false;
  list.push({ holder: self.id, weight, t: world.time });
  self.custom.meleeSlot = targetId;
  return true;
}

export function releaseMeleeSlot(world: IWorld, self: Entity): void {
  const targetId = self.custom.meleeSlot;
  if (typeof targetId !== 'number') return;
  delete self.custom.meleeSlot;
  const list = tableFor(world).get(targetId);
  if (!list) return;
  for (let i = list.length - 1; i >= 0; i--) if (list[i].holder === self.id) list.splice(i, 1);
}

/** current holders of slots on a target (tests, debug overlay) */
export function meleeSlotHolders(world: IWorld, targetId: number): number[] {
  const list = tableFor(world).get(targetId);
  if (!list) return [];
  purge(world, list);
  return list.map((e) => e.holder);
}
