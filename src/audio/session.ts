/**
 * Adapters from a live game session to the audio module's pure inputs: the lookup context for event → sound
 * selection and the facts the music director needs. Headless-safe (no WebAudio), so they are tested against a
 * real simulated run under node.
 */
import { getAbility, hasAbility } from '../core/registry';
import type { AbilityDef, ISessionView, Vec2 } from '../core/types';
import { flavourFor, type MusicState } from './music/arrange';
import type { MusicInputs } from './music/director';
import type { EntityInfo, SelectState, SoundCtx } from './select';

export function sessionSoundCtx(session: ISessionView, state: SelectState): SoundCtx {
  const world = session.world;
  return {
    playerId: session.playerId,
    state,
    entity(id: number | null): EntityInfo | undefined {
      if (id === null) return undefined;
      const e = world.getEntity(id);
      return e ? { team: e.team, tier: e.tier, kind: e.kind } : undefined;
    },
    ability(casterId: number | null, abilityId: string | undefined): AbilityDef | undefined {
      if (!abilityId) return undefined;
      const e = casterId === null ? undefined : world.getEntity(casterId);
      const own = e?.abilities.find((a) => a.def.id === abilityId);
      if (own) return own.def;
      return hasAbility(abilityId) ? getAbility(abilityId) : undefined;
    },
    positionOf(id: number): Vec2 | null {
      return world.getEntity(id)?.pos ?? null;
    },
    zone(id: number) {
      const z = world.zones.find((zz) => zz.id === id);
      return z ? { team: z.team, pos: z.shape.pos,abilityId:z.abilityId,ownerId:z.ownerId,delay:z.delay } : undefined;
    },
  };
}

/** weight of one engaged hostile for combat intensity */
function threatWeight(tier: string | null): number {
  return tier === 'minion' ? 0.5 : tier === 'elite' ? 2 : tier === 'boss' || tier === 'miniboss' ? 3 : 1;
}

export function musicInputs(session: ISessionView | null, manual: MusicState): MusicInputs {
  if (!session) {
    return { hasSession: false, manual, phase: null, threat: 0, bossActive: false, bossPhase: 1, bossPhases: 1, timeLeft: null, flavour: 'neutral' };
  }
  const run = session.run;
  let threat = 0;
  const player = session.player.pos;
  let nearest: Vec2 | null = null, distanceSq = 13 * 13;
  for (const e of session.world.entities) {
    if (!e.alive || e.team !== 'hostile') continue;
    if (e.inCombat) threat += threatWeight(e.tier);
    else if (!threat && run.phase === 'active') {
      const d = (e.pos.x - player.x) ** 2 + (e.pos.z - player.z) ** 2;
      if (d < distanceSq) { nearest = e.pos; distanceSq = d; }
    }
  }
  return {
    hasSession: true,
    manual,
    phase: run.phase,
    threat,
    nearby: !threat && nearest !== null && session.world.lineOfSight(player, nearest),
    bossActive: run.bossId !== null,
    bossPhase: run.bossPhase,
    bossPhases: run.bossPhases,
    timeLeft: run.timeLimit - run.elapsed - run.penalty,
    flavour: flavourFor(run.info.id, run.info.theme?.particles),
  };
}
