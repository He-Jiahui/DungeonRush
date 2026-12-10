import type { IWorld, ReplicatedEntity, RoomDef, RunState, WorldView } from '../core/types';

const inRoom = (member: ReplicatedEntity, room: RoomDef) =>
  member.pos.x >= room.minX && member.pos.x < room.maxX && member.pos.z >= room.minZ && member.pos.z < room.maxZ;

export const FIELD_AID_PERCENT = 35;

/** The local prompt and authoritative input use the same eligibility, including for split LAN parties. */
export function fieldAidOffer(run: RunState, world: WorldView, player: ReplicatedEntity) {
  const room = run.rooms[run.roomIndex];
  if (run.phase !== 'active' || !run.threadTokens || !run.beat?.grade || run.beat.room !== room?.id ||
      room.state !== 'cleared' || !player.alive || player.downed || player.stunned || player.action?.phase === 'windup') return;
  const result = run.beats.at(-1);
  if (result?.room !== room.id || result.aidSpent) return;
  const bounds = world.layout.rooms.find(r => r.id === room.id);
  if (!bounds) return;
  // In an open dungeon the second authored station can be in the next gallery.
  // The party that just secured it may spend the charge at that station as well.
  const atSite = (p:ReplicatedEntity) => inRoom(p,bounds) || run.beat!.actors.some(a=>
    a.fixtureKind && Math.hypot(a.x-p.pos.x,a.z-p.pos.z)<=3 &&
    (a.y===undefined || p.pos.y===undefined || Math.abs(a.y-p.pos.y)<1.7) && world.lineOfSight(p.pos,a));
  if(!atSite(player))return;
  const allies = world.party().filter(atSite);
  if (allies.some(p => p.hp <= p.stats.maxHp * 0.75)) return { allies, result };
}

export function useFieldAid(run: RunState, world: IWorld): void {
  for (const player of world.party()) {
    if (player.kind !== 'player' || !player.intent.interact) continue;
    const offer = fieldAidOffer(run, world, player);
    if (!offer) continue;
    player.intent.interact = false;
    let healed = 0;
    for (const ally of offer.allies) {
      const target = world.getEntity(ally.id)!;
      healed += world.heal(null, target, target.stats.maxHp * FIELD_AID_PERCENT / 100, { canCrit: false });
    }
    if (!healed) return;
    offer.result.aidSpent = true;
    run.threadTokens--;
    run.beat!.tokens = run.threadTokens;
    world.announce({ key: 'route.aidUsed', params: { hp: Math.round(healed), n: run.threadTokens } }, 'success', 3);
    return;
  }
}
