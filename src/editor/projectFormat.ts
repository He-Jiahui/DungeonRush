import type { ProjectConfig } from '../objects/project';
import { storedSkill } from '../montage/projection';

/** Replace compatibility projections only at the persistence boundary. Untouched v1 records
 * stay byte-stable until the catalog migration. A v2 record never embeds another document. */
export function storedProject(p:ProjectConfig) {
  return {...p,axes:p.axes.map(storedSkill),objects:p.objects.map(o=>o.kind==='skill'?{...o,axis:storedSkill(o.axis)}:o)} as ProjectConfig;
}
