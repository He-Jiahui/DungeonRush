import { vdistSq, yawTo } from '../core/math';
import type { Brain, IWorld, RunState } from '../core/types';

export const BASTION_CORE = { x: 78, z: 33 };

/** The original Starlight Bastion ends on the fifth cleared wave or zero crystal integrity.
 * The director simulates the runners on the same walkable floor as the players. */
export function bastionDefense(world: IWorld, run: RunState) {
  const core = BASTION_CORE;
  const state: NonNullable<RunState['bastion']> = { core, phase: 'ready', wave: 0, integrity: 100, remaining: 0 };
  run.bastion = state;
  const runners = new Set<number>();
  let toSpawn = 0;
  let next = 0;
  let ordinal = 0;
  const solo = run.options.partyMode === 'solo';
  const march: Brain = {
    update(e) {
      const dx = core.x - e.pos.x, dz = core.z - e.pos.z;
      const distance = Math.max(0.01, Math.hypot(dx, dz));
      const pace = Math.min(1, (solo ? 1.35 : 1.85) / Math.max(0.01, e.stats.moveSpeed));
      e.intent.move = { x: dx / distance * pace, z: dz / distance * pace };
      e.intent.aimYaw = yawTo(e.pos, core);
    },
  };

  function wave() {
    state.wave++;
    toSpawn = state.wave + (solo ? 1 : 3);
    state.remaining = toSpawn;
    next = state.wave === 1 ? 0 : 1.5;
  }
  function end(won: boolean) {
    state.phase = won ? 'won' : 'lost';
    state.remaining = toSpawn = 0;
    for (const id of runners) world.despawn(id);
    runners.clear();
    world.announce({ key: won ? 'bastion.won' : 'bastion.lost' }, won ? 'success' : 'warning', 4);
  }
  world.onEvent(ev => {
    if (state.phase === 'active' && ev.type === 'death' && !world.party().length) end(false);
  });
  return (dt: number) => {
    if (state.phase === 'ready') {
      const starter = world.party().find(p => p.kind === 'player' && p.intent.interact && vdistSq(p.pos, core) <= 4 ** 2);
      if (!starter) return;
      starter.intent.interact = false;
      state.phase = 'active';
      wave();
    }
    if (state.phase !== 'active') return;
    for (const id of runners) {
      const e = world.getEntity(id);
      if (e?.alive && vdistSq(e.pos, core) > 2.6 ** 2) continue;
      if (e?.alive) state.integrity = Math.max(0, state.integrity - 12);
      if (e) world.despawn(id);
      runners.delete(id);
    }
    if (state.integrity === 0 || !world.party().length) { end(false); return; }
    next -= dt;
    if (toSpawn > 0 && next <= 0) {
      const angle = ordinal++ * Math.PI * (3 - Math.sqrt(5));
      const at = world.nearestWalkable({ x: core.x + 10 * Math.sin(angle), z: core.z + 10 * Math.cos(angle) }, 0.7);
      const e = world.spawnEnemy('mob.steppe.herd.jackal', at, {
        hpMult: run.scaling.hpMult * (solo ? 0.30 : 0.52), dmgMult: run.scaling.dmgMult,
        forces: 0, inCombat: true, tags: ['bastion.runner'],
      });
      e.brain = march;
      runners.add(e.id);
      toSpawn--;
      next = solo ? 1.7 : 1.15;
    }
    state.remaining = runners.size + toSpawn;
    if (state.remaining === 0) {
      if (state.wave === 5) end(true);
      else wave();
    }
  };
}
