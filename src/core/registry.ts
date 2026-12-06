/**
 * Global content registries. Each content module exposes a register*() function that fills these;
 * src/content.ts calls them all exactly once (installContent()).
 * Lookups throw on unknown ids so typos fail loudly in tests.
 */
import type { AbilityDef, AffixDef, BrainFactory, ClassDef, CustomEffectFn, EnemyDef, Role, StatusDef } from './types';

const abilities = new Map<string, AbilityDef>();
const statuses = new Map<string, StatusDef>();
const enemies = new Map<string, EnemyDef>();
const brains = new Map<string, BrainFactory>();
const customEffects = new Map<string, CustomEffectFn>();
const classes = new Map<Role, ClassDef>();
const affixes = new Map<string, AffixDef>();

function put<K, V>(map: Map<K, V>, kind: string, key: K, value: V): void {
  if (map.has(key)) throw new Error('duplicate ' + kind + ' id: ' + String(key));
  map.set(key, value);
}
function get<K, V>(map: Map<K, V>, kind: string, key: K): V {
  const v = map.get(key);
  if (v === undefined) throw new Error('unknown ' + kind + ' id: ' + String(key));
  return v;
}

export const registerAbilities = (defs: AbilityDef[]): void => defs.forEach((d) => put(abilities, 'ability', d.id, d));
export const registerStatuses = (defs: StatusDef[]): void => defs.forEach((d) => put(statuses, 'status', d.id, d));
export const registerEnemies = (defs: EnemyDef[]): void => defs.forEach((d) => put(enemies, 'enemy', d.id, d));
export const registerBrain = (id: string, factory: BrainFactory): void => put(brains, 'brain', id, factory);
export const registerCustomEffect = (id: string, fn: CustomEffectFn): void => put(customEffects, 'custom effect', id, fn);
export const registerClasses = (defs: ClassDef[]): void => defs.forEach((d) => put(classes, 'class', d.role, d));
export const registerAffixes = (defs: AffixDef[]): void => defs.forEach((d) => put(affixes, 'affix', d.id, d));

export const getAbility = (id: string): AbilityDef => get(abilities, 'ability', id);
export const hasAbility = (id: string): boolean => abilities.has(id);
export const getStatus = (id: string): StatusDef => get(statuses, 'status', id);
export const hasStatusDef = (id: string): boolean => statuses.has(id);
export const getEnemy = (id: string): EnemyDef => get(enemies, 'enemy', id);
export const hasEnemy = (id: string): boolean => enemies.has(id);
export const getBrainFactory = (id: string): BrainFactory => get(brains, 'brain', id);
export const hasBrain = (id: string): boolean => brains.has(id);
export const getCustomEffect = (id: string): CustomEffectFn => get(customEffects, 'custom effect', id);
export const getClass = (role: Role): ClassDef => get(classes, 'class', role);
export const getAffix = (id: string): AffixDef => get(affixes, 'affix', id);

export const allAbilities = (): AbilityDef[] => [...abilities.values()];
export const allStatuses = (): StatusDef[] => [...statuses.values()];
export const allEnemies = (): EnemyDef[] => [...enemies.values()];
export const allClasses = (): ClassDef[] => [...classes.values()];
export const allAffixes = (): AffixDef[] => [...affixes.values()];

/** tests only */
export function clearRegistries(): void {
  abilities.clear(); statuses.clear(); enemies.clear(); brains.clear(); customEffects.clear(); classes.clear(); affixes.clear();
}
