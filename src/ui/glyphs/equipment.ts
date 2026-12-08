import type { GearSlot, Role } from '../../core/types';
import { polygon as p, line as l, ring as r, disc as d, shade as s, light, type Drawing } from './flat';

type BoundSlot = Exclude<GearSlot, 'charm' | 'signet'>;
// The weapon families replace the seat default when the item base is known.
const weapons: Record<string, Drawing> = {
  wardmaul: [p(1,7,5,6,8,7,7,11,5,14,2,12),l(7,13,12,5),p(8,3,10,1,15,5,13,8)],
  oathbreaker: [l(3,14,10,6),p(6,4,9,1,12,2,14,4,13,7,10,8,7,7),s(l(8,4,11,6))],
  gloamfangs: [p(1,12,5,8,10,2,9,7,5,11,3,14),p(7,12,10,9,15,4,14,9,11,12,9,15)],
  thornpair: [p(2,3,6,5,9,9,7,11,4,8),l(7,10,10,14),p(14,2,13,6,10,9,8,7,11,4),l(8,8,4,13)],
  lumenrod: [l(3,14,9,6),p(7,5,9,2,12,1,12,4,10,7),s(l(8,8,12,8,14,5))],
  dawnstaff: [l(4,14,8,8,10,6,12,6,14,4,13,2,11,2),d(10,4,1.2),s(p(7,8,10,8,9,11,6,13))],
};
const seats: Record<BoundSlot, Record<Role, Drawing>> = {
  weapon: { tank: weapons.wardmaul, dps: weapons.gloamfangs, healer: weapons.dawnstaff },
  helm: {
    tank: [p(2,6,4,3,8,2,12,3,14,6,14,12,11,14,10,10,6,10,5,14,2,12),s(l(4,7,12,7))],
    dps: [p(3,8,5,5,12,2,10,5,14,4,11,9,8,10,5,14,5,10,2,11),s(l(5,8,9,6))],
    healer: [p(2,13,5,9,5,5,8,2,11,3,12,7,10,10,12,13,15,13,12,15,8,13,6,11),s(p(7,7,9,4,11,6,10,9,8,10))],
  },
  armor: {
    tank: [p(1,6,3,2,6,2,8,4,10,2,13,2,15,6,13,8,12,13,8,15,4,13,3,8),s(l(4,7,8,9,12,7))],
    dps: [p(4,2,7,4,10,3,12,1,13,5,11,7,10,10,11,13,8,15,5,12,6,8,3,5),s(l(6,8,11,4))],
    healer: [p(5,2,8,4,11,2,13,5,11,8,12,11,15,14,10,14,7,12,4,15,1,13,5,9,5,6,2,8,3,4),s(l(7,5,9,7,8,10))],
  },
  grips: {
    tank: [p(2,4,4,3,5,4,6,2,8,3,10,2,12,4,12,7,14,6,15,8,12,11,11,14,4,14,4,10,2,8),s(l(4,6,10,6)),s(l(5,11,10,11))],
    dps: [p(3,6,4,3,6,8,6,2,8,1,8,7,10,2,12,2,10,8,13,5,14,6,11,11,8,14,5,12),s(l(6,10,9,9))],
    healer: [p(2,14,4,10,5,8,4,4,5,2,7,7,9,2,10,3,9,7,12,4,13,5,11,9,8,10,7,13,4,15),s(p(8,11,11,10,12,13,14,14,11,15))],
  },
  boots: {
    tank: [p(3,2,11,2,10,8,12,9,14,10,15,13,13,14,2,14,2,10,4,8),s(l(4,5,9,5)),s(l(4,12,13,12))],
    dps: [p(5,2,10,1,9,6,8,9,10,11,15,11,12,14,6,13,2,11,3,9,5,8),s(l(6,5,8,4))],
    healer: [p(3,2,10,3,12,1,11,5,8,8,8,11,10,12,14,10,13,13,10,15,4,13,3,10,5,6),s(l(5,4,8,5,10,4))],
  },
  relic: {
    tank: [p(3,3,13,3,14,8,11,13,8,15,4,12,2,8),s(p(5,6,11,6,10,9,8,11,6,9))],
    dps: [p(3,11,8,2,12,1,11,6,6,13,2,15),s(l(5,11,9,5))],
    healer: [p(2,3,7,4,13,2,12,7,9,10,8,12,12,13,13,14,3,14,4,13,7,12,6,9,3,7),s(l(4,5,8,6,11,4))],
  },
};
export function gearDrawing(slot: GearSlot, role?: Role, base?: string) {
  if (slot === 'weapon' && base && weapons[base]) return weapons[base];
  return role && slot !== 'charm' && slot !== 'signet' ? seats[slot][role] : undefined;
}
export const currencies: Record<'shards' | 'bindthread' | 'emberglass', Drawing> = {
  shards: [p(2,5,8,2,14,5,12,11,7,15,3,11), s(p(2,5,7,7,7,15,3,11)), light(p(2,5,8,2,14,5,7,7))],
  // Cord loop, two loose ends and a contrasting strand crossing the tied bight.
  bindthread: [r(7,7,4.7),l(9,11,11,14),l(11,10,14,12),s(r(10.7,10.2,2.1)),light(l(9.1,9.3,12,11))],
  // Two separated pieces, faceted faces, and the spark clear of the fracture.
  emberglass: [p(2,6,5,2,8,3,6,7,7,9,5,14,2,10),p(10,5,12,7,12,10,7,14,9,9,8,7),s(p(3,7,5,4,4,11)),light(p(12,1,13,3,15,4,13,5,12,7,11,5,9,4,11,3))],
};
