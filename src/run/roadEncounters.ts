import { arenaOf, edgePoints, spawnMults, summon } from '../bosses/arena';
import { changePier } from './standingStones';
import { getNav } from '../ai/nav';
import { vdistSq, yawTo } from '../core/math';
import type { Entity, IWorld, RunState, Vec2, Shape } from '../core/types';

// Run-owned timers watch actual releases, so an interrupted cast cannot trigger its scenery effect.
export function bindRoadEncounters(world: IWorld, run: RunState) {
  const passes = new Map<number, number>();
  const bolts = new Map<number, number>();
  const arrears = new Map<number, Entity>();
  function marked(caster: Entity, at: Vec2, shape: Shape, delay: number, damage: number, yaw = 0, duration = 0) {
    return world.spawnZone({
      ownerId: caster.id,
      team: 'hostile',
      pos: at,
      yaw,
      abilityId: caster.defId + '.ground',
      def: {
        type: 'zone',
        at: 'self',
        shape,
        delay,
        duration,
        interval: 1,
        visual: duration ? 'fire_pool' : 'quake',
        onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: damage }, canCrit: false }],
      },
    });
  }
  const piers = world.layout.props.flatMap((p, i) => (p.kind === 'stalagmite' && p.pos.z > 140 ? [i] : []));
  const pending = new Set<number>();
  const missedCharges = new Set<number>();
  function topple(e: Entity) {
    const fallen = (run.fallenPiers ??= []);
    if (fallen.length + pending.size >= 4) return;
    const i = piers
      .filter((k) => !fallen.includes(k) && !pending.has(k))
      .sort((a, b) => vdistSq(e.pos, world.layout.props[a].pos) - vdistSq(e.pos, world.layout.props[b].pos))[0];
    if (i === undefined) return;
    if(run.braced?.includes(i)){run.braced=run.braced.filter(k=>k!==i);world.applyStatus(e,'st.staggered',{duration:1.5});return}
    pending.add(i);
    const at = world.layout.props[i].pos;
    const outward=run.threadTokens===4&&e.custom.phase===3&&!e.custom.fellOutward;if(outward){e.custom.fellOutward=true;run.outwardPier=i}
    marked(e, at, { kind: 'line', length: 8, width: 2.8 }, 1.6, 1, yawTo(at, e.pos)+(outward?Math.PI:0));
    world.schedule(1.6, () => {
      pending.delete(i);
      if (!e.alive || !e.inCombat || world.party().length === 0) return;
      fallen.push(i);
      changePier(world.layout, i, true);
      getNav(world).invalidate();
    });
  }
  const penance = new Map<number, number>();
  const smoke = new Map<number, number>();
  world.onEvent((ev) => {
    // A shielded hit still connected. A dodge or an empty lane leaves the bull exposed.
    if (ev.type === 'damage' && ev.abilityId === 'boss.cinderhorn.1' && ev.srcId !== null &&
        world.getEntity(ev.targetId)?.team === 'party' && ev.amount + ev.absorbed > 0)
      missedCharges.delete(ev.srcId);
    if (ev.type === 'bossEngage' && ev.defId === 'boss.burgrave' && run.pledge!==0) {
      const lord = world.getEntity(ev.id);
      if (lord)
        for (const pos of edgePoints(world, arenaOf(world, lord), 2))
          summon(world, lord, 'mob.town.watch.liveryman', pos, spawnMults(lord, 30000, 100));
    }
    if (ev.type === 'damage' && ev.srcId !== null && ev.amount > 0) {
      const victim = world.getEntity(ev.targetId),
        source = world.getEntity(ev.srcId);
      if (victim?.alive && source?.team === 'party') {
        if (
          victim.defId.endsWith('.footpad') &&
          ev.amount >= victim.stats.maxHp * 0.18 &&
          world.time >= (smoke.get(victim.id) ?? 0)
        ) {
          smoke.set(victim.id, world.time + 6);
          world.teleport(
            victim,
            world.nearestWalkable(
              { x: source.pos.x + Math.cos(source.yaw) * 2, z: source.pos.z - Math.sin(source.yaw) * 2 },
              victim.radius,
            ),
          );
        }
        if ((penance.get(victim.id) ?? 0) > world.time)
          world.dealDamage(victim.id, source, ev.amount * 0.5, {
            raw: true,
            canCrit: false,
            abilityId: 'e.penitent.penance',
          });
      }
    }
    if (ev.type === 'death') {
      const dead = world.getEntity(ev.id);
      if (dead?.defId.endsWith('.gust')) marked(dead, ev.pos, { kind: 'circle', radius: 3 }, 1, 0.75);
    }
    if (ev.type === 'staggered') {
      passes.delete(ev.id);
      return;
    }
    if (ev.type === 'projectileSpawn') {
      const p = world.projectiles.find((x) => x.id === ev.id);
      if (!p) return;
      if (p.team === 'hostile' && run.wind !== undefined && Math.cos(p.yaw - run.wind) > 0) p.distLeft *= 1.1;
      return;
    }
    if (ev.type !== 'abilityRelease') return;
    const e = world.getEntity(ev.id);
    if (!e || e.team === 'party') return;
    const target = world.getEntity(e.targetId ?? -1);
    const job = e.defId.split('.').at(-1);
    if (
      (job === 'unbridled' && (e.custom.phase===2 || e.custom.phase===3 && run.threadTokens===4 && !e.custom.fellOutward) && ev.abilityId.endsWith('.2')) ||
      (job === 'reaver' && e.tags.some((t) => t.startsWith('summoner:')))
    )
      topple(e);
    if (ev.abilityId === 'boss.cinderhorn.1') {
      missedCharges.add(e.id);
      world.schedule(0.5, () => {
        const missed = missedCharges.delete(e.id);
        if (!e.alive || !e.inCombat) return;
        const spent = (e.custom.spentFires as number[] | undefined) ?? [];
        const fire = world.layout.props.findIndex((p,i) => p.kind === 'brazier' && !spent.includes(i) && vdistSq(e.pos,p.pos) < 16);
        if (fire >= 0 || missed) {
          world.applyStatus(e, 'st.e.winded', { duration: fire >= 0 ? 3 : 1.5, srcId: e.id });
          if (fire >= 0 && e.custom.phase === 2) e.custom.spentFires = [...spent, fire];
          if (missed) world.announce({ key: 'announce.cinderhorn.open' }, 'success', 1.5);
        }
      });
    }
    if (job === 'penitent' && world.time >= (penance.get(e.id) ?? -12) + 12) {
      penance.set(e.id, world.time + 3);
      world.applyStatus(e, 'st.road.penance', { srcId: e.id });
    }
    if (job === 'gust' && target)
      world.applyEffects(e, [{ type: 'displace', shape: { kind: 'circle', radius: 7 }, distance: 2, mode: 'pull' }]);
    if (ev.abilityId === 'e.snuffer.douse' || ev.abilityId === 'e.frontcaller.callthefront') {
      world.schedule(3, () => {
        if (!e.alive || !e.inCombat || e.action || !target?.alive) return;
        const ally = world
          .hostiles()
          .find((h) => h.packId === e.packId && h.id !== e.id && vdistSq(h.pos, e.pos) < 225);
        if (job === 'frontcaller' && ally)
          world.tryUseAbility(e, 'e.frontcaller.tailwind', {
            targetId: ally.id,
            point: ally.pos,
            yaw: yawTo(e.pos, ally.pos),
          });
        if (job === 'snuffer')
          world.tryUseAbility(e, 'e.snuffer.sootbolt', {
            targetId: target.id,
            point: target.pos,
            yaw: yawTo(e.pos, target.pos),
          });
      });
    }
    if (ev.abilityId === 'e.frontcaller.callthefront')
      for (const h of world
        .party()
        .filter((p) => p.id !== target?.id)
        .slice(0, 1))
        marked(e, h.pos, { kind: 'circle', radius: 3 }, 1.6, 0.9);
    // Only a gallop has a return pass. A jab or a party-wide mark can release between the two lanes.
    const pairedRider = job === 'outrider' || (job === 'unbridled' && e.custom.phase === 3);
    if (pairedRider && e.abilities.find(a => a.def.id === ev.abilityId)?.def.effects.some(effect => effect.type === 'dash')) {
      const ticket = world.tick;
      passes.set(e.id, ticket);
      world.schedule(1.4, () => {
        if (!e.alive || !e.inCombat || !target?.alive || passes.get(e.id) !== ticket) return;
        const yaw = yawTo(e.pos, target.pos);
        marked(e, e.pos, { kind: 'line', length: 16, width: 3 }, 1.2, 1.3, yaw);
        world.schedule(1.2, () => {
          if (e.alive && e.inCombat && passes.get(e.id) === ticket)
            world.applyEffects(e, [{ type: 'dash', direction: 'aim', through: true, distance: 16, duration: 0.55 }], {
              yaw,
            });
        });
      });
    }
    if (ev.abilityId === 'boss.cinderhorn.2' && e.custom.phase === 2) {
      const room = world.layout.rooms[4],
        n = (run.options.partyMode === 'solo' ? 2 : 3)-Number(!!e.custom.hobbled);
      for (let i = 0; i < n; i++)
        marked(
          e,
          { x: room.center.x + (i - (n - 1) / 2) * 6, z: room.center.z - 12 },
          { kind: 'line', length: 24, width: 3.5 },
          1.4 + i * 0.8,
          0.9,
        );
    }
    if (job === 'cutpurse' && target && vdistSq(e.pos, target.pos) < 16)
      target.resource = Math.max(0, target.resource - 10);
    if (job === 'dartsman' || job === 'talon') {
      const n = (bolts.get(e.id) ?? 0) + 1;
      bolts.set(e.id, n);
      if (n % 3 === 0 && target) {
        const to = world.nearestWalkable(
          { x: e.pos.x + Math.cos(e.yaw) * 4, z: e.pos.z - Math.sin(e.yaw) * 4 },
          e.radius,
        );
        marked(e, to, { kind: 'circle', radius: 1.5 }, 0.6, 0.2);
        world.schedule(0.6, () => {
          if (e.alive && e.inCombat) world.teleport(e, to);
        });
      }
    }
    if ((job === 'tallyman' || (job === 'burgrave' && e.custom.phase === 1)) && target) {
      world.applyStatus(target, 'st.road.arrears', { srcId: e.id });
      arrears.set(target.id, e);
    }
    if (job === 'bailiff') marked(e, ev.pos, { kind: 'line', length: 12, width: 1 }, 1.5, 0.4, ev.yaw, 10);
    if (job === 'tor' && target)
      for (const dx of [-3, 0, 3])
        marked(e, { x: target.pos.x + dx, z: target.pos.z }, { kind: 'circle', radius: 2.5 }, 1.8, 0.65);
    if (job === 'sprite' && target) marked(e, target.pos, { kind: 'circle', radius: 3 }, 1, 0.24, 0, 4);
    if (job === 'wickless' && e.custom.phase === 2) {
      const r = world.layout.rooms[4];
      const corner = r.portals[world.tick % r.portals.length];
      if (corner) marked(e, corner, { kind: 'circle', radius: 4 }, 2, 0.22, 0, 20);
    }
    if (job === 'hosteller' && e.custom.phase === 1)
      world.spawnZone({
        ownerId: e.id,
        team: 'hostile',
        pos: ev.aimPoint,
        abilityId: 'boss.hosteller.bowl',
        def: {
          type: 'zone',
          at: 'self',
          shape: { kind: 'circle', radius: 3 },
          delay: 1,
          duration: 5,
          interval: 1,
          visual: 'heal_circle',
          onTick: [{ type: 'heal', affects: 'all', shape: { kind: 'target' }, amount: { power: 0.3 } }],
        },
      });
    if (job === 'burgrave' && e.custom.phase === 3 && ev.abilityId.endsWith('.3')) {
      const at = world.nearestWalkable({ x: e.pos.x + 3 * Math.sin(e.yaw), z: e.pos.z + 3 * Math.cos(e.yaw) }, 0.5);
      run.looseSeal = at;
    }
  });
  return () => {
    if (run.fallenPiers?.length && !world.party().length) {
      for (const i of run.fallenPiers) changePier(world.layout, i, false);
      run.fallenPiers = [];
      getNav(world).invalidate();
    }

    for (const [id, source] of arrears) {
      const e = world.getEntity(id);
      if (!e || !source.alive || !world.lineOfSight(e.pos, source.pos)) {
        if (e) world.removeStatus(e, 'st.road.arrears');
        arrears.delete(id);
      }
    }
    if (run.looseSeal) {
      const at = run.looseSeal,
        p = world.party().find((h) => vdistSq(h.pos, at) < 4);
      if (p) {
        world.applyStatus(p, 'st.road.returned', { srcId: p.id });
        run.looseSeal = null;
      }
    }
  };
}
