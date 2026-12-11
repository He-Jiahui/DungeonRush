import {clamp, vdist, yawTo} from '../core/math';
import type {CountEnemiesEffect, DetonateZoneEffect, DistractionEffect, EffectCtx, RaiseThreatEffect} from '../core/types';
import {overchargePost} from '../data/galePosts';
import {resolveShape} from './shapes';
import type {World} from './world';

export function detonateZone(w:World,ctx:EffectCtx,rule:DetonateZoneEffect):void {
  const {caster,abilityId,aimPoint}=ctx;
  const zone=overchargePost(w.zones,caster.id,aimPoint,rule.abilities);
  const pos=zone?{...zone.shape.pos}:{...aimPoint};
  const damage=zone?rule.burst:rule.fallback;
  const radius=zone?.shape.kind==='circle'?zone.shape.radius??damage.shape.radius:damage.shape.radius;
  if(zone)w.removeZone(zone.id);
  w.emit({type:'zoneDischarged',srcId:caster.id,abilityId,consumed:zone?.id??null,aim:{...aimPoint},pos,radius:radius*(1+(caster.stats.reach??0))});
  w.applyEffects(caster,[{...damage,shape:{kind:'circle',at:'aim',radius}}],{...ctx,aimPoint:pos});
}

export function distract(w:World,ctx:EffectCtx,rule:DistractionEffect):void {
  const {caster,abilityId,aimPoint}=ctx;
  const allies=w.party().filter(a=>a.role!==rule.exemptRole);
  const keep=clamp(rule.keepThreat,0,1);
  const targets=[];
  for(const unit of w.enemiesOf(caster)){
    if(vdist(unit.pos,aimPoint)>rule.radius)continue;
    unit.yaw=yawTo(unit.pos,aimPoint);
    const slowed=!!w.applyStatus(unit,rule.status,{srcId:caster.id});
    for(const ally of allies)if(unit.threat[ally.id])unit.threat[ally.id]*=keep;
    targets.push({id:unit.id,pos:{...unit.pos},slowed});
  }
  w.emit({type:'distraction',srcId:caster.id,abilityId,pos:{...aimPoint},radius:rule.radius,targets});
}

export function resolveFieldCount(w:World,ctx:EffectCtx,rule:CountEnemiesEffect|RaiseThreatEffect):void {
  const {caster,abilityId}=ctx;
  const shape=resolveShape(rule.shape,ctx.origin,ctx.yaw,ctx.aimPoint,ctx.target);
  if(!shape)return;
  const targets=w.queryShape(shape,unit=>unit.team!==caster.team);
  if(rule.type==='countEnemies'){
    const stacks=Math.min(targets.length,rule.cap);
    if(stacks>0)w.applyStatus(caster,rule.status,{srcId:caster.id,stacks});
    return;
  }
  const affected=[];
  for(const unit of targets){
    const before=unit.threat[caster.id]??0;
    w.addThreat(unit,caster.id,rule.amount);
    if(unit.threat[caster.id]>before)affected.push(unit.id);
  }
  if(affected.length)w.emit({type:'threatRaised',srcId:caster.id,abilityId,pos:{...shape.pos},amount:rule.amount,targets:affected});
}
