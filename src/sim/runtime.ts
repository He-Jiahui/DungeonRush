import type { AimInput, EffectCtx, EffectDef, Entity, ResolvedShape, UseCheck, Vec2 } from '../core/types';

/** a buffered ability request (Intent.use) waiting to become legal */
export interface PendingRequest {
  aim?: AimInput;
  abilityId: string;
  age: number;
  last: UseCheck;
}

export interface DashState {
  cast?: CastTrace;
  pulse?: number;
  from: Vec2;
  to: Vec2;
  t: number;
  duration: number;
  iframes: boolean;
  onArrive: EffectDef[] | undefined;
  /** context the dash was released in; onArrive re-anchors it on the arrival point */
  ctx: EffectCtx;
  serial: number;
}

export interface ShieldInstance {
  id: number;
  cast?: CastTrace;
  onEnd?:EffectDef[];
  abilityId?: string;
  amount: number;
  timeLeft: number;
  srcId: number | null;
}

/** A cast and its finite deliveries share one outcome, even after recovery. */
export interface StrikeAttempt {
  until: 'release' | 'channel' | 'recovery';
  pending: number;
  attempted: boolean;
  metTarget: boolean;
}

/** Held by delayed deliveries even after the actor starts another action. */
export interface CastTrace {
  strike?: StrikeAttempt;
  stackSnapshot?:Record<string,number>;
  key?: string;
  id: number;
  contacted: boolean;
}

/** per-entity simulation state that is not part of the shared Entity contract */
export interface EntityRuntime {
  playback?: import('../montage/playback').Playback;
  primedTraps?:{abilities:Set<string>;until:number};
  /** Direct effect evaluations without a running action. */
  stackSnapshot?:Record<string,number>;
  hitSequences?:WeakMap<Entity,Map<string,{hits:number;last:number}>>;
  cast?: CastTrace;
  fixedPlacement?: boolean;
  circuit?:{origin:Vec2;visited:Set<number>};
  castSnapshot?:{def:import('../core/types').AbilityDef;potency:number;echo?:number};
  jumpCooldown:number; jumpBuffer:number;
  requests: PendingRequest[];
  /** decaying knockback velocity (m/s) */
  knock: Vec2;
  /** current locomotion velocity (party members accelerate toward the intent) */
  moveVel: Vec2;
  dash: DashState | null;
  staggerImmune: number;
  shields: ShieldInstance[];
  /** status id → per-stack periodic amount snapshotted from the applier when it was applied */
  snaps: Map<string, number>;
  /** effect serial of the last 'dodged' event, so one release emits at most one per target */
  lastDodgeSerial: number;
  despawnAt: number | null;
  /** ability id whose request advances the current basic chain */
  chainRoot: string | null;
  /** strongest active movement slow */
  slow: number;
  /** position at the start of the movement phase (for vel) */
  prev: Vec2;
  /** world tick on which the current action started (it does not advance on that tick) */
  actionTick: number;
  /** Distinct consecutive footprints displayed in the final second of this ground warning. */
  groundWarning: ResolvedShape[] | null;
}

export function createRuntime(e: Entity): EntityRuntime {
  return {
    jumpCooldown:0,jumpBuffer:0,
    requests: [],
    knock: { x: 0, z: 0 },
    moveVel: { x: 0, z: 0 },
    dash: null,
    staggerImmune: 0,
    shields: [],
    snaps: new Map(),
    lastDodgeSerial: 0,
    despawnAt: null,
    chainRoot: null,
    slow: 0,
    prev: { x: e.pos.x, z: e.pos.z },
    actionTick: -1,
    groundWarning: null,
  };
}
