/** Paired, 90-second Forge encounters. The control has identical general lines, kit, random seed
 * and incoming pressure. Only the tested Crown/special is removed. This is not a playfeel test. */
import {writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {installContent} from '../src/content';
import {getClass,getStatus,registerAbilities,hasAbility} from '../src/core/registry';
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
 const borrowed=specsFor(def).filter(s=>s!==spec).flatMap(s=>s.pool).filter(id=>!spec.pool.includes(id));const owned=!sp&&spec.id==='ashbinder.kilnburst'?['ash.kb.bellows','ash.kb.slug']:spec.pool.slice(0,2);const ids=[...owned,...borrowed.slice(0,2)];if(!validateLoadout(def,spec.index,ids).ok)throw new Error(spec.id+' invalid loadout');
 const member=buildMemberSpec(p,cls,{isPlayer:true,spec:spec.index,loadout:ids});if(!armed&&withSet&&member.gearBuild)delete member.gearBuild.crown;return member;}
function trial(set:SetDef,sp:SpecialDef|undefined,seed:number,armed:boolean){const member=probeBuild(set,sp,armed,!sp);const w=new World(makeTestLayout(32,32),seed,10),centre=w.layout.spawn;const e=w.spawnPartyMember(member,{...centre},0);
 const allyStrike=makeTestAbility('arena.ally-strike',{targeting:'enemy',telegraph:'none',range:24,cooldown:2,castTime:.4,effects:[{type:'damage',shape:{kind:'target'},amount:{power:1},canCrit:false}]});
 const formation=process.env.DR_FORGE_FORMATION==='party';
 const allies=[e,...(formation?[]:['tank','dps'] as Role[]).map((r,i)=>w.spawnPartyMember(makeTestMemberSpec(r,{abilities:[allyStrike]}),{x:centre.x+(i?6:-6),z:centre.z},0))];
 // Optional five-seat pressure test. Real kit rotations let party haste change allied output;
 // switching focus between live enemies also measures time spent closing and repositioning.
 if(formation){
   const seats:Role[]=['tank','healer','dps','dps','dps'];seats.splice(seats.indexOf(member.role),1);
   const damageSpecs=['mage.starscribe','ashbinder.slowburn','snarewright.gripline'];
   for(const [i,role] of seats.entries()){
     const id=role==='tank'?'tank.bulwark':role==='healer'?'healer.dawnmender':damageSpecs.shift();
     const ally=probeBuild(SETS.find(row=>row.spec===id)!,undefined,false,false);
     allies.push(w.spawnPartyMember(ally,{x:centre.x+(i%2?4:-4),z:centre.z+Math.floor(i/2)*3},0));
   }
 }
 const far=set.spec==='snarewright.farshot';
 const pos=[{x:0,z:far?12:1.8},{x:0,z:far?15:3.8},{x:-1.1,z:far?13:2.6}].map(v=>({x:v.x+centre.x,z:v.z+centre.z}));const add=(i:number)=>w.spawnEnemy(i===2?foe:sparring,pos[i],{inCombat:true,yaw:Math.PI});let targets=pos.map((_,i)=>add(i));
 let heavyReleases=0,heavyCrits=0,movingSeconds=0,activeTargetSeconds=0,buffedSwings=0;
 w.onEvent(ev=>{if(ev.type==='abilityRelease'&&ev.id===e.id&&ev.abilityId===e.loadout.heavy)heavyReleases++;});
 let healingCapacity=0,wardAbsorbed=0,outgoing=0,allyOutgoing=0,incoming=0,healed=0,absorbed=0,mitigated=0,missedSwings=0,directPowerDamage=0,controlSeconds=0;w.onTally(v=>{if(v.type==='damage'){if(v.srcId===e.id){outgoing+=v.dealt;if(v.crit&&v.abilityId===e.loadout.heavy)heavyCrits++;if(v.abilityId===(sp?.id??set.id))directPowerDamage+=v.dealt;}if(allies.slice(1).some(a=>a.id===v.srcId))allyOutgoing+=v.dealt; if(allies.some(a=>a.id===v.targetId)){incoming+=v.dealt;absorbed+=v.absorbed;wardAbsorbed+=(v.absorbs??[]).filter(a=>a.abilityId===(sp?.id??set.id)).reduce((total,a)=>total+a.amount,0);}}if(v.type==='heal'&&v.srcId===e.id){healed+=v.healed;healingCapacity+=v.healed+v.overheal;}});
 for(let i=0;i<90*60;i++){
  targets=targets.map((a,j)=>a.alive?a:add(j));const t=(sp?.trigger?.kind==='onKill'||set.spec==='rogue.venomcraft'&&!sp)?targets[2]:targets[formation?Math.floor(i/480)%2:0];
  controlSeconds+=targets.filter(t=>t.statuses.some(s=>s.id==='st.gear.root')).length/60;// Each foe changes its mark every four seconds. Melee has to reach its mark;
  // roots prevent approach, but do not disarm a foe that is already in range.
  for(const [j,foe] of targets.entries()){
    const a=formation&&j===0?allies.find(a=>a.role==='tank')!:allies[(j+Math.floor(i/240))%allies.length], dx=a.pos.x-foe.pos.x,dz=a.pos.z-foe.pos.z,gap=Math.hypot(dx,dz);
    const melee=j!==1;
    foe.intent.move=melee&&gap>2?{x:dx/gap,z:dz/gap}:{x:0,z:0};
    if(i%60!==j*20)continue;
    if(!a.alive)w.revive(a,.5,{...centre},null);
    if(melee && gap>2.5){missedSwings++;continue;}
    // Identical absolute hits in the paired trials; increasing max HP doesn't increase pressure.
    if(w.hasStatus(a,set.id))buffedSwings++;
    const pressure=formation?300:180; const hit=w.damageInternal(foe,a,pressure,{school:j===1?'storm':'physical',abilityId:jab.id,direct:true,single:true,canCrit:false});
    if(a===e)mitigated+=pressure-hit.dealt-hit.absorbed;
  }
  for(const a of allies.slice(1))if(a.alive){
    if(!formation){w.tryUseAbility(a,allyStrike.id,{targetId:t.id,yaw:yawTo(a.pos,t.pos),point:t.pos});continue;}
    const dx=t.pos.x-a.pos.x,dz=t.pos.z-a.pos.z,dist=Math.hypot(dx,dz);a.intent.move=dist>(a.role==='tank'?2:9)?{x:dx/dist,z:dz/dist}:{x:0,z:0};
    a.intent.targetId=t.id;a.intent.aimYaw=yawTo(a.pos,t.pos);a.intent.aimPoint={...t.pos};
    for(const slot of ['ult','heavy','a1','a2','basic'] as const){const id=a.loadout[slot];if(!id)continue;
      const def=a.abilities.find(v=>v.def.id===id)!.def;
      const dest=def.targeting==='ally'?allies.filter(x=>x.alive).sort((x,y)=>x.hp/x.stats.maxHp-y.hp/y.stats.maxHp)[0]:t;
      if(w.tryUseAbility(a,id,{targetId:dest.id,yaw:yawTo(a.pos,dest.pos),point:dest.pos}))break;
    }
  }
  if(!e.alive){w.step(1/60);continue;}
  const gap=Math.hypot(t.pos.x-e.pos.x,t.pos.z-e.pos.z);e.intent.move=!far&&gap>2?{x:(t.pos.x-e.pos.x)/gap,z:(t.pos.z-e.pos.z)/gap}:{x:0,z:0};e.intent.aimYaw=yawTo(e.pos,t.pos);e.intent.aimPoint={...t.pos};e.intent.targetId=t.id;
  {const slots=['ult','heavy','dodge','a1','a2','a3','a4','basic'] as const;
   // Bellows is the kit's crit window. A full set is tested with a legal mixed pool.
   const rotation=!sp&&set.spec==='ashbinder.kilnburst'?['a1',...slots.filter(slot=>slot!=='a1')] as const:!sp&&set.spec==='paladin.gavel'&&e.comboNext?['basic',...slots.filter(slot=>slot!=='basic')] as const:slots;
   for(const slot of rotation){const id=e.loadout[slot];if(!id)continue;
    if(!sp&&set.spec==='priest.dirgecaller' && (id==='priest.dc.smoke'&&w.hasStatus(t,'st.priest.censersmoke') || slot.startsWith('a')&&e.resource<30 && (w.getStatus(e,'st.priest.verses')?.stacks??0)>=3))continue;
    if(far&&(slot==='dodge'||slot==='heavy'&&(w.getStatus(e,'st.snare.steady')?.stacks??0)<3))continue;if(slot==='heavy'&&set.spec==='priest.dirgecaller'&&(w.getStatus(e,'st.priest.verses')?.stacks??0)<3)continue;const d=e.abilities.find(a=>a.def.id===id)!.def;if(slot==='heavy'&&set.spec==='rogue.cutthroat'&&e.resource<100)continue;
    if(!sp&&slot==='heavy'&&['tank.breaker','healer.sunlancer'].includes(set.spec)&&!t.statuses.some(s=>getStatus(s.id).primer))continue;
    const dest=d.targeting==='ally'?allies.filter(a=>a.alive).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp)[0]??e:t;
    if(w.tryUseAbility(e,id,{yaw:e.intent.aimYaw,targetId:dest.id,point:dest.pos}))break;}}
  if(e.intent.move.x||e.intent.move.z)movingSeconds+=1/60;
  activeTargetSeconds+=w.entities.filter(a=>a.alive&&w.hasStatus(a,set.id)).length/60;
  w.step(1/60);w.drainEvents();}
 return {heavyReleases,heavyCrits,movingSeconds,activeTargetSeconds,buffedSwings,healingCapacity,wardAbsorbed,outgoing,allyOutgoing,incoming,healed,mitigated,absorbed,missedSwings,directPowerDamage,controlSeconds,fires:w.gear.counts(e).get(sp?.id??set.id)??0};}
const median=(v:number[])=>[...v].sort((a,b)=>a-b)[Math.floor(v.length/2)];
export function measure(set:SetDef,sp?:SpecialDef,seeds=[303,422,611]){const runs=seeds.map(seed=>{const a=trial(set,sp,seed,false),b=trial(set,sp,seed,true);// For healers, measure healing capacity: a shield replacing a later heal is not lost throughput.
 const healer=specsFor(getClass(set.spec.split('.')[0] as ClassKey)).find(s=>s.id===set.spec)!.role==='healer';const healing=healer?'healingCapacity':'healed';const base=a.outgoing+a[healing]+a.mitigated;return {seed,control:a,test:b,lift:100*(b.outgoing-a.outgoing+b.allyOutgoing-a.allyOutgoing+b[healing]-a[healing]+a.incoming-b.incoming)/Math.max(1,base)};});return {id:sp?.id??set.id,spec:set.spec,median:median(runs.map(r=>r.lift)),fires:median(runs.map(r=>r.test.fires)),runs};}
const dir=process.argv[2];if(dir && import.meta.url===pathToFileURL(process.argv[1]).href){mkdirSync(dir,{recursive:true});const filter=process.argv[3];for(const group of ['crowns','specials']){const rows=(group==='crowns'?SETS:SPECIALS).filter(s=>!filter||s.id.includes(filter)).map(p=>{const sp='form'in p?p:undefined;const set='spec'in p?p:SETS.find(s=>sp?.affinity?.includes(s.spec))??SETS.find(s=>!sp?.roles||sp.roles.includes(specsFor(getClass(s.spec.split('.')[0] as ClassKey)).find(x=>x.id===s.spec)!.role))!;const seeds=process.env.DR_FORGE_SEEDS?.split(',').map(Number);if(seeds && (seeds.length%2!==1||!seeds.every(Number.isSafeInteger)))throw new Error('Expected an odd number of integer seeds');const v=measure(set,sp,seeds);console.log(v.id,v.median.toFixed(3),v.fires);return v;});if(rows.length){writeFileSync(`${dir}/${group}.csv`,'id,spec,median_lift_pct,median_fires\n'+rows.map(r=>[r.id,r.spec,r.median.toFixed(4),r.fires].join(',')).join('\n')+'\n');writeFileSync(`${dir}/${group}-pairs.json`,JSON.stringify(rows,null,2)+'\n');}}}
