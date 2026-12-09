import { bindRoadEncounters } from './roadEncounters';
import { roadFloors } from './roadFloors';
import { bastionDefense } from './bastion';
import { makeRng, vdistSq } from '../core/math';
import type { IWorld, RunState, Shape, Vec2 } from '../core/types';
import type { Blueprint } from './blueprint';

/** A director-owned zone shares its one resolved footprint with the decal, AI and damage scan. */
export function markGround(
  world: IWorld,
  id: string,
  pos: Vec2,
  shape: Shape,
  warn: number,
  damage: number,
  duration = 0,
  yaw = 0,
) {
  return world.spawnZone({
    ownerId: 0,
    team: 'hostile',
    pos,
    yaw,
    abilityId: id,
    def: {
      type: 'zone',
      at: 'self',
      shape,
      delay: warn,
      duration,
      interval: id === 'herd.stampede' ? 4 : 1,
      neutralDamage: damage,
      visual: id === 'grassfire' ? 'fire_pool' : id === 'weather.lightning' ? 'storm' : 'quake',
      onTick: [],
    },
  });
}

export function wildernessRuntime(world: IWorld, bp: Blueprint, state: RunState) {
  const rng = makeRng(state.options.seed ?? 1).fork('wilderness');
  const hazards = bp.ambient?.filter((a) => a.kind === 'hazard') ?? [];
  const wind = -(Math.PI / 4 + (rng.next() * Math.PI) / 2);
  if (bp.info.theme.style === 'steppe') state.wind = wind;
  const encounter = bindRoadEncounters(world, state);
  const bastion = bp.info.id === 'dg.steppe' ? bastionDefense(world, state) : undefined;
  const floors = bp.overlays ? roadFloors(world, bp, state) : undefined;
  let pull = 0,
    lastRoom = '';
  const next = new Map<string, number>();
  const ash = new Set<string>();
  return (dt: number, room: string) => {
    bastion?.(dt);
    encounter();
    floors?.(dt, room);
    const party = world.party();
    const boss = state.bossId === null ? undefined : world.getEntity(state.bossId);
    if (
      room !== lastRoom ||
      !world.hostiles().some((h) => h.inCombat) ||
      (boss && world.hasStatus(boss, 'st.boss.ward'))
    ) {
      for (const z of world.zones.slice()) if (z.def.neutralDamage !== undefined && !z.abilityId?.startsWith('beat.')) world.removeZone(z.id);
      pull = 0;
      next.clear();
      lastRoom = room;
      return;
    }
    pull += dt;
    if (pull < 6 || !party.length) return;
    for (const a of hazards) {
      if (room==='ford'&&a.id==='herd.stampede'&&state.beat?.room==='ford'&&!state.beat.grade)continue;
      if (!a.rooms.includes(room) || pull < (next.get(a.id) ?? (a.id === 'herd.stampede' ? 20 : 6))) continue;
      next.set(a.id, pull + (a.period ?? (a.id === 'grassfire' ? 7 : 9)));
      const target = rng.pick(party).pos;
      const cap = Math.min(...party.map((e) => e.stats.maxHp)) * 0.35;
      const hit = Math.min(75 * state.scaling.dmgMult, cap);
      if (a.lane) {
        world.announce({ key: 'announce.ambient.stampede' }, 'warning', a.warn ?? 4);
        const [x0, z0, x1, z1] = a.lane;
        markGround(
          world,
          a.id,
          { x: (x0 + x1) / 2, z: z1 },
          { kind: 'line', length: z1 - z0, width: x1 - x0 },
          a.warn ?? 4,
          hit,
          3,
          Math.PI,
        );
      } else if (a.id === 'weather.lightning' && (!boss || state.bossPhase === 3)) {
        const rod = world.layout.props.find(
          (p, i) =>
            !state.fallenPiers?.includes(i) &&
            ['rubble', 'stalagmite'].includes(p.kind) &&
            vdistSq(p.pos, target) <= (room==='rise'&&state.cairn?64:25),
        );
        if(rod&&room==='rise'&&(state.cairn??0)>=2)world.schedule(1.6,()=>{for(const e of world.hostiles().filter(e=>e.inCombat&&vdistSq(e.pos,rod.pos)<=100).slice(0,3)){world.dealDamage(null,e,hit,{abilityId:'beat.cairn'});if(state.cairn===3)world.applyStatus(e,'st.staggered',{duration:2})}});
        markGround(world, a.id, rod?.pos ?? target, { kind: 'circle', radius: 4 }, 1.6, rod ? 0 : hit);
      } else if (a.id === 'grassfire') {
        const source = world.hostiles().find((h) => h.inCombat && /torchrunner|outrider|unbridled/.test(h.defId));
        if (!source) continue;
        const cell = Math.floor(source.pos.x) + ',' + Math.floor(source.pos.z);
        if (ash.has(cell)) continue;
        ash.add(cell);
        const zone = markGround(world, a.id, source.pos, { kind: 'circle', radius: 2 }, 1.2, hit * 0.25, state.pledge===1?3:6, wind);
        zone.def.drift = { x: Math.sin(wind), z: Math.cos(wind) };
      } else if (a.spots?.length) {
        const spots = a.spots.filter((p) =>
          world.layout.rooms.find(
            (r) => r.id === room && p.x >= r.minX && p.x < r.maxX && p.z >= r.minZ && p.z < r.maxZ,
          ),
        );
        if (spots.length) markGround(world, a.id, rng.pick(spots), { kind: 'circle', radius: 3 }, a.warn ?? 1.8, hit);
      }
    }
  };
}
