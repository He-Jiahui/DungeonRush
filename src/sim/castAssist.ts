import { castBeats, controlWindow, kickWindow, immuneToHardControl, liveCast, pressureHit } from '../core/castResponse';
import { modifiedCast } from '../core/castModifiers';
import { angleDiff, clamp, DEG, pointInShape, vdist, yawTo } from '../core/math';
import { customDelivery, getEnemy, getStatus, hasStatusDef } from '../core/registry';
import { TUNING } from '../core/tuning';
import { SIM_DT, type AbilityDef, type EffectDef, type Projectile, type ProjectileEffect, type Shape, type ReplicatedEntity, type Vec2, type WorldView } from '../core/types';
import { pattern } from '../mechanics/library';
import { resolveShape } from './shapes';
import { meetsEffectCondition } from '../core/effectConditions';
import { immuneToMaterial } from './materialStatuses';

export function assistHalfAngle(edge: number, reach: number): number {
  const wide = TUNING.player.softLockArc * DEG / 2;
  return edge <= 4 || reach <= 4 ? wide : wide + (10 * DEG - wide) * clamp((edge - 4) / (reach - 4), 0, 1);
}

type Unit = ReplicatedEntity;
type ReadWorld<T> = Pick<WorldView, 'lineOfSight' | 'zones' | 'projectiles' | 'getEntity'> & { readonly entities: readonly T[] };
type Control = (source: Unit, target: Unit) => string | undefined;
interface Route { effect: 'kick' | 'move' | Control; delay: number; perMetre: number; dash: boolean; shot?: ProjectileEffect; certain: boolean; shape?: Shape; eligible?:(caster:Unit,target:Unit)=>boolean }
const routes = new WeakMap<AbilityDef, Route[]>();
/** Follow the branch that actually delivers the answer. A kick on a projectile or trap is not instant. */
function routesOf(def: AbilityDef) {
  const cached = routes.get(def);
  if (cached) return cached;
  const result = collectRoutes(def);
  routes.set(def, result);
  return result;
}
function collectRoutes(def: AbilityDef, effects: readonly EffectDef[] = def.effects, channel = true) {
  const result: Route[] = [];
  const control = def.tags?.includes('control') || def.hudTags?.some(t => t === 'crowd_control' || t === 'silence');
  const customs = new Set<string>();
  function walk(list: readonly EffectDef[] | undefined, delay = 0, perMetre = 0, dash = false, shot?: ProjectileEffect, predictable = true) {
    for (const e of list ?? []) {
      const certain = predictable && (e.chance ?? 1) >= 1 && e.affects !== 'self' && e.affects !== 'allies';
      const shape = 'shape' in e ? e.shape : undefined;
      const add = (effect: Route['effect']) => result.push({ effect, delay, perMetre, dash, shot, certain, shape });
      if (e.type === 'interrupt') add('kick');
      if (e.type === 'displace' || (e.type === 'damage' && e.knockback && def.hudTags?.includes('crowd_control'))) add('move');
      if (e.type === 'status' && e.affects !== 'self' && e.affects !== 'allies' && hasStatusDef(e.status)) {
        const s = getStatus(e.status);
        if (s.kind === 'debuff' && (s.stun || s.silence || s.root || (control && s.slow))) add(() => s.id);
      }
      switch (e.type) {
        case 'projectile': {
          const travel = 1 / Math.max(.01, e.speed);
          if (!e.lob) walk(e.onHit, delay, perMetre + travel, dash, e, certain && !shot);
          walk(e.onExpire, delay + (e.lob ? 0 : e.range * travel), perMetre + (e.lob ? travel : 0), dash, undefined, false);
          break;
        }
        case 'zone': walk(e.onTick, delay + (e.delay ?? 0), perMetre, dash, shot, false); break;
        case 'dash': walk(e.onArrive, delay + e.duration, perMetre, true, shot, false); break;
        case 'damage': walk(e.onHit, delay, perMetre, dash, shot, false); break;
        case 'damageResponse': walk(e.effects,delay,perMetre,dash,shot,certain);break;
        case 'chain':
          if(e.includeFirst && e.count>0 && e.candidates!=='allies')
            walk(e.effects,delay+roundedArrival(e.hopTime??0),perMetre,dash,shot,certain);
          break;
        case 'selectEnemies': walk(e.effects,delay,perMetre,dash,shot,false);walk(e.firstEffects,delay,perMetre,dash,shot,false);break;
        case 'detonateZone':walk([e.burst,e.fallback],delay,perMetre,dash,shot,false);break;
        case 'distract':result.push({effect:()=>e.status,delay,perMetre,dash,shot,certain:false});break;
        case 'branch': {
          for(const [list,expected] of [[e.then,true],[e.otherwise,false]] as const){
            const offset=result.length;
            walk(list,delay,perMetre,dash,shot,false);
            for(const route of result.slice(offset)){
              const nested=route.eligible;
              route.eligible=(caster,target)=>meetsEffectCondition(e.condition,e.subject==='caster'?caster:target,caster)===expected &&
                (!nested || nested(caster,target));
            }
          }
          break;
        }
        case 'custom': {
          if (customs.has(e.id)) break;
          customs.add(e.id);
          const payload = customDelivery(e.id);
          if (payload?.controlStatus) result.push({effect:payload.controlStatus,delay,perMetre,dash,shot,certain:false});
          walk(payload?.effects, delay, perMetre, dash, shot, false);
          customs.delete(e.id);
          break;
        }
        // A detonation bonus is not an unconditional control on this cast.
      }
    }
  }
  walk(effects); if (channel) walk(def.channelEffects, def.channel?.interval, 0, false, undefined, false);
  return result;
}

/** A self cast can have zero aim range and still stop enemies inside its authored radius. */
function responseReach(def: AbilityDef) {
  if (def.range > 0 || def.targeting !== 'none') return def.range;
  let reach = 0;
  for (const e of def.effects) if ((e.type === 'interrupt' || e.type === 'status' || e.type === 'displace') && e.shape?.kind === 'circle' && (e.shape.at ?? 'self') === 'self') reach = Math.max(reach, e.shape.radius);
  return reach;
}

/** Distance to the first contact with a body along this particular ray. */
function firstContact(origin: Vec2, dx: number, dz: number, body: Unit, radius: number) {
  const x = body.pos.x-origin.x, z = body.pos.z-origin.z, r = body.radius+radius;
  const along = x*dx+z*dz, cross = x*dz-z*dx;
  if (Math.abs(cross)>r) return Infinity;
  const half = Math.sqrt(r*r-cross*cross);
  return along+half < 0 ? Infinity : Math.max(0,along-half);
}

/** Check actual heading and remaining pierces, including bodies which moved in after launch. */
function obstructed(units: readonly Unit[], origin: Vec2, to: Unit, yaw: number, end: number, radius: number, pierce: number, hitIds?: readonly number[]) {
  if (pierce < 0 || end <= 0) return false;
  const dx = Math.sin(yaw), dz = Math.cos(yaw);
  for (const e of units) {
    if (!e.alive || e.team !== to.team || e === to || hitIds?.includes(e.id)) continue;
    if (firstContact(origin,dx,dz,e,radius) < end && --pierce < 0) return true;
  }
  return false;
}

/** The input and its HUD call use the same caster, window, geometry and response ordering. */
export interface CastChoice<T extends Unit = Unit> { target: T; rank: number; danger: number; next: number; interval: number; arrival: number }
function responseRank(player: Unit, e: Unit, cast: AbilityDef, route: Route) {
  if(route.eligible && !route.eligible(player,e))return 0;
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

export function castDanger(cast: AbilityDef) {
  const row = pattern(cast.pattern), pressure = pressureHit(cast)?.unavoidable;
  if (row?.partyFail || cast.tags?.includes('signature')) return 4;
  if (pressure === 'party') return 3;
  return pressure || row?.playerPrimary === 'kick' || row?.severity === 'breaker' || row?.severity === 'knell' ? 2 : 1;
}

const roundedArrival = (s: number) => Math.ceil((s - 1e-9) / SIM_DT) * SIM_DT;
/** Can this particular response land on this caster before its last useful instant? Shared by aim and cover. */
export function answerAt<T extends Unit>(w: ReadWorld<T>, player: Unit, base: AbilityDef, h: T, windupLeft?: number): CastChoice<T> | null {
  const cast = liveCast(h);
  if (!cast || h.team !== 'hostile' || base.targeting === 'ally' || base.tags?.includes('dodge')) return null;
  const reach = responseReach(base), distance = vdist(player.pos, h.pos), edge = Math.max(0, distance - h.radius);
  if (reach <= 0 || edge > reach + 1e-6 || !w.lineOfSight(player.pos, h.pos)) return null;
  const committed = windupLeft !== undefined ? player.action : null;
  const def = committed ? base : modifiedCast(player, base, w, h).def, { next, last, interval } = castBeats(h, cast);
  const windup = windupLeft ?? def.castTime / (1 + player.stats.haste + (player.stats.brisk ?? 0));
  let rank = 0, arrival = Infinity;
  for (const route of routesOf(def.effects === base.effects ? base : def)) {
    if (committed && !route.certain) continue;
    if (committed && !route.shot && route.shape && route.shape.kind !== 'target') {
      const area = resolveShape(route.shape,player.pos,committed.yaw,committed.aimPoint,h);
      if (!area || !pointInShape(area,h.pos,h.radius)) continue;
    }
    let travel = edge;
    if (route.shot) {
      if (committed && (route.shot.count ?? 1) !== 1) continue;
      const yaw = committed?.yaw ?? yawTo(player.pos,h.pos);
      travel = firstContact(player.pos,Math.sin(yaw),Math.cos(yaw),h,route.shot.radius);
      if (travel > route.shot.range) continue;
      const pierce = route.shot.pierce === -1 ? -1 : (route.shot.pierce ?? 0) + player.statuses.reduce((n,s) => n + (getStatus(s.id).projectileModifier?.pierce ?? 0), 0);
      if (obstructed(w.entities,player.pos,h,yaw,travel,route.shot.radius,pierce)) continue;
    }
    const eta = roundedArrival(windup + route.delay + travel * route.perMetre);
    if (eta >= last-1e-6) continue;
    const value = responseRank(player, h, cast, route);
    if (value > rank || (value === rank && eta < arrival)) { rank = value; arrival = eta; }
  }
  return rank ? { target: h, rank, danger: castDanger(cast), next, interval, arrival } : null;
}

export interface IncomingStop { by: Unit; rank: number; arrival: number }
const shotRoutes = new WeakMap<ProjectileEffect, Route[]>();
function flyingStop<T extends Unit>(w: ReadWorld<T>, p: Projectile, target: T, cast: AbilityDef, by: Unit, last: number): IncomingStop | null {
  if (p.lobTarget || p.hitIds.includes(target.id) || !p.def.onHit?.length) return null;
  const skill = by.abilities.find(a => a.def.id === p.abilityId)?.def;
  if (!skill) return null;
  let payload = shotRoutes.get(p.def);
  if (!payload) { payload = collectRoutes(skill, p.def.onHit, false); shotRoutes.set(p.def, payload); }
  if (!payload.length) return null;
  const travel = firstContact(p.pos,Math.sin(p.yaw),Math.cos(p.yaw),target,p.radius);
  if (travel > p.distLeft || !w.lineOfSight(p.pos,target.pos) || obstructed(w.entities,p.pos,target,p.yaw,travel,p.radius,p.pierceLeft,p.hitIds)) return null;
  const flight = travel / Math.max(.1, p.def.speed);
  let best: IncomingStop | null = null;
  for (const route of payload) {
    // A second projectile or a trap inside onHit is not yet a committed, predictable stop.
    if (!route.certain || route.shot || route.dash || route.delay || route.perMetre || (route.shape && route.shape.kind !== 'target')) continue;
    const rank = responseRank(by,target,cast,route), arrival = roundedArrival(flight);
    if (rank >= 2 && arrival < last - 1e-6 && (!best || rank > best.rank)) best = { by, rank, arrival };
  }
  return best;
}

/** A live wind-up or a real projectile, never a timeout left behind by an earlier cast. */
export function incomingStop<T extends Unit>(w: ReadWorld<T>, h: T): IncomingStop | null {
  const cast = liveCast(h);
  if (!cast || (!kickWindow(h,cast) && !controlWindow(h,cast))) return null;
  const last = castBeats(h, cast).last;
  let best: IncomingStop | null = null;
  for (const m of w.entities) {
    const a = m.action;
    if (m.team !== 'party' || !m.alive || a?.phase !== 'windup' || a.targetId !== h.id) continue;
    const def = liveCast(m);
    if (!def || !routesOf(def).length) continue;
    const hit = answerAt(w,m,def,h,Math.max(0, a.duration-a.t));
    if (hit && hit.rank >= 2 && (!best || hit.arrival < best.arrival)) best = { by: m, rank: hit.rank, arrival: hit.arrival };
  }
  for (const p of w.projectiles) {
    if (p.team !== 'party' || p.targetId !== h.id) continue;
    const owner = w.getEntity(p.ownerId);
    if (!owner?.alive) continue;
    const hit = flyingStop(w,p,h,cast,owner,last);
    if (hit && (!best || hit.arrival < best.arrival)) best = hit;
  }
  return best;
}

/** Only a response that would prevent an additional pulse is worth doubling up. Manual locks always win. */
export function alreadyCovered(incoming: IncomingStop | null | undefined, choice: CastChoice) {
  if (!incoming) return false;
  const missed = (eta: number) => eta < choice.next-1e-6 ? 0 : choice.interval ? 1+Math.floor((eta-choice.next+1e-6)/choice.interval) : 1;
  return missed(incoming.arrival) <= missed(choice.arrival);
}

export function chooseCast<T extends Unit>(w: ReadWorld<T>, player: Unit, base: AbilityDef, yaw: number, point: Vec2 | null, lock: number | null, candidates: readonly T[] = w.entities, pending?: ReadonlyMap<number, IncomingStop>, automatic = false): CastChoice<T> | null {
  if (!routesOf(base).length && !player.statuses.some(s => getStatus(s.id).castModifier?.extra)) return null;
  let best: CastChoice<T> | null = null, bestScore: number[] = [];
  for (const h of candidates) {
    if (!h.action || h.team !== 'hostile') continue;
    const distance = vdist(player.pos, h.pos), edge = Math.max(0, distance - h.radius);
    if (!automatic && (base.targeting === 'direction' || base.targeting === 'ground') && h.id !== lock && Math.abs(angleDiff(yaw, yawTo(player.pos, h.pos))) > assistHalfAngle(edge, responseReach(base))) continue;
    const hit = answerAt(w,player,base,h);
    if (!hit) continue;
    const incoming = pending ? pending.get(h.id) : incomingStop(w,h);
    const aim = base.targeting === 'ground' && point ? vdist(point, h.pos) : distance;
    const score = [Number(hit.rank >= 2), Number(h.id === lock), Number(!alreadyCovered(incoming,hit)), hit.rank, hit.danger, -Math.round(hit.next * 10), Number(h.id === player.targetId), -aim, -h.id];
    const diff = score.findIndex((n, i) => n !== bestScore[i]);
    if (!best || (diff >= 0 && score[diff] > bestScore[diff])) { best = hit; bestScore = score; }
  }
  return best;
}
