import type {Entity, EffectCtx, IWorld, NotchFinisherEffect, RepositionEffect} from '../core/types';
import {clamp,yawTo,vdist} from '../core/math';
import {behindFacing} from '../core/effectConditions';

function pickVictim(world: IWorld, ctx: EffectCtx, reach: number, arcDeg:number): Entity | null {
  const c = ctx.caster;
  const t = ctx.target;
  if (t && t.alive && t.team !== c.team && Math.hypot(t.pos.x - c.pos.x, t.pos.z - c.pos.z) - t.radius <= reach + 0.5) return t;
  const ahead = world.queryShape({ kind: 'cone', pos: { x: c.pos.x, z: c.pos.z }, yaw: ctx.yaw, range: reach, arcDeg }, (e) => e.team !== c.team);
  let best: Entity | null = null;
  let bestD = Infinity;
  for (const e of ahead) {
    const d = Math.hypot(e.pos.x - c.pos.x, e.pos.z - c.pos.z);
    if (d < bestD - 1e-9 || (Math.abs(d - bestD) <= 1e-9 && best !== null && e.id < best.id)) {
      bestD = d;
      best = e;
    }
  }
  return best;
}

export function spendNotches(world:IWorld,ctx:EffectCtx,rule:NotchFinisherEffect):void {
  const caster=ctx.caster;
  const unit=Math.max(1,rule.unit), limit=Math.max(1,rule.limit);
  const paid=Math.max(0,caster.abilities.find(s=>s.def.id===ctx.abilityId)?.def.cost??0);
  const room=Math.max(0,limit*unit-paid);
  const extra=Math.floor(Math.min(Math.max(0,caster.resource),room)/unit+1e-9)*unit;
  caster.resource=clamp(caster.resource-extra,0,Math.max(0,caster.stats.maxResource));
  const units=clamp(Math.floor((paid+extra)/unit+1e-9),1,limit);
  const victim=ctx.target=pickVictim(world,ctx,rule.reach,rule.arcDeg);
  let multiplier=units;
  if(victim){
    const stacks=world.getStatus(victim,rule.stackBonus.status)?.stacks??0;
    multiplier*=1+rule.stackBonus.perStack*stacks;
    const open=rule.opening, veiled=world.hasStatus(caster,open.veil);
    if(veiled || victim.stunned || behindFacing(caster,victim,open.rearDot))
      multiplier*=1+open.bonus*(caster.tags.includes(open.doubleBonusTag)?2:1);
    if(veiled)world.removeStatus(caster,open.veil);
  }
  ctx.amountMult=(ctx.amountMult??1)*multiplier;
  caster.custom[rule.record]=units;
  const beforeRefund=caster.resource;
  if(units>=limit && caster.tags.includes(rule.fullRefund.tag))
    caster.resource=clamp(beforeRefund+rule.fullRefund.units*unit,0,Math.max(0,caster.stats.maxResource));
  world.emit({type:'finisherSpent',id:caster.id,targetId:victim?.id??null,abilityId:ctx.abilityId,pos:{...caster.pos},
    units,limit,refund:caster.resource-beforeRefund});
}

export function reposition(world:IWorld,ctx:EffectCtx,rule:RepositionEffect):void {
  const {caster,target}=ctx;
  if(!target)return;
  const behind=rule.placement==='behindTarget';
  if(behind && (!caster.alive || !target.alive))return;
  if(!behind && target.knockbackImmune)return;
  const anchor=behind?target:caster, mover=behind?caster:target;
  const distance=behind?target.radius+caster.radius+rule.gap:rule.distance;
  const yaw=behind?target.yaw:ctx.yaw;
  const desired={x:anchor.pos.x-Math.sin(yaw)*distance,z:anchor.pos.z-Math.cos(yaw)*distance};
  if(behind && !world.isWalkable(desired,mover.radius))return;
  if(!world.lineOfSight(target.pos,desired))return;
  const from={...mover.pos};
  if(behind){
    world.teleport(mover,desired,yawTo(desired,target.pos));
    if(mover.action)mover.action.yaw=mover.yaw;
  }else world.teleport(mover,world.nearestWalkable(desired,mover.radius));
  if(vdist(from,mover.pos)>1e-6)world.emit({type:'repositioned',id:mover.id,srcId:caster.id,
    abilityId:ctx.abilityId,placement:rule.placement,from,to:{...mover.pos},yaw:mover.yaw});
}
