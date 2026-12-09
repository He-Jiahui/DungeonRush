import type { IGameSession, PartyMode, Role } from '../src/core/types';
import { createSession } from '../src/game/session';
import type { PackSpec } from '../src/run/blueprint';
import { progressedProfile } from '../tests/integration/progress';

export const auditSeeds = [...Array(32).keys(), ...Array.from({ length: 16 }, (_, i) => 240 + i), 1024, 65535];
export const gallerySites = ['gallery@65,81', 'gallery@79,73'] as const;
export const onlyMaul = (kit: readonly string[]) => kit.length === 1 && kit[0] === 'e.crusher.maul';

// Director pack membership is host-only. Use the authored coordinates; optional rooms shift pack IDs.
type HostPack = { spec: PackSpec; packId: number; members: number[]; pending?: unknown[] };
function packAt(session: IGameSession, site: string) {
  const { rooms } = session.director as unknown as { rooms: { packs: HostPack[] }[] };
  const matches = rooms.flatMap(r => r.packs).filter(({ spec }) => `${spec.room}@${spec.at.x},${spec.at.z}` === site);
  if (matches.length !== 1) throw new Error(`Expected one pack at ${site}, found ${matches.length}`);
  return matches[0];
}
function members(session: IGameSession, pack: HostPack) {
  if (pack.pending?.length) throw new Error(`Unexpected pending members in pack ${pack.packId}`);
  return pack.members.map(id => {
    const e = session.world.getEntity(id);
    if (!e || e.packId !== pack.packId) throw new Error(`Missing member ${id} in pack ${pack.packId}`);
    return e;
  });
}
const dungeonId = 'dg.emberfall';
export function galleryCheck(seed: number, partyMode: PartyMode, role: Role) {
  const options = { dungeonId, depth: 4, seed, partyMode, role };
  const session = createSession(options, progressedProfile(role, 4, seed));
  const packs = gallerySites.map(site => packAt(session, site));
  if (packs[0].packId === packs[1].packId) throw new Error('Gallery anchors resolve to the same pack');
  return packs.map((pack, i) => {
    const kits = members(session, pack).filter(e => e.defId === 'mob.ember.crusher').map(e => e.abilities.map(a => a.def.id));
    return { ...options, site: gallerySites[i], pack: pack.packId, kits, decision: 't729s4815',
      status: kits.length === 1 && onlyMaul(kits[0]) ? 'accepted-by-John' : 'unexpected-kit' };
  });
}
export function causewayCheck(seed: number, partyMode: PartyMode, role: Role) {
  const options = { dungeonId, depth: 1, seed, partyMode, role };
  const session = createSession(options, progressedProfile(role, 1, seed));
  const site = 'causeway@28,30', pack = packAt(session, site), bodies = members(session, pack);
  const kits = bodies.map(e => ({ id: e.defId, abilities: e.abilities.map(a => a.def.id) }));
  const count = (id: string, ability: string) => kits.filter(k => k.id === id && k.abilities.length === 1 && k.abilities[0] === ability).length;
  const match = kits.length === 4 && count('mob.ember.thrall', 'e.thrall.hack') === 3 && count('mob.ember.bomber', 'e.bomber.fuse') === 1;
  const hp = bodies.reduce((n, e) => n + e.hp, 0), forces = bodies.reduce((n, e) => n + e.forces, 0);
  const witness = seed === 242 && partyMode === 'party' && role === 'dps';
  // The four accepted kits predate the 0.92 escort-health adjustment in 1323e03.
  const expectedHp = 1666.5 * .92;
  return { ...options, site, pack: pack.packId, kits, hp, forces, decision: witness ? 't729s4806' : null,
    status: witness ? (match && Math.abs(hp-expectedHp)<=Number.EPSILON*expectedHp && forces === 7 ? 'accepted-by-John' : 'unexpected-kit') :
      (match ? 'observed-match' : 'OPEN') };
}
