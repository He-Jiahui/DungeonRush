import embedded from './server-project.json';
import type { SkillAxis } from '../timeline/axis';
import type { GameObject } from './catalog';

/** Only native axes live here. A custom skill owns its axis in its object definition. */
export interface ProjectConfig {
  equipment?: import('../data/items').EquipmentTemplate[];
  version: 1;
  axes: SkillAxis[];
  objects: GameObject[];
}
export type ProjectOverlay = Omit<ProjectConfig, 'objects'> & { objects: GameObject[] | null };
export let activeProject: ProjectOverlay = embedded as ProjectOverlay;
export function selectProject(project: ProjectOverlay) {
  activeProject = project;
}
