import {activateHitVolume} from './hitVolume';
import {runChain,runPulseWave} from './propagation';
import {detonateZone,distract,resolveFieldCount} from './fieldActions';
import {advanceCombo, rearmTraps, returnStrike} from './followups';
import {callPack,summonChildren} from './gathering';
import { CRIT_ZONE } from '../core/damage';
import { effectKeys } from '../montage/upgrade';
import {scatter,selectedContext} from './skillPlacement';
import { getCustomEffect, getStatus, hasStatusDef } from '../core/registry';
import { clamp, DEG, pointInShape, TAU, vdist, yawOf, yawTo } from '../core/math';
import type { Affects, CleanseEffect, EffectCtx, EffectDef, Entity, DamageResponseEffect, HealEffect, PeriodicEffect, SelectPartyEffect, ResolvedShape, School, Shape, Vec2 } from '../core/types';
import { ST_TAUNTED, INTERRUPT_LOCKOUT } from './builtins';
import { createProjectile, createZone } from './hazards';
import { resolveShape } from './shapes';
import {reposition,spendNotches} from './maneuvers';
import { behindFacing, meetsEffectCondition } from '../core/effectConditions';
import { fixationTarget } from '../core/fixation';
import { applyHazardPattern } from '../bosses/hazardPatterns';
import type { World } from './world';

export function affectsOk(caster: Entity, e: Entity, affects: Affects): boolean {
  if(e!==caster&&e.custom.nonHittable)return false;
  switch (affects) {
    case 'enemies':
      return e.team !== caster.team;
    case 'allies':
      return e.team === caster.team;
    case 'self':
      return e === caster;
    case 'all':
      return true;
  }
}

interface Hits {
  targets: Entity[];
  shape?:ResolvedShape;
  /** where the shape is centred (push/pull origin, knockback source) */
  center: Vec2;
}

/** living entities an effect touches: the contextual target for 'target' shapes, else everything inside the shape */
function collect(w: World, ctx: EffectCtx, shape: Shape, affects: Affects, maxTargets?: number, committed?:ResolvedShape): Hits {
  const caster = ctx.caster;
  if (affects === 'self') return { targets: caster.alive ? [caster] : [], center: { x: caster.pos.x, z: caster.pos.z } };
  if (shape.kind === 'target') {
    const t = ctx.target;
    return { targets: t && t.alive && affectsOk(caster, t, affects) ? [t] : [], center: { x: ctx.origin.x, z: ctx.origin.z } };
  }
  const resolved = committed ?? resolveShape(shape, ctx.origin, ctx.yaw, ctx.aimPoint, ctx.target);
  if (!resolved) return { targets: [], center: { x: ctx.origin.x, z: ctx.origin.z } };
  if(!committed){
    const reach=1+(caster.stats.reach??0);
    if(resolved.radius)resolved.radius*=reach;
    if(resolved.outer)resolved.outer*=reach;
    if(resolved.inner)resolved.inner*=reach;
  }
  const targets = w.queryShape(resolved, (e) => affectsOk(caster, e, affects),caster);
  if (maxTargets !== undefined && maxTargets >= 0 && targets.length > maxTargets) {
    const c = resolved.pos;
    targets.sort((a, b) => vdist(a.pos, c) - vdist(b.pos, c) || a.id - b.id);
    targets.length = Math.floor(maxTargets);
  }
  return { targets, center: resolved.pos, shape:resolved };
}

function abilitySchool(ctx: EffectCtx): School {
  if (!ctx.abilityId) return 'physical';
  for (const a of ctx.caster.abilities) if (a.def.id === ctx.abilityId) return a.def.school ?? 'physical';
  return 'physical';
}

const withTarget = (ctx: EffectCtx, target: Entity | null): EffectCtx => ({ ...ctx, target });

function anchorPoint(at: 'self' | 'aim' | 'target' | undefined, ctx: EffectCtx): Vec2 {
  if (at === 'aim') return { x: ctx.aimPoint.x, z: ctx.aimPoint.z };
  if (at === 'target') {
    const t = ctx.target;
    return t ? { x: t.pos.x, z: t.pos.z } : { x: ctx.aimPoint.x, z: ctx.aimPoint.z };
  }
  return { x: ctx.origin.x, z: ctx.origin.z };
}

/** where a dash of up to dist metres along yaw stops: the last free spot before a wall or (unless through) an enemy body */
function dashEnd(w: World, e: Entity, yaw: number, dist: number, through: boolean): Vec2 {
  const dx = Math.sin(yaw);
  const dz = Math.cos(yaw);
  let limit = Math.max(0, dist);
  if (!through) {
    for (const c of w.entities) {
      if (!c.alive || c === e || c.team === e.team) continue;
      const rx = c.pos.x - e.pos.x;
      const rz = c.pos.z - e.pos.z;
      const along = rx * dx + rz * dz;
      if (along <= 0) continue;
      const perp = Math.abs(rx * dz - rz * dx);
      const rr = e.radius + c.radius;
      if (perp >= rr) continue;
      const contact = along - Math.sqrt(rr * rr - perp * perp);
      if (contact < limit) limit = Math.max(0, contact);
    }
  }
  const step = Math.max(0.05, Math.min(0.2, e.radius * 0.5));
  const probe: Vec2 = { x: e.pos.x, z: e.pos.z };
  let free = 0;
  for (let s = step; ; s += step) {
    const t = Math.min(s, limit);
    probe.x = e.pos.x + dx * t;
    probe.z = e.pos.z + dz * t;
    if (!w.isWalkable(probe, e.radius)) {
      const out: Vec2 = { x: 0, z: 0 };
      const fx = e.pos.x + dx * free;
      const fz = e.pos.z + dz * free;
      w.grid.furthest(fx, fz, dx * (t - free), dz * (t - free), e.radius, out);
      return out;
    }
    free = t;
    if (t >= limit) break;
  }
  return { x: e.pos.x + dx * free, z: e.pos.z + dz * free };
}

/** Runs an effect list. serial groups everything one release (or zone tick) does, for 'dodged' de-duplication. */
export function runEffects(w: World, effects: readonly EffectDef[], ctx: EffectCtx, serial: number, collected?: Set<Entity>): void {
  const taunted = collected ?? new Set<Entity>();
  const prev = w.currentSerial;
  w.currentSerial = serial;
  try {
    for (const eff of effects) {
      if (eff.chance !== undefined && eff.chance < 1 && !w.rng.chance(eff.chance)) continue;
      const key=effectKeys.get(eff), parent=w.currentCast;
      if(key && parent && key!==parent.key){
        // Delayed projectiles retain the root event identity and share the cast's primary-contact flag.
        const tagged={id:parent.id,key, strike:parent.strike,
          get contacted(){return parent.contacted;},set contacted(value:boolean){parent.contacted=value;},
          get stackSnapshot(){return parent.stackSnapshot;},set stackSnapshot(value){parent.stackSnapshot=value;}};
        w.withCast(tagged,()=>applyEffect(w,eff,ctx,serial,taunted),w.currentPulseIndex());
      } else applyEffect(w, eff, ctx, serial, taunted);
    }
    if (!collected) finishTaunt(w,ctx.caster,taunted);
  } finally {
    w.currentSerial = prev;
  }
}

/** Per-victim taunt events still drive Warcaller; Crowded Shield resolves once per action. */
export function finishTaunt(w:World, caster:Entity, victims:Set<Entity>):void {
  if(victims.size) w.gear.signal(caster,{kind:'onTaunt',stacks:victims.size,of:'action'});
}

function applyHeal(w:World, eff:HealEffect, ctx:EffectCtx):number {
  const {caster}=ctx;
  const hits=collect(w,ctx,eff.shape,eff.affects ?? 'allies');
  let healed=0;
  for(const target of hits.targets){
    const amount=eff.basePowerOnly ? (eff.amount.power??0)*caster.stats.power
      : w.evalScaling(eff.amount,caster,target,'heal')*(eff.ignoreCastPotency?1:ctx.amountMult??1);
    const excess=eff.excessShield ? amount*caster.stats.healPower-(target.stats.maxHp-target.hp) : 0;
    healed+=w.healInternal(caster,target,amount,{abilityId:ctx.abilityId,statusId:ctx.statusId,canCrit:eff.canCrit??true});
    if(eff.excessShield && excess>0)w.addShield(target,Math.min(excess,caster.stats.power*eff.excessShield.capPower),
      eff.excessShield.duration,caster.id,ctx.abilityId);
  }
  return healed;
}

function applyCleanse(w:World, eff:CleanseEffect, ctx:EffectCtx):number {
  const caster=ctx.caster;
  const kind=eff.kind??'debuff';
  const hits = collect(w, ctx, eff.shape, eff.affects ?? (kind==='buff'?'enemies':'allies'));
  const count = Math.max(1, Math.floor(eff.count ?? 1));
  let totalRemoved=0;
  for (const t of hits.targets) {
    let removed = 0;
    for (let i = t.statuses.length - 1; i >= 0 && removed < count; i--) {
      const s = t.statuses[i];
      const d = getStatus(s.id);
      if (d.kind !== kind || !d.dispellable) continue;
      if (!w.removeStatusInternal(t, s.id, false)) continue;
      w.emit({ type:'cleansed', srcId:caster.id, targetId:t.id, abilityId:ctx.abilityId, statusId:s.id, pos:{...t.pos} });
      if (w.tracksTally) w.emitTally({type:'cleanse', byId:caster.id, targetId:t.id, statusId:s.id});
      removed++;
    }
    totalRemoved+=removed;
    if(removed)w.gear.signal(caster,{kind:'x.onCleanse',target:t,stacks:removed,ability:ctx.abilityId});
    if (removed && eff.healPerStatus) {
      const amount = w.evalScaling(eff.healPerStatus,caster,t,'heal') * removed * (ctx.amountMult ?? 1);
      w.healInternal(caster,t,amount,{abilityId:ctx.abilityId,statusId:ctx.statusId,canCrit:true});
    }
    if(kind==='buff'&&removed<count)w.dispelShields(t,count-removed,caster,ctx.abilityId);
  }
  return totalRemoved;
}

function tickEligible(w:World, ctx:EffectCtx, require:PeriodicEffect['require']):boolean {
  const {caster,target}=ctx;
  if(!caster.alive || !require)return caster.alive;
  switch(require.kind){
    case 'shielded': return caster.shield>0;
    case 'linkedTarget': return !!target?.alive && w.getStatus(target,require.status)?.srcId===caster.id &&
      vdist(caster.pos,target.pos)<=require.range;
    case 'markedEnemy': return w.enemiesOf(caster).some(e=>e.statuses.some(s=>s.srcId===caster.id && require.statuses.includes(s.id)));
  }
}

function schedulePeriodic(w:World, eff:PeriodicEffect, ctx:EffectCtx):void {
  const {caster,abilityId}=ctx, {tick}=eff;
  const bonus=tick.type==='selfHot'?tick.perStack:undefined;
  const stacks=bonus?Math.max(bonus.minimum??0,w.getStatus(caster,bonus.status)?.stacks??0):0;
  for(const id of eff.consume??[])w.removeStatus(caster,id);
  for(let index=1;index<=eff.count;index++){
    w.schedule(index*eff.interval,()=>{
      if(!tickEligible(w,ctx,eff.require))return;
      w.withCast(w.currentCast,()=>{
        let settled:number;
        if(tick.type==='selfHot'){
          const fraction=tick.maxHpPct+stacks*(bonus?.maxHpPct??0);
          settled=w.heal(caster.id,caster,caster.stats.maxHp*fraction,{abilityId,hot:true});
        }else if(tick.type==='heal'){
          settled=applyHeal(w,tick,ctx);
        }else{
          settled=applyCleanse(w,tick,ctx);
        }
        if(settled>0 && abilityId)w.emit({type:'abilityPulse',id:caster.id,abilityId,index,pos:{...caster.pos}});
      },index);
    });
  }
}

function partyRecipients(w:World,eff:SelectPartyEffect,ctx:EffectCtx):Entity[] {
  const {caster,target,origin}=ctx;
  const members=eff.candidates==='allies'?w.alliesOf(caster):w.party();
  const rule=eff.select;
  switch(rule.kind){
    case 'linked':
      return members.filter(ally=>w.getStatus(ally,rule.status)?.srcId===caster.id ||
        (rule.orRange!==undefined && vdist(ally.pos,caster.pos)<=rule.orRange));
    case 'casterAndTarget':return !target?[]:target===caster?[caster]:[target,caster];
    case 'behindCaster':return members.filter(ally=>ally!==caster && vdist(ally.pos,caster.pos)<=rule.range &&
      behindFacing(ally,{pos:caster.pos,yaw:ctx.yaw},0));
    case 'nearestOther':
      return members.filter(ally=>ally!==caster)
        .sort((a,b)=>vdist(a.pos,caster.pos)-vdist(b.pos,caster.pos)||a.id-b.id).slice(0,1);
    case 'nearby': {
      let centre=origin;
      if(rule.from!=='origin'){
        const abilityId=rule.from.ownedZone;
        const zone=target && w.zones.find(z=>z.ownerId===caster.id && z.abilityId===abilityId && vdist(z.shape.pos,target.pos)<=rule.range);
        if(!zone)return [];
        centre=zone.shape.pos;
      }
      return members.filter(ally=>(!rule.excludeTarget || ally!==target) && vdist(ally.pos,centre)<=rule.range);
    }
    case 'lowestHealth': {
      const centre=rule.from==='origin'?origin:caster.pos;
      const extra=(rule.extraTargetTag && caster.tags.includes(rule.extraTargetTag)) || (rule.extraIfBoundTo && rule.extraIfBoundTo===ctx.abilityId && caster.gearBuild?.bind);
      return members.filter(ally=>(!rule.injuredOnly || ally.hp<ally.stats.maxHp) &&
        (!rule.withoutStatus || !w.hasStatus(ally,rule.withoutStatus)) &&
        vdist(ally.pos,centre)<=rule.range+(rule.includeRadius?ally.radius:0))
        .sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp || a.id-b.id).slice(0,extra?2:1);
    }
  }
}

/** Observe synchronous settlement including redirected and echoed damage before conversions finish. */
function respondToDamage(w:World,eff:DamageResponseEffect,ctx:EffectCtx):void {
  const {caster,abilityId}=ctx, rule=eff.response, castId=w.currentCast?.id;
  const targets=new Map<number,{id:number;pos:Vec2;amount:number}>();
  let total=0;
  const off=w.onEvent(event=>{
    if(event.type!=='damage' || event.srcId!==caster.id || event.abilityId!==abilityId || event.castId!==castId)return;
    if(rule.kind==='resourceOnCrit'){
      if(!event.crit)return;
      const before=caster.resource;
      caster.resource=Math.min(caster.stats.maxResource,before+rule.amount);
      if(caster.resource>before)w.emit({type:'criticalRefund',srcId:caster.id,targetId:event.targetId,abilityId,
        amount:caster.resource-before,pos:{...caster.pos}});
    }else if(event.amount>0){
      total+=event.amount;
      const previous=targets.get(event.targetId);
      if(previous)previous.amount+=event.amount;
      else targets.set(event.targetId,{id:event.targetId,pos:{...event.pos},amount:event.amount});
    }
  });
  try{w.applyEffects(caster,eff.effects,ctx);}finally{off();}
  if(rule.kind==='drain' && total>0){
    const healed=w.heal(caster.id,caster,total*rule.fraction,{abilityId,canCrit:false});
    w.emit({type:'drainSettled',srcId:caster.id,abilityId,pos:{...caster.pos},healed,targets:[...targets.values()]});
  }
}

function applyEffect(w: World, eff: EffectDef, ctx: EffectCtx, serial: number, taunted: Set<Entity>): void {
  if(eff.selectAt){const selected=selectedContext(w,ctx,eff.selectAt);if(!selected)return;ctx=selected;}
  const caster = ctx.caster;
  const mult = ctx.amountMult ?? 1;
  switch (eff.type) {
    case 'hitVolume':activateHitVolume(w,eff,ctx);return;
    case 'scatter':scatter(w,ctx,eff);return;
    case 'camera':w.emit({type:'skillCamera',id:caster.id,abilityId:ctx.abilityId,point:ctx.aimPoint,cue:eff});return;
    case 'soundCue':case 'hitPause':w.emit({type:'presentationCue',id:caster.id,abilityId:ctx.abilityId,point:ctx.aimPoint,cue:eff});return;
    case 'damage': {
      // A pressure effect cannot fire without its own completed warning (including on scripted replay).
      const a = caster.action;
      const warned = eff.unavoidable && a?.abilityId === ctx.abilityId && a?.warnedIds &&
        (a.phase === 'channel' || (a.phase === 'windup' && a.t >= a.duration - 1e-9)) ? a.warnedIds : undefined;
      if (eff.unavoidable && !warned) return;
      const blastFootprint=eff.impactField==='blast' && eff.shape.kind==='circle' && a?.telegraph?.kind==='circle' &&
        a.abilityId===ctx.abilityId && a.phase==='windup' && a.t>=a.duration-1e-9 ? a.telegraph : undefined;
      const hits:Hits = warned ? { center: ctx.origin, targets: warned.flatMap(id => {
        const m = w.getEntity(id); return m?.alive && m.team === 'party' ? [m] : [];
      }) } : collect(w, ctx, eff.shape, eff.affects ?? 'enemies', eff.maxTargets,blastFootprint);
      const strike = w.currentCast?.strike;
      if (strike?.pending && (eff.affects ?? 'enemies') === 'enemies') {
        strike.attempted = true;
        if (hits.targets.length) strike.metTarget = true;
      }
      const school = eff.school ?? abilitySchool(ctx);
      if(eff.impactField==='blast' && hits.shape?.kind==='circle')
        w.emit({type:'blast',id:caster.id,abilityId:ctx.abilityId,pos:{...hits.center},radius:hits.shape.radius??0,school});
      let scaling=eff.stackPower ? {...eff.amount,power:Math.max(eff.stackPower.minimumPower??0,
        (eff.amount.power??0)+(ctx.capturedStacks??0)*eff.stackPower.perStack)} : eff.amount;
      if(eff.criticalPower)scaling={...scaling,power:(scaling.power??0)*CRIT_ZONE*(1+caster.stats.critBonus)};
      for (const t of hits.targets) {
        const amount = w.evalScaling(scaling, caster, t, school) * mult;
        const res = w.damageInternal(caster, t, amount, {
          unavoidable: !!warned, school, incomingYaw:ctx.incomingYaw, contact:t === ctx.target ? ctx.contact : undefined,
          boundBite:ctx.boundBite, canCrit: eff.canCrit ?? true, abilityId: ctx.abilityId, statusId: ctx.statusId, feel: eff.feel ?? 'small',
          detonation:ctx.detonation,direct:!ctx.zoneTick&&!ctx.statusId, single:eff.unavoidable ? eff.unavoidable === 'marked' : eff.shape.kind==='target',aoeTargets:hits.targets.length,knockback: eff.knockback, from: eff.shape.kind === 'target' ? caster.pos : hits.center,
          stagger: eff.stagger, threatMult: eff.threatMult,
        });
        if (!res.dodged && eff.onHit && eff.onHit.length) runEffects(w, eff.onHit, withTarget(ctx, t), serial, taunted);
      }
      return;
    }
    case 'heal': applyHeal(w,eff,ctx);return;
    case 'periodic': schedulePeriodic(w,eff,ctx);return;
    case 'shield': {
      const hits = collect(w, ctx, eff.shape, eff.affects ?? 'allies');
      for (const t of hits.targets) {
        const amount = w.evalScaling(eff.amount,caster,t,'heal') * (eff.fixedAmount?1:mult*caster.stats.healPower);
        w.addShield(t, amount, eff.duration, caster.id, ctx.abilityId, eff.onEnd);
      }
      return;
    }
    case 'prime': {
      if(ctx.target?.alive && hasStatusDef(eff.status))
        w.applyStatus(ctx.target,eff.status,{srcId:caster.id,duration:eff.duration});
      return;
    }
    case 'status': {
      const def = getStatus(eff.status);
      const affects = eff.affects ?? (def.kind === 'debuff' ? 'enemies' : 'allies');
      let targets: Entity[];
      if (eff.shape) {
        targets = collect(w, ctx, eff.shape, affects).targets;
      } else {
        const t = ctx.target;
        if (t && t.alive && affectsOk(caster, t, affects)) targets = [t];
        else targets = caster.alive && affectsOk(caster, caster, affects) ? [caster] : [];
      }
      for (const t of targets) {
        // Only a completed windup can authorize enemy control. Delayed or scripted effects have no such proof.
        const a = caster.action;
        const ability = a && caster.abilities.find(state => state.def.id === a.abilityId)?.def;
        const footprints = w.rt(caster).groundWarning;
        const warned = !!a && a.abilityId === ctx.abilityId && a.phase === 'windup' && a.t >= a.duration - 1e-9 &&
          ((a.duration >= 1.6 && !!ability?.interruptible) ||
           (!!footprints?.length && footprints.every(mark => pointInShape(mark, t.pos, t.radius))));
        w.applyStatusInternal(t,eff.status,caster.id,eff.duration,eff.stacks,eff.baseSnapshot?1:mult,warned,eff.baseSnapshot?undefined:ctx.abilityId);
      }
      return;
    }
    case 'projectile': {
      let projectile = eff;
      for (const buff of caster.statuses) {
        const mod = getStatus(buff.id).projectileModifier;
        if (mod) projectile = {...projectile, homing:mod.homing??projectile.homing,
          pierce:projectile.pierce===-1?-1:(projectile.pierce??0)+(mod.pierce??0),
          onHit:[...(projectile.onHit??[]),...(mod.onHit??[])]};
      }
      const count = Math.max(1, Math.floor(eff.count ?? 1));
      const spread = (eff.spreadDeg ?? 0) * DEG;
      const school = abilitySchool(ctx);
      for (let i = 0; i < count; i++) {
        const off = count > 1 ? -spread / 2 + (spread * i) / (count - 1) : 0;
        let aim: Vec2 = ctx.aimPoint;
        if (off !== 0) {
          const ax = ctx.aimPoint.x - ctx.origin.x;
          const az = ctx.aimPoint.z - ctx.origin.z;
          const c = Math.cos(off);
          const s = Math.sin(off);
          // rotate the aim offset by the fan angle (yaw rotates +Z toward +X)
          aim = { x: ctx.origin.x + ax * c + az * s, z: ctx.origin.z - ax * s + az * c };
        }
        createProjectile(w, {
          ownerId: caster.id, team: caster.team, pos: ctx.origin, yaw: ctx.yaw + off, def: projectile, school,
          abilityId: ctx.abilityId, targetId: ctx.target ? ctx.target.id : null, aimPoint: aim, amountMult: mult,
        }, caster, serial, ctx.statusId);
      }
      return;
    }
    case 'zone': {
      const pos = anchorPoint(eff.at, ctx);
      if(eff.wash){
        createZone(w,{ownerId:caster.id,team:'party',pos,def:eff,abilityId:ctx.abilityId},null,serial);
        return;
      }
      const followId = eff.follow === 'caster' ? caster.id : eff.follow === 'target' ? (ctx.target ? ctx.target.id : null) : null;
      createZone(w, {
        ownerId: caster.id, team: caster.team, pos, yaw: ctx.yaw, def: eff, school: abilitySchool(ctx),
        abilityId: eff.impactAbilityId ?? ctx.abilityId, followId, amountMult: mult,
      }, caster, serial, ctx.statusId);
      return;
    }
    case 'dash': {
      if (!caster.alive || caster.rooted || (eff.requireTarget && !ctx.target)) return;
      const dir = eff.direction ?? 'aim';
      let yaw = ctx.yaw;
      let dist = eff.distance;
      if(dir==='toAimPoint'){
        yaw=yawTo(caster.pos,ctx.aimPoint);
        dist=Math.min(dist,vdist(caster.pos,ctx.aimPoint));
      }else if (dir === 'move') {
        const m = caster.intent.move;
        if (Math.hypot(m.x, m.z) > 0.1) yaw = yawOf(m);
      } else if (dir === 'back') {
        yaw = ctx.yaw + Math.PI;
      } else if (dir === 'toTarget' && ctx.target) {
        yaw = yawTo(caster.pos, ctx.target.pos);
        dist = clamp(vdist(caster.pos, ctx.target.pos) - (caster.radius + ctx.target.radius + 0.2), 0, eff.distance);
      }
      const to = dashEnd(w, caster, yaw, dist, !!eff.through);
      if (dir !== 'back') {
        caster.yaw = yaw;
        if (caster.action && caster.action.abilityId === ctx.abilityId) caster.action.yaw = yaw;
      }
      w.startDash(caster, to, eff.duration*(caster.custom.hobbled?1.25:1), !!eff.iframes, eff.onArrive, { ...ctx, yaw }, serial,eff.arcHeight);
      return;
    }
    case 'reposition':return reposition(w,ctx,eff);
    case 'notchFinisher':return spendNotches(w,ctx,eff);
    case 'displace': {
      const hits = collect(w, ctx, eff.shape, eff.affects ?? 'enemies');
      for (const t of hits.targets) {
        if (t === caster) continue;
        if (eff.mode === 'push') {
          w.knockback(t, eff.distance, hits.center, caster);
        } else {
          const atCaster = vdist(hits.center, caster.pos) < 1e-3;
          const gap = vdist(t.pos, hits.center) - t.radius - (atCaster ? caster.radius : 0);
          const d = clamp(gap, 0, eff.distance);
          if (d > 0) w.knockback(t, -d, hits.center, caster);
        }
      }
      return;
    }
    case 'scaleThreat': {
      const keep=clamp(eff.keep,0,1);
      for(const enemy of w.enemiesOf(caster)){
        const current=enemy.threat[caster.id];
        if(current>0)enemy.threat[caster.id]=current*keep;
      }
      return;
    }
    case 'followers': {
      if(eff.order==='attack'){
        if(ctx.target)w.commandLeash(caster,ctx.target,ctx,eff.ifEmpty);
      }else{
        w.answerEmptyLeash(caster,ctx,eff.ifEmpty);
        for(const zone of w.zones){
          if(zone.ownerId===caster.id && zone.def.bound && zone.def.bound.hold!=='guard')
            zone.timeLeft+=eff.seconds;
        }
      }
      return;
    }
    case 'taunt': {
      const hits = collect(w, ctx, eff.shape, eff.affects ?? 'enemies');
      for (const t of hits.targets) {
        if (!w.applyStatusInternal(t, ST_TAUNTED, caster.id, eff.duration, 1, 1)) continue;
        if (!t.inCombat) w.alertPack(t, caster.id);
        taunted.add(t);
        w.emit({ type: 'taunt', id: t.id, byId: caster.id });
      }
      return;
    }
    case 'interrupt': {
      const hits = collect(w, ctx, eff.shape, eff.affects ?? 'enemies');
      for (const t of hits.targets) {
        const abilityId = t.action?.abilityId;
        if (w.interrupt(t, { lockout: eff.lockout ?? INTERRUPT_LOCKOUT, byId: caster.id })) {
          caster.meters.interrupts++;
          const skill=caster.abilities.find(a=>a.def.id===ctx.abilityId);if(skill && caster.stats.snapback)skill.cooldownLeft=Math.max(0,skill.cooldownLeft-skill.def.cooldown*caster.stats.snapback);
          if (w.tracksTally && abilityId !== undefined) w.emitTally({type:'interrupt', byId:caster.id, targetId:t.id, abilityId});
        }
      }
      return;
    }
    case 'payHealth': {
      const target=ctx.target;
      if(!target || !caster.alive)return;
      const cost=Math.min(Math.max(0,caster.hp-eff.floor),Math.max(0,eff.fraction*caster.stats.maxHp));
      caster.hp-=cost;
      if(cost>0)w.emit({type:'healthPaid',srcId:caster.id,targetId:target.id,abilityId:ctx.abilityId,amount:cost,pos:{...caster.pos},targetPos:{...target.pos}});
      return;
    }
    case 'resource': {
      const before=caster.resource;
      caster.resource = clamp(before + eff.amount, 0, Math.max(0, caster.stats.maxResource));
      if(eff.reportGain && caster.resource>before)w.emit({type:'resourceRestored',srcId:caster.id,abilityId:ctx.abilityId,amount:caster.resource-before,pos:{...caster.pos}});
      return;
    }
    case 'detonateZone':return detonateZone(w,ctx,eff);
    case 'distract':return distract(w,ctx,eff);
    case 'countEnemies':case 'raiseThreat':return resolveFieldCount(w,ctx,eff);
    case 'poiseStrike':
      if(ctx.target)w.dealDamage(caster.id,ctx.target,eff.damage,{stagger:eff.stagger,canCrit:eff.canCrit,abilityId:eff.sourceOnly?undefined:ctx.abilityId});
      return;
    case 'returnStrike':return returnStrike(w,ctx,eff);
    case 'advanceCombo':return advanceCombo(w,ctx,eff);
    case 'rearmTraps':return rearmTraps(w,ctx,eff);
    case 'restoreCharges': {
      const skill = caster.abilities.find(state => state.def.id === eff.ability);
      if (!skill) return;
      const max = skill.def.charges ?? 1;
      if (eff.charges === 'all') {
        skill.charges = max;
        skill.cooldownLeft = 0;
      } else {
        skill.charges = Math.min(max, skill.charges + eff.charges);
      }
      return;
    }
    case 'cleanse': applyCleanse(w,eff,ctx);return;
    case 'detonate': {
      const hits = collect(w, ctx, eff.shape, eff.affects ?? 'enemies');
      for (const t of hits.targets) {
        const primed = t.statuses.find((s) => {
          const p = getStatus(s.id).primer;
          return p !== undefined && (!eff.primers || eff.primers.includes(p)) || (s.id==='st.bleeding'&&ctx.abilityId==='dps.rend'&&caster.gearBuild?.bind&&caster.gearBuild.set==='dps.gloamedge.set');
        });
        if (!primed) continue;
        const primer = getStatus(primed.id).primer??'bleed';
        w.removeStatusInternal(t, primed.id, false);
        w.emit({ type: 'combo', srcId: caster.id, targetId: t.id, primer, pos: { x: t.pos.x, z: t.pos.z },
          ...(eff.returnTrail?{abilityId:ctx.abilityId,returnTo:{...caster.pos}}:{}) });
        caster.meters.combos++;if(caster.gearBuild){caster.custom.gearDetonations=Number(caster.custom.gearDetonations??0)+1;w.gear.signal(caster,{kind:'onDetonate',target:t,ability:ctx.abilityId,primer});}
        if (eff.refund) caster.resource = clamp(caster.resource + eff.refund, 0, Math.max(0, caster.stats.maxResource));
        if (eff.bonus.length) runEffects(w,eff.bonus,{...withTarget(ctx,t),detonation:true},serial,taunted);
      }
      return;
    }
    case 'consumeCaster':if(caster.alive)w.kill(caster,null);return;
    case 'callPack':return callPack(w,caster,eff,ctx.abilityId);
    case 'reinforcements':return summonChildren(w,caster,false,eff,ctx.abilityId);
    case 'summon': {
      const at = anchorPoint(eff.at, ctx);
      const radius = eff.radius ?? 2;
      const n = Math.max(0, Math.floor(eff.count));
      const top = caster.team === 'hostile' ? w.topThreat(caster) : null;
      const hpMult = typeof caster.custom.hpMult === 'number' ? caster.custom.hpMult : 1;
      const dmgMult = typeof caster.custom.dmgMult === 'number' ? caster.custom.dmgMult : 1;
      for (let i = 0; i < n; i++) {
        const ang = w.rng.range(0, TAU);
        const rr = radius * Math.sqrt(w.rng.next());
        const pos = { x: at.x + Math.sin(ang) * rr, z: at.z + Math.cos(ang) * rr };
        const s = w.spawnEnemy(eff.enemyId, pos, {
          summonTeam:eff.team==='opponent'?(caster.team==='party'?'hostile':'party'):eff.team==='caster'?caster.team:'hostile',yaw: caster.yaw, packId: caster.packId, inCombat: true, forces: 0, summonerId: caster.id, hpMult, dmgMult,
        });
        if(eff.lifetime!=null)w.schedule(eff.lifetime,()=>{if(w.getEntity(s.id)===s)w.despawn(s.id);});
        if(s.team==='party'&&!s.custom.authoredController){
          const native=s.brain;s.brain={update(self,world,dt){const enemy=world.enemiesOf(self).filter(e=>e.alive).sort((a,b)=>vdist(self.pos,a.pos)-vdist(self.pos,b.pos)||a.id-b.id)[0];
            if(enemy){self.targetId=enemy.id;self.threat[enemy.id]=Math.max(1,self.threat[enemy.id]??0);native?.update(self,world,dt);}
            else{self.targetId=null;const len=vdist(self.pos,caster.pos);self.intent.move=len>2?{x:(caster.pos.x-self.pos.x)/len,z:(caster.pos.z-self.pos.z)/len}:{x:0,z:0};}}
          };
        }
        if (top && top.team!==s.team) {
          s.threat[top.id] = 1;
          s.targetId = top.id;
        }
      }
      return;
    }
    case 'revive': {
      let targets: Entity[];
      const affects = eff.affects ?? 'allies';
      if (eff.shape.kind === 'target') {
        const t = ctx.target;
        targets = t && t.downed && !t.alive && affectsOk(caster, t, affects) ? [t] : [];
      } else {
        const shape: ResolvedShape | null = resolveShape(eff.shape, ctx.origin, ctx.yaw, ctx.aimPoint, ctx.target);
        targets = shape
          ? w.entities.filter((e) => !e.alive && e.downed && affectsOk(caster, e, affects) && pointInShape(shape, e.pos, e.radius))
          : [];
      }
      for (const t of targets) w.revive(t, eff.hpPct, undefined, caster.id);
      return;
    }
    case 'custom': {
      getCustomEffect(eff.id)(w, ctx, eff.params ?? {});
      return;
    }
    case 'fixate': {
      const prey=fixationTarget(w.party(),caster.pos,eff.excludeRole);
      if(prey && ctx.abilityId)w.startFixation(caster,prey,ctx.abilityId,eff.duration);
      return;
    }
    case 'hazardPattern': return applyHazardPattern(w,caster,eff.pattern);
    case 'grantCover': {
      for(const member of w.party())if(!w.lineOfSight(caster.pos,member.pos))
        w.applyStatus(member,eff.status,{srcId:caster.id});
      return;
    }
    case 'consecutiveHits': {
      const target=ctx.target;
      if(!target?.alive)return;
      const sequences=w.rt(target).hitSequences??=new WeakMap();
      let source=sequences.get(caster);
      if(!source){source=new Map();sequences.set(caster,source);}
      const key=(ctx.abilityId??'')+'/'+eff.status;
      const previous=source.get(key);
      const hits=previous && w.time-previous.last<=eff.maxGap ? Math.min(eff.count+1,previous.hits+1) : 1;
      source.set(key,{hits,last:w.time});
      if(hits>eff.count)return;
      const applied=hits===eff.count && !!w.applyStatus(target,eff.status,{srcId:caster.id});
      if(hits<eff.count || applied)w.emit({type:'statusProgress',srcId:caster.id,targetId:target.id,
        abilityId:ctx.abilityId,statusId:eff.status,hits,required:eff.count,applied,pos:{...target.pos}});
      return;
    }
    case 'damageResponse':return respondToDamage(w,eff,ctx);
    case 'withStacks': {
      const subject=eff.subject==='caster'?caster:ctx.target;
      if(!subject){
        if(eff.otherwise)runEffects(w,eff.otherwise,ctx,serial,taunted);
        return;
      }
      const store=w.currentCast??w.rt(caster);
      const stacks=eff.snapshot==='read' ? store.stackSnapshot?.[eff.status]??0 : w.getStatus(subject,eff.status)?.stacks??0;
      if(eff.snapshot==='save')(store.stackSnapshot??={})[eff.status]=stacks;
      if(stacks<(eff.minimum??0)){
        if(eff.otherwise)runEffects(w,eff.otherwise,ctx,serial,taunted);
        return;
      }
      if(eff.consume==='before')w.removeStatus(subject,eff.status);
      const amountMult=eff.potency?(eff.potency.replace?1:mult)*(1+eff.potency.perStack*stacks):mult;
      runEffects(w,eff.effects,{...ctx,capturedStacks:stacks,amountMult},serial,taunted);
      if(eff.consume==='after')w.removeStatus(subject,eff.status);
      return;
    }
    case 'extendStatus': {
      const target=ctx.target;
      if(!target?.alive)return;
      for(const status of target.statuses){
        if(!eff.statuses.includes(status.id) || (eff.byCaster && status.srcId!==caster.id))continue;
        const previous=status.timeLeft;
        status.timeLeft=eff.capAtDuration?Math.min(status.duration,previous+eff.seconds):previous+eff.seconds;
        if(status.timeLeft>previous)w.emit({type:'statusExtended',srcId:caster.id,targetId:target.id,statusId:status.id,
          abilityId:ctx.abilityId,seconds:status.timeLeft-previous,pos:{...target.pos}});
      }
      return;
    }
    case 'spreadStatus': {
      const from=ctx.target;
      if(!from)return;
      const stacks=eff.stacks==='captured' ? ctx.capturedStacks??0 : eff.stacks??1;
      if(stacks<=0)return;
      if(!eff.onRefresh || w.getStatus(from,eff.status)?.srcId===caster.id){
        let recipients=w.enemiesOf(caster).filter(e=>e!==from && vdist(e.pos,from.pos)<=eff.range);
        if(eff.nearest!==undefined)recipients=recipients.sort((a,b)=>
          vdist(a.pos,from.pos)-vdist(b.pos,from.pos)||a.id-b.id).slice(0,eff.nearest);
        for(const target of recipients){
          const applied=w.applyStatus(target,eff.status,{srcId:caster.id,stacks});
          if(applied)w.emit({type:'statusSpread',srcId:caster.id,fromId:from.id,targetId:target.id,
            statusId:applied.id,stacks:applied.stacks,abilityId:ctx.abilityId,from:{...from.pos},pos:{...target.pos}});
        }
      }
      if(eff.onRefresh)w.applyStatus(from,eff.status,{srcId:caster.id,stacks});
      return;
    }
    case 'branch': {
      const subject=eff.subject==='caster'?caster:ctx.target;
      if(!subject)return;
      const selected=meetsEffectCondition(eff.condition,subject,caster)?eff.then:eff.otherwise;
      if(selected?.length)w.applyEffects(caster,selected,ctx);
      return;
    }
    case 'chain':runChain(w,ctx,eff);return;
    case 'pulseWave':runPulseWave(w,ctx,eff);return;
    case 'selectEnemies': {
      const rule=eff.select;
      let targets:Entity[];
      if(rule.kind==='nearestFirst'){
        const shape=resolveShape(rule.shape,ctx.origin,ctx.yaw,ctx.aimPoint,ctx.target);
        targets=shape?w.queryShape(shape,e=>e.team!==caster.team):[];
        targets.sort((a,b)=>vdist(a.pos,ctx.origin)-vdist(b.pos,ctx.origin)||a.id-b.id);
      }else if(rule.kind==='attackingTarget'){
        const recipient=ctx.target?.id;
        targets=recipient===undefined?[]:w.hostiles().filter(unit=>unit.targetId===recipient);
      }else if(rule.kind==='preferredTarget'){
        const candidates=w.enemiesOf(caster).filter(e=>vdist(e.pos,caster.pos)-e.radius<=rule.range);
        const first=candidates.find(e=>e===ctx.target)??candidates.reduce<Entity|undefined>((best,e)=>!best||e.id<best.id?e:best,undefined);
        targets=first?[first]:[];
      }else if(rule.kind==='nearestHostile'){
        targets=w.hostiles().sort((a,b)=>vdist(a.pos,caster.pos)-vdist(b.pos,caster.pos)||a.id-b.id).slice(0,1);
      }else{
        targets=w.hostiles();
      }
      let selected=0;
      for(const target of targets){
        if(rule.kind==='markedHostiles' && (vdist(target.pos,caster.pos)>rule.range || !w.hasStatus(target,rule.status)))continue;
        const payload=selected===0 && eff.firstEffects?eff.firstEffects:eff.effects;
        w.applyEffects(caster,payload,{...ctx,target});
        selected++;
      }
      if(selected && eff.refund)caster.resource=clamp(caster.resource+eff.refund,0,caster.stats.maxResource);
      return;
    }
    case 'selectParty': {
      if(eff.requireCasterStatus && !w.hasStatus(caster,eff.requireCasterStatus))return;
      for(const target of partyRecipients(w,eff,ctx))w.applyEffects(caster,eff.effects,{...ctx,target});
      return;
    }
    case 'gauge': {
      if (caster.specId !== eff.spec) return;
      const bonus = eff.bonusTag && caster.tags.includes(eff.bonusTag) ? 1 : 0;
      const applied = w.applyStatus(caster,eff.status,{srcId:caster.id,stacks:(eff.stacks ?? 1)+bonus});
      if (eff.atStacks && applied?.stacks === eff.atStacks.count) w.applyStatus(caster,eff.atStacks.status,{srcId:caster.id});
      return;
    }
    case 'groupCheck': {
      const party = w.party();
      const required = Math.min(eff.seats,party.length);
      const present = party.filter(m => vdist(m.pos,ctx.aimPoint) <= eff.radius + m.radius).length;
      w.emit({type:'groupChecked',id:caster.id,abilityId:ctx.abilityId,pos:{...ctx.aimPoint},present,required,radius:eff.radius});
      if (present < required) for (const member of party)
        w.dealDamage(caster.id,member,caster.stats.power * eff.failurePower,{abilityId:ctx.abilityId,canCrit:false});
      return;
    }
    case 'partyZones':
      for (const member of w.party()) {
        const pos = w.nearestWalkable({x:member.pos.x+w.rng.range(-eff.scatter,eff.scatter),
          z:member.pos.z+w.rng.range(-eff.scatter,eff.scatter)},.3);
        w.spawnZone({ownerId:caster.id,team:caster.team,pos,abilityId:ctx.abilityId,def:eff.zone});
      }
      return;
  }
}
