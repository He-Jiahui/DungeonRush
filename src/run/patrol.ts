import { vdist } from '../core/math';
import type { IWorld, RoomDef, Vec2 } from '../core/types';
import { cellIndex } from './validate';

/** Validate the approach and the repeated loop, for each body in formation. */
export function validatePatrol(world: IWorld, room: RoomDef, route: Vec2[], radius: number, spawn: Vec2 = route[0]): void {
  if (!['pack', 'corridor'].includes(room.kind) || route.length < 2)
    throw new Error('Patrol requires a combat room and a loop');
  const { layout } = world;
  const doors = new Set(layout.doors.flatMap((d) => d.cells));
  const floor = layout.elevation?.[cellIndex(layout, spawn)];
  const path = [spawn, ...route, route[0]];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    const steps = Math.max(1, Math.ceil(vdist(a, b) / 0.25));
    for (let j = 0; j <= steps; j++) {
      const p = { x: a.x + ((b.x - a.x) * j) / steps, z: a.z + ((b.z - a.z) * j) / steps };
      const cell = cellIndex(layout, p);
      if (
        !world.isWalkable(p, radius) ||
        p.x - radius < room.minX ||
        p.x + radius >= room.maxX ||
        p.z - radius < room.minZ ||
        p.z + radius >= room.maxZ ||
        vdist(p, room.entry) < 8 ||
        doors.has(cell) ||
        layout.elevation?.[cell] !== floor
      )
        throw new Error('Unsafe patrol segment in ' + room.id);
    }
  }
}
