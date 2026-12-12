import { authored, unitObject, type UnitObject, type GameObject } from './catalog';
import {
  abilityTemplate,enemyTemplate,classTemplate,
  hasAbility,
  hasClass,
  hasEnemy,
  registerAbilities,
  registerClasses,
  registerEnemies,
  allClasses,
  allEnemies,
} from '../core/registry';
import {
  CLASS_KEYS,
  CLASS_APTITUDE,
  CLASS_ROLE,
  type ClassKey,
  type ClassDef,
  type EnemyDef,
} from '../core/types';
import { applyAxis, installSkill } from '../montage/catalog';
import { replaceDefinition } from '../montage/compile';
import {projectedSkill} from '../montage/projection';
import {sourceModel} from './modelCatalog';
import {applyPlayerSettings} from './playerSettings';
import {currentAsset} from './project';
import {roomCastById} from '../run/beats/casts';
export function unitFrom(d: ClassDef | EnemyDef): UnitObject {
  const player = 'key' in d;
  return {
    version: 1,
    kind: 'unit',
    id: player ? d.key : d.id,
    base: player ? d.key : d.id,
    model: player ? d.key : d.id,
    name: d.name,
    player,
    stats: structuredClone(player ? d.baseStats : d.stats),
    visual: structuredClone(d.visual),
    radius: player ? 0.5 : d.radius,
    brain: player ? 'player' : d.brain,
    brainParams: player ? {} : { ...d.brainParams },
    abilities: player ? [...new Set(Object.values(d.loadout))] : [...d.abilities],
    loadout: player ? { ...d.loadout } : undefined,
    motions: {},
    sockets: { handR: [0, 0, 0], handL: [0, 0, 0], weapon: [0, 0, 0] },
  };
}
const nativeUnits = new Map<string,UnitObject>();
export const unitParent=(id:string)=>nativeUnits.get(id);
export function units() {
  const data = new Map(
    [...allClasses(), ...allEnemies()].map((d) => {
      const u = unitFrom(d);
      return [u.id, u] as const;
    }),
  );
  for (const o of authored.values()) if (o.kind === 'unit') data.set(o.id, o);
  for (const id of data.keys()) if(currentAsset('unit',id)!==id)data.delete(id);
  return data;
}
export function installObject(o: GameObject) {
  if (o.kind === 'fx') return;
  if (o.kind === 'skill') {
    o.axis=projectedSkill(o.axis);
    if(o.axis.rules)o.axis.rules={...o.axis.rules,name:o.name};
    installSkill(o.axis);
    const def = applyAxis({ ...structuredClone(roomCastById.get(o.base)??abilityTemplate(o.base)), id: o.id, name: o.name }, o.axis);
    if (hasAbility(o.id)) replaceDefinition(abilityTemplate(o.id), def);
    else registerAbilities([def]);
    return;
  }
  if(!nativeUnits.has(o.base))nativeUnits.set(o.base,unitFrom(o.player?classTemplate(o.base as ClassKey):enemyTemplate(o.base)));
  if (o.player) {
    const key = o.id as ClassKey,
      base = classTemplate(o.base as ClassKey),
      d = structuredClone(base);
    const loadout = { ...d.loadout, ...o.loadout };
    Object.assign(d, {
      id: key,
      key,
      name: o.name,
      visual: o.visual,
      baseStats: { ...base.baseStats, ...o.stats },
      loadout,
    });
    d.specs = d.specs?.map((s) => {
      const replace = (id: string) => {
        const slot = Object.entries(base.loadout).find(([, v]) => v === id)?.[0] as
          | keyof typeof loadout
          | undefined;
        return slot ? (loadout[slot] ?? id) : id;
      };
      const changedStats = Object.fromEntries(
        Object.entries(o.stats).filter(([k, v]) => v !== base.baseStats[k as keyof typeof base.baseStats]),
      );
      return {
        ...s,
        id: key === base.key ? s.id : key + '.' + s.id.split('.').at(-1),
        baseStats: { ...s.baseStats, ...changedStats },
        visual: { ...s.visual, ...o.visual },
        kit: {
          basic: replace(s.kit.basic),
          heavy: replace(s.kit.heavy),
          ult: replace(s.kit.ult),
          dodge: replace(s.kit.dodge),
        },
        pool: [...new Set([...s.pool.map(replace), ...o.abilities])],
        defaultLoadout: s.defaultLoadout.map(replace),
      };
    });
    if(o.profession)applyPlayerSettings(d,o.profession);
    if (hasClass(key)) Object.assign(classTemplate(key), d);
    else {
      if (!CLASS_KEYS.includes(key)) (CLASS_KEYS as ClassKey[]).push(key);
      Object.assign(CLASS_ROLE, { [key]: base.role });
      Object.assign(CLASS_APTITUDE, { [key]: CLASS_APTITUDE[base.key] });
      registerClasses([d]);
    }
  } else {
    const base = enemyTemplate(o.base);
    const d = {
      ...structuredClone(base),
      id: o.id,
      name: o.name,
      stats: { ...base.stats, ...o.stats },
      visual: o.visual,
      radius: o.radius,
      brain: o.brain,
      brainParams: o.brainParams,
      abilities: [...o.abilities],
    };
    if (hasEnemy(o.id)) Object.assign(enemyTemplate(o.id), d);
    else registerEnemies([d]);
  }
}
export function installObjects() {
  for (const o of authored.values()) if (o.kind === 'skill') installObject(o);
  for (const o of authored.values()) if (o.kind === 'unit') installObject(o);
}
export function modelId(id: string) {
  return sourceModel(unitObject(id)?.model ?? id);
}
