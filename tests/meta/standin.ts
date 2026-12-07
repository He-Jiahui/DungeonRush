/**
 * Test-only stand-in classes. When a seat has a single registered class, multi-class tests register a second one built
 * from the seat's founding kit with every id renamed into the new key's namespace (registered in the test process only).
 * With the real class modules wired in, the real second class of the seat is used instead.
 */
import type { ClassKey, ClassKit, Role } from '../../src/core/types';
import { classesForRole } from '../../src/core/types';
import { allClasses, hasClass } from '../../src/core/registry';
import { HOLDFAST_KIT, LUMENWEAVER_KIT, VESPERBLADE_KIT, registerClassContent, registerClassKit } from '../../src/data';

const FOUNDING: Record<Role, { kit: ClassKit; prefix: string; perk: string }> = {
  tank: { kit: HOLDFAST_KIT, prefix: 'tank.', perk: 'perk.tank.' },
  dps: { kit: VESPERBLADE_KIT, prefix: 'dps.', perk: 'perk.dps.' },
  healer: { kit: LUMENWEAVER_KIT, prefix: 'heal.', perk: 'perk.heal.' },
};

/** deep copy that renames every id in the founding namespace (abilities, talents, perks) into key's namespace */
function renamed<T>(v: T, from: { prefix: string; perk: string }, key: string): T {
  if (typeof v === 'string') {
    if (v.startsWith(from.perk)) return ('perk.' + key + '.' + v.slice(from.perk.length)) as T;
    if (v.startsWith(from.prefix)) return (key + '.' + v.slice(from.prefix.length)) as T;
    return v;
  }
  if (Array.isArray(v)) return v.map((x) => renamed(x, from, key)) as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = renamed(x, from, key);
    return out as T;
  }
  return v;
}

/** a stand-in kit for `key`, cloned from its seat's founding kit (statuses stay shared with the founding class) */
export function standInKit(key: ClassKey): ClassKit {
  const seat = classesForRole('tank').includes(key) ? 'tank' : classesForRole('dps').includes(key) ? 'dps' : 'healer';
  const from = FOUNDING[seat];
  const kit = renamed({ def: from.kit.def, abilities: from.kit.abilities, companionBuild: from.kit.companionBuild, perks: from.kit.perks }, from, key);
  kit.def = { ...kit.def, id: 'class.standin.' + key, key, name: 'Stand-in ' + key, tagline: 'Test double of ' + from.kit.def.name + '.' };
  for (const a of kit.abilities) a.name = a.name + ' (' + key + ')';
  for (const t of kit.def.talents) t.name = t.name + ' (' + key + ')';
  for (const p of kit.perks) p.name = p.name + ' (' + key + ')';
  return { ...kit, statuses: [] };
}

/**
 * A second registered class for the seat: the first registered non-founding class, or else a stand-in registered now
 * under the seat's first non-founding key.
 */
export function secondClass(seat: Role): ClassKey {
  registerClassContent();
  const real = allClasses().find((c) => c.role === seat && c.key !== seat);
  if (real) return real.key;
  const key = classesForRole(seat).find((k) => k !== seat)!;
  if (!hasClass(key)) registerClassKit(standInKit(key));
  return key;
}
