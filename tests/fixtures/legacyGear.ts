/** The four-slot fixtures predate the graphic shell. Build the same inventory through the save migration,
 * including the old critMult spelling. New white starters can then be isolated in no-loss comparisons. */
import { CLASS_ROLE, type ClassKey, type Rarity } from '../../src/core/types';
import { getItemBase, STARTER_BASES } from '../../src/data/items';
import { sanitizeItem, upgradeV1Item } from '../../src/meta/profile';
export const oldSlots = ['weapon', 'armor', 'charm', 'relic'] as const;
export function legacyKit(cls: ClassKey, rarity: Rarity = 'common', ilvl = 10, count = 0, perk?: string) {
  return oldSlots.map((slot) => {
    const base = getItemBase(STARTER_BASES[CLASS_ROLE[cls]][slot])!;
    return sanitizeItem(
      upgradeV1Item({
        baseId: base.id,
        uid: 'heritage-' + cls + '-' + slot,
        rarity,
        ilvl,
        stats: [base.main, ...base.secondaries.slice(0, count)].map((stat) => ({
          stat: stat === 'critBonus' ? 'critMult' : stat,
        })),
        perk: perk ? { id: perk } : undefined,
      }),
    )!;
  });
}
