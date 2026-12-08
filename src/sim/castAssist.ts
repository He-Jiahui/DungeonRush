import { allEffectsOf, forEachEffect } from '../ai/common';
import { immuneToHardControl, kickWindow, liveCast } from '../core/castResponse';
import { angleDiff, clamp, DEG, vdist, yawTo } from '../core/math';
import { customDelivery, getEnemy, getStatus, hasStatusDef } from '../core/registry';
import { TUNING } from '../core/tuning';
import type { AbilityDef, EffectDef, Entity, StatusDef, Vec2 } from '../core/types';
import { immuneToMaterial } from './materialStatuses';
import type { World } from './world';

export function assistHalfAngle(edge: number, reach: number): number {
  const wide = TUNING.player.softLockArc * DEG / 2;
  return edge <= 4 || reach <= 4 ? wide : wide + (10 * DEG - wide) * clamp((edge - 4) / (reach - 4), 0, 1);
}

type ConditionalStatus = (source: Entity, target: Entity) => string | undefined;
interface Answers { kick: boolean; move: boolean; statuses: StatusDef[]; conditional: ConditionalStatus[] }
const answers = new WeakMap<AbilityDef, Answers | null>();
function answersOf(def: AbilityDef) {
  if (answers.has(def)) return answers.get(def);
  const kit: Answers = { kick: false, move: false, statuses: [], conditional: [] };
  const control = def.tags?.includes('control') || def.hudTags?.some(t => t === 'crowd_control' || t === 'silence');
  const visited = new Set<string>();
  const read = (e: EffectDef) => {
    if (e.type === 'custom' && !visited.has(e.id)) {
      visited.add(e.id);
      const delivery = customDelivery(e.id);
      if (delivery?.controlStatus) kit.conditional.push(delivery.controlStatus);
      forEachEffect(delivery?.effects, read);
    }
    if (e.type === 'interrupt') kit.kick = true;
    if (e.type === 'displace' || (e.type === 'damage' && e.knockback && def.hudTags?.includes('crowd_control'))) kit.move = true;
    if (e.type === 'status' && e.affects !== 'self' && e.affects !== 'allies' && hasStatusDef(e.status)) {
      const s = getStatus(e.status);
      if (s.kind === 'debuff' && (s.stun || s.silence || s.root || (control && s.slow))) kit.statuses.push(s);
    }
  };
  allEffectsOf(def, read);
  const response = kit.kick || kit.move || kit.statuses.length || kit.conditional.length ? kit : null;
  answers.set(def, response);
  return response;
}

/** A kick can stop a boss; a silence cannot. Roots, slows and pushes can control a caster without cancelling a cast. */
function responseRank(player: Entity, e: Entity, cast: AbilityDef, k: Answers) {
  if (k.kick && kickWindow(e, cast)) return 3;
  if (e.invulnerable) return 0;
  let rank = k.move && !e.knockbackImmune && !e.statuses.some(s => getStatus(s.id).knockbackImmune) ? 1 : 0;
  if (e.statuses.some(s => getStatus(s.id).blockDebuffs)) return rank;
  const statuses = k.conditional.length ? [...k.statuses, ...k.conditional.flatMap(fn => {
    const id = fn(player, e); return id ? [getStatus(id)] : [];
  })] : k.statuses;
  for (const s of statuses) {
    if (immuneToHardControl(e, s) || immuneToMaterial(e, getEnemy(e.defId).kind, s.id)) continue;
    if (s.stun || (s.silence && !cast.tags?.includes('basic'))) return 2;
    if (s.root || s.slow) rank = 1;
  }
  return rank;
}

/** Per-press aim. Never changes the player's Tab lock or the companion claim matrix. */
export function preferCasting(w: World, player: Entity, def: AbilityDef, yaw: number, point: Vec2 | null, lock: number | null) {
  if (player.kind !== 'player' || player.brain || def.targeting === 'ally' || def.tags?.includes('dodge') || def.range <= 0) return null;
  const k = answersOf(def);
  if (!k) return null;
  let best: Entity | null = null, bestRank = 0, bestAim = Infinity;
  for (const h of w.entities) {
    if (h.team !== 'hostile' || !h.action) continue;
    const cast = liveCast(h);
    if (!cast) continue;
    const distance = vdist(player.pos, h.pos), edge = Math.max(0, distance - h.radius);
    if (edge > def.range + 1e-6 || !w.lineOfSight(player.pos, h.pos)) continue;
    const angle = Math.abs(angleDiff(yaw, yawTo(player.pos, h.pos)));
    const directional = def.targeting === 'direction' || def.targeting === 'ground';
    if (directional && h.id !== lock && angle > assistHalfAngle(edge, def.range)) continue;
    const rank = responseRank(player, h, cast, k);
    if (!rank) continue;
    const aim = h.id === lock ? -2 : h.id === player.targetId ? -1 : def.targeting === 'ground' && point ? vdist(point, h.pos) : distance;
    if (rank > bestRank || (rank === bestRank && (aim < bestAim || (aim === bestAim && h.id < best!.id)))) {
      best = h; bestRank = rank; bestAim = aim;
    }
  }
  return best;
}
