/** Small dressing helpers shared by the dungeon blueprints. */
import type { PropDef, Rng, Vec2 } from '../../core/types';
import type { LayoutCanvas } from '../canvas';

/** points on a circle around c, starting at angle a0 (radians, 0 = +Z) */
export function ring(c: Vec2, r: number, count: number, a0 = 0): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < count; i++) {
    const a = a0 + (i / count) * Math.PI * 2;
    out.push({ x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r });
  }
  return out;
}

export function jitter(p: Vec2, rng: Rng, amount: number): Vec2 {
  return { x: p.x + rng.range(-amount, amount), z: p.z + rng.range(-amount, amount) };
}

/** a light source prop (brazier, crystal …) with its point light; the light is only added if the prop fits */
export function litProp(
  c: LayoutCanvas, kind: PropDef['kind'], pos: Vec2, color: number, opts: { solidRadius?: number; scale?: number; height?: number; intensity?: number; radius?: number; flicker?: boolean; yaw?: number } = {},
): boolean {
  const ok = c.prop(kind, pos, opts.yaw ?? 0, opts.scale ?? 1, opts.solidRadius ?? 0.5);
  if (ok) c.light(pos, opts.height ?? 1.8, color, opts.intensity ?? 2.2, opts.radius ?? 9, opts.flicker ?? false);
  return ok;
}

/** try candidate spots in a seeded order and keep the first `want` that pass the canvas clearance rules */
export function scatter(rng: Rng, spots: Vec2[], want: number, place: (pos: Vec2, rng: Rng) => boolean): number {
  const order = spots.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    const t = order[i];
    order[i] = order[j];
    order[j] = t;
  }
  let placed = 0;
  for (const p of order) {
    if (placed >= want) break;
    if (place(p, rng)) placed++;
  }
  return placed;
}

/** pick k distinct items in a seeded order */
export function pickSome<T>(rng: Rng, items: readonly T[], k: number): T[] {
  const pool = items.slice();
  const out: T[] = [];
  while (out.length < k && pool.length > 0) out.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  return out;
}
