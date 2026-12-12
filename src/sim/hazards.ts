import type { EffectCtx, EffectDef, Entity, Projectile, ProjectileSpec, ResolvedShape, Team, Vec2, Zone, ZoneSpec } from '../core/types';
import { clearFollowerBody, followerSlot } from '../core/follower';
import { tracksFieldPulse } from '../core/effectPayloads';
import { angleDiff, damp, turnToward, vdist, yawTo } from '../core/math';
import { affectsOk, finishTaunt, runEffects } from './effects';
import { eastwardDrift } from './projectileWind';
import { resolveShape } from './shapes';
import { getStatus } from '../core/registry';
import type { World } from './world';
import type { CastTrace, StrikeAttempt } from './runtime';
import { blockStrike, finishStrike, followStrike } from './strikeFeedback';

/** simulation-side bookkeeping for a projectile or zone */
export interface HazardMeta {
  strike?: StrikeAttempt;
  launchPulse?: number;
  pulseOnSettlement?: boolean;
  pulseIndex?: number;
  cast?: CastTrace;
  inside?:Set<number>;
  trackPoint?:{target:number;dx:number;dz:number;lockBefore:number};
  impactFx?:string;
  affected?:Set<number>;
  statusId?: string;
  /** the spawning entity; kept even after it dies or despawns so lingering hazards still resolve */
  owner: Entity | null;
  serial: number;
  lobTotal: number;
  /** Remaining aim in still air. lobTarget is the predicted ground impact shown by the view. */
  lobAim?: Vec2;
  /** Heading before the local wind is added, including any homing turn this tick. */
  flightYaw?: number;
  command?: { id: number; until: number };
  armed: boolean;
  ended: boolean;
}

const finiteOr = (x: number, fallback: number): number => (Number.isFinite(x) ? x : fallback);

// A delayed one-shot can arm and disappear between two network snapshots.
function fieldCue(z: Zone, armed=false) {
  const kind=z.def.fieldCue ?? (armed && z.delay>0 && z.duration===0 && z.shape.kind==='circle' ? 'landing' as const : undefined);
  if (!kind) return undefined;
  if(kind==='wave'){
    if(!armed)return;
    const pos={...z.shape.pos};
    return {kind,pos,radius:z.shape.outer??z.shape.radius??0,school:z.school,shape:{...z.shape,pos},wave:z.def.presentationWave,abilityId:z.abilityId};
  }
  return {kind, pos:{...z.shape.pos}, radius:z.shape.inner ?? z.shape.radius ?? 0, school:z.school};
}

function meta(w: World, id: number, owner: Entity | null, serial: number): HazardMeta {
  const m: HazardMeta = { owner, cast:w.currentCast, serial: serial || w.newSerial(), lobTotal: 0, armed: false, ended: false };
  w.hazardMeta.set(id, m);
  return m;
}

export function createProjectile(w: World, spec: ProjectileSpec, owner: Entity | null, serial: number, statusId?: string): Projectile {
  const def = spec.def;
  const yaw = finiteOr(spec.yaw, 0);
  const speed = Math.max(0.1, finiteOr(def.speed, 1));
  const pos = { x: spec.pos.x, z: spec.pos.z };
  const p: Projectile = {
    id: w.nextHazardId++, ownerId: spec.ownerId, team: spec.team, abilityId: spec.abilityId, pos, progress: 0,
    vel: { x: Math.sin(yaw) * speed, z: Math.cos(yaw) * speed }, yaw, radius: Math.max(0, def.radius),
    distLeft: Math.max(0, def.range), pierceLeft: def.pierce ?? 0, hitIds: [], targetId: spec.targetId ?? null,
    lobTarget: null, def, school: spec.school ?? 'physical', amountMult: spec.amountMult ?? 1,
  };
  const m = meta(w, p.id, owner ?? w.getEntity(spec.ownerId) ?? null, serial);
  if (m.cast?.strike?.pending) m.strike = followStrike(m.cast, [def]);
  m.launchPulse = w.currentPulseIndex();
  m.statusId = statusId;
  if (def.lob) {
    let tx = spec.aimPoint ? spec.aimPoint.x : pos.x + Math.sin(yaw) * def.range;
    let tz = spec.aimPoint ? spec.aimPoint.z : pos.z + Math.cos(yaw) * def.range;
    const d = Math.hypot(tx - pos.x, tz - pos.z);
    if (d > def.range && d > 0) {
      tx = pos.x + ((tx - pos.x) / d) * def.range;
      tz = pos.z + ((tz - pos.z) / d) * def.range;
    }
    p.lobTarget = { x: finiteOr(tx, pos.x), z: finiteOr(tz, pos.z) };
    m.lobTotal = Math.hypot(p.lobTarget.x - pos.x, p.lobTarget.z - pos.z);
    if (m.lobTotal > 1e-6) {
      p.yaw = yawTo(pos, p.lobTarget);
      p.vel = { x: Math.sin(p.yaw) * speed, z: Math.cos(p.yaw) * speed };
    }
    if (w.layout.projectileWind) {
      m.lobAim = { ...p.lobTarget };
      p.lobTarget.x += eastwardDrift(w.layout.projectileWind, pos, m.lobAim.x - pos.x, m.lobAim.z - pos.z);
    }
  }
  w.projectiles.push(p);
  w.emit({ type: 'projectileSpawn', id: p.id, pos:{...p.pos} });
  return p;
}

export function createZone(w: World, spec: ZoneSpec, owner: Entity | null, serial: number, statusId?: string): Zone {
  const def = spec.def;
  const yaw = finiteOr(spec.yaw ?? 0, 0);
  const pos = { x: spec.pos.x, z: spec.pos.z };
  const shape:ResolvedShape = resolveShape(def.shape, pos, yaw, pos, null) ?? { kind: 'circle', pos, yaw, radius: 1 };
  if(owner?.stats.reach){if(shape.radius)shape.radius*=1+owner.stats.reach;if(shape.outer)shape.outer*=1+owner.stats.reach;if(shape.inner)shape.inner*=1+owner.stats.reach;}
  const duration=Math.max(0,def.duration)*(1+(owner?.stats.linger??0));
  const delay = Math.max(0,(w.partyMode==='solo'?def.soloDelay:undefined)??def.delay??0);
  const z: Zone = {
    id: w.nextHazardId++, ownerId: spec.ownerId, team: spec.team, abilityId: spec.abilityId, shape,
    delayLeft: delay, delay, timeLeft:duration,duration, tickLeft: 0,
    def, school: spec.school ?? 'physical', followId: spec.followId ?? null, amountMult: spec.amountMult ?? 1,
  };
  const m = meta(w, z.id, owner ?? w.getEntity(spec.ownerId) ?? null, serial);
  if (m.cast?.strike?.pending) m.strike = followStrike(m.cast, [def]);
  m.statusId = statusId;
  m.pulseOnSettlement=tracksFieldPulse(def,duration);
  if (def.bound && m.owner) {
    const cap = def.bound.cap ?? m.owner.abilities.find(a => a.def.id === spec.abilityId)?.def.charges ?? 1;
    const siblings = w.zones.filter(p => p.ownerId === z.ownerId && p.def.bound?.fiend === def.bound!.fiend);
    while (siblings.length >= Math.max(1,cap)) removeZone(w,siblings.shift()!.id);
    if (def.bound.hold === 'heel' || def.bound.hold === 'guard') z.followId = m.owner.id;
  }
  if ((def.followSpeed !== undefined || def.bound?.hold === 'guard') && m.owner) {
    z.shape.pos = followerSlot(w, z, m.owner);
    z.shape.yaw = m.owner.yaw;
  }
  w.zones.push(z);
  w.emit({ type: 'zoneSpawn', id: z.id, field:fieldCue(z) });
  if(def.wash)washPool(w,z,m,def.wash);
  return z;
}

function washPool(w:World,z:Zone,m:HazardMeta,wash:NonNullable<Zone['def']['wash']>):void {
  if(m.ended)return;
  const index=m.pulseIndex=(m.pulseIndex??0)+1;
  w.withFieldPulse(z,m.cast,index,()=>{
    for(const member of w.party()){
      if(vdist(member.pos,z.shape.pos)>(z.shape.radius??0))continue;
      const frays=member.statuses.filter(s=>wash.patterns.includes(getStatus(s.id).pattern??''));
      let cleared=false;
      for(const s of frays)if(w.removeStatus(member,s.id)){
        cleared=true;
        w.emit({type:'cleansed',srcId:z.ownerId,targetId:member.id,statusId:s.id,abilityId:z.abilityId,pos:{...member.pos}});
      }
      if(!cleared)continue;
      z.shape.radius=Math.max(0,(z.shape.radius??0)-wash.shrink);
      if(z.shape.radius<=wash.exhaustedRadius){w.removeZone(z.id);break;}
    }
  });
  if(!m.ended)w.schedule(z.def.interval??.5,()=>washPool(w,z,m,wash));
}

function hitsTeam(team: Team, ownerId: number, e: Entity, affects: string): boolean {
  if (e.id === ownerId || e.custom.nonHittable) return false;
  switch (affects) {
    case 'allies':
      return e.team === team;
    case 'all':
      return true;
    case 'self':
      return false;
    default:
      return e.team !== team;
  }
}

function endProjectile(w: World, p: Projectile, m: HazardMeta, reason: 'terrain'|'range'|'landing'|'entity'): void {
  m.ended = true;
  w.emit({ type: 'projectileEnd', id: p.id, reason, pos: { x: p.pos.x, z: p.pos.z } });
  if (reason !== 'entity' && m.owner && p.def.onExpire && p.def.onExpire.length) {
    const ctx: EffectCtx = {
      caster: m.owner, abilityId: p.abilityId, statusId: m.statusId, origin: { x: p.pos.x, z: p.pos.z }, yaw: p.yaw,
      aimPoint: { x: p.pos.x, z: p.pos.z }, target: null, amountMult: p.amountMult,
    };
    runEffects(w, p.def.onExpire, ctx, m.serial);
  }
  const strike = m.strike;
  if (strike && p.abilityId) {
    if (p.hitIds.length) strike.metTarget = true;
    finishStrike(w, strike, p.ownerId, p.abilityId, p.pos);
  }
}

/** squared distance from c to the segment a→b */
function segDistSq(ax: number, az: number, bx: number, bz: number, c: Vec2): number {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 0 ? ((c.x - ax) * dx + (c.z - az) * dz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = ax + dx * t - c.x;
  const pz = az + dz * t - c.z;
  return px * px + pz * pz;
}

function stepProjectile(w: World, p: Projectile, m: HazardMeta, dt: number): void {
  const def = p.def;
  const speed = Math.max(0.1, finiteOr(def.speed, 1));
  const wind = w.layout.projectileWind;
  if (p.lobTarget) {
    const aim = m.lobAim ?? p.lobTarget;
    const rx = aim.x - p.pos.x;
    const rz = aim.z - p.pos.z;
    const rem = Math.hypot(rx, rz);
    const travel = speed * dt;
    if (travel >= rem) {
      p.pos.x = p.lobTarget.x;
      p.pos.z = p.lobTarget.z;
      p.progress = 1;
      endProjectile(w, p, m, 'landing');
      return;
    }
    let dx = (rx / rem) * travel;
    const dz = (rz / rem) * travel;
    if (wind && m.lobAim && dt > 0) {
      const drift = eastwardDrift(wind, p.pos, dx, dz);
      m.lobAim.x += drift;
      dx += drift;
      p.vel.x = dx / dt;
      p.vel.z = dz / dt;
      p.yaw = Math.atan2(dx, dz);
    }
    p.pos.x += dx;
    p.pos.z += dz;
    p.progress = m.lobTotal > 0 ? 1 - (rem - travel) / m.lobTotal : 1;
    return;
  }
  let heading = m.flightYaw ?? p.yaw;
  if (def.homing && def.homing > 0 && p.targetId !== null) {
    const t = w.getEntity(p.targetId);
    if (t && t.alive) {
      heading = turnToward(heading, yawTo(p.pos, t.pos), def.homing * dt);
      p.yaw = heading;
      p.vel.x = Math.sin(p.yaw) * speed;
      p.vel.z = Math.cos(p.yaw) * speed;
    }
  }
  const travel = Math.min(speed * dt, p.distLeft);
  const sub = Math.max(1, Math.ceil(travel / Math.max(0.1, Math.min(0.5, p.radius || 0.25))));
  const sdx = (Math.sin(heading) * travel) / sub;
  const sdz = (Math.cos(heading) * travel) / sub;
  if (wind) m.flightYaw = heading;
  const affects = def.affects ?? 'enemies';
  for (let i = 0; i < sub; i++) {
    const ax = p.pos.x;
    const az = p.pos.z;
    const dx = wind ? sdx + eastwardDrift(wind, p.pos, sdx, sdz) : sdx;
    if (wind && travel > 0) {
      p.yaw = Math.atan2(dx, sdz);
      p.vel.x = dx * sub / travel * speed;
      p.vel.z = sdz * sub / travel * speed;
    }
    const next = { x: ax + dx, z: az + sdz };
    const length=Math.hypot(dx,sdz);
    const wall=w.grid.source?.ray(p.pos,Math.atan2(dx,sdz),length);
    if (wall!==undefined ? wall<length : !w.isWalkable(next, 0)) {
      if(wall===undefined)w.grid.furthest(ax, az, dx, sdz, 0, p.pos);
      else {p.pos.x=ax+dx*(wall/length);p.pos.z=az+sdz*(wall/length);}
      w.emit({ type: 'projectileHit', id: p.id, targetId: null, pos: { x: p.pos.x, z: p.pos.z } });
      endProjectile(w, p, m, 'terrain');
      return;
    }
    p.pos.x = next.x;
    p.pos.z = next.z;
    p.distLeft -= Math.hypot(sdx, sdz);
    for (const e of w.entities.slice()) {
      if (!e.alive || p.hitIds.includes(e.id) || !hitsTeam(p.team, p.ownerId, e, affects)) continue;
      const r = p.radius + e.radius;
      if (segDistSq(ax, az, p.pos.x, p.pos.z, e.pos) > r * r) continue;
      p.hitIds.push(e.id);
      // First tangency of the swept projectile disc against the victim's body.
      const length = Math.hypot(dx,sdz) || 1;
      const ux = dx/length, uz = sdz/length;
      const rx = e.pos.x-ax, rz = e.pos.z-az;
      const across = rx*uz-rz*ux;
      const travelToBody = Math.max(0,rx*ux+rz*uz-Math.sqrt(Math.max(0,r*r-across*across)));
      const nx = ax+ux*travelToBody-e.pos.x, nz = az+uz*travelToBody-e.pos.z;
      const normalLength = Math.hypot(nx,nz);
      const contact = {x:e.pos.x+e.radius*(normalLength ? nx/normalLength : -ux),
        z:e.pos.z+e.radius*(normalLength ? nz/normalLength : -uz)};
      w.emit({ type: 'projectileHit', id: p.id, targetId: e.id, pos:contact });
      // A reloading boltman's pavise stops incoming bolts on its front face.
      if(e.defId.endsWith('.watch.boltman') && e.action?.phase==='recovery' && Math.cos(p.yaw-e.yaw)<0){
        blockStrike(w, m.owner, e, p.abilityId, contact);
        endProjectile(w,p,m,'entity');
        return;
      }
      if (m.owner && def.onHit && def.onHit.length) {
        runEffects(w, def.onHit, {
          caster: m.owner, abilityId: p.abilityId, statusId: m.statusId, origin: { x: p.pos.x, z: p.pos.z }, yaw: p.yaw,
          aimPoint: { x: p.pos.x, z: p.pos.z }, incomingYaw:p.yaw, contact, target: e, amountMult: p.amountMult,
        }, m.serial);
      }
      if (p.pierceLeft === 0) {
        endProjectile(w, p, m, 'entity');
        return;
      }
      if (p.pierceLeft > 0) p.pierceLeft--;
    }
  }
  if (p.distLeft <= 1e-6) endProjectile(w, p, m, 'range');
}

export function updateProjectiles(w: World, dt: number): void {
  if (w.projectiles.length === 0) return;
  for (const p of w.projectiles.slice()) {
    const m = w.hazardMeta.get(p.id);
    if (!m || m.ended) continue;
    w.withCast(m.cast, () => stepProjectile(w, p, m, dt), m.launchPulse);
  }
  removeEnded(w, w.projectiles);
}

function removeEnded(w: World, list: { id: number }[]): void {
  let j = 0;
  for (let i = 0; i < list.length; i++) {
    const m = w.hazardMeta.get(list[i].id);
    if (m && m.ended) {
      w.hazardMeta.delete(list[i].id);
      continue;
    }
    list[j++] = list[i];
  }
  list.length = j;
}

/** effects that act on one entity at a time ('target' shape, or an unshaped status) run per entity inside the zone */
function perTarget(eff: EffectDef): boolean {
  if (eff.type === 'status') return !eff.shape || eff.shape.kind === 'target';
  return 'shape' in eff && eff.shape?.kind === 'target';
}

function tickZone(w: World, z: Zone, m: HazardMeta): void {
  if (!m.pulseOnSettlement || !z.abilityId || !m.owner) {
    w.withCast(m.cast, () => applyZoneTick(w,z,m));
    return;
  }
  const index = m.pulseIndex = (m.pulseIndex ?? 0) + 1;
  w.withFieldPulse(z,m.cast,index,() => applyZoneTick(w,z,m));
}

function applyZoneTick(w: World, z: Zone, m: HazardMeta): void {
  if (z.def.neutralDamage !== undefined) {
    for (const target of w.queryShape(z.shape, e => e.team === 'party' || e.inCombat)) {
      if(z.abilityId==='beat.herd'&&target.custom.hardHerd&&!w.hasStatus(target,'st.staggered'))continue;
      w.dealDamage(null, target, z.def.neutralDamage, { raw:true, canCrit:false, abilityId:z.abilityId,
        from:z.shape.pos, stagger:z.abilityId==='herd.stampede'?100:0 });
    }
    return;
  }
  const owner = m.owner;
  if (!owner) return;
  const hold = z.def.bound?.hold;
  if (hold === 'guard') return;
  let shape = z.shape;
  if (hold === 'heel' || hold === 'latch') {
    const prey = z.followId === null ? undefined : w.getEntity(z.followId);
    if (!prey?.alive || prey.team === owner.team || vdist(z.shape.pos, prey.pos) > prey.radius + 2.5) {
      z.tickLeft = 0; // carry one ready bite through travel
      return;
    }
    shape = { ...z.shape, pos: prey.pos };
  }
  const serial = w.newSerial();
  const base: EffectCtx = {
    caster: owner, zoneTick:true, abilityId: z.abilityId, statusId: m.statusId, boundBite: !!hold, origin: { ...shape.pos }, yaw: z.shape.yaw,
    aimPoint: { ...shape.pos }, target: null, amountMult: z.amountMult,
  };
  const each = z.def.onTick.filter(perTarget);
  const once = each.length === z.def.onTick.length ? null : z.def.onTick.filter((e) => !perTarget(e));
  const taunted=new Set<Entity>();
  if (once) runEffects(w, once, base, serial, taunted);
  if(each.length) for (const e of w.queryShape(shape,undefined,owner)) {
    if (!each.some((eff) => affectsOk(owner, e, eff.affects ?? defaultAffects(eff)))) continue;
    if(z.def.oncePerTarget){const hit=m.affected??=new Set();if(hit.has(e.id))continue;hit.add(e.id);}
    runEffects(w, each, { ...base, target: e }, serial, taunted);
  }
  finishTaunt(w,owner,taunted);
}

function defaultAffects(eff: EffectDef): 'enemies' | 'allies' | 'all' {
  switch (eff.type) {
    case 'heal':
    case 'shield':
    case 'cleanse':
    case 'revive':
      return 'allies';
    case 'status':
      return 'all';
    default:
      return 'enemies';
  }
}

/** an armed trap waits for a living entity hostile to its team inside its shape */
function trapHasPrey(w: World, z: Zone): boolean {
  return w.queryShape(z.shape, (e) => e.alive && e.team !== z.team).length > 0;
}

/** a sprung trap runs its onTick once on everything inside, then ends */
function springTrap(w: World, z: Zone, m: HazardMeta): void {
  z.triggered = true;
  tickZone(w, z, m);
  endZone(w, z, m);
}

function zoneOccupants(w:World,z:Zone,m:HazardMeta,ending:boolean){
  if(!m.owner||(!z.def.onEnter?.length&&!z.def.onLeave?.length))return;
  const before=m.inside??new Set<number>(),next=new Set(ending?[]:w.queryShape(z.shape,e=>e.alive).map(e=>e.id));m.inside=next;
  const run=(ids:Set<number>,others:Set<number>,effects:EffectDef[]|undefined)=>{if(!effects?.length)return;for(const id of ids)if(!others.has(id)){const target=w.getEntity(id);if(target)w.withCast(m.cast,()=>runEffects(w,effects,{caster:m.owner!,target,abilityId:z.abilityId,origin:z.shape.pos,yaw:z.shape.yaw,aimPoint:z.shape.pos,amountMult:z.amountMult},w.newSerial()));}};
  run(next,before,z.def.onEnter);run(before,next,z.def.onLeave);
}
function endZone(w: World, z: Zone, m: HazardMeta): void {
  if (m.ended) return;
  m.ended = true;
  zoneOccupants(w,z,m,true);
  // The host may remove the zone before another snapshot. Carry the terminal outcome with the event.
  w.emit({ type: 'zoneEnd', id: z.id, castId:m.cast?.id, field:fieldCue(z), ...(z.triggered ? {triggered:true} : {}) });
  if (m.strike && z.abilityId) w.withCast(m.cast, () => finishStrike(w, m.strike, z.ownerId, z.abilityId!, z.shape.pos));
}

/**
 * Takes a zone out of the world before it expires and emits zoneEnd. A zone that already ended this step stays
 * with the regular end-of-step removal (and reports false).
 */
export function removeZone(w: World, id: number): boolean {
  const i = w.zones.findIndex((z) => z.id === id);
  if (i < 0) return false;
  const m = w.hazardMeta.get(id);
  if (m) {
    if (m.ended) return false;
    m.ended = true;
  }
  if(m)zoneOccupants(w,w.zones[i],m,true);
  const z = w.zones[i], field = fieldCue(z);
  if (m?.strike && z.abilityId) finishStrike(w, m.strike, z.ownerId, z.abilityId, z.shape.pos, false);
  w.hazardMeta.delete(id);
  w.zones.splice(i, 1);
  w.emit({ type: 'zoneEnd', id, castId:m?.cast?.id, field });
  return true;
}

function selectPrey(w: World, z: Zone, m: HazardMeta, owner: Entity): Entity | undefined {
  const live = (id: number | null | undefined) => {
    const e = id == null ? undefined : w.getEntity(id);
    return e?.alive && e.team !== owner.team && vdist(owner.pos, e.pos) <= 30 ? e : undefined;
  };
  if (vdist(owner.pos,z.shape.pos) > 45) {
    z.shape.pos = followerSlot(w,z,owner); z.followId = owner.id; return;
  }
  const commanded = m.command && w.time < m.command.until ? live(m.command.id) : undefined;
  if (commanded) return commanded;
  const current = live(z.followId);
  const lostHost = z.def.bound?.hold === 'latch' && z.followId !== owner.id && z.followId !== null;
  if (lostHost && current) return current;
  if (!lostHost) {
    const preferred = live(owner.targetId) ?? current;
    if (preferred) return preferred;
  }
  let nearest: Entity | undefined, distance = lostHost ? 8 : 10;
  for (const e of w.enemiesOf(owner)) {
    if (!e.inCombat || !live(e.id)) continue;
    const d = vdist(z.shape.pos,e.pos);
    if (d < distance || (d === distance && (!nearest || e.id < nearest.id))) { nearest = e; distance = d; }
  }
  return nearest;
}

export function commandLeash(w: World, owner: Entity, prey: Entity): void {
  if (!prey.alive || prey.team === owner.team) return;
  for (const z of w.zones) {
    const hold = z.def.bound?.hold, m = w.hazardMeta.get(z.id);
    if (z.ownerId !== owner.id || !hold || hold === 'guard' || !m || m.ended) continue;
    if (hold === 'post') {
      z.shape.pos = {...prey.pos}; z.delayLeft = z.delay = 0.6; m.armed = false;
    } else {
      m.command = {id:prey.id, until:w.time+6}; z.followId = prey.id;
      z.shape.pos = hold === 'latch' ? {...prey.pos} : followerSlot(w,z,owner,prey);
      z.shape.yaw = yawTo(z.shape.pos,prey.pos); z.tickLeft = 0;
    }
  }
}

export function updateZones(w: World, dt: number): void {
  if (w.zones.length === 0) return;
  for (const z of w.zones.slice()) {
    const m = w.hazardMeta.get(z.id);
    if (!m || m.ended) continue;
    const hold = z.def.bound?.hold;
    if ((hold === 'guard' || hold === 'latch') && m.owner) {
      const prey = hold === 'latch' ? selectPrey(w,z,m,m.owner) : undefined;
      z.followId = prey?.id ?? m.owner.id;
      z.shape.pos = prey ? {...prey.pos} : followerSlot(w,z,m.owner);
      z.shape.yaw = prey?.yaw ?? m.owner.yaw;
    } else if (z.def.followSpeed !== undefined && m.owner) {
      const owner = m.owner;
      const target = owner.targetId === null ? undefined : w.getEntity(owner.targetId);
      const prey = hold ? selectPrey(w,z,m,owner) : target?.alive && target.team !== owner.team ? target : undefined;
      const dest = followerSlot(w, z, owner, prey);
      const pos = z.shape.pos;
      const dist = vdist(pos, dest);
      const stride = Math.min(Math.max(0, z.def.followSpeed) * dt, dist * damp(8, dt));
      let yaw = yawTo(pos, dest);
      // Steer around the owner when a turn or target switch takes the path through their body.
      const toOwner = yawTo(pos, owner.pos);
      const clearance = owner.radius + 0.4;
      const d = vdist(pos, owner.pos);
      if (d < dist + clearance) {
        const tangent = Math.asin(Math.min(1, clearance / Math.max(d, 1e-6)));
        const turn = angleDiff(toOwner, yaw);
        if (Math.abs(turn) < tangent) yaw = toOwner + (turn >= 0 ? tangent : -tangent);
      }
      pos.x += Math.sin(yaw) * stride;
      pos.z += Math.cos(yaw) * stride;
      if (prey) clearFollowerBody(pos, prey, dest);
      clearFollowerBody(pos, owner, dest);
      z.shape.yaw = prey && dist < 0.12 ? yawTo(pos, prey.pos) : dist > 0.05 ? yaw : owner.yaw;
      z.followId = prey?.id ?? (hold ? owner.id : null);
    } else if (z.followId !== null) {
      const f = w.getEntity(z.followId);
      if (f && f.alive) {
        z.shape.pos.x = f.pos.x;
        z.shape.pos.z = f.pos.z;
        if (z.shape.kind === 'cone' || z.shape.kind === 'line') z.shape.yaw = f.yaw;
      }
    }
    if(!m.armed && m.trackPoint && z.delayLeft>m.trackPoint.lockBefore){const e=w.getEntity(m.trackPoint.target);if(e?.alive)Object.assign(z.shape.pos,w.nearestWalkable({x:e.pos.x+m.trackPoint.dx,z:e.pos.z+m.trackPoint.dz},0));}
    if(m.armed && !m.ended)zoneOccupants(w,z,m,false);
    if (!m.armed) {
      z.delayLeft -= dt;
      if (z.delayLeft > 1e-6) continue;
      z.delayLeft = 0;
      m.armed = true;
      z.tickLeft = Math.max(1e-3, z.def.interval ?? 0.5);
      w.withCast(m.cast, () => w.emit({ type: 'zoneArmed', id: z.id, field:fieldCue(z,true) }));
      if (z.def.trap) {
        if (z.duration <= 0) endZone(w, z, m);
        else if (trapHasPrey(w, z)) springTrap(w, z, m);
        continue;
      }
      if(z.def.residue && m.owner){const residue=z.def.residue;w.withCast(m.cast,()=>createZone(w,{ownerId:z.ownerId,team:z.team,pos:{...z.shape.pos},yaw:z.shape.yaw,abilityId:z.abilityId,amountMult:z.amountMult,def:residue},m.owner!,w.newSerial()));}
      if(m.impactFx&&z.abilityId)w.withCast(m.cast,()=>w.emit({type:'objectFx',id:z.ownerId,abilityId:z.abilityId!,asset:m.impactFx!,point:{...z.shape.pos},yaw:z.shape.yaw}));
      zoneOccupants(w,z,m,false);tickZone(w, z, m);
      if (z.duration <= 0) endZone(w, z, m);
      continue;
    }
    if (z.def.drift) {
      z.shape.pos.x += z.def.drift.x * dt;
      z.shape.pos.z += z.def.drift.z * dt;
    }
    z.timeLeft -= dt;
    if (z.timeLeft <= 1e-6) {
      endZone(w, z, m);
      continue;
    }
    if (z.def.trap) {
      if (trapHasPrey(w, z)) springTrap(w, z, m);
      continue;
    }
    z.tickLeft -= dt*w.timerRate(z.ownerId,'zone',z.abilityId,!!hold);
    if (z.tickLeft <= 1e-6) {
      z.tickLeft += Math.max(1e-3, z.def.interval ?? 0.5);
      tickZone(w, z, m);
    }
  }
  removeEnded(w, w.zones);
}
