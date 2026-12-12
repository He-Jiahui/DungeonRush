import type { AbilityDef } from '../core/types';
import rows from '../data/skill-axes';
import { activeProject } from '../objects/project';
import type { SkillAxis } from '../timeline/axis';
import { applyMontage } from './compile';
import type { SkillMontage } from './model';
import { asMontage, axisProjection, storedSkill, type SkillAsset } from './projection';
import { montageFromDef, upgradeAxis } from './upgrade';

export const montages = new Map<string, SkillMontage>();
export const axes = new Map<string, SkillAxis>();
const projections = new WeakMap<SkillAxis, SkillMontage>();

/** The legacy editor and v1 pack tools can temporarily publish a draft by replacing its projection. */
export function viewMontage(id: string) {
  const axis = axes.get(id);
  if (!axis) return montages.get(id);
  let m = projections.get(axis);
  if (!m) projections.set(axis, m = asMontage(axis));
  return m;
}

export function installSkill(asset: SkillAsset) {
  asset=storedSkill(asset);
  if (asset.version === 2) {
    montages.set(asset.id, asset);
    // A clone of the public v1 read model is an independent v1 import. It must not carry a
    // second (stale) authority when existing tools change its timings, effects or clips.
    const {montage,...projection} = axisProjection(asset);
    axes.set(asset.id, projection);
    projections.set(projection, asset);
    return asset;
  }
  const parent = axes.get(asset.id);
  const a = parent ? { ...asset, rules: asset.rules ?? parent.rules, flows: asset.flows ?? parent.flows } : asset;
  axes.set(a.id, a);
  const m = upgradeAxis(a);
  projections.set(a, m);
  montages.set(a.id, m);
  return m;
}
for (const row of rows) installSkill(row);
for (const row of activeProject.axes) installSkill(row);

export function registeredSkill(def: AbilityDef) {
  return applyMontage(def, montages.get(def.id) ?? montageFromDef(def));
}

/** Import boundary for v1 backups and existing tools, never a simulation path. */
export function applyAxis(def: AbilityDef, asset?: SkillAsset) {
  if (!asset) return registeredSkill(def);
  return applyMontage(def, asset.version === 2 ? asset : asset.montage ?? projections.get(asset) ?? upgradeAxis(asset, def));
}
