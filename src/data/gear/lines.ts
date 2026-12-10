import { homes } from './homes';
import type { Role, Rng, StatMod } from '../../core/types';
import { GRADE, gearStatBonus, LINE_WEIGHT, SLOT_WEIGHT, band, type Grade, type Slot } from './budget';
import {
  REFINEMENT_PER_RANK, ADVANCED,
  PRIMARY,
  SECONDARY,
  isAdvanced,
  isSecondary,
  type ItemLine,
  type AttrKey,
} from './attributes';
export const shownLevel = (drop: number, upgrade: number, lines: readonly ItemLine[]) =>
  drop +
  2 * upgrade +
  Math.min(2, Math.max(-2, Math.round(13.3 * (lines.reduce((sum, l) => sum + l.q, 0) / lines.length - 1))));
export function valueLines(
  slot: Slot,
  grade: Grade,
  level: number,
  lines: readonly ItemLine[],
  role?: Role,
): StatMod[] {
  const costs = lines.slice(1).reduce((sum, l) => sum + (isAdvanced(l.attr) ? 1.5 : 1), 0);
  const share = costs ? (LINE_WEIGHT[lines.length - 1] - 1) / costs : 0;
  // Secondary and advanced rolls keep their individual quality, and improve between band boundaries too.
  const secondaryGrowth = 1 + Math.max(0, level - 10) / 180;
  const bandMult = { Kindle: 1, Temper: 1.3, Forge: 1.6, Apex: 1.9 }[band(level)];
  return lines.flatMap(({ attr, q }, i) => {
    if (attr === 'kit') return [];
    const add = isAdvanced(attr)
      ? ADVANCED[attr].base * bandMult * GRADE[grade].quality * gearStatBonus(grade) * q * (i === 0 ? 1.6 : 1)
      : (isSecondary(attr) ? 3 : PRIMARY[attr]) *
        level *
        GRADE[grade].quality *
        gearStatBonus(grade) * SLOT_WEIGHT[slot] *
        (i === 0 ? 1 : share) *
        q;
    const strength = (i > 0 || isAdvanced(attr) || isSecondary(attr)) ? add * secondaryGrowth : add;
    const line = lines[i];
    const refined = strength * (1 + (line.attr !== 'kit' && i > 0 ? line.rank ?? 0 : 0) * REFINEMENT_PER_RANK);
    return [{ stat: attr, add: attr === 'menace' && role !== 'tank' ? -refined : refined }];
  });
}
export function mainPool(slot: Slot, role: Role, grade: Grade): AttrKey[] {
  switch (slot) {
    case 'armor':
      return ['maxHp'];
    case 'boots':
      return ['physDef'];
    case 'helm':
      return ['maxHp', 'magDef'];
    case 'weapon':
      return role === 'healer' ? ['healAtk'] : ['physAtk', 'magAtk'];
    case 'grips':
      return [...mainPool('weapon', role, grade), 'brawn', 'acuity', 'deftness'];
    case 'signet':
    case 'charm':
      return (Object.keys(SECONDARY) as (keyof typeof SECONDARY)[]).filter((k) => fitsSecondary(k, slot));
    case 'relic':
      return grade === 'white'
        ? ['maxResource']
        : [
            'maxResource',
            'flow',
            ...(Object.keys(ADVANCED).filter((k) => k !== 'flow') as (keyof typeof ADVANCED)[]),
          ];
  }
}
function fitsSecondary(k: keyof typeof SECONDARY, slot: Slot) {
  const slots = SECONDARY[k].slots;
  return (
    slots === 'all' || (slots === 'all except weapon' ? slot !== 'weapon' : slots.split(', ').includes(slot))
  );
}
export function advancedLimit(slot: Slot, grade: Grade) {
  return grade === 'white'
    ? 0
    : grade === 'blue'
      ? Number(slot === 'signet' || slot === 'relic')
      : grade === 'green' || grade === 'purple'
        ? 1
        : 2;
}
export function rollLines(
  rng: Rng,
  slot: Slot,
  role: Role,
  grade: Grade,
  physicalShare: number,
  kit?: string,
): ItemLine[] {
  const count = rng.int(GRADE[grade].min, GRADE[grade].max),
    q = () => rng.int(850, 1150) / 1000;
  const mains = mainPool(slot,role,grade).filter(k=>!isAdvanced(k)||ADVANCED[k][role]>0);
  let main = rng.pick(mains);
  if (main === 'physAtk' || main === 'magAtk') main = rng.chance(physicalShare) ? 'physAtk' : 'magAtk';
  const lines: ItemLine[] = [{ attr: main, q: q() }];
  let advanced = Number(isAdvanced(main));
  const pool: AttrKey[] = [
    ...(Object.keys(PRIMARY) as (keyof typeof PRIMARY)[]),
    ...(Object.keys(SECONDARY) as (keyof typeof SECONDARY)[]).filter((k) => fitsSecondary(k, slot)),
    ...(Object.keys(ADVANCED) as (keyof typeof ADVANCED)[]),
  ];
  while (lines.length < count - Number(!!kit)) {
    const options = pool.filter(
      (k) =>
        !lines.some((l) => l.attr === k) &&
        (!isAdvanced(k) || (advanced < advancedLimit(slot, grade) && ADVANCED[k][role] > 0)),
    );
    const weight = (k: AttrKey) =>
      isAdvanced(k)
        ? ADVANCED[k][role] * (homes[k].includes(slot) && (k !== 'brace' || role === 'tank') ? 1 : 0.25)
        : 1;
    let w = rng.next() * options.reduce((n, k) => n + weight(k), 0);
    const attr = options.find((k) => (w -= weight(k)) < 0) ?? options[options.length - 1];
    lines.push({ attr, q: q() });
    advanced += Number(isAdvanced(attr));
  }
  if (kit) lines.push({ attr: 'kit', perkId: kit, q: q() });
  return lines;
}
