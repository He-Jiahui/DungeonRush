import type { ProjectConfig } from '../objects/project';
import { asMontage } from '../montage/projection';
export type StoredProject=ReturnType<typeof storedProject>;

/** Old imports are readable, but editor outputs always contain native v2 documents. */
export function storedProject(p:ProjectConfig) {
  return {...p,axes:p.axes.map(a=>asMontage(a)),objects:p.objects.map(o=>o.kind==='skill'?{...o,axis:asMontage(o.axis)}:o)};
}
