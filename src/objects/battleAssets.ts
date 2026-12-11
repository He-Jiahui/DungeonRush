import examples from './effect-examples.json';
import {bindGameplay} from '../objects/gameplayData';
import type { EffectDef } from '../core/types';
import { activeProject } from './project';
import { effectNames, recipe } from './recipes';

export interface BattleAsset {
  id: string;
  name: string;
  effect: EffectDef;
}
export interface BattleLibrary {
  items: BattleAsset[];
  removed: string[];
}
const builtins = new Map<string, BattleAsset>();
for (const [id, name] of Object.entries(effectNames)) {
  let effect = recipe(id);
  if (!effect) {
    if (id === 'projectile')
      effect = {
        type: 'projectile',
        speed: 10,
        range: 12,
        radius: 0.22,
        visual: 'bolt',
        onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1 } }],
      };
    else if (id === 'heal')
      effect = { type: 'heal', affects: 'allies', shape: { kind: 'target' }, amount: { power: 1 } };
    else if (id === 'damage')
      effect = {
        type: 'damage',
        affects: 'enemies',
        shape: { kind: 'cone', range: 3, arcDeg: 90 },
        amount: { power: 1 },
      };
    else throw Error('战斗事件缺少定义 ' + id);
  }
  builtins.set(id,bindGameplay('battle',id,{id,name,effect}));
}
for(const [type,effect] of Object.entries(examples))if(!builtins.has(type)){
  const asset:BattleAsset={id:type,name:type,effect:effect as unknown as EffectDef};builtins.set(type,bindGameplay('battle',type,asset));
}
for(const type of ['soundCue','hitPause'] as const){const asset:BattleAsset={id:type,name:type==='soundCue'?'播放空间音效':'打击停顿',effect:{type,sound:'hit.crit',gain:1,duration:.06}};builtins.set(type,bindGameplay('battle',type,asset));}
export const intrinsicBattle = (id: string) => builtins.has(id);
export function battleCatalog(library = activeProject.battleAssets) {
  const entries = new Map(builtins);
  for (const item of library?.items ?? []) entries.set(item.id, item);
  for (const id of library?.removed ?? []) entries.delete(id);
  return entries;
}
export const battles = battleCatalog();
export function storeBattle(value: BattleAsset) {
  const next = structuredClone(value),
    lib = (activeProject.battleAssets ??= { items: [], removed: [] });
  lib.items = lib.items.filter((a) => a.id !== next.id).concat(next);
  lib.removed = lib.removed.filter((id) => id !== next.id);
  battles.set(next.id, next);
}
export function eraseBattle(library: BattleLibrary, id: string) {
  library.items = library.items.filter((a) => a.id !== id);
  if (intrinsicBattle(id) && !library.removed.includes(id)) library.removed.push(id);
}
