import type { AbilityDef, Anchor, EffectDef, Entity, ResolvedShape, Shape, Vec2 } from '../core/types';

type ShapeTarget = Pick<Entity,'pos'|'radius'>;

function anchorPos(at: Anchor | undefined, origin: Vec2, aimPoint: Vec2, target: ShapeTarget | null): Vec2 | null {
  switch (at ?? 'self') {
    case 'self':
      return { x: origin.x, z: origin.z };
    case 'aim':
      return { x: aimPoint.x, z: aimPoint.z };
    case 'target':
      return target ? { x: target.pos.x, z: target.pos.z } : null;
  }
}

/**
 * Pins an ability shape in world space. Cones and lines start at origin along yaw; circles and rings sit on their
 * anchor. A 'target' shape resolves to the target's body circle (null without a target), which is only used for
 * telegraph decals: effect code hits the contextual target directly.
 */
export function resolveShape(shape: Shape, origin: Vec2, yaw: number, aimPoint: Vec2, target: ShapeTarget | null): ResolvedShape | null {
  const result=pin(shape,origin,yaw,aimPoint,target);
  if(result && shape.plane==='ground')result.low=true;
  return result;
}
function pin(shape: Shape, origin: Vec2, yaw: number, aimPoint: Vec2, target: ShapeTarget | null): ResolvedShape | null {
  const y = Number.isFinite(yaw) ? yaw : 0;
  switch (shape.kind) {
    case 'circle': {
      const pos = anchorPos(shape.at, origin, aimPoint, target);
      return pos ? { kind: 'circle', pos, yaw: y, radius: shape.radius } : null;
    }
    case 'ring': {
      const pos = anchorPos(shape.at, origin, aimPoint, target);
      return pos ? { kind: 'ring', pos, yaw: y, inner: shape.inner, outer: shape.outer } : null;
    }
    case 'cone':
      return { kind: 'cone', pos: { x: origin.x, z: origin.z }, yaw: y, range: shape.range, arcDeg: shape.arcDeg };
    case 'line':
      return { kind: 'line', pos: { x: origin.x, z: origin.z }, yaw: y, length: shape.length, width: shape.width };
    case 'target':
      return target ? { kind: 'circle', pos: { x: target.pos.x, z: target.pos.z }, yaw: y, radius: target.radius } : null;
  }
}

function hasDamage(effects: readonly EffectDef[] | undefined): boolean {
  return !!effects && effects.some((e) => e.type === 'damage');
}

/**
 * Telegraph for an 'auto' ability: the footprint of the first effect that deals damage at release
 * (a damage shape, a projectile lane, a lobbed projectile's landing blast, or a zone at its anchor).
 */
export function autoTelegraph(def: AbilityDef, origin: Vec2, yaw: number, aimPoint: Vec2, target: ShapeTarget | null): ResolvedShape | null {
  const payloads=def.timedEffects?[...def.effects,...def.timedEffects.map(key=>key.effect)]:def.effects;
  for (const eff of payloads) {
    switch (eff.type) {
      case 'damage':
        return resolveShape(eff.shape, origin, yaw, aimPoint, target);
      case 'projectile': {
        if (eff.lob) {
          const blast = eff.onExpire?.find((e) => e.type === 'damage');
          if (blast && blast.type === 'damage') return resolveShape(blast.shape, aimPoint, yaw, aimPoint, null);
          continue;
        }
        if (!hasDamage(eff.onHit) && !hasDamage(eff.onExpire)) continue;
        return { kind: 'line', pos: { x: origin.x, z: origin.z }, yaw, length: eff.range, width: eff.radius * 2 };
      }
      case 'zone': {
        if (!hasDamage(eff.onTick)) continue;
        const at = anchorPos(eff.at, origin, aimPoint, target) ?? { x: aimPoint.x, z: aimPoint.z };
        return resolveShape(eff.shape, at, yaw, at, null);
      }
      default:
        continue;
    }
  }
  return null;
}

/** the telegraph an ability shows during its wind-up (party abilities default to none, hostile ones to auto) */
export function telegraphFor(def: AbilityDef, hostile: boolean, origin: Vec2, yaw: number, aimPoint: Vec2, target: ShapeTarget | null): ResolvedShape | null {
  const t = def.telegraph ?? (hostile ? 'auto' : 'none');
  if (t === 'none') return null;
  if (t === 'auto') return autoTelegraph(def, origin, yaw, aimPoint, target);
  return resolveShape(t, origin, yaw, aimPoint, target);
}
