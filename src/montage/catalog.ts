import type { AbilityDef } from '../core/types';
import rows from '../data/skill-axes';
import { activeProject } from '../objects/project';
import type { SkillAxis } from '../timeline/axis';
import { applyMontage } from './compile';
import type { SkillMontage } from './model';
import { axisProjection, type SkillAsset } from './projection';
import { montageFromDef, upgradeAxis } from './upgrade';

export const montages = new Map<string, SkillMontage>();
export const axes = new Map<string, SkillAxis>();

export function installSkill(asset: SkillAsset) {
  if (asset.version === 2) {
    montages.set(asset.id, asset);
    axes.set(asset.id, axisProjection(asset));
    return asset;
  }
  const parent = axes.get(asset.id);
  const a = parent ? { ...asset, rules: asset.rules ?? parent.rules, flows: asset.flows ?? parent.flows } : asset;
  axes.set(a.id, a);
  const m = upgradeAxis(a);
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
  return applyMontage(def, asset.version === 2 ? asset : upgradeAxis(asset, def));
}
