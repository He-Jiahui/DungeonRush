import type { DamageMod, HitCondition } from './damage';
import type { StatMod, StatusDef, TalentMod } from './types';

const activeConditions = new Set<keyof HitCondition>([
  'bound', 'school',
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
export function validateDamageCopy(d: CopyDef, worn = false, status?: (id: string) => StatusDef | undefined): void {
  const required = new Set<string>();
  function damage(m: DamageMod) {
    if (!m.source?.trim() || !Number.isFinite(m.value) || !['gather', 'compound'].includes(m.zone))
      throw new Error('Invalid damage mod: ' + d.id);
    for (const key of Object.keys(m.when ?? {}))
      if (!activeConditions.has(key as keyof HitCondition)) throw new Error('Unsupported hit condition: ' + key);
    required.add(m.zone === 'gather' ? '[+]' : '[×]');
  }
  for (const m of [...(d.damageMods ?? []), ...(d.takenMods ?? [])]) damage(m);
  const entries = [...(d.mods ?? [])];
  // A talent can grant its bonus by applying a status (Afterimage does this on dodge).
  for (const entry of d.mods ?? []) {
    if (!('kind' in entry) || entry.kind !== 'addEffect' || entry.effect.type !== 'status') continue;
    const applied = status?.(entry.effect.status);
    if (!applied) continue;
    entries.push(...(applied.mods ?? []));
    for (const m of [...(applied.damageMods ?? []), ...(applied.takenMods ?? [])]) damage(m);
  }
  for (const entry of entries) {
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
