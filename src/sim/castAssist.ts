import { kickWindow, immuneToHardControl, liveCast, pressureHit } from '../core/castResponse';
import { modifiedCast } from '../core/castModifiers';
import { angleDiff, clamp, DEG, vdist, yawTo } from '../core/math';
import { customDelivery, getEnemy, getStatus, hasStatusDef } from '../core/registry';
import { TUNING } from '../core/tuning';
import { SIM_DT, type AbilityDef, type EffectDef, type ProjectileEffect, type ReplicatedEntity, type Vec2, type WorldView } from '../core/types';
import { pattern } from '../mechanics/library';
import { immuneToMaterial } from './materialStatuses';

export function assistHalfAngle(edge: number, reach: number): number {
  const wide = TUNING.player.softLockArc * DEG / 2;
  return edge <= 4 || reach <= 4 ? wide : wide + (10 * DEG - wide) * clamp((edge - 4) / (reach - 4), 0, 1);
}

type Unit = ReplicatedEntity;
type ReadWorld<T> = Pick<WorldView, 'lineOfSight' | 'zones'> & { readonly entities: readonly T[] };
type Control = (source: Unit, target: Unit) => string | undefined;
interface Route { effect: 'kick' | 'move' | Control; delay: number; perMetre: number; dash: boolean; shot?: ProjectileEffect }
const routes = new WeakMap<AbilityDef, Route[]>();
/** Follow the branch that actually delivers the answer. A kick on a projectile or trap is not instant. */
function routesOf(def: AbilityDef) {
  const cached = routes.get(def);
  if (cached) return cached;
  const result: Route[] = [];
  const control = def.tags?.includes('control') || def.hudTags?.some(t => t === 'crowd_control' || t === 'silence');
  const customs = new Set<string>();
  function walk(list: readonly EffectDef[] | undefined, delay = 0, perMetre = 0, dash = false, shot?: ProjectileEffect) {
    for (const e of list ?? []) {
      const add = (effect: Route['effect']) => result.push({ effect, delay, perMetre, dash, shot });
      if (e.type === 'interrupt') add('kick');
      if (e.type === 'displace' || (e.type === 'damage' && e.knockback && def.hudTags?.includes('crowd_control'))) add('move');
      if (e.type === 'status' && e.affects !== 'self' && e.affects !== 'allies' && hasStatusDef(e.status)) {
        const s = getStatus(e.status);
        if (s.kind === 'debuff' && (s.stun || s.silence || s.root || (control && s.slow))) add(() => s.id);
      }
      switch (e.type) {
        case 'projectile': {
          const travel = 1 / Math.max(.01, e.speed);
          if (!e.lob) walk(e.onHit, delay, perMetre + travel, dash, e);
          walk(e.onExpire, delay + (e.lob ? 0 : e.range * travel), perMetre + (e.lob ? travel : 0), dash);
          break;
        }
        case 'zone': walk(e.onTick, delay + (e.delay ?? 0), perMetre, dash, shot); break;
        case 'dash': walk(e.onArrive, delay + e.duration, perMetre, true, shot); break;
        case 'damage': walk(e.onHit, delay, perMetre, dash, shot); break;
        case 'custom': {
          if (customs.has(e.id)) break;
          customs.add(e.id);
          const payload = customDelivery(e.id);
          if (payload?.controlStatus) add(payload.controlStatus);
          walk(payload?.effects, delay, perMetre, dash, shot);
          customs.delete(e.id);
          break;
        }
        // A detonation bonus is not an unconditional control on this cast.
      }
    }
  }
  walk(def.effects); walk(def.channelEffects, def.channel?.interval);
  routes.set(def, result);
  return result;
}

/** A self cast can have zero aim range and still stop enemies inside its authored radius. */
function responseReach(def: AbilityDef) {
  if (def.range > 0 || def.targeting !== 'none') return def.range;
  let reach = 0;
  for (const e of def.effects) if ((e.type === 'interrupt' || e.type === 'status' || e.type === 'displace') && e.shape?.kind === 'circle' && (e.shape.at ?? 'self') === 'self') reach = Math.max(reach, e.shape.radius);
  return reach;
}

/** Other bodies can intercept a bolt even when the terrain sight line is open. Use current positions. */
function obstructed(units: readonly Unit[], from: Unit, to: Unit, distance: number, shot: ProjectileEffect) {
  let pierce = shot.pierce ?? 0;
  if (pierce < 0 || distance < .001) return false;
  for (const s of from.statuses) pierce += getStatus(s.id).projectileModifier?.pierce ?? 0;
  const dx = (to.pos.x - from.pos.x) / distance, dz = (to.pos.z - from.pos.z) / distance;
  const end = Math.max(0, distance - to.radius - shot.radius);
  for (const e of units) {
    if (!e.alive || e.team !== to.team || e === to) continue;
    const x = e.pos.x - from.pos.x, z = e.pos.z - from.pos.z;
    const along = x * dx + z * dz, across = x * dz - z * dx, r = e.radius + shot.radius;
    if (Math.abs(across) > r) continue;
    const chord = Math.sqrt(r * r - across * across);
    if (along + chord >= 0 && Math.max(0, along - chord) < end && --pierce < 0) return true;
  }
  return false;
}

/** The input and its HUD call use the same caster, window, geometry and response ordering. */
export interface CastChoice<T extends Unit = Unit> { target: T; rank: number; danger: number; next: number }
function responseRank(player: Unit, e: Unit, cast: AbilityDef, route: Route) {
  if (route.dash && player.rooted) return 0;
  if (route.effect === 'kick') return kickWindow(e, cast) ? 3 : 0;
  if (e.invulnerable) return 0;
  if (route.effect === 'move') return !e.knockbackImmune && !e.statuses.some(s => getStatus(s.id).knockbackImmune) ? 1 : 0;
  if (e.statuses.some(s => getStatus(s.id).blockDebuffs)) return 0;
  const id = route.effect(player, e);
  if (!id) return 0;
  const s = getStatus(id);
  if (immuneToHardControl(e, s) || immuneToMaterial(e, getEnemy(e.defId).kind, id)) return 0;
  return s.stun || (s.silence && !cast.tags?.includes('basic')) ? 2 : s.root || s.slow ? 1 : 0;
}

export function chooseCast<T extends Unit>(w: ReadWorld<T>, player: Unit, base: AbilityDef, yaw: number, point: Vec2 | null, lock: number | null, candidates: readonly T[] = w.entities): CastChoice<T> | null {
  if (base.targeting === 'ally' || base.tags?.includes('dodge')) return null;
  const reach = responseReach(base);
  if (reach <= 0) return null;
  // Only a cast modifier that adds effects can turn a plain strike into a control skill.
  if (!routesOf(base).length && !player.statuses.some(s => getStatus(s.id).castModifier?.extra)) return null;
  let best: CastChoice<T> | null = null, bestScore: number[] = [];
  for (const h of candidates) {
    const a = h.action;
    if (h.team !== 'hostile' || !a) continue;
    const cast = liveCast(h);
    if (!cast) continue;
    const distance = vdist(player.pos, h.pos), edge = Math.max(0, distance - h.radius);
    if (edge > reach + 1e-6 || !w.lineOfSight(player.pos, h.pos)) continue;
    const directional = base.targeting === 'direction' || base.targeting === 'ground';
    if (directional && h.id !== lock && Math.abs(angleDiff(yaw, yawTo(player.pos, h.pos))) > assistHalfAngle(edge, reach)) continue;
    const def = modifiedCast(player, base, w, h).def;
    const windup = def.castTime / (1 + player.stats.haste + (player.stats.brisk ?? 0));
    const left = a.duration - a.t, channel = cast.channel;
    const next = a.phase === 'channel' ? a.tickLeft : left + (channel?.interval ?? 0);
    // The final pulse, not the end of any empty channel tail, is the last useful stop.
    const interval = channel ? channel.interval * (a.phase === 'channel' ? a.duration / channel.duration :
      a.warnedIds ? 1 : 1 / (1 + h.stats.haste + (h.stats.brisk ?? 0))) : 0;
    const end = !channel || !interval ? left : a.phase === 'windup' ? left + Math.floor(channel.duration / channel.interval) * interval :
      a.tickLeft + Math.floor((left - a.tickLeft + 1e-6) / interval) * interval;
    let rank = 0;
    for (const route of routesOf(def.effects === base.effects ? base : def)) {
      const travel = Math.max(0, edge - (route.shot?.radius ?? 0)) * route.perMetre;
      const arrival = Math.ceil((windup + route.delay + travel - 1e-9) / SIM_DT) * SIM_DT;
      if (end <= 0 || arrival >= end - 1e-6) continue;
      if (route.shot && obstructed(w.entities, player, h, distance, route.shot)) continue;
      rank = Math.max(rank, responseRank(player, h, cast, route));
    }
    if (!rank) continue;
    const row = pattern(cast.pattern), pressure = pressureHit(cast)?.unavoidable;
    const danger = row?.partyFail || cast.tags?.includes('signature') ? 4 : pressure === 'party' ? 3 :
      pressure || row?.playerPrimary === 'kick' || row?.severity === 'breaker' || row?.severity === 'knell' ? 2 : 1;
    const aim = base.targeting === 'ground' && point ? vdist(point, h.pos) : distance;
    // A deliberate, answerable lock wins its response class. Otherwise prevent the worst cast first.
    const score = [rank, Number(h.id === lock), danger, -Math.round(next * 10), Number(h.id === player.targetId), -aim, -h.id];
    const differs = score.findIndex((n, i) => n !== bestScore[i]);
    if (!best || (differs >= 0 && score[differs] > bestScore[differs])) {
      best = { target: h, rank, danger, next }; bestScore = score;
    }
  }
  return best;
}
