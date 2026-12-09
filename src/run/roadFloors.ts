import type { Entity, IWorld, RunState, Vec2 } from '../core/types';
import { vdistSq } from '../core/math';
import type { OverlaySpec, Blueprint } from './blueprint';

export function onPatch(p: OverlaySpec, at: Vec2) {
  return p.rect
    ? at.x >= p.rect[0] && at.z >= p.rect[1] && at.x < p.rect[2] && at.z < p.rect[3]
    : vdistSq(p.at, at) <= p.radius ** 2;
}
export function chalkAt(p: OverlaySpec, at: Vec2, angle: number) {
  return (at.x - p.at.x) * Math.cos(angle) + (at.z - p.at.z) * Math.sin(angle) < 0;
}

/** The host owns all lamp timers. Their replicated bits drive both the floor and the post. */
export function roadFloors(world: IWorld, bp: Blueprint, state: RunState) {
  const patches = bp.overlays ?? [];
  state.floorActive = patches.map(
    (p) => p.kind !== 'unlit' || p.room === 'snuffed' || (p.room === 'tollyard' && p.at.x !== 94),
  );
  const active = state.floorActive,
    progress = patches.map(() => 0);
  function douse(at: Vec2, radius: number, room?: string) {
    patches.forEach((p, i) => {
      if (!state.protectedLamps?.includes(i) && p.kind === 'unlit' && (!room || room === p.room) && vdistSq(p.at, at) <= radius * radius) {
        active[i] = true;
        progress[i] = 0;
      }
    });
  }
  const ward = patches.find((p) => p.room === 'scalegate' && p.kind === 'scale');
  world.onEvent((ev) => {
    if (ev.type === 'bossPhase' && ev.defId === 'boss.halflit' && ev.phase === 2 && ward) {
      const boss = world.getEntity(ev.id);
      if (!boss) return;
      const marks = Object.fromEntries(world.party().map((h, i) => [h.id, i % 2 === 0]));
      state.weighMarks = marks;
      world.announce({ key: 'announce.ambient.scale' }, 'warning', 3);
      world.schedule(state.threadTokens===4?5:3, () => {
        if (boss.alive && boss.inCombat)
          for (const h of world.party())
            if (chalkAt(ward, h.pos, state.scaleAngle ?? 0) !== marks[h.id])
              if((state.lauds??0)>0)state.lauds!--;else world.dealDamage(boss.id, h, 85*(state.pledge===(chalkAt(ward,h.pos,state.scaleAngle??0)?0:1)?.5:1), { abilityId: 'boss.halflit.weighing', canCrit: false });
        state.weighMarks = {};
      });
    }

    if (ev.type === 'abilityRelease' && ev.abilityId === 'e.snuffer.douse') douse(ev.pos, state.beat?.room==='snuffed'&&state.options.depth>=6?14:10);
    if (ev.type === 'abilityRelease' && ev.abilityId === 'boss.wickless.1') {
      const lamps = patches
        .flatMap((p, i) => (p.room === 'dousing' ? [i] : []))
        .slice(0, state.options.partyMode === 'solo' ? 3 : 4);
      const next = lamps
        .filter((i) => !active[i]&&!state.protectedLamps?.includes(i))
        .sort((a, b) => vdistSq(patches[a].at, ev.pos) - vdistSq(patches[b].at, ev.pos))[0];
      if (next !== undefined) {
        active[next] = true;
        progress[next] = 0;
        if (lamps.every((i) => active[i]))
          for (const hero of world.party())
            world.dealDamage(ev.id, hero, 90, { abilityId: 'boss.wickless.blackout', canCrit: false });
      }
    }
    if (ev.type === 'bossPhase' && ev.defId === 'boss.burgrave' && ev.phase === 2)
      douse(world.getEntity(ev.id)?.pos ?? bp.spawn, 60, 'counting');
  });
  let scaleTime = 0,
    mistTime = 0;
  return (dt: number, room: string) => {
    const scale = patches.find((p) => p.kind === 'scale' && p.room === room);
    if (scale) {
      scaleTime += dt+(state.scaleAdvance??0);state.scaleAdvance=0;
      const turn = Math.floor(scaleTime / 30),
        sweep = Math.min(1, Math.max(0, ((scaleTime % 30) - 27) / 3));
      state.scaleAngle =
        state.bossPhase === 3
          ? scaleTime * (state.options.partyMode === 'solo' ? 0.045 : 0.08)
          : Math.PI * (turn + sweep);
    }
    const mist = room === 'guesthall' && state.bossPhase === 2;
    mistTime = mist ? mistTime + dt : 0;
    const guest = patches.flatMap((p, i) => (p.room === 'guesthall' ? [i] : []));
    guest.forEach(
      (i, k) =>
        (active[i] =
          k === guest.length - 1 || k >= Math.floor(mistTime / (state.options.partyMode === 'solo' ? 18 : 12))),
    );

    for (const [i, p] of patches.entries()) {
      if (p.kind !== 'unlit' || !active[i] || p.room==='snuffed'&&state.beat?.room==='snuffed'&&!state.beat.grade) continue;
      if (!world.party().some((e) => vdistSq(e.pos, p.at) <= 2.2 ** 2)) {
        progress[i] = 0;
        continue;
      }
      progress[i] += dt;
      if (progress[i] + 1e-6 >= (state.options.partyMode === 'solo' ? 1 : 2)) active[i] = false;
    }
    const enemies = world.hostiles();
    for (const e of enemies) {
      const unlit = patches.some((p, i) => p.kind === 'unlit' && active[i] && vdistSq(p.at, e.pos) <= p.radius ** 2);
      e.custom.roadGuard =
        unlit &&
        (e.tags.includes('wickless') ||
          e.defId === 'boss.wickless' ||
          (e.defId === 'boss.burgrave' && e.custom.phase === 2))
          ? e.defId === 'boss.wickless'
            ? 0.6
            : 0.8
          : 1;
    }
    for (const e of enemies) {
      if (e.tags.includes('lingerers') || (mist && e.defId === 'boss.hosteller')) {
        const solid = patches.some((p, i) => active[i] && p.kind === 'wornway' && onPatch(p, e.pos));
        const faded = !solid && !e.stunned;
        if (faded !== !!e.faded) e.faded = faded;
        e.custom.roadGuard = !faded ? 1 : e.defId === 'boss.hosteller' ? 0 : 0.3;
      }
      if (scale && onPatch(scale, e.pos)) {
        const pale =
          e.tags.includes('host') ||
          (e.tags.includes('weighers') && Math.floor(scaleTime / 8) % 2 === 0) ||
          (e.defId === 'boss.halflit' &&
            (state.bossPhase === 1 || (state.bossPhase === 3 && Math.floor(scaleTime / 12) % 2 === 0)));
        if (pale || e.tags.includes('umbral') || e.tags.includes('weighers') || e.defId === 'boss.halflit')
          e.custom.roadGuard = chalkAt(scale, e.pos, state.scaleAngle ?? 0) === pale ? 0.65 : 1.15;
      }
    }
    for (const e of world.party()) {
      delete e.custom.roadGoal;
      const target = world.getEntity(e.targetId ?? -1);
      if (
        target?.alive && target.inCombat &&
        ((target.defId === 'boss.hosteller' && target.custom.roadGuard === 0) ||
          (target.tags.includes('lingerers') && target.custom.roadGuard === 0.3)) &&
        world.topThreat(target)?.id === e.id && (e.kind !== 'player' || !!e.brain)
      ) {
        const goal = patches
          .filter(
            (p, i) =>
              active[i] &&
              p.kind === 'wornway' &&
              p.room === (target.defId === 'boss.hosteller' ? 'guesthall' : 'cloisters'),
          )
          .sort((a, b) => vdistSq(a.at, e.pos) - vdistSq(b.at, e.pos))[0];
        if (goal) {
          // Lead through the circle. A melee opponent stops short of its target,
          // so standing on the near edge can leave it invulnerable outside.
          const dx = goal.at.x - target.pos.x, dz = goal.at.z - target.pos.z;
          const length = Math.hypot(dx, dz);
          const inset = length > 0 ? Math.min(2.5, goal.radius * .5) / length : 0;
          const farSide = {x: goal.at.x + dx * inset, z: goal.at.z + dz * inset};
          const lure = world.isWalkable(farSide, e.radius) ? farSide : goal.at;
          if (vdistSq(e.pos, lure) > 1.4 ** 2) e.custom.roadGoal = lure;
        }
      }
      // Guard depends on the enemy's position. The party member it follows can lure it
      // across the line; the other companions should keep attacking and healing.
      if (scale && target?.custom.roadGuard === 0.65 && world.topThreat(target)?.id === e.id &&
          (e.kind !== 'player' || state.options.autoplay)) {
        const a = state.scaleAngle ?? 0,
          dir = chalkAt(scale, target.pos, a) ? 1 : -1;
        const goal = { x: scale.at.x + dir * Math.cos(a) * 5, z: scale.at.z + dir * Math.sin(a) * 5 };
        if (vdistSq(e.pos, goal) > 9) e.custom.roadGoal = goal;
      }
      if (
        scale &&
        state.weighMarks?.[e.id] !== undefined &&
        chalkAt(scale, e.pos, state.scaleAngle ?? 0) !== state.weighMarks[e.id]
      ) {
        const a = state.scaleAngle ?? 0,
          dir = state.weighMarks[e.id] ? -1 : 1;
        e.custom.roadGoal = { x: scale.at.x + dir * Math.cos(a) * 4, z: scale.at.z + dir * Math.sin(a) * 4 };
      }
    }
    // One ranged companion or healer tends the nearest safe lamp. Everyone else keeps fighting.
    let helper: Entity | undefined;
    let lamp: Vec2 | undefined;
    let nearest = 18 ** 2;
    for (const [i, patch] of patches.entries()) {
      if (patch.kind !== 'unlit' || !active[i] || patch.room !== room) continue;
      if (enemies.some(h => vdistSq(h.pos, patch.at) < 8 ** 2)) continue;
      for (const e of world.party()) {
        if (e.kind === 'player') continue;
        const basic = e.abilities.find(a => a.def.id === e.loadout.basic);
        if (e.role !== 'healer' && !(e.role === 'dps' && (basic?.def.range ?? 0) > 8)) continue;
        if (e.inCombat && !enemies.some(h => h.inCombat && Number(h.custom.roadGuard) < 1)) continue;
        const distance = vdistSq(e.pos, patch.at);
        if (distance < nearest) {
          nearest = distance;
          helper = e;
          lamp = patch.at;
        }
      }
    }
    if (helper) helper.custom.roadGoal = lamp;
  };
}
