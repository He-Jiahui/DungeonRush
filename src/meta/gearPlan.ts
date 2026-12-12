import {
  CLASS_ROLE, seatRole, type Role, type SpecIndex,
  GEAR_SLOTS,
  PARTY_SEATS,
  type ClassKey,
  type CompanionPicks,
  type GearSlot,
  type Item,
  type PartySeat,
  type Profile,
  type SeatSpec,
} from '../core/types';
import { specRole } from '../core/specs';
import { companionSpec, resolveCompanion } from '../core/party';
import { perkActiveFor } from '../data';
import { canWear } from './gear';
import { companionBuild, humanAverageBuild } from './progression';

export interface LoanPiece {
  item: Item;
  source: 'standard' | 'bag' | 'equipped';
  ownerSeat?: PartySeat;
  peerId?: number;
  owner?: string;
}
export type SeatGear = Record<GearSlot, LoanPiece>;
export type GearPlan = Partial<Record<PartySeat, SeatGear>>;
import {GRADE_ORDER,SLOT_WEIGHT} from '../data/gear/budget';
const priority = { standard: 0, bag: 1, equipped: 2 };
export function comparePieces(a: LoanPiece, b: LoanPiece, cls: ClassKey) {
  return (
    b.item.ilvl - a.item.ilvl ||
    GRADE_ORDER.indexOf(b.item.grade) - GRADE_ORDER.indexOf(a.item.grade) ||
    b.item.upgrade - a.item.upgrade ||
    Number(perkActiveFor(b.item, cls)) - Number(perkActiveFor(a.item, cls)) ||
    priority[b.source] - priority[a.source] ||
    PARTY_SEATS.indexOf(a.ownerSeat!) - PARTY_SEATS.indexOf(b.ownerSeat!) ||
    (a.peerId ?? 0) - (b.peerId ?? 0) ||
    (a.item.uid < b.item.uid ? -1 : Number(a.item.uid > b.item.uid))
  );
}
interface AiSeat {
  seat: PartySeat;
  cls: ClassKey;
  floor: Item[];
  equipped?: Profile['roles'][ClassKey]['gear'];
}
export function planCompanionGear(ai: AiSeat[], bag: LoanPiece[]): GearPlan {
  const plan: GearPlan = {},
    claimed = new Set<string>();
  // A bag loan is unique per lender. An explicitly shared piece is available
  // once per wearing class, even if that class fills several companion seats.
  const identity = (piece: LoanPiece, cls: ClassKey) =>
    JSON.stringify([piece.peerId ?? 0, piece.item.uid, piece.source === 'equipped' ? cls : null]);
  for (const { seat, cls, floor, equipped } of ai) {
    const gear = {} as SeatGear;
    for (const item of floor) {
      const slot = item.slot,
        own = equipped?.[slot];
      const candidates: LoanPiece[] = [{ item, source: 'standard' }, ...bag.filter((p) => p.item.slot === slot)];
      if (own) candidates.push({ item: own, source: 'equipped' });
      const best = candidates
        .filter((p) => p.source === 'standard' || (!claimed.has(identity(p, cls)) && canWear(p.item, cls, seatRole(seat))))
        .sort((a, b) => comparePieces(a, b, cls))[0];
      gear[slot] = best;
      if (best.source !== 'standard') claimed.add(identity(best, cls));
    }
    plan[seat] = gear;
  }
  return plan;
}
export function localGearPlan(p: Profile, player: ClassKey, picks: Partial<CompanionPicks>,
  playerSeat: Role = specRole({classKey:player,spec:p.roles[player].spec??0}), specs = p.companionSpecs): GearPlan {
  const ai = PARTY_SEATS.filter((seat) => seat !== playerSeat).map((seat) => {
    const cls = resolveCompanion(seat, picks[seat], p.companions[seat]);
    return {
      seat,
      cls,
      floor: companionBuild(p, cls, player, companionSpec(seat, cls, specs?.[seat]), playerSeat).gear,
      equipped: cls === player ? undefined : (seatRole(seat) === CLASS_ROLE[cls] ? p.roles[cls].gear : p.roles[cls].gearByRole?.[seatRole(seat)]),
    };
  });
  return planCompanionGear(
    ai,
    p.inventory.map((item) => ({ item, source: 'bag' })),
  );
}
export function lanGearPlan(seats: SeatSpec[], picks: Partial<CompanionPicks>, specs?: Partial<Record<PartySeat,SpecIndex>>): GearPlan {
  if (!seats.length) return {};
  const summaries = seats.map((s) => s.summary);
  const ai = PARTY_SEATS.filter((seat) => !seats.some((s) => s.seat === seat)).map((seat) => {
    const cls = resolveCompanion(seat, picks[seat]);
    return { seat, cls, floor: humanAverageBuild(summaries, cls, companionSpec(seat, cls, specs?.[seat])).gear };
  });
  return planCompanionGear(
    ai,
    seats.flatMap((s) =>
      (s.bag ?? []).map((item) => ({
        item,
        source: 'bag',
        owner: s.name,
        ownerSeat: s.seat,
        peerId: s.peerId ?? PARTY_SEATS.indexOf(s.seat) + 1,
      })),
    ),
  );
}
export const plannedItems = (gear: SeatGear) => GEAR_SLOTS.map((slot) => gear[slot].item);
export const planScore = (gear: SeatGear) =>
  Math.round(plannedItems(gear).reduce((sum, it) => sum + it.ilvl*SLOT_WEIGHT[it.slot], 0) / 4.8);
