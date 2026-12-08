import type {AbilityDef,Entity} from '../../core/types';
import {factor} from './engine';
/** Source transforms change the wearer's resolved cast. Trial checks call this without consuming a charge. */
export function gearCast(e:Entity,original:AbilityDef){const powers=e.gearBuild;let def=original,potency=1;const consume:string[]=[];
 if(!powers)return {def,potency,consume};const heavy=def.id===e.loadout.heavy,skill=[e.loadout.a1,e.loadout.a2,e.loadout.a3,e.loadout.a4].includes(def.id);
 const armed=(id:string)=>e.statuses.find(s=>s.id===id);
 if(heavy&&factor(e,'single-thread'))def={...def,cooldown:0,cost:(def.cost??0)*(1+.40*factor(e,'single-thread'))};
 if(heavy&&armed('sp.offense.last-syllable')){potency*=1+.12*factor(e,'last-syllable');consume.push('sp.offense.last-syllable');}
 if(heavy&&factor(e,'brimful'))potency*=1+.01*Math.floor(Number(e.custom.gearBank??0)/3)*factor(e,'brimful');
 if(skill){for(const [id,mult] of [['sp.resource.on-the-house',0],['sp.resource.topped-glass',.60]] as const)if(armed(id)){def={...def,cost:(def.cost??0)*mult};consume.push(id);break;}
   if(armed('sp.offense.unfinished-business')){potency*=1+.20*factor(e,'unfinished-business');consume.push('sp.offense.unfinished-business');}}
 if(heavy&&powers.set&&armed(powers.set)){const s=armed(powers.set)!;switch(powers.set){
 case 'tank.breaker.set':if(s.stacks>=4){def={...def,castTime:0};consume.push(s.id);}break;
 case 'mage.starscribe.set':def={...def,castTime:def.castTime*.65};potency*=1+0.0825*(powers.crown??1);consume.push(s.id);break;
 case 'healer.sunlancer.set':def={...def,castTime:def.castTime*(Number(e.custom.gearZenithTargets??1)>=2?.5:.7)};consume.push(s.id);break;}}
 if(def.id==='pal.gv.stroke3'&&powers.set==='paladin.gavel.set'){const s=armed(powers.set);if(s){potency*=1+0.088*s.stacks*(powers.crown??1);if(s.stacks>=3)def={...def,effects:[...def.effects,{type:'status',status:'st.sundered',shape:{kind:'target'}}]};consume.push(s.id);}}
 if(factor(e,'walking-verse')&&def.moveMult!==undefined)def={...def,moveMult:1-(1-def.moveMult)*.5};
 return {def,potency,consume};}
