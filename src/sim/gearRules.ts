/** Pure loadout and clock rules shared by the host and hub. Procs consume clocks only when an
 * eligible effect actually fires. No client sends a magnitude or advances a clock. */
import { GEAR_SLOTS, type Item, type GearSlot } from '../core/types';
import { SETS, SPECIALS, type SetDef, type SpecialDef } from '../data/gear/powers';
export const budgetLevel = (i: Item) => i.dropIlvl + 2 * i.upgrade;
export const forgeScale = (ilvl: number) => 1 + 0.012 * (ilvl - 77);
interface ActiveSpecial {
  def: SpecialDef;
  item: Item;
  factor: number;
  icd: number;
}
export function wornPowers(items: readonly Item[], spec: string, sets = SETS, specials = SPECIALS) {
  const byId = new Map<string, ActiveSpecial>();
  const setPieces = new Map<GearSlot, Item>();
  const set = sets.find((s) => s.spec === spec);
  for (const item of items) {
    if (set && item.grade === 'green' && item.setId === set.id && Object.hasOwn(set.pieces, item.slot))
      setPieces.set(item.slot, item);
    for (const rolled of item.specials ?? []) {
      const def = specials.find((s) => s.id === rolled.id);
      if (!def) continue;
      const upgraded = item.grade === 'gold' && def.grades.includes('orange');
      const factor = forgeScale(budgetLevel(item)) * (0.9 + 0.2 * rolled.roll) * (upgraded ? 1.25 : 1);
      const floor = def.trigger?.kind === 'onSelfLow' ? 20 : def.trigger?.kind === 'onAllyLow' ? 10 : 0.5;
      const icd = def.icd ? Math.max(floor, def.icd * (upgraded ? 0.8 : 1)) : 0;
      const old = byId.get(def.id);
      if (!old || factor > old.factor) byId.set(def.id, { def, item, factor, icd });
    }
  }
  const n = setPieces.size;
  return {
    set,
    n,
    attune: n >= 2 ? set?.bonus2.attune : undefined,
    bind: n >= 4 ? set?.bonus4.bind : undefined,
    crown:
      n >= 6 && set
        ? { def: set.bonus6.crown, level: Math.min(...[...setPieces.values()].map(budgetLevel)) }
        : undefined,
    specials: [...byId.values()].sort(
      (a, b) =>
        budgetLevel(b.item) - budgetLevel(a.item) ||
        GEAR_SLOTS.indexOf(a.item.slot) - GEAR_SLOTS.indexOf(b.item.slot),
    ),
  };
}
export interface GearHandler {
  id: string;
  source: 'set' | 'special';
  kind: string;
  level: number;
  slot: GearSlot;
}
export function hookBudget(handlers: readonly GearHandler[]) {
  const active: GearHandler[] = [],
    inactive: GearHandler[] = [];
  for (const h of [...handlers].sort(
    (a, b) => b.level - a.level || GEAR_SLOTS.indexOf(a.slot) - GEAR_SLOTS.indexOf(b.slot),
  )) {
    const used = active.filter((other) => other.kind === h.kind && other.source === h.source).length;
    (used < (h.source === 'set' ? 1 : 2) ? active : inactive).push(h);
  }
  return { active, inactive };
}
export class GearClocks {
  private next = new Map<string, number>();
  private shields: { at: number; fraction: number }[] = [];
  private handling = false;
  /** Returns false on ICD, failed conditions, or an event generated inside a proc. */
  tryFire(id: string, now: number, icd: number, apply: () => boolean): boolean {
    if (this.handling || (this.next.get(id) ?? 0) > now) return false;
    this.handling = true;
    try {
      if (!apply()) return false;
      this.next.set(id, now + icd);
      return true;
    } finally {
      this.handling = false;
    }
  }
  shieldFraction(now: number, request: number) {
    this.shields = this.shields.filter((s) => s.at > now - 10);
    const fraction = Math.min(
      Math.max(0, request),
      Math.max(0, 0.25 - this.shields.reduce((n, s) => n + s.fraction, 0)),
    );
    if (fraction) this.shields.push({ at: now, fraction });
    return fraction;
  }
  remaining(id: string, now: number) {
    return Math.max(0, (this.next.get(id) ?? 0) - now);
  }
}
