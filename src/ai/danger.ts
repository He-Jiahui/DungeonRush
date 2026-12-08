/**
 * Danger sensing for party brains: hostile wind-up telegraphs (entity.action.telegraph) and hostile ground
 * zones (arming or active). Finds the nearest safe walkable spot and says when walking would be too slow
 * (then the brain dodges). Basic swings are ignored on purpose — standing in them is the tank's job — except, on request,
 * the ones a hostile is winding up at the asking brain itself (a melee damage dealer that pulled aggro answers those with
 * a spare dodge charge; see Threat.swing).
 */
import { pointInShape } from '../core/math';
import type { Entity, IWorld, ResolvedShape, Vec2 } from '../core/types';
import { findAbility, powerCoefficient } from './common';
import type { GridNav } from './nav';

export interface Threat {
  event?:string;
  shape: ResolvedShape;
  /** seconds until it hits (0 = already hurting) */
  timeLeft: number;
  srcId: number;
  /**
   * the shape still follows its target (tracking wind-up before its lock, or a zone pinned to an entity):
   * walking out early is futile, the counter is a late dodge or simply getting out of its reach
   */
  tracking: boolean;
  /** rough hit size before mitigation (power coefficient × caster power), for deciding whether a dodge is worth a charge */
  damage: number;
  /** a basic melee swing aimed at this brain (only collected when asked for): never worth walking away from */
  swing: boolean;
}

export interface ThreatOpts {
  /** also collect basic-tagged hostile wind-ups whose target is self */
  swingsAtSelf?: boolean;
}

/** human-ish reaction: a telegraph is noticed this long after it appears */
const REACTION = 0.12;
/** tracking wind-ups stop following their target this long before release (sim rule) */
const TRACK_LOCK = 0.2;

export function collectThreats(world: IWorld, self: Entity, out: Threat[], opts: ThreatOpts = {}): Threat[] {
  out.length = 0;
  const range2 = 30 * 30;
  for (const h of world.entities) {
    if (!h.alive || h.team === self.team) continue;
    const a = h.action;
    if (!a || !a.telegraph || a.phase === 'recovery') continue;
    if ((h.pos.x - self.pos.x) ** 2 + (h.pos.z - self.pos.z) ** 2 > range2) continue;
    if (a.phase === 'windup' && a.t < REACTION) continue;
    const st = findAbility(h, a.abilityId);
    const swing = !!st && !!st.def.tags && st.def.tags.includes('basic');
    if (swing && !(opts.swingsAtSelf && a.phase === 'windup' && a.targetId === self.id)) continue;
    const timeLeft = a.phase === 'windup' ? Math.max(0, a.duration - a.t) : 0;
    const tracking = !!st?.def.tracking && a.phase === 'windup' && timeLeft > TRACK_LOCK;
    const damage = st ? powerCoefficient(st.def) * h.stats.power * h.stats.damageDealtMult : 0;
    out.push({ shape: a.telegraph, timeLeft, srcId: h.id, tracking, damage, swing });
  }
  for (const z of world.zones) {
    if (z.team === self.team) continue;
    if (z.delayLeft <= 0 && z.timeLeft <= 0 && z.duration > 0) continue;
    // a zone pinned to this entity cannot be outrun: its bearer only answers it with a late dodge
    const pinned = z.followId === self.id;
    let harmful = pinned || (z.def.neutralDamage ?? 0) > 0;
    let coef = 0;
    for (const e of z.def.onTick) {
      if (e.type === 'damage') {
        harmful = true;
        coef += e.amount.power ?? 0;
      } else if (e.type === 'status' && e.affects !== 'allies') harmful = true;
    }
    if (!harmful || (pinned && z.delayLeft <= 0)) continue;
    const owner = world.getEntity(z.ownerId);
    // pinned zones may resolve their damage in script (shared blows): treat them as heavy
    const damage = z.def.neutralDamage ?? (pinned && coef === 0 ? Infinity : coef * (owner ? owner.stats.power : 0) * z.amountMult);
    out.push({ event:`zone:${z.id}`, shape: z.shape, timeLeft: Math.max(0, z.delayLeft), srcId: z.ownerId, tracking: pinned, damage, swing: false });
  }
  return out;
}

/** the most urgent threat covering p; real hazards (anything but a basic swing) always outrank swings */
export function threatAt(threats: readonly Threat[], p: Vec2, pad: number): Threat | null {
  let worst: Threat | null = null;
  for (const t of threats) {
    if (!pointInShape(t.shape, p, pad)) continue;
    if (worst && worst.swing !== t.swing) {
      if (!worst.swing) continue;
      worst = t;
      continue;
    }
    if (!worst || t.timeLeft < worst.timeLeft) worst = t;
  }
  return worst;
}

const DIRS = 16;
const RINGS = [1.5, 2.5, 3.5, 5, 7, 9, 12, 16];

/** bodies at least this big (bosses) block a straight walk; smaller ones get shouldered aside */
const BLOCKING_RADIUS = 1;
/** score penalty (metres) for a spot whose straight walk runs into such a body */
const BODY_DETOUR = 6;

/** a large hostile body stands on the straight walk from self to p (walking into it only pushes the walker back) */
function bodyInTheWay(world: IWorld, self: Entity, p: Vec2): boolean {
  const dx = p.x - self.pos.x;
  const dz = p.z - self.pos.z;
  const len2 = dx * dx + dz * dz;
  for (const h of world.entities) {
    if (!h.alive || h.team === self.team || h.radius < BLOCKING_RADIUS) continue;
    const t = len2 > 1e-9 ? Math.max(0, Math.min(1, ((h.pos.x - self.pos.x) * dx + (h.pos.z - self.pos.z) * dz) / len2)) : 0;
    const cx = self.pos.x + dx * t - h.pos.x;
    const cz = self.pos.z + dz * t - h.pos.z;
    const clear = h.radius + self.radius;
    if (cx * cx + cz * cz < clear * clear) return true;
  }
  return false;
}

/**
 * Nearest reachable spot outside every threat. `prefer` biases the choice toward where the brain wants to be
 * (e.g. its fighting position) so escaping does not throw it out of the fight.
 */
export function findSafeSpot(world: IWorld, nav: GridNav, self: Entity, threats: readonly Threat[], prefer: Vec2 | null, secondChoice=false, margin=.45): Vec2 | null {
  const pad = self.radius + margin;
  let second:Vec2|null=null,runnerUp=Infinity;
  let best: Vec2 | null = null;
  let bestScore = Infinity;
  for (const r of RINGS) {
    for (let i = 0; i < DIRS; i++) {
      const a = (i / DIRS) * Math.PI * 2;
      const p = { x: self.pos.x + Math.sin(a) * r, z: self.pos.z + Math.cos(a) * r };
      if (threatAt(threats, p, pad)) continue;
      if (!world.isWalkable(p, self.radius)) continue;
      if (!nav.segmentClear(self.pos, p, Math.min(0.3, self.radius))) continue;
      // a walk through a boss's body stalls against it: prefer a spot around it, but not at any price
      const score = r + (prefer ? Math.hypot(prefer.x - p.x, prefer.z - p.z) * 0.35 : 0) + (bodyInTheWay(world, self, p) ? BODY_DETOUR : 0);
      if (score < bestScore) {
        runnerUp=bestScore;second=best;
        bestScore = score;
        best = p;
      }else if(score<runnerUp){runnerUp=score;second=p;}
    }
    // rings are ordered by distance: once something safe is found, larger rings only lose
    if (best && bestScore <= r + 3) break;
  }
  return secondChoice?(second??best):best;
}
