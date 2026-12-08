import type { DamageMod, HitCondition } from './damage';
import type { StatMod, TalentMod } from './types';

const activeConditions = new Set<keyof HitCondition>([
  'school',
  'dot',
  'abilityId',
  'crit',
  'targetTier',
  'targetBared',
  'targetShielded',
  'targetHas',
  'targetHpBelow',
  'targetHpAbove',
  'selfHas',
]);
export function validateStatMod(m: StatMod, worn = false): void {
  if (
    m.stat === 'attrCoef' ||
    ((m.stat === 'critBonus' || m.stat === 'gather') && m.mul !== undefined) ||
    (m.stat === 'damageDealtMult' && (worn || m.add !== undefined))
  )
    throw new Error('Invalid damage stat modifier: ' + m.stat);
}
interface CopyDef {
  id: string;
  description: string;
  mods?: readonly (StatMod | TalentMod)[];
  damageMods?: readonly DamageMod[];
  takenMods?: readonly DamageMod[];
}
/** Check the declaration against both operators, including the case where a line requires both. */
export function validateDamageCopy(d: CopyDef, worn = false): void {
  const required = new Set<string>();
  function damage(m: DamageMod) {
    if (!m.source?.trim() || !Number.isFinite(m.value) || !['gather', 'compound'].includes(m.zone))
      throw new Error('Invalid damage mod: ' + d.id);
    for (const key of Object.keys(m.when ?? {}))
      if (!activeConditions.has(key as keyof HitCondition)) throw new Error('Unsupported hit condition: ' + key);
    required.add(m.zone === 'gather' ? '[+]' : '[×]');
  }
  for (const m of [...(d.damageMods ?? []), ...(d.takenMods ?? [])]) damage(m);
  for (const entry of d.mods ?? []) {
    if ('kind' in entry && entry.kind === 'damage') {
      damage(entry.mod);
      continue;
    }
    if ('kind' in entry && entry.kind === 'ability' && entry.field === 'damage') required.add('[×]');
    const m = !('kind' in entry) ? entry : entry.kind === 'stat' ? entry.mod : null;
    if (!m) continue;
    validateStatMod(m, worn);
    if (m.stat === 'gather' || m.stat === 'critBonus') required.add('[+]');
    if ((m.stat === 'damageDealtMult' || m.stat === 'power') && m.mul !== undefined && m.mul !== 1)
      required.add('[×]');
  }
  for (const tag of ['[+]', '[×]'])
    if (required.has(tag) !== d.description.includes(tag))
      throw new Error('Damage tag mismatch: ' + d.id + ' ' + tag);
}
