import { GRADE } from './budget';
import type { Item } from '../../core/types';
/** Strip derived values at the storage/wire boundary. Legacy rolls keep only their old stat ids. */
export function itemRecord(_key: string, value: unknown): unknown {
  if (
    !value ||
    typeof value !== 'object' ||
    !('baseId' in value) ||
    !('uid' in value) ||
    !('lines' in value) ||
    !('grade' in value)
  )
    return value;
  const it = value as Item;
  return {
    uid: it.uid,
    baseId: it.baseId,
    grade: it.grade,
    slot: it.slot,
    // Store the roll before its quality bonus. Old saves used the combined dropIlvl.
    ...(it.legacy || it.dropIlvl <= GRADE[it.grade].ilvlBonus
      ? {dropIlvl:it.dropIlvl} : {baseLevel:it.dropIlvl - GRADE[it.grade].ilvlBonus}),
    upgrade: it.upgrade,
    lines: it.legacy
      ? [
          ...it.stats.map((s) => ({ attr: s.stat, q: 1 })),
          ...(it.perk ? [{ attr: 'kit', perkId: it.perk.id, q: 1 }] : []),
        ]
      : it.lines,
    ...(it.legacy ? { legacy: true } : {}),
    ...(it.setId ? { setId: it.setId, cls: it.cls } : {}),
    ...(it.specials ? { specials: it.specials } : {}),
  };
}
