import { groundFootprint, groundPoint } from '../core/groundCast';
import { pointInShape, vdist, vlerp } from '../core/math';
import type { AbilityDef, Entity, Vec2 } from '../core/types';
import type { World } from './world';

const health = (e: Entity) => e.hp / Math.max(1, e.stats.maxHp);

/** Only for player requests. AI and scripted casts supply their own aim. */
export function autoEnemy(w: World, player: Entity, def: AbilityDef): Entity | null {
  const execute = def.effects.some(e => e.type === 'branch' && e.subject === 'target' && e.condition.kind === 'healthBelow');
  const current = player.intent.targetId ?? player.targetId;
  let best: Entity | null = null, distance = Infinity;
  for (const unit of w.entities) {
    if (!unit.alive || unit.team === player.team || unit.custom.nonHittable) continue;
    const d = vdist(player.pos, unit.pos);
    if (d > def.range + unit.radius || !w.lineOfSight(player.pos, unit.pos)) continue;
    if (!execute && unit.id === current) return unit;
    if (best && execute && health(unit) !== health(best)) {
      if (health(unit) > health(best)) continue;
    } else if (d >= distance) continue;
    best = unit;
    distance = d;
  }
  return best;
}

function supportArea(def: AbilityDef) {
  return def.hudTags?.includes('group_damage_reduction') || def.hudTags?.includes('group_heal') ||
    def.effects.some(e => e.type === 'heal' || e.type === 'revive' || e.type === 'selectParty' ||
    (e.type === 'zone' && (e.affects === 'allies' || e.supportPulse || e.wash || e.onTick.some(t =>
      t.type === 'heal' || t.type === 'selectParty' || t.type === 'shield' || t.affects === 'allies'))));
}

/** Evaluate the actual hit shape on the authoritative tick, once the cast is legal.
 * Unit centres alone miss groups that fit only when aiming between two units. */
export function autoAreaPoint(w: World, player: Entity, def: AbilityDef): Vec2 | null {
  const support = supportArea(def);
  const revive = def.effects.some(e => e.type === 'revive');
  const behind = def.effects.some(e => e.type === 'selectParty' && e.select.kind === 'behindCaster');
  const origin = player.pos, ground = def.targeting === 'ground';
  const shape = groundFootprint(def, origin, origin);
  const radius = shape.radius ?? shape.outer ?? 0;
  const reach = ground ? def.range + (shape.length ?? radius) : (shape.length ?? shape.range ?? def.range);
  const current = player.intent.targetId ?? player.targetId;
  const targets: {unit: Entity; weight: number; distance: number}[] = [];
  for (const unit of w.entities) {
    if ((!unit.alive && !(revive && unit.downed)) || unit.custom.nonHittable || (unit.team === player.team) !== support) continue;
    if (behind && unit === player) continue;
    const distance = vdist(origin, unit.pos);
    if (distance > reach + unit.radius || !w.lineOfSight(origin, unit.pos)) continue;
    // Every body counts. Healing also values absolute missing HP and critical
    // health, while damage favors the current enemy, bosses and active casts.
    const weight = revive && unit.downed ? 30 : support
      ? 1 + 4 * (1 - health(unit)) + 2 * (unit.stats.maxHp - unit.hp) / Math.max(1, player.stats.maxHp)
      : 1 + (unit.id === current ? .8 : 0) + (unit.tier === 'boss' ? 1 : unit.tier === 'elite' ? .4 : 0)
        + (unit.action?.phase === 'windup' ? .6 : 0) + .3 * (1 - health(unit));
    targets.push({unit, weight, distance});
  }
  if (!targets.length) return null;
  targets.sort((a,b) => b.weight - a.weight || a.distance - b.distance || a.unit.id - b.unit.id);
  let best: Vec2 | null = null, bestScore = 0, bestSpread = Infinity;
  const consider = (candidate: Vec2) => {
    const point = ground ? groundPoint(w, origin, def.range, candidate)
      : behind ? {x:2*origin.x-candidate.x, z:2*origin.z-candidate.z} : candidate;
    if (ground && (vdist(origin, point) > def.range + .001 || !w.lineOfSight(origin, point))) return;
    if (!ground && vdist(origin, point) < .01) return;
    const area = groundFootprint(def, origin, point);
    let score = 0, spread = 0;
    for (const {unit, weight} of targets) {
      if (!pointInShape(area, unit.pos, unit.radius)) continue;
      score += weight;
      spread += weight * vdist(unit.pos, behind ? candidate : point) ** 2;
    }
    if (score > bestScore || (score > 0 && score === bestScore && spread < bestSpread)) {
      best = point;
      bestScore = score;
      bestSpread = spread;
    }
  };
  for (const {unit} of targets) consider(unit.pos);
  // Bound pair searches in large packs. All eligible units still contribute.
  const limit = Math.min(20, targets.length);
  for (let i = 0; i < limit; i++) for (let j = 0; j < i; j++) {
    const a = targets[i].unit.pos, b = targets[j].unit.pos;
    const distance = vdist(a, b);
    if (distance < .01 || (radius && distance > 2 * radius + targets[i].unit.radius + targets[j].unit.radius)) continue;
    const mid = vlerp(a, b, .5);
    consider(mid);
    if (ground && radius && distance < 2 * radius) {
      // Both circle intersections can add a third unit outside the midpoint's radius.
      const scale = Math.sqrt(radius * radius - distance * distance / 4) / distance;
      const dx = (a.z - b.z) * scale, dz = (b.x - a.x) * scale;
      consider({x:mid.x + dx, z:mid.z + dz});
      consider({x:mid.x - dx, z:mid.z - dz});
    }
  }
  return best;
}
