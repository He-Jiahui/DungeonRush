import type {AbilityDef, BranchEffect, ClassDef, CustomEffectFn, EffectCondition, EffectDef, HudRoleTag, School, Shape, SpecDef, StatusDef, Stats} from '../../core/types';
import {heritageSpec} from '../../core/specs';

export const target:Shape = {kind:'target'};
export const when=(subject:BranchEffect['subject'],condition:EffectCondition,then:EffectDef[],otherwise?:EffectDef[]):BranchEffect=>
  ({type:'branch',subject,condition,then,otherwise});
export const bounceHits=(count:number,range:number,effects:EffectDef[],candidates:'hostiles'|'enemies'='hostiles'):EffectDef=>
  ({type:'chain',anchor:'previous',includeFirst:false,count,range,candidates,effects});
export const splitHit=(count:number,range:number,effects:EffectDef[]):EffectDef=>
  ({type:'chain',anchor:'first',includeFirst:true,count,range,candidates:'hostiles',effects});
export const circle = (radius:number, at:'self'|'aim'|'target'='self'):Shape => ({kind:'circle', radius, at});
export const line = (length:number,width:number):Shape => ({kind:'line',length,width});
export const damage = (power:number,shape:Shape=target,onHit?:EffectDef[]):EffectDef => ({type:'damage',shape,amount:{power:power/100},onHit});
export const stackDamage=(base:number,perStack:number,shape:Shape=target,minimum=0):EffectDef=>({
  type:'damage',shape,amount:{power:base/100},stackPower:{perStack:perStack/100,minimumPower:minimum/100},
});
export const heal = (power:number,shape:Shape=target):EffectDef => ({type:'heal',shape,amount:{power:power/100}});
export const shield = (power:number,duration:number,shape:Shape=target,onEnd?:EffectDef[]):EffectDef => ({type:'shield',shape,duration,amount:{power:power/100},onEnd});
export const status = (id:string,shape:Shape=target,duration?:number):EffectDef => ({type:'status',status:id,shape,duration});
export const self = (id:string):EffectDef => ({type:'status',status:id,affects:'self'});
export const interrupt = (lockout:number,shape:Shape=target):EffectDef => ({type:'interrupt',shape,lockout});
export const cleanse = (count:number,shape:Shape=target):EffectDef => ({type:'cleanse',count,shape});
export const detonate = (amount:number,refund=0,shape:Shape=target):EffectDef => ({type:'detonate',shape,refund,bonus:[damage(amount)]});
export function delivers(delivery: NonNullable<CustomEffectFn['delivery']>, handler: CustomEffectFn): CustomEffectFn {
  return Object.assign(handler, { delivery });
}
export function legacyPayloads(payloads:Record<string,EffectDef>):Record<string,CustomEffectFn> {
  return Object.fromEntries(Object.entries(payloads).map(([id,effect])=>[id,
    delivers({effects:[effect]},(w,ctx)=>w.applyEffects(ctx.caster,[effect],ctx))]));
}
export const script = (id:string):EffectDef => ({type:'custom',id});
export const dash = (distance:number,direction:'aim'|'back'|'toTarget',iframes=false,onArrive?:EffectDef[]):EffectDef => ({type:'dash',distance,direction,through:true,iframes,duration:.18,onArrive});
export const zone = (shape:Shape,at:'self'|'aim'|'target',duration:number,interval:number,onTick:EffectDef[],over:Partial<Extract<EffectDef,{type:'zone'}>>={}):EffectDef => ({type:'zone',shape,at,duration,interval,onTick,...over});
export const dodge:Partial<AbilityDef> = {tags:['dodge'],charges:2,cancelsWindup:true,cancelsRecovery:true};
export function builder(prefix:string,school:School,icon:string,release:string){
  return (id:string,name:string,description:string,hudTags:HudRoleTag[],targeting:AbilityDef['targeting'],range:number,cooldown:number,energy:number,effects:EffectDef[],over:Partial<AbilityDef>={}):AbilityDef=>({
    id:prefix+'.'+id,name,description,school,icon,hudTags,targeting,range,cooldown,cost:Math.max(0,-energy),gain:Math.max(0,energy),effects,castTime:0,recovery:.25,feel:'medium',tags:[school],vfx:{release,impact:'spark'},...over,
  });
}
export const buff=(id:string,name:string,description:string,duration:number,properties:Partial<StatusDef>={}):StatusDef=>({id,name,description,duration,kind:'buff',...properties});
export const debuff=(id:string,name:string,description:string,duration:number,properties:Partial<StatusDef>={}):StatusDef=>({id,name,description,duration,kind:'debuff',dispellable:true,...properties});
export function heritageWithFourth(cls:ClassDef,pool:string[],fourth:string):SpecDef {
  const base=heritageSpec(cls);return {...base,pool:[...base.pool,...pool],defaultLoadout:[...base.defaultLoadout,fourth]};
}
export function specialization(cls:ClassDef,index:1|2,slug:string,name:string,description:string,role:SpecDef['role'],stats:Partial<Stats>,kit:SpecDef['kit'],pool:string[],recommended:string[],extra:Partial<SpecDef>={}):SpecDef {
  return {id:`${cls.key}.${slug}`,index,name,tagline:description,description,role,baseStats:{...cls.baseStats,power:90,...stats},kit,pool,defaultLoadout:recommended,ai:'player-only',...extra};
}
