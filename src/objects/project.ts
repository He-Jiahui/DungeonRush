import embedded from './server-project.json';
import type { SkillAxis } from '../timeline/axis';
import type { GameObject } from './catalog';

/** Only native axes live here. A custom skill owns its axis in its object definition. */
export interface ProjectConfig {
  notifyClasses?:import('../montage/model').NotifyClass[];
  gameplay?:import('./gameplayData').GameplayData;
  worldContent?:import('./worldContent').WorldContent;
  statuses?:import('./statusAsset').StatusAsset[];
  replacements?: AssetReplacement[];
  motionAssets?:import('../timeline/assets').NativeMotionRecord[];
  modelAssets?:import('./modelCatalog').ModelRecord[];
  battleAssets?:import('./battleAssets').BattleLibrary;
  motions?:import('./motionData').BakedMotion[];
  models?: ImportedModel[];
  equipment?: import('../data/items').EquipmentTemplate[];
  equipmentReplacements?: import('../data/gear/replacements').EquipmentReplacement[];
  gearPowers?: import('../data/gear/powers').PowerOverrides;
  version: 1;
  axes: SkillAxis[];
  objects: GameObject[];
}
export type ReplaceableKind = 'skill'|'unit'|'fx';
export interface AssetReplacement {
  from: {kind:ReplaceableKind;id:string};
  to: {kind:ReplaceableKind;id:string};
}
export interface ImportedModel {id:string;name:string;hash:string;bones?:string[];motions:{id:string;name:string;duration:number}[]}
/** Embedded animation IDs end with their immutable GLB animation index. */
export function embeddedClipIndex(modelId:string, motionId:string) {
  if (!motionId.startsWith(modelId + '/')) return -1;
  const suffix = motionId.slice(modelId.length + 1);
  const index = Number(suffix);
  return Number.isSafeInteger(index) && index >= 0 && String(index) === suffix ? index : -1;
}
export type ProjectOverlay = Omit<ProjectConfig, 'objects'> & { objects: GameObject[] | null };
export let activeProject: ProjectOverlay = embedded as ProjectOverlay;
let replacements = indexReplacements(activeProject.replacements);
function indexReplacements(rows: AssetReplacement[] = []) {
  return new Map(rows.map(r => [r.from.kind+'/'+r.from.id,r.to.id]));
}
export function currentAsset(kind:ReplaceableKind,id:string) {
  return replacements.size ? replacements.get(kind+'/'+id) ?? id : id;
}
export let portableBaseline:string|undefined;
export function selectPortableProject(project:ProjectConfig){portableBaseline=JSON.stringify(project);selectProject(project);}
export function selectProject(project: ProjectOverlay) {
  activeProject = project;
  replacements = indexReplacements(project.replacements);
}
