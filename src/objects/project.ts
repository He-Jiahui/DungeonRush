import embedded from './server-project.json';
import type { SkillAxis } from '../timeline/axis';
import type { GameObject } from './catalog';

/** Only native axes live here. A custom skill owns its axis in its object definition. */
export interface ProjectConfig {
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
export interface ImportedModel {id:string;name:string;hash:string;bones?:string[];motions:{id:string;name:string;duration:number}[]}
export type ProjectOverlay = Omit<ProjectConfig, 'objects'> & { objects: GameObject[] | null };
export let activeProject: ProjectOverlay = embedded as ProjectOverlay;
export function selectProject(project: ProjectOverlay) {
  activeProject = project;
}
