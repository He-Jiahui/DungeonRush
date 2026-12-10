import {vdist, yawTo} from '../core/math';
import type {AdvanceComboEffect, EffectCtx, Entity, RearmTrapsEffect, ReturnStrikeEffect} from '../core/types';
import type {World} from './world';

export function returnStrike(w:World,ctx:EffectCtx,rule:ReturnStrikeEffect):void {
  if(!ctx.target)return;
  const {caster,abilityId}=ctx, from={...ctx.target.pos};
  w.emit({type:'weaponReturn',phase:'launch',srcId:caster.id,abilityId,from,to:{...caster.pos},duration:rule.delay});
  w.schedule(rule.delay,()=>{
    const to={...caster.pos};
    w.emit({type:'weaponReturn',phase:'catch',srcId:caster.id,abilityId,from,to,duration:rule.delay});
    w.applyEffects(caster,[{type:'damage',amount:rule.amount,shape:{kind:'line',length:vdist(from,to),width:rule.width}}],
      {origin:from,yaw:yawTo(from,to),abilityId});
  });
}

export function advanceCombo(w:World,{caster,abilityId}:EffectCtx,rule:AdvanceComboEffect):void {
  let next=caster.loadout.basic;
  for(let i=0;i<rule.links;i++){
    const follow=caster.abilities.find(a=>a.def.id===next)?.def.comboNext;
    if(!follow)return;
    next=follow;
  }
  if(!next)return;
  caster.comboNext=next;
  caster.comboTimer=rule.window;
  w.emit({type:'comboPrepared',srcId:caster.id,abilityId,next,duration:rule.window,pos:{...caster.pos}});
}

export function rearmTraps(w:World,{caster,abilityId}:EffectCtx,rule:RearmTrapsEffect):void {
  const slots=caster.abilities.filter(a=>a.def.effects.some(e=>e.type==='zone' && e.trap));
  const ids=slots.map(a=>a.def.id);
  if(slots.length){
    for(const slot of slots){
      slot.charges=slot.def.charges??1;
      slot.cooldownLeft=0;
    }
    w.rt(caster).primedTraps={abilities:new Set(ids),until:w.time+rule.window};
  }else w.applyStatus(caster,rule.fallbackStatus,{srcId:caster.id});
  w.emit({type:'trapsReadied',srcId:caster.id,abilityId,slots:ids,pos:{...caster.pos}});
}

export function consumeTrapReadiness(w:World,caster:Entity,abilityId:string):void {
  const runtime=w.rt(caster), primed=runtime.primedTraps;
  if(!primed)return;
  if(w.time>=primed.until){delete runtime.primedTraps;return;}
  if(!primed.abilities.has(abilityId))return;
  delete runtime.primedTraps;
  const cast=w.currentCast?.id;
  // The field is created by the release payload. Quicken that cast on the next host tick.
  w.schedule(.001,()=>{
    for(const z of w.zones){
      if(z.ownerId!==caster.id || z.abilityId!==abilityId || !z.def.trap || z.delayLeft<=0 ||
        w.hazardMeta.get(z.id)?.cast?.id!==cast)continue;
      z.delayLeft=0;
      w.emit({type:'trapQuickened',srcId:caster.id,abilityId,zoneId:z.id,pos:{...z.shape.pos}});
    }
  });
}
