import {registerStatuses,registerCustomEffect,hasStatusDef} from '../../core/registry';
import type {StatusDef} from '../../core/types';
import {SETS,SPECIALS} from './powers';
export function registerGearStatuses(){if(hasStatusDef('st.gear.doorfast'))return;
 const rows:StatusDef[]=[{id:'st.gear.doorfast',name:'Doorfast',description:'Take 15% less damage for 2 seconds.',kind:'buff',duration:2,mods:[{stat:'damageTakenMult',mul:.85}]},{id:'st.gear.undertone',name:'Undertone',description:'Lingering shadow damage.',kind:'debuff',duration:6,dot:{amount:{power:.08},school:'shadow',interval:1}}];
 for(const [key,control] of [['root',{root:true}],['silence',{silence:true}],['slow',{slow:.40}]] as const)rows.push({id:'st.gear.'+key,name:key,description:{root:'Cannot move.',silence:'Cannot cast.',slow:'Movement speed reduced by 40%.'}[key],kind:'debuff',duration:1,dispellable:true,...control});
 for(const p of [...SETS,...SPECIALS])rows.push({id:p.id,name:p.name,description:('spec' in p?p.text.b6:p.text).replace(/<\/?u>|\*\*|◊/g,''),kind:'buff',duration:.6,maxStacks:p.id==='tank.breaker.set'?4:p.id==='dps.gloamedge.set'||p.id==='paladin.gavel.set'?3:1});registerStatuses(rows);
 registerCustomEffect('gear.firstMark',(w,c)=>{const seq=c.caster.custom.gearCastSeq;if(c.caster.custom.firstMarkSeq===seq)return;c.caster.custom.firstMarkSeq=seq;if(c.target)w.applyStatus(c.target,'st.marked',{srcId:c.caster.id});});
 registerCustomEffect('gear.secondShock',(w,c)=>{if(!c.target)return;const other=w.enemiesOf(c.caster).filter(t=>t.alive&&t!==c.target&&Math.hypot(t.pos.x-c.target!.pos.x,t.pos.z-c.target!.pos.z)<=4).sort((a,b)=>a.id-b.id)[0];if(other)w.applyStatus(other,'st.shocked',{srcId:c.caster.id});});
}
