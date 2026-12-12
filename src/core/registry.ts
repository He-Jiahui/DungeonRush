/**
 * Global content registries. Each content module exposes a register*() function that fills these;
 * src/content.ts calls them all exactly once (installContent()).
 * Lookups throw on unknown ids so typos fail loudly in tests.
 */
import type { AbilityDef, AffixDef, BrainFactory, ClassDef, ClassKey, CustomEffectFn, EnemyDef, StatusDef } from './types';
import {bindGameplay,type DataGroup} from '../objects/gameplayData';
import {registeredSkill} from '../montage/catalog';
import {currentAsset} from '../objects/project';
import { validateDamageCopy } from './damageContent';
import { CLASS_KEYS } from './types';

let collecting=false;
export function registeringNative(value:boolean){collecting=value;}
function nativeDef<T extends object>(kind:DataGroup,id:string,value:T):T{
  if(!collecting)return value;
  const loaded=bindGameplay(kind,id,value);
  if(loaded!==value){for(const field of Object.keys(value))Reflect.deleteProperty(value,field);Object.assign(value,loaded);}
  return value;
}
const abilities = new Map<string, AbilityDef>();
const statuses = new Map<string, StatusDef>();
const enemies = new Map<string, EnemyDef>();
const brains = new Map<string, BrainFactory>();
const customEffects = new Map<string, CustomEffectFn>();
/** keyed by ClassKey: several classes can share a role (party seat) */
const classes = new Map<ClassKey, ClassDef>();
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

export const registerAbilities = (defs: AbilityDef[]): void => defs.forEach((d) => put(abilities, 'ability', d.id, registeredSkill(nativeDef('ability',d.id,d))));
export const registerStatuses = (defs: StatusDef[]): void => defs.forEach((d) => { validateDamageCopy(d); put(statuses, 'status', d.id, nativeDef('status',d.id,d)); });
export const registerEnemies = (defs: EnemyDef[]): void => defs.forEach((d) => put(enemies, 'enemy', d.id, nativeDef('enemy',d.id,d)));
export const registerBrain = (id: string, factory: BrainFactory): void => put(brains, 'brain', id, nativeDef('brain',id,{implementation:factory}).implementation);
export function registerCustomEffect(id:string,fn:CustomEffectFn){
  const config=nativeDef('handler',id,{implementation:fn,mode:'native' as 'native'|'effects',effects:[] as import('./types').EffectDef[]});
  const effect:CustomEffectFn=config.mode==='native'?config.implementation:Object.assign(
    (world:Parameters<CustomEffectFn>[0],ctx:Parameters<CustomEffectFn>[1])=>world.applyEffects(ctx.caster,config.effects,ctx),{delivery:{effects:config.effects}});
  put(customEffects,'custom effect',id,effect);
}
export const registerClasses = (defs: ClassDef[]): void => defs.forEach((d) => { d.talents.forEach(t => validateDamageCopy(t, false, id => statuses.get(id))); put(classes, 'class', d.key, nativeDef('hero',d.key,d)); });
export const registerAffixes = (defs: AffixDef[]): void => defs.forEach((d) => { validateDamageCopy(d); put(affixes, 'affix', d.id, nativeDef('affix',d.id,d)); });

export const abilityTemplate = (id: string): AbilityDef => get(abilities, 'ability', id);
export const getAbility = (id: string): AbilityDef => abilityTemplate(currentAsset('skill',id));
export const hasAbility = (id: string): boolean => abilities.has(id);
export const getStatus = (id: string): StatusDef => get(statuses, 'status', id);
export const hasStatusDef = (id: string): boolean => statuses.has(id);
export const enemyTemplate = (id: string): EnemyDef => get(enemies, 'enemy', id);
export const getEnemy = (id: string): EnemyDef => enemyTemplate(currentAsset('unit',id));
export const hasEnemy = (id: string): boolean => enemies.has(id);
export const getBrainFactory = (id: string): BrainFactory => get(brains, 'brain', id);
export const hasBrain = (id: string): boolean => brains.has(id);
export const customDelivery = (id: string) => customEffects.get(id)?.delivery;
export const getCustomEffect = (id: string): CustomEffectFn => get(customEffects, 'custom effect', id);
/** a Role is a valid key: it names the founding class of that seat */
export const classTemplate = (key: ClassKey): ClassDef => get(classes, 'class', key);
export const getClass = (key: ClassKey): ClassDef => classTemplate(currentAsset('unit',key) as ClassKey);
export const hasClass = (key: ClassKey): boolean => classes.has(key);
export const getAffix = (id: string): AffixDef => get(affixes, 'affix', id);

export const allAbilities = (): AbilityDef[] => [...abilities.values()];
export const allStatuses = (): StatusDef[] => [...statuses.values()];
export const allEnemies = (): EnemyDef[] => [...enemies.values()];
/** registered classes in hub order (CLASS_KEYS: seat by seat, founding class first) */
export const allClasses = (): ClassDef[] => CLASS_KEYS.flatMap((k) => classes.get(k) ?? []);
export const allAffixes = (): AffixDef[] => [...affixes.values()];

/** tests only */
export function clearRegistries(): void {
  abilities.clear(); statuses.clear(); enemies.clear(); brains.clear(); customEffects.clear(); classes.clear(); affixes.clear();
}
