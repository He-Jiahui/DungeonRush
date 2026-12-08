import { vdist } from '../core/math';
import type { IWorld, RoomDef, Vec2 } from '../core/types';
import { cellIndex } from './validate';

/** Validate whole segments including the closing edge, for each body in formation. */
export function validatePatrol(world: IWorld, room: RoomDef, route: Vec2[], radius: number): void {
  if (!['pack', 'corridor'].includes(room.kind) || route.length < 2)
    throw new Error('Patrol requires a combat room and a loop');
  const { layout } = world;
  const doors = new Set(layout.doors.flatMap((d) => d.cells));
  const floor = layout.elevation?.[cellIndex(layout, route[0])];
  for (let i = 0; i < route.length; i++) {
    const a = route[i],
      b = route[(i + 1) % route.length];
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
