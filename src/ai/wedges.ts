import { angleDiff, vdist, yawTo } from '../core/math';
import { pattern } from '../mechanics/library';
import type { Entity, Vec2, IWorld, ResolvedShape } from '../core/types';
import { primaryShape } from './common';
export function wedgesFor(hostile: Entity): ResolvedShape[] {
  const out: ResolvedShape[] = [];
  for (const st of hostile.abilities) {
    const row = pattern(st.def.pattern);
    if (row?.family !== 'T' && row?.id !== 'MP-079') continue;
    const s = primaryShape(st.def);
    const reach = s?.kind === 'cone' ? s.range : s?.kind === 'line' ? s.length : st.def.range;
    if (reach <= 0) continue;
    const arc =
      s?.kind === 'cone' ? s.arcDeg : s?.kind === 'line' ? (Math.atan2(s.width / 2, s.length) * 360) / Math.PI : 90;
    out.push({
      kind: 'cone',
      pos: { ...hostile.pos },
      yaw: hostile.yaw + (row.tags.includes('rear') ? Math.PI : 0),
      range: reach + 2,
      arcDeg: Math.min(360, arc + 30),
    });
  }
  return out;
}
export function tankBearing(w: IWorld, self: Entity, h: Entity, centre: Vec2, stand: number): Vec2 {
  const current = yawTo(h.pos, self.pos),
    desired = yawTo(centre, h.pos);
  const at = (a: number, r: number) => ({ x: h.pos.x + Math.sin(a) * r, z: h.pos.z + Math.cos(a) * r });
  if (h.action?.phase === 'windup' || Math.abs(angleDiff(current, desired)) < Math.PI / 9) return at(current, stand);
  const alternatives = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4];
  let best = desired;
  for (const off of alternatives)
    if (w.isWalkable(at(desired + off, stand + 3), self.radius)) {
      best = desired + off;
      break;
    }
  let turn = angleDiff(current, best);
  const blocked = w
    .party()
    .filter((m) => m !== self && vdist(m.pos, h.pos) <= stand + 3)
    .some((m) => {
      const off = angleDiff(current, yawTo(h.pos, m.pos));
      return Math.sign(off) === Math.sign(turn) && Math.abs(off) < Math.abs(turn);
    });
  if (blocked) turn -= Math.sign(turn) * 2 * Math.PI;
  return at(current + Math.sign(turn) * Math.min(Math.abs(turn), Math.PI / 4), stand);
}
