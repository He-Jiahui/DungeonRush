import type { AbilityDef, ResolvedShape, Vec2, WorldView } from './types';
import { autoTelegraph, resolveShape, telegraphFor } from '../sim/shapes';

export function groundPoint(world: Pick<WorldView,'nearestWalkable'>, origin:Vec2, range:number, point:Vec2):Vec2 {
  const dx=point.x-origin.x, dz=point.z-origin.z;
  const distance=Math.hypot(dx,dz);
  return world.nearestWalkable(distance>range && distance>0 ?
    {x:origin.x+dx/distance*range,z:origin.z+dz/distance*range} : {...point},0);
}

export function groundFootprint(def:AbilityDef, origin:Vec2, point:Vec2):ResolvedShape {
  const yaw=Math.atan2(point.x-origin.x,point.z-origin.z);
  const declared=telegraphFor(def,false,origin,yaw,point,null);
  if (declared) return declared;
  for (const effect of def.effects) {
    if (effect.type==='zone') {
      const center=effect.at==='self'?origin:point;
      const shape=resolveShape(effect.shape,center,yaw,center,null);
      if (shape) return shape;
    } else if ('shape' in effect && effect.shape) {
      const shape=resolveShape(effect.shape,origin,yaw,point,null);
      if (shape) return shape;
    }
  }
  // A point-only teleport or scripted placement gets a small cursor.
  return autoTelegraph(def,origin,yaw,point,null) ?? {kind:'circle',pos:{...point},yaw,radius:.22};
}
