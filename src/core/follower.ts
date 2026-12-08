import { vdist, yawOf, yawTo } from './math';
import type { Entity, IWorld, Vec2, Zone } from './types';

const PET_RADIUS = 0.38;
const behindFlank = 2.25;
const slotTurns = [0, 1, -1, 2, -2, 3, -3, 4];

/** The same destination is used for ordinary pursuit, spawning at heel and an instant Sic. */
export function followerSlot(world: IWorld, pet: Zone, owner: Entity, prey?: Entity): Vec2 {
  const anchor = prey ?? owner;
  const side = pet.def.bound?.fiend === 'emberling' ? -1 : pet.def.bound?.fiend === 'coalhound' ? 1 : pet.id % 2 ? 1 : -1;
  const heading = Math.hypot(owner.vel.x, owner.vel.z) > 0.1 ? yawOf(owner.vel) : owner.yaw;
  const yaw = prey ? yawTo(prey.pos, owner.pos) + side * 0.65 : heading + side * behindFlank;
  const radius = prey ? prey.radius + PET_RADIUS : 2;
  const at = (angle: number) => ({ x: anchor.pos.x + radius * Math.sin(angle), z: anchor.pos.z + radius * Math.cos(angle) });
  for (const turn of slotTurns) {
    const candidate = at(yaw + turn * Math.PI / 4);
    if (vdist(owner.pos, candidate) >= owner.radius + PET_RADIUS && world.isWalkable(candidate, PET_RADIUS)
        && world.lineOfSight(anchor.pos, candidate)) return candidate;
  }
  return at(yaw);
}

/** Correct overlap after movement (including when an actor dashes through the pet). */
export function clearFollowerBody(pos: Vec2, actor: Entity, toward: Vec2): void {
  const clearance = actor.radius + PET_RADIUS;
  if (vdist(pos, actor.pos) >= clearance) return;
  const yaw = vdist(pos, actor.pos) > 1e-6 ? yawTo(actor.pos, pos) : yawTo(actor.pos, toward);
  pos.x = actor.pos.x + Math.sin(yaw) * clearance;
  pos.z = actor.pos.z + Math.cos(yaw) * clearance;
}
