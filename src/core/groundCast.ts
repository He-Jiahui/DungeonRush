import type { AbilityDef, EffectDef, ResolvedShape, SlotKey, Vec2, WorldView } from './types';
import { autoTelegraph, resolveShape, telegraphFor } from '../sim/shapes';

export function groundPoint(world: Pick<WorldView,'nearestWalkable'>, origin:Vec2, range:number, point:Vec2):Vec2 {
  const dx=point.x-origin.x, dz=point.z-origin.z;
  const distance=Math.hypot(dx,dz);
  return world.nearestWalkable(distance>range && distance>0 ?
    {x:origin.x+dx/distance*range,z:origin.z+dz/distance*range} : {...point},0);
}

function directedArea(e: EffectDef): boolean {
  const shape = e.type === 'selectEnemies' && e.select.kind === 'nearestFirst'
    ? e.select.shape : 'shape' in e ? e.shape : undefined;
  return shape?.kind === 'cone' || shape?.kind === 'line' ||
    (e.type === 'selectParty' && e.select.kind === 'behindCaster') ||
    (e.type === 'dash' && e.direction === 'aim') ||
    (e.type === 'projectile' && (!!e.pierce || (e.count ?? 1) > 1));
}

/** Unit and self casts stay immediate, as do basic attacks and reactive dodges. */
export function areaSkill(def: AbilityDef, slot: SlotKey): boolean {
  if (def.targeting === 'ground') return true;
  if (def.targeting !== 'direction' || slot === 'basic' || slot === 'dodge') return false;
  return def.effects.some(directedArea) || !!def.channelEffects?.some(directedArea);
}

export function groundFootprint(def:AbilityDef, origin:Vec2, point:Vec2):ResolvedShape {
  const yaw=Math.atan2(point.x-origin.x,point.z-origin.z);
  const declared=telegraphFor(def,false,origin,yaw,point,null);
  if (declared) return declared;
  const effects = def.channelEffects ? [...def.channelEffects, ...def.effects] : def.effects;
  for (const effect of effects) {
    if (effect.type === 'selectEnemies' && effect.select.kind === 'nearestFirst') {
      const shape = resolveShape(effect.select.shape, origin, yaw, point, null);
      if (shape) return shape;
    }
    if (effect.type === 'selectParty' && effect.select.kind === 'behindCaster') {
      return {kind:'cone', pos:{...origin}, yaw:yaw + Math.PI, range:effect.select.range, arcDeg:180};
    }
    if (effect.type === 'projectile' && !effect.lob) {
      if ((effect.count ?? 1) > 1 && effect.spreadDeg)
        return {kind:'cone', pos:{...origin}, yaw, range:effect.range, arcDeg:effect.spreadDeg};
      return {kind:'line', pos:{...origin}, yaw, length:effect.range, width:effect.radius * 2};
    }
    if (effect.type === 'dash' && effect.direction === 'toAimPoint') {
      for (const hit of effect.onArrive ?? []) {
        if (!('shape' in hit) || !hit.shape) continue;
        const shape = resolveShape(hit.shape, point, yaw, point, null);
        if (shape) return shape;
      }
    }
    if (effect.type === 'distract' || effect.type === 'detonateZone') {
      const radius = effect.type === 'distract' ? effect.radius : effect.fallback.shape.radius;
      return {kind:'circle', pos:{...point}, yaw, radius};
    }
    if (effect.type === 'dash' && def.targeting === 'direction') {
      return {kind:'line', pos:{...origin}, yaw:yaw + (effect.direction === 'back' ? Math.PI : 0), length:effect.distance, width:1};
    } else if (effect.type==='zone') {
      const center=effect.at==='self'?origin:point;
      const shape=resolveShape(effect.shape,center,yaw,center,null);
      if (shape) return shape;
    } else if ('shape' in effect && effect.shape) {
      const shape=resolveShape(effect.shape,origin,yaw,point,null);
      if (shape) return shape;
    }
  }
  // A point-only teleport or scripted placement gets a small cursor.
  return autoTelegraph(def,origin,yaw,point,null) ?? {kind:'circle',pos:{...point},yaw,radius:.5};
}
