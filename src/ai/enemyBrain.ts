import { AIM, WEAK_LINK, markedMember } from '../mechanics/pressure';
import { encounterTempo } from '../mechanics/encounterTempo';
import { cue, gatheringAction } from '../sim/gathering';
/**
 * Trash-enemy brains: one behavior tree per archetype assembled from shared leaves.
 *
 *   root (reactive selector)
 *   ├─ busy            winding up / channelling / stunned → hold still, keep facing
 *   ├─ returning home  after a leash reset, walk home (teleport if it takes too long)
 *   ├─ leash           dragged > LEASH_DIST from home and out of its own room, or no living party member for 2 s → reset
 *   ├─ combat          archetype subtree (melee slots, kiting, casting, leaping, flanking, ...)
 *   └─ idle            small wander around home; perception runs at 5 Hz and alerts the pack
 *
 * Perception writes facts on the blackboard; leaves only read them (skill: game-ai / BT+utility).
 */
import { vdist, wrapAngle } from '../core/math';
import type { AbilityDef, Brain, Entity, IWorld, Rng, RoomDef, SimEvent, Vec2 } from '../core/types';
import {
  Action,
  BehaviorTree,
  Blackboard,
  type BtNode,
  Condition,
  Cooldown,
  FAILURE,
  ReactiveSelector,
  ReactiveSequence,
  RUNNING,
  Sequence,
  SUCCESS,
  TimeLimit,
  Wait,
} from './bt';
import { abilityReaches, aggressionOf, face, findAbility, hpPct, nearest, powerCoefficient, resetIntent, setMove } from './common';
import { getNav, type GridNav } from './nav';
import { releaseMeleeSlot, requestMeleeSlot } from './slots';

export const LEASH_DIST = 45;
const NO_PARTY_RESET = 2;
const PERCEIVE_INTERVAL = 0.2;
const RETURN_TIMEOUT = 12;

export type Archetype = 'melee' | 'ranged' | 'caster' | 'leaper' | 'brute' | 'bomber' | 'swarm' | 'guardian' | 'floater' | 'flanker';
type Params = Record<string, number | string | boolean>;

const num = (p: Params, k: string, d: number): number => {
  const v = p[k];
  return typeof v === 'number' && Number.isFinite(v) ? v : d;
};
const str = (p: Params, k: string): string | null => {
  const v = p[k];
  return typeof v === 'string' && v.length > 0 ? v : null;
};

export class EnemyBB extends Blackboard {
  readonly self: Entity;
  readonly world: IWorld;
  readonly nav: GridNav;
  readonly rng: Rng;
  readonly arch: Archetype;
  // tuning
  readonly attackDelay: number;
  readonly minRange: number;
  readonly maxRange: number;
  readonly slotWeight: number;
  readonly signature: string | null;
  readonly support: string | null;
  readonly supportStatus: string | null;
  readonly special: string | null;
  readonly specialStatus: string | null;
  readonly leapMin: number;
  readonly fuseRange: number;
  readonly circleRadius: number;
  /** the room this hostile lives in (null in the open, e.g. a corridor between rooms) */
  readonly homeRoom: RoomDef | null;
  // perception facts
  target: Entity | null = null;
  targetDist = Infinity;
  targetLos = false;
  hasSlot = false;
  noPartyTime = 0;
  nextPerceive = 0;
  // combat memory
  lastAbility: string | null = null;
  nextAttackAt = 0;
  lastMarked?: number;
  wasActing = false;
  returning = false;
  returnStart = 0;
  strafeSign = 1;
  nextStrafeFlip = 0;
  orbitSign = 1;
  wanderGoal: Vec2 | null = null;

  constructor(self: Entity, world: IWorld, arch: Archetype, p: Params) {
    super();
    this.self = self;
    this.world = world;
    this.nav = getNav(world);
    this.rng = world.rng.fork('brain:' + self.id);
    this.arch = arch;
    const melee = arch === 'melee' || arch === 'brute' || arch === 'guardian' || arch === 'swarm' || arch === 'leaper' || arch === 'flanker';
    this.attackDelay = num(p, 'attackDelay', melee ? 0.6 : 0.8) * (self.tier === 'elite' ? 0.8 : 1)
      * encounterTempo[world.partyMode ?? 'party'].trashGap;
    this.minRange = num(p, 'minRange', arch === 'floater' ? num(p, 'hoverMin', 5) : 6);
    this.maxRange = num(p, 'maxRange', arch === 'floater' ? num(p, 'hoverMax', 9) : 13);
    this.slotWeight = num(p, 'slotWeight', 1);
    this.signature = str(p, 'signature');
    this.support = str(p, 'support');
    this.supportStatus = str(p, 'supportStatus');
    this.special = str(p, 'leap') ?? str(p, 'brace') ?? str(p, 'pool') ?? str(p, 'fuse');
    this.specialStatus = str(p, 'braceStatus');
    this.leapMin = num(p, 'leapMin', 4);
    this.fuseRange = num(p, 'fuseRange', 2.3);
    this.homeRoom = world.layout.rooms.find((r) => inRoom(r, self.homePos, 1)) ?? null;
    this.circleRadius = 4 + this.rng.range(0, 2);
    this.orbitSign = this.rng.chance(0.5) ? 1 : -1;
    this.strafeSign = this.rng.chance(0.5) ? 1 : -1;
    // stagger perception across agents so they do not all think on the same tick
    this.nextPerceive = world.time + this.rng.range(0, PERCEIVE_INTERVAL);
  }

  get now(): number {
    return this.world.time;
  }
}

// ───────────── perception ─────────────

function perceive(bb: EnemyBB, dt: number): void {
  const { self, world } = bb;
  const party = world.party();
  bb.noPartyTime = party.length === 0 ? bb.noPartyTime + dt : 0;

  if (!self.custom.watching && !self.inCombat && !bb.returning && bb.now >= bb.nextPerceive) {
    bb.nextPerceive = bb.now + PERCEIVE_INTERVAL;
    const radius = self.stance === 'dormant' ? Number(self.custom.wakeRadius ?? 7) : self.aggroRadius;
    const r2 = radius * radius;
    let spotted: Entity | null = null;
    let best = Infinity;
    for (const m of party) {
      const d2 = (m.pos.x - self.pos.x) ** 2 + (m.pos.z - self.pos.z) ** 2;
      if (d2 <= r2 && d2 < best && world.lineOfSight(self.pos, m.pos)) {
        best = d2;
        spotted = m;
      }
    }
    if (spotted) world.alertPack(self, spotted.id);
  }

  let target: Entity | null = null;
  if (self.inCombat && party.length > 0) {
    target = self.fixation && self.fixation.until>world.time ? world.getEntity(self.fixation.targetId)??null : world.topThreat(self);
    if (!target || !target.alive || target.downed) target = nearest(party, self.pos);
  }
  if (target !== bb.target) {
    if (bb.hasSlot) releaseMeleeSlot(world, self);
    bb.hasSlot = false;
  }
  bb.target = target;
  // a holder keeps its slot through its own wind-up and recovery (the BT does not tick the slot guard then)
  if (bb.hasSlot && target) bb.hasSlot = requestMeleeSlot(world, self, target.id, bb.slotWeight);
  if (target) {
    bb.targetDist = vdist(self.pos, target.pos);
    // LOS is cheap on the grid but still throttled to perception cadence for distant targets
    bb.targetLos = bb.targetDist < 2.5 || world.lineOfSight(self.pos, target.pos);
    self.targetId = target.id;
    self.intent.targetId = target.id;
  } else {
    bb.targetDist = Infinity;
    bb.targetLos = false;
    self.targetId = null;
    self.intent.targetId = null;
  }

  // cadence: the between-attack delay starts when an action finishes, scaled by the director's aggression
  const acting = self.action !== null;
  if (bb.wasActing && !acting) {
    bb.nextAttackAt = bb.now + (bb.attackDelay * bb.rng.range(0.85, 1.15)) / aggressionOf(self);
  }
  bb.wasActing = acting;
}

// ───────────── ability helpers ─────────────

const isBasic = (d: AbilityDef): boolean => !!d.tags && d.tags.includes('basic');

function ready(bb: EnemyBB, id: string | null): AbilityDef | null {
  if (!id) return null;
  const st = findAbility(bb.self, id);
  if (!st) return null;
  return bb.world.canUse(bb.self, id) === 'ok' ? st.def : null;
}

/**
 * Pick the best usable ability that reaches the target: rarer (longer cooldown, bigger) abilities first,
 * basics as filler, never the same ability twice in a row when another option exists.
 */
function pickAbility(bb: EnemyBB, allow: (d: AbilityDef) => boolean): AbilityDef | null {
  const { self, target } = bb;
  let best: AbilityDef | null = null;
  let bestScore = 0;
  let options = 0;
  for (const st of self.abilities) {
    const d = st.def;
    if (d.id === AIM || d.id === WEAK_LINK) continue; // the marked seat is chosen by the pressure leaf
    if (d.tags?.includes('gather') || !allow(d) || d.targeting === 'ally') continue;
    if (d.id === bb.signature || d.id === bb.support || d.id === bb.special) continue;
    if (bb.world.canUse(self, d.id) !== 'ok') continue;
    if (!abilityReaches(self, target, d)) continue;
    options++;
    let score = isBasic(d) ? 1 : 2 + Math.min(3, d.cooldown * 0.2) + powerCoefficient(d) * 0.2;
    if (d.id === bb.lastAbility) score *= 0.3;
    score *= bb.rng.range(0.85, 1.15);
    if (score > bestScore) {
      bestScore = score;
      best = d;
    }
  }
  // the repeat penalty only matters when there was a choice
  return options > 0 ? best : null;
}

function useOn(bb: EnemyBB, d: AbilityDef, target: Entity | null, point?: Vec2): boolean {
  const { self, world } = bb;
  const aimAt = point ?? target?.pos ?? self.pos;
  face(self, aimAt);
  const ok = world.tryUseAbility(self, d.id, {
    yaw: self.intent.aimYaw,
    point: { x: aimAt.x, z: aimAt.z },
    targetId: target ? target.id : null,
  });
  if (ok) {
    bb.lastAbility = d.id;
    bb.wasActing = true;
    setMove(self, 0, 0);
  }
  return ok;
}

// ───────────── movement helpers ─────────────

/** blend nav steering with a light push away from crowding allies (priority: nav first) */
function separate(bb: EnemyBB): void {
  const { self, world } = bb;
  const near = world.query(self.pos, self.radius + 0.9, (e) => e.team === self.team && e.id !== self.id);
  if (near.length === 0) return;
  let px = 0;
  let pz = 0;
  for (const o of near) {
    const dx = self.pos.x - o.pos.x;
    const dz = self.pos.z - o.pos.z;
    const d = Math.hypot(dx, dz);
    const w = 1 - Math.min(1, d / (self.radius + o.radius + 0.9));
    if (d > 1e-4) {
      px += (dx / d) * w;
      pz += (dz / d) * w;
    } else {
      px += self.id % 2 === 0 ? w : -w;
    }
  }
  const mx = self.intent.move.x + px * 0.6;
  const mz = self.intent.move.z + pz * 0.6;
  const len = Math.hypot(mx, mz);
  const cap = Math.max(0.35, Math.hypot(self.intent.move.x, self.intent.move.z));
  if (len > cap && len > 1e-6) setMove(self, (mx / len) * cap, (mz / len) * cap);
  else setMove(self, mx, mz);
}

function moveTo(bb: EnemyBB, goal: Vec2, stopDist: number, speed = 1): boolean {
  const arrived = bb.nav.moveToward(bb.self, bb.world, goal, { stopDist, speed });
  separate(bb);
  return arrived;
}

/** point on a circle around the target, advanced along the orbit direction */
function orbitPoint(bb: EnemyBB, center: Vec2, radius: number, step: number): Vec2 {
  const { self } = bb;
  const a = Math.atan2(self.pos.x - center.x, self.pos.z - center.z) + step * bb.orbitSign;
  const p = { x: center.x + Math.sin(a) * radius, z: center.z + Math.cos(a) * radius };
  if (bb.world.isWalkable(p, self.radius)) return p;
  bb.orbitSign = -bb.orbitSign;
  return bb.world.nearestWalkable(p, self.radius);
}

// ───────────── shared leaves ─────────────

function busyLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    const { self } = bb;
    if (self.action === null && !self.stunned) return FAILURE;
    setMove(self, 0, 0);
    if (bb.target) face(self, bb.target.pos);
    self.custom.aiState = self.stunned ? 'stunned' : 'acting';
    return RUNNING;
  });
}

function returningBranch(): BtNode<EnemyBB> {
  return new ReactiveSequence<EnemyBB>([
    new Condition((bb) => bb.returning),
    new Action((bb) => {
      const { self, world } = bb;
      self.custom.aiState = 'returning';
      if (self.inCombat) {
        // pulled again on the way home: fight instead of ignoring the puller
        bb.returning = false;
        return FAILURE;
      }
      if (bb.now - bb.returnStart > RETURN_TIMEOUT) {
        world.teleport(self, self.homePos);
        bb.nav.forget(self.id);
      }
      if (moveTo(bb, self.homePos, 1.0, 1)) {
        bb.returning = false;
        return SUCCESS;
      }
      return RUNNING;
    }),
  ]);
}

const inRoom = (r: RoomDef, p: Vec2, slack: number): boolean => p.x >= r.minX - slack && p.x <= r.maxX + slack && p.z >= r.minZ - slack && p.z <= r.maxZ + slack;

/**
 * Dragged off: more than LEASH_DIST from home AND out of the room it lives in. Inside its own room a hostile never
 * resets by distance: a court can be wider than the leash, and a wave enemy that reset every time it crossed the line
 * (full health, walk home, charge again) would hold its arena shut for good against anyone fighting from range.
 */
function draggedOff(bb: EnemyBB): boolean {
  const { self } = bb;
  if(self.tags.includes('run:wave')||vdist(self.pos, self.homePos) <= LEASH_DIST) return false;
  return !bb.homeRoom || !inRoom(bb.homeRoom, self.pos, 0);
}

function leashBranch(): BtNode<EnemyBB> {
  return new Sequence<EnemyBB>([
    new Condition((bb) => bb.self.inCombat && !bb.self.traits?.includes('rooted') && (draggedOff(bb) || bb.noPartyTime >= NO_PARTY_RESET)),
    new Action((bb) => {
      const { self, world } = bb;
      if (bb.hasSlot) releaseMeleeSlot(world, self);
      bb.hasSlot = false;
      if (draggedOff(bb)) self.custom.lastLeashReset = world.time;
      world.resetHostile(self, true);
      bb.returning = true;
      bb.returnStart = bb.now;
      bb.target = null;
      bb.noPartyTime = 0;
      return SUCCESS;
    }),
  ]);
}

function idleBranch(): BtNode<EnemyBB> {
  return new Sequence<EnemyBB>([
    new Wait<EnemyBB>((bb) => bb.rng.range(2.5, 5.5)),
    new TimeLimit<EnemyBB>(
      4,
      new Action<EnemyBB>(
        (bb) => {
          const { self, world } = bb;
          self.custom.aiState = 'idle';
          if (!bb.wanderGoal) {
            const a = bb.rng.range(0, Math.PI * 2);
            const r = bb.rng.range(0.5, 2.5);
            const p = { x: self.homePos.x + Math.sin(a) * r, z: self.homePos.z + Math.cos(a) * r };
            bb.wanderGoal = world.isWalkable(p, self.radius) ? p : { x: self.homePos.x, z: self.homePos.z };
          }
          return moveTo(bb, bb.wanderGoal, 0.3, 0.3) ? SUCCESS : RUNNING;
        },
      ),
    ),
    new Action<EnemyBB>((bb) => {
      bb.wanderGoal = null;
      return SUCCESS;
    }),
  ]);
}

const attackReady = (bb: EnemyBB): boolean => bb.now >= bb.nextAttackAt;
const hasTarget = (bb: EnemyBB): boolean => bb.target !== null;

/** use the best general ability that reaches the target */
function attackLeaf(allow: (d: AbilityDef) => boolean = () => true): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    if (!attackReady(bb) || !bb.target || !bb.targetLos) return FAILURE;
    const d = pickAbility(bb, allow);
    return d && useOn(bb, d, bb.target) ? SUCCESS : FAILURE;
  });
}

function acquireSlot(bb: EnemyBB): boolean {
  if (!bb.target) return false;
  // a holder that got dragged far away gives the slot to someone closer
  if (bb.hasSlot && bb.targetDist > 10) {
    releaseMeleeSlot(bb.world, bb.self);
    bb.hasSlot = false;
    return false;
  }
  bb.hasSlot = requestMeleeSlot(bb.world, bb.self, bb.target.id, bb.slotWeight);
  return bb.hasSlot;
}

/** close to striking distance and hold there (RUNNING) so attack branches above can preempt */
function closeInLeaf(weave = false): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    const { self, target } = bb;
    if (!target) return FAILURE;
    self.custom.aiState = 'engage';
    const reach = basicReach(bb);
    const stop = Math.max(0.4, reach * 0.75 + target.radius * 0.5);
    if (bb.targetDist <= stop && bb.targetLos) {
      setMove(self, 0, 0);
      separate(bb);
    } else {
      moveTo(bb, target.pos, stop, 1);
      if (weave && bb.targetDist > 3) {
        // erratic swarm approach: sinusoidal lateral weave
        const w = Math.sin(bb.now * 9 + self.id) * 0.45;
        const mx = self.intent.move.x;
        const mz = self.intent.move.z;
        setMove(self, mx + mz * w, mz - mx * w);
      }
    }
    face(self, target.pos);
    return RUNNING;
  });
}

function basicReach(bb: EnemyBB): number {
  let reach = Infinity;
  for (const st of bb.self.abilities) if (isBasic(st.def)) reach = Math.min(reach, st.def.range);
  return Number.isFinite(reach) ? reach : 2.2;
}

/** wait for a free melee slot by circling the target at 4-6 m */
function circleLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    const { self, target } = bb;
    if (!target) return FAILURE;
    self.custom.aiState = 'circling';
    const r = bb.circleRadius;
    if (bb.targetDist > r + 3 || !bb.targetLos) moveTo(bb, target.pos, r, 1);
    else moveTo(bb, orbitPoint(bb, target.pos, r, 0.5), 0.3, 0.55);
    face(self, target.pos);
    return RUNNING;
  });
}

function meleeCombat(specials: BtNode<EnemyBB>[], weave = false): BtNode<EnemyBB> {
  return new ReactiveSelector<EnemyBB>([
    new ReactiveSequence<EnemyBB>([
      new Condition(acquireSlot),
      new ReactiveSelector<EnemyBB>([...specials, attackLeaf(), closeInLeaf(weave)]),
    ]),
    circleLeaf(),
  ]);
}

/** ranged positioning: approach to max range / regain line of sight, otherwise strafe sideways */
function rangedPositionLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    const { self, target, world } = bb;
    if (!target) return FAILURE;
    self.custom.aiState = 'positioning';
    if (bb.targetDist > bb.maxRange || !bb.targetLos) {
      moveTo(bb, target.pos, Math.min(bb.maxRange * 0.8, Math.max(2, bb.targetDist - 1)), 1);
    } else {
      if (bb.now >= bb.nextStrafeFlip) {
        bb.nextStrafeFlip = bb.now + bb.rng.range(1.2, 2.6);
        bb.strafeSign = bb.rng.chance(0.5) ? 1 : -1;
      }
      const dx = target.pos.x - self.pos.x;
      const dz = target.pos.z - self.pos.z;
      const d = Math.max(1e-4, Math.hypot(dx, dz));
      // tangent plus a little radial correction toward the middle of the band
      const mid = (bb.minRange + bb.maxRange) / 2;
      const radial = Math.max(-0.5, Math.min(0.5, (d - mid) / mid));
      let mx = (-dz / d) * bb.strafeSign * 0.5 + (dx / d) * radial;
      let mz = (dx / d) * bb.strafeSign * 0.5 + (dz / d) * radial;
      const probe = { x: self.pos.x + mx * 1.5, z: self.pos.z + mz * 1.5 };
      if (!world.isWalkable(probe, self.radius)) {
        bb.strafeSign = -bb.strafeSign;
        mx = (dx / d) * radial;
        mz = (dz / d) * radial;
      }
      setMove(self, mx, mz);
      separate(bb);
    }
    face(self, target.pos);
    return RUNNING;
  });
}

/** back off when a target is inside min range; gives up after a moment (then shoots point-blank) */
function retreatBranch(): BtNode<EnemyBB> {
  let started = -1;
  return new Cooldown<EnemyBB>(
    (bb) => bb.rng.range(2, 3.5),
    new Sequence<EnemyBB>([
      new Condition((bb) => bb.target !== null && bb.targetDist < bb.minRange),
      new Action<EnemyBB>(
        (bb) => {
          const { self, target, world } = bb;
          if (!target) return FAILURE;
          if (started < 0) started = bb.now;
          self.custom.aiState = 'kiting';
          if (bb.targetDist >= bb.minRange + 1.5 || bb.now - started > 1.3) return SUCCESS;
          const dx = self.pos.x - target.pos.x;
          const dz = self.pos.z - target.pos.z;
          const d = Math.max(1e-4, Math.hypot(dx, dz));
          const goal = { x: self.pos.x + (dx / d) * 3, z: self.pos.z + (dz / d) * 3 };
          if (world.raycast(self.pos, Math.atan2(dx, dz), 2) < 1.2) return FAILURE; // cornered
          moveTo(bb, goal, 0.2, 1);
          face(self, target.pos);
          return RUNNING;
        },
        () => {
          started = -1;
        },
      ),
    ]),
  );
}

function rangedCombat(specials: BtNode<EnemyBB>[]): BtNode<EnemyBB> {
  return new ReactiveSelector<EnemyBB>([...specials, retreatBranch(), attackLeaf(), rangedPositionLeaf()]);
}

// ───────────── archetype specials ─────────────

/** casters: the interruptible signature cast takes priority whenever it is ready and the target is visible */
function signatureLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    if (!bb.target || !bb.targetLos || bb.now < bb.nextAttackAt - bb.attackDelay * 0.5) return FAILURE;
    const d = ready(bb, bb.signature);
    if (!d || !abilityReaches(bb.self, bb.target, d)) return FAILURE;
    bb.self.custom.aiState = 'casting';
    return useOn(bb, d, bb.target) ? SUCCESS : FAILURE;
  });
}

/** casters: support an engaged ally (heal/empower/shield) that lacks the buff, lowest health first */
function supportLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    const { self, world } = bb;
    if (!attackReady(bb)) return FAILURE;
    const d = ready(bb, bb.support);
    if (!d) return FAILURE;
    let best: Entity | null = null;
    let bestScore = 0;
    for (const a of world.alliesOf(self)) {
      if (!a.inCombat || vdist(a.pos, self.pos) > d.range * 0.95) continue;
      if (bb.supportStatus && world.hasStatus(a, bb.supportStatus)) continue;
      if (a.shield > a.stats.maxHp * 0.1) continue;
      if (!world.lineOfSight(self.pos, a.pos)) continue;
      const tierBonus = a.tier === 'elite' ? 0.4 : a.tier === 'minion' ? -0.2 : 0;
      const score = 1.2 - hpPct(a) + tierBonus + (a.id === self.id ? -0.3 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = a;
      }
    }
    if (!best) return FAILURE;
    bb.self.custom.aiState = 'supporting';
    return useOn(bb, d, best) ? SUCCESS : FAILURE;
  });
}

function leapLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    if (!attackReady(bb) || !bb.target || !bb.targetLos) return FAILURE;
    const d = ready(bb, bb.special);
    if (!d || bb.targetDist < bb.leapMin || bb.targetDist - bb.target.radius > d.range * 0.9) return FAILURE;
    return useOn(bb, d, bb.target) ? SUCCESS : FAILURE;
  });
}

function braceLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    const { self, world } = bb;
    const d = ready(bb, bb.special);
    if (!d) return FAILURE;
    if (bb.specialStatus && world.hasStatus(self, bb.specialStatus)) return FAILURE;
    const attackers = world.query(self.pos, 4, (e) => e.team !== self.team).length;
    if (hpPct(self) > 0.75 && attackers < 2) return FAILURE;
    return useOn(bb, d, bb.target) ? SUCCESS : FAILURE;
  });
}

function poolLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    if (!attackReady(bb) || !bb.target || !bb.targetLos) return FAILURE;
    const d = ready(bb, bb.special);
    if (!d || bb.targetDist > d.range * 0.95) return FAILURE;
    return useOn(bb, d, bb.target, bb.target.pos) ? SUCCESS : FAILURE;
  });
}

function bomberCombat(): BtNode<EnemyBB> {
  return new ReactiveSelector<EnemyBB>([
    new Action<EnemyBB>((bb) => {
      if (!bb.target || bb.targetDist > bb.fuseRange + bb.target.radius) return FAILURE;
      const d = ready(bb, bb.special);
      if (!d) return FAILURE;
      bb.self.custom.aiState = 'fuse';
      return useOn(bb, d, bb.target) ? SUCCESS : FAILURE;
    }),
    new Action<EnemyBB>((bb) => {
      if (!bb.target) return FAILURE;
      bb.self.custom.aiState = 'rushing';
      moveTo(bb, bb.target.pos, Math.max(0.6, bb.fuseRange * 0.6), 1);
      face(bb.self, bb.target.pos);
      return RUNNING;
    }),
  ]);
}

/** floaters drift around the target at hover range, seeding pools and plinking motes */
function hoverLeaf(): BtNode<EnemyBB> {
  return new Action<EnemyBB>((bb) => {
    const { self, target } = bb;
    if (!target) return FAILURE;
    self.custom.aiState = 'hovering';
    const r = (bb.minRange + bb.maxRange) / 2;
    if (bb.targetDist > bb.maxRange + 2 || !bb.targetLos) moveTo(bb, target.pos, r, 1);
    else moveTo(bb, orbitPoint(bb, target.pos, r, 0.45), 0.3, 0.6);
    face(self, target.pos);
    return RUNNING;
  });
}

// ───────────── flankers ─────────────

/** how far off the target's facing counts as "behind it" (radians from dead ahead) */
const FLANK_BEHIND = 1.75;
/** where a flanker tries to stand: this far round from dead behind, toward its own side */
const FLANK_OFFSET = 0.55;
/** a flanker that cannot get round in this long strikes from wherever it is */
const FLANK_PATIENCE = 1.8;

/**
 * Pairs split: the side is fixed by entity id parity (no rng draw, so the streams of other archetypes are
 * untouched and two stalkers spawned together go opposite ways round).
 */
const flankSide = (bb: EnemyBB): number => (bb.self.id % 2 === 0 ? 1 : -1);

function behindTarget(bb: EnemyBB): boolean {
  const { self, target } = bb;
  if (!target) return false;
  const bearing = Math.atan2(self.pos.x - target.pos.x, self.pos.z - target.pos.z);
  return Math.abs(wrapAngle(bearing - target.yaw)) >= FLANK_BEHIND;
}

function flankPoint(bb: EnemyBB): Vec2 {
  const { self, target, world } = bb;
  const t = target as Entity;
  const a = t.yaw + Math.PI + flankSide(bb) * FLANK_OFFSET;
  const r = Math.max(0.8, basicReach(bb) * 0.7 + t.radius * 0.5);
  const p = { x: t.pos.x + Math.sin(a) * r, z: t.pos.z + Math.cos(a) * r };
  return world.isWalkable(p, self.radius) ? p : world.nearestWalkable(p, self.radius);
}

/**
 * Flankers (paired minions): hold a melee slot like any melee enemy, but only strike once they stand behind the
 * target (or after FLANK_PATIENCE of trying). The lunge is the fast way round: it dashes straight through the
 * target and ends up at its back.
 */
function flankerCombat(): BtNode<EnemyBB> {
  // execution-local: reset whenever the move leaf is abandoned (an attack fired, the slot was lost, ...)
  let since = -1;
  let impatient = false;
  const move = new Action<EnemyBB>(
    (bb) => {
      const { self, target } = bb;
      if (!target) return FAILURE;
      self.custom.aiState = 'flanking';
      if (since < 0) since = bb.now;
      if (bb.now - since > FLANK_PATIENCE) impatient = true;
      if (bb.targetDist > 7 || !bb.targetLos) {
        moveTo(bb, target.pos, 3, 1);
      } else {
        const goal = flankPoint(bb);
        if (vdist(self.pos, goal) > 0.4) moveTo(bb, goal, 0.3, 1);
        else {
          setMove(self, 0, 0);
          separate(bb);
        }
      }
      face(self, target.pos);
      return RUNNING;
    },
    () => {
      since = -1;
      impatient = false;
    },
  );
  return new ReactiveSelector<EnemyBB>([
    new ReactiveSequence<EnemyBB>([
      new Condition(acquireSlot),
      new ReactiveSelector<EnemyBB>([
        leapLeaf(),
        new ReactiveSequence<EnemyBB>([new Condition((bb) => impatient || behindTarget(bb)), attackLeaf()]),
        move,
      ]),
    ]),
    circleLeaf(),
  ]);
}

function combatTree(arch: Archetype): BtNode<EnemyBB> {
  switch (arch) {
    case 'melee':
    case 'brute':
      return meleeCombat([]);
    case 'swarm':
      return meleeCombat([], true);
    case 'leaper':
      return meleeCombat([leapLeaf()]);
    case 'guardian':
      return meleeCombat([braceLeaf()]);
    case 'ranged':
      return rangedCombat([]);
    case 'caster':
      return rangedCombat([supportLeaf(), signatureLeaf()]);
    case 'floater':
      return new ReactiveSelector<EnemyBB>([poolLeaf(), attackLeaf(), hoverLeaf()]);
    case 'bomber':
      return bomberCombat();
    case 'flanker':
      return flankerCombat();
  }
}

export function buildEnemyTree(arch: Archetype): BtNode<EnemyBB> {
  return new ReactiveSelector<EnemyBB>([
    busyLeaf(),
    returningBranch(),
    leashBranch(),
    new ReactiveSequence<EnemyBB>([new Condition((bb) => bb.self.inCombat && hasTarget(bb)), combatTree(arch)]),
    idleBranch(),
  ]);
}

export class EnemyBrain implements Brain {
  readonly bb: EnemyBB;
  private readonly tree: BehaviorTree<EnemyBB>;
  private inPull = false;

  constructor(self: Entity, world: IWorld, arch: Archetype, params: Params) {
    this.bb = new EnemyBB(self, world, arch, params);
    this.tree = new BehaviorTree(buildEnemyTree(arch), this.bb);
  }

  update(self: Entity, world: IWorld, dt: number): void {
    resetIntent(self);
    if (self.inCombat && !this.inPull && self.tier === 'elite' && !self.tags.includes('rank.great')) {
      const pressure = (id: string) => id === AIM || id === WEAK_LINK || id === 'mech.006';
      const specials = self.abilities.filter(s => s.def.pattern && !s.def.tags?.includes('basic'))
        .sort((a, b) => Number(pressure(b.def.id)) - Number(pressure(a.def.id)));
      for (const [index, skill] of specials.entries()) {
        const opensAt = index === 0 ? 2.5 : Number(self.custom.band ?? 1) >= 2 ? 10 : 6;
        skill.lockout = Math.max(skill.lockout, opensAt);
      }
    }
    this.inPull = self.inCombat;
    const goal=self.custom.objGoal as Vec2|undefined;
    if(goal&&!self.stunned&&!self.action&&(!self.custom.objUntil||Number(self.custom.objUntil)>world.time)&&!world.hasStatus(self,'st.taunted')&&!(Number(self.custom.beatHeldUntil)>world.time&&world.party().some(p=>p.id===self.custom.beatHitBy&&vdist(p.pos,self.pos)<6))){moveTo(this.bb,goal,.8,1);return}
    if (!self.alive) {
      if (this.bb.hasSlot) releaseMeleeSlot(world, self);
      this.bb.hasSlot = false;
      return;
    }
    perceive(this.bb, dt);
    if (self.inCombat && self.stance === 'dormant' && world.removeStatus(self,'st.e.dormant')) self.custom.wakingUntil=world.time+1.2;
    if (world.time < Number(self.custom.wakingUntil ?? 0)) return;
    if (!self.inCombat && (self.stance === 'hold' || self.stance === 'dormant')) {
      const route=self.custom.patrol as Vec2[] | undefined;
      if(route){
        if(this.bb.returning || self.custom.resumePatrol){
          self.custom.post=route.reduce((best,p,i)=>vdist(p,self.pos)<vdist(route[best],self.pos)?i:best,0);
          self.custom.resumePatrol=false; this.bb.returning=false;
        }
        const index=Number(self.custom.post ?? 0), point=route[index];
        if(world.time>=Number(self.custom.holdUntil??0)){
          if(this.bb.nav.moveToward(self,world,point,{stopDist:.15,speed:.45})){
            self.custom.post=(index+1)%route.length; self.custom.holdUntil=world.time+3;
          }
          if(world.time>=Number(self.custom.pathTell??0)){
            const d=Math.max(1,vdist(self.pos,point)/12);
            cue(world,self.pos,1,.1,{x:self.pos.x+(point.x-self.pos.x)/d,z:self.pos.z+(point.z-self.pos.z)/d});self.custom.pathTell=world.time+1;
          }
        }
        self.homePos={...self.pos}; return;
      }
      if (this.bb.returning && this.bb.nav.moveToward(self,world,self.homePos,{stopDist:.08})) {
        world.teleport(self,self.homePos); this.bb.returning=false;
      }
      if (!this.bb.returning) self.intent.aimYaw=Number(self.custom.postYaw ?? self.yaw);
      return;
    }
    if(self.inCombat && self.custom.patrol)self.custom.resumePatrol=true;
    if(this.bb.target && self.inCombat && !self.action && !draggedOff(this.bb) && world.time>=this.bb.nextAttackAt){
      const added=(self.custom.overlayAbilities as string[]|undefined)??[];
      for(const id of added){const st=ready(this.bb,id);if(!st)continue;let target=this.bb.target;
        const picksMark = id === AIM || id === WEAK_LINK || st.tags?.includes('designation');
        if(picksMark){const marked=markedMember(world,self,st.range,id===WEAK_LINK,this.bb.lastMarked);if(!marked)continue;target=marked;}
        if(st.targeting==='ally'){target=world.alliesOf(self).filter(e=>vdist(self.pos,e.pos)<=st.range).sort((a,b)=>hpPct(a)-hpPct(b))[0]??self;if(st.pattern==='MP-050'&&hpPct(target)>.85)continue;}
        if(id==='mw.call'){const other=world.hostiles().filter(h=>!h.inCombat&&h.packId!==self.packId&&vdist(h.pos,self.pos)<=30).sort((a,b)=>vdist(a.pos,self.pos)-vdist(b.pos,self.pos))[0];if(other)self.custom.callTarget=other.id;}
        if((st.targeting==='none'||abilityReaches(self,target,st,picksMark ? 1 : .9))&&useOn(this.bb,st,target)){
          if(picksMark)this.bb.lastMarked=target.id;
          return;
        }
      }
    }
    if (self.traits && this.bb.target && !draggedOff(this.bb) && gatheringAction(world,self,this.bb.target)) {
      if(world.hasStatus(self,'st.phased') && this.bb.hasSlot){ releaseMeleeSlot(world,self); this.bb.hasSlot=false; }
      return;
    }
    this.tree.tick(dt);
  }

  onEvent(self: Entity, ev: SimEvent, world: IWorld): void {
    // staggering a braced guardian breaks its stance
    if (ev.type === 'staggered' && ev.id === self.id && this.bb.specialStatus && world.hasStatus(self, this.bb.specialStatus)) {
      world.removeStatus(self, this.bb.specialStatus);
    }
  }
}

export const ENEMY_BRAINS: Record<string, Archetype> = {
  'ai.melee': 'melee',
  'ai.ranged': 'ranged',
  'ai.caster': 'caster',
  'ai.leaper': 'leaper',
  'ai.brute': 'brute',
  'ai.bomber': 'bomber',
  'ai.swarm': 'swarm',
  'ai.guardian': 'guardian',
  'ai.floater': 'floater',
  'ai.flanker': 'flanker',
};

