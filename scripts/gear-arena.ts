/** Paired, 90-second Forge encounters. The control has identical general lines, kit, random seed
 * and incoming pressure. Only the tested Crown/special is removed. This is not a playfeel test. */
import {writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {installContent} from '../src/content';
import {getClass,registerAbilities,hasAbility} from '../src/core/registry';
import {specsFor,validateLoadout} from '../src/core/specs';
import {GEAR_SLOTS,type ClassKey,type Entity,type Item,type Role,type SpecDef} from '../src/core/types';
import {SETS,SPECIALS,type SetDef,type SpecialDef} from '../src/data/gear/powers';
import {newProfile} from '../src/meta/profile';
import {buildMemberSpec} from '../src/meta/progression';
import {gearForRole,standardMain} from '../src/meta/gear';
import {getItemBase,gradedItem,STARTER_BASES} from '../src/data/items';
import type {ItemLine} from '../src/data/gear/attributes';
import {World} from '../src/sim/world';
import {makeTestAbility,makeTestLayout,makeTestMemberSpec,registerTestDummy} from '../src/sim/testing';
import {yawTo} from '../src/core/math';
installContent();
const jab=makeTestAbility('arena.plain',{telegraph:'none',targeting:'enemy',effects:[]});if(!hasAbility(jab.id))registerAbilities([jab]);
// Durable sparring targets survive delayed effects and charged casts. Keep one killable add
// for death-trigger rows; a primary target repeatedly killed by one hit caps measured output.
const sparring=registerTestDummy('arena.sparring',{abilities:[jab.id],stats:{maxHp:150000,power:50,armor:.15,poise:80}});
const foe=registerTestDummy('arena.target',{abilities:[jab.id],stats:{maxHp:1900,power:50,armor:.15,poise:80}});
export function probeBuild(set:SetDef,sp?:SpecialDef,armed=true,withSet=true){const cls=set.spec.split('.')[0] as ClassKey,def=getClass(cls),spec=specsFor(def).find(s=>s.id===set.spec)!;
 const p=newProfile();p.roles[cls].level=20;p.roles[cls].spec=spec.index;const gear=gearForRole(p,cls,spec.role);
 for(const slot of GEAR_SLOTS){const base=getItemBase(STARTER_BASES[spec.role][slot])!,isSet=withSet&&Object.hasOwn(set.pieces,slot),grade=sp&&slot==='relic'?(sp.grades.includes('orange')?'orange':'gold'):isSet?'green':'purple';const main=standardMain(cls,slot,spec.role,spec.index);const attrs=[...new Set([main,...isSet?[set.setLine.attr]:[],'resolve' as const,'maxHp' as const,'bearing' as const])].slice(0,3);const lines:ItemLine[]=attrs.map(attr=>({attr,q:1}));const it=gradedItem('arena-'+slot,base,grade,77,lines);if(isSet){it.setId=set.id;it.cls=cls;}if(sp&&slot==='relic'&&armed)it.specials=[{id:sp.id,roll:.5}];gear[slot]=it;}
 const borrowed=specsFor(def).filter(s=>s!==spec).flatMap(s=>s.pool).filter(id=>!spec.pool.includes(id));const ids=[...spec.pool.slice(0,2),...borrowed.slice(0,2)];if(!validateLoadout(def,spec.index,ids).ok)throw new Error(spec.id+' invalid loadout');
 const member=buildMemberSpec(p,cls,{isPlayer:true,spec:spec.index,loadout:ids});if(!armed&&withSet&&member.gearBuild)delete member.gearBuild.crown;return member;}
function trial(set:SetDef,sp:SpecialDef|undefined,seed:number,armed:boolean){const member=probeBuild(set,sp,armed,!sp);const w=new World(makeTestLayout(32,32),seed,10),centre=w.layout.spawn;const e=w.spawnPartyMember(member,{...centre},0);
 const allies=[e,...(['tank','dps'] as Role[]).map((r,i)=>w.spawnPartyMember(makeTestMemberSpec(r),{x:centre.x+i+1,z:centre.z},0))];
 const far=set.spec==='snarewright.farshot';
 const pos=[{x:0,z:far?12:1.8},{x:0,z:far?15:3.8},{x:-1.1,z:far?13:2.6}].map(v=>({x:v.x+centre.x,z:v.z+centre.z}));const add=(i:number)=>w.spawnEnemy(i===2?foe:sparring,pos[i],{inCombat:true,yaw:Math.PI});let targets=pos.map((_,i)=>add(i));
 let outgoing=0,incoming=0,healed=0,directPowerDamage=0,controlSeconds=0;w.onTally(v=>{if(v.type==='damage'){if(v.srcId===e.id){outgoing+=v.dealt;if(v.abilityId===(sp?.id??set.id))directPowerDamage+=v.dealt;}if(allies.some(a=>a.id===v.targetId))incoming+=v.dealt;}if(v.type==='heal'&&v.srcId===e.id)healed+=v.healed;});
 for(let i=0;i<90*60;i++){
  targets=targets.map((a,j)=>a.alive?a:add(j));const t=(sp?.trigger?.kind==='onKill'||set.spec==='rogue.venomcraft'&&!sp)?targets[2]:targets[0];
  controlSeconds+=targets.filter(t=>t.statuses.some(s=>s.id==='st.gear.root')).length/60;if(i%60===0){for(const a of allies){if(!a.alive)w.revive(a,.5,{...centre},null);const pressure=a.stats.maxHp*(a===e?.055:.045);w.damageInternal(t,a,pressure,{school:'physical',abilityId:jab.id,direct:true,single:true,canCrit:false});} }
  if(!e.alive){w.step(1/60);continue;}
  const gap=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z);e.intent.move=!far&&gap>2?{x:(t.pos.x-e.pos.x)/gap,z:(t.pos.z-e.pos.z)/gap}:{x:0,z:0};e.intent.aimYaw=yawTo(e.pos,t.pos);e.intent.aimPoint={...t.pos};e.intent.targetId=t.id;
  {const slots=sp?['ult','heavy','a1','a2','a3','a4','dodge','basic'] as const:['ult','heavy','dodge','basic'] as const;
   for(const slot of slots){const id=e.loadout[slot];if(!id)continue;if(far&&(slot==='dodge'||slot==='heavy'&&(w.getStatus(e,'st.snare.steady')?.stacks??0)<3))continue;const d=e.abilities.find(a=>a.def.id===id)!.def;if(slot==='heavy'&&set.spec==='rogue.cutthroat'&&e.resource<100)continue;
    const dest=d.targeting==='ally'?allies.filter(a=>a.alive).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp)[0]??e:t;
    if(w.tryUseAbility(e,id,{yaw:e.intent.aimYaw,targetId:dest.id,point:dest.pos}))break;}}
  w.step(1/60);w.drainEvents();}
 return {outgoing,incoming,healed,directPowerDamage,controlSeconds,fires:w.gear.counts(e).get(sp?.id??set.id)??0};}
const median=(v:number[])=>[...v].sort((a,b)=>a-b)[Math.floor(v.length/2)];
export function measure(set:SetDef,sp?:SpecialDef){const runs=[303,422,611].map(seed=>{const a=trial(set,sp,seed,false),b=trial(set,sp,seed,true);const base=a.outgoing+a.healed;return {seed,control:a,test:b,lift:100*(b.outgoing-a.outgoing+b.healed-a.healed+a.incoming-b.incoming)/Math.max(1,base)};});return {id:sp?.id??set.id,spec:set.spec,median:median(runs.map(r=>r.lift)),fires:median(runs.map(r=>r.test.fires)),runs};}
const dir=process.argv[2];if(dir && import.meta.url===pathToFileURL(process.argv[1]).href){mkdirSync(dir,{recursive:true});const filter=process.argv[3];for(const group of ['crowns','specials']){const rows=(group==='crowns'?SETS:SPECIALS).filter(s=>!filter||s.id.includes(filter)).map(p=>{const sp='form'in p?p:undefined;const set='spec'in p?p:SETS.find(s=>sp?.affinity?.includes(s.spec))??SETS.find(s=>!sp?.roles||sp.roles.includes(specsFor(getClass(s.spec.split('.')[0] as ClassKey)).find(x=>x.id===s.spec)!.role))!;const v=measure(set,sp);console.log(v.id,v.median.toFixed(3),v.fires);return v;});if(rows.length){writeFileSync(`${dir}/${group}.csv`,'id,spec,median_lift_pct,median_fires\n'+rows.map(r=>[r.id,r.spec,r.median.toFixed(4),r.fires].join(',')).join('\n')+'\n');writeFileSync(`${dir}/${group}-pairs.json`,JSON.stringify(rows,null,2)+'\n');}}}
