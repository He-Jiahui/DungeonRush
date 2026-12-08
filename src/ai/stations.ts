import type { Entity, Vec2 } from '../core/types';
import { vdist } from '../core/math';
/** Humans occupy no assigned slot. Pair remaining companions with the distant empty plates first. */
export function stationFor(self: Entity, party: Entity[], plates: Vec2[], remaining: number): Vec2 | undefined {
  const humans = party.filter((m) => m.kind === 'player'),
    empty = plates.filter((p) => !humans.some((h) => vdist(h.pos, p) <= 1.5));
  const nearestHuman = (p: Vec2) => Math.min(...humans.map((h) => vdist(h.pos, p)));
  const ordered = [...empty].sort((a, b) => nearestHuman(b) - nearestHuman(a) || a.x - b.x || a.z - b.z);
  if (humans.length && empty.length === plates.length && remaining > 0.7) ordered.pop();
  const available = party.filter((m) => m.kind === 'companion');
  for (const p of ordered) {
    available.sort((a, b) => vdist(a.pos, p) - vdist(b.pos, p) || a.id - b.id);
    const next = available.shift();
    if (next === self) return p;
  }
  return undefined;
}
