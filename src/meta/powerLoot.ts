import {SETS,SPECIALS,type SetDef} from '../data/gear/powers';
import {CLASS_ROLE,type ClassKey,type GearSlot,type Item,type Profile,type Rng,type Role} from '../core/types';
import {getClass} from '../core/registry';
import {specsFor} from '../core/specs';
import {specialRange} from '../data/gear/budget';
export const setClass=(s:SetDef)=>s.spec.split('.')[0] as ClassKey;
export const setSpec=(s:SetDef)=>specsFor(getClass(setClass(s))).find(p=>p.id===s.spec)!;
export function pickSet(rng:Rng,cls:ClassKey,specId:string|undefined,role:Role,own:boolean){
 const pool=SETS.filter(s=>setSpec(s).role===role);if(!own)return rng.pick(pool);
 const current=pool.find(s=>s.spec===specId),siblings=pool.filter(s=>setClass(s)===cls&&s!==current),others=pool.filter(s=>setClass(s)!==cls);
 const n=rng.next();if(n<.6&&current)return current;if(n<.85&&siblings.length)return rng.pick(siblings);return rng.pick(others.length?others:pool);
}
export function missingSlot(rng:Rng,p:Profile,s:SetDef,rolled:readonly Item[]){
 const gear=p.roles[setClass(s)];const held=new Set([...p.inventory,...rolled,...Object.values(gear.gear),...Object.values(gear.gearByRole??{}).flatMap(Object.values)].filter(i=>i?.setId===s.id).map(i=>i!.slot));
 const slots=Object.keys(s.pieces) as (keyof SetDef['pieces'])[];return rng.pick(slots.flatMap(slot=>held.has(slot)?[slot]:[slot,slot,slot]));
}
export function fillSpecials(item:Item,role:Role,specId:string|undefined,rng:Rng){
 const grade=item.grade;if(grade!=='orange'&&grade!=='gold')return;
 const [lo,hi]=specialRange(grade,item.dropIlvl),count=rng.int(lo,hi);
 let pool=SPECIALS.filter(s=>s.grades.includes(grade)&&(!s.slots||s.slots.includes(item.slot))&&(!s.roles||s.roles.includes(role)));
 item.specials=[];for(let i=0;i<count;i++){const s=rng.pick(pool.flatMap(s=>specId&&s.affinity?.includes(specId)?[s,s,s]:[s]));item.specials.push({id:s.id,roll:rng.next()});pool=pool.filter(v=>v!==s);}
}
export function powerName(item:Item){
 const set=SETS.find(s=>s.id===item.setId);if(set&&Object.hasOwn(set.pieces,item.slot))return set.pieces[item.slot as keyof SetDef['pieces']].name;
 const special=SPECIALS.find(s=>s.id===item.specials?.[0].id);return special?`${item.name}, ${special.name}`:item.name;
}
