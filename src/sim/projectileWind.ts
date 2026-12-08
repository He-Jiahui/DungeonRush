import type { ProjectileWind, Vec2 } from '../core/types';

/** Extra eastward travel for a flight segment. Time runs from 0 to 1 over the segment. */
export function eastwardDrift(wind: ProjectileWind, start: Vec2, dx: number, dz: number): number {
  const [west, south, east, north] = wind.rect;
  let enter = 0, leave = 1;
  // Wind cannot change z, so first clip the flight to the length of the bridge.
  if (dz === 0) {
    if (start.z < south || start.z >= north) return 0;
  } else {
    const a = (south - start.z) / dz, b = (north - start.z) / dz;
    enter = Math.max(0, Math.min(a, b));
    leave = Math.min(1, Math.max(a, b));
  }
  let x = start.x + enter * dx;
  if (x < west || x >= east) {
    const edge = x < west ? west : east;
    if ((x < west && dx <= 0) || (x >= east && dx >= 0)) return 0;
    enter += (edge - x) / dx;
    x = edge;
  }
  if (enter >= leave) return 0;

  const windDx = Math.hypot(dx, dz) * wind.eastPerMetre;
  const blownDx = dx + windDx;
  const duration = leave - enter;
  if (blownDx === 0) return duration * windDx;
  const exitTime = ((blownDx > 0 ? east : west) - x) / blownDx;
  if (exitTime >= duration) return duration * windDx;
  // At the east edge a shallow upwind shot can balance against the wind until it leaves in z.
  const edgeDrift = blownDx > 0 && dx < 0 ? -dx * (duration - exitTime) : 0;
  return exitTime * windDx + edgeDrift;
}
