// F.4: natural pulls with the party AI, followed by controlled encounter mechanics in the same dungeon.
import assert from 'node:assert/strict';
import {installContent} from '../src/content';
import {createSession} from '../src/game/session';
import {newProfile} from '../src/meta';
import {SIM_DT,type Entity} from '../src/core/types';
import {vdist} from '../src/core/math';
installContent();
const hound='ash.fl.hound',gn='ash.gnawling',sic='ash.fl.sic',feed='ash.fl.feed';
function session(autoplay:boolean,leash:boolean){const profile=newProfile();if(leash)profile.roles.ashbinder.specs={0:{talents:{},loadout:[gn,hound,sic,feed]}};
 return createSession({dungeonId:'dg.emberfall',role:'dps',classKey:'ashbinder',partyMode:'party',depth:1,autoplay,seed:7},profile);}
{
 const s=session(true,false),w=s.world,p=s.player;assert.ok(w.tryUseAbility(p,hound));let pulls=0,fighting=false,travel=0,maxTravel=0,atHeelDuringCombat=0;const casts=new Set<string>();
 for(let i=0;i<600/SIM_DT && pulls<3;i++){
  const ev=s.step();for(const e of ev)if(e.type==='abilityStart' && e.id===p.id)casts.add(e.abilityId);
  const fight=w.hostiles().some(e=>e.inCombat),pet=w.zones.find(z=>z.ownerId===p.id && z.def.bound?.fiend==='coalhound');
  if(fight && pet){const prey=pet.followId==null?null:w.getEntity(pet.followId);if(!prey || prey===p || !prey.alive)atHeelDuringCombat+=SIM_DT;
   if(prey && prey!==p && vdist(pet.shape.pos,prey.pos)>prey.radius+2.5){travel+=SIM_DT;maxTravel=Math.max(maxTravel,travel);}else travel=0;
  }else travel=0;
  if(!fight && fighting)pulls++;fighting=fight;
 }assert.equal(pulls,3);console.log('F4.1',JSON.stringify({pulls,maxUninterruptedHoundTravelSeconds:maxTravel,atHeelWhileAnyHostileInCombatSeconds:atHeelDuringCombat,casts:[...casts]}));
}
function encounter(){const s=session(false,true),w=s.world,p=s.player;for(const e of w.party(true))e.brain=null;
 const foes=[-3,0,3].map(x=>{const f=w.spawnEnemy('mob.ember.crusher',{x:p.pos.x+x,z:p.pos.z+7},{inCombat:true});f.brain=null;return f});
 const advance=(seconds:number)=>{for(let i=0;i<Math.ceil(seconds/SIM_DT);i++)w.step(SIM_DT)};
 const cast=(id:string,t?:Entity)=>{assert.ok(w.tryUseAbility(p,id,{targetId:t?.id,point:t?.pos}),`refused ${id} at ${w.time} (${w.canUse(p,id)}), resource ${p.resource}`);advance(.65)};
 return {w,p,foes,advance,cast};}
{
 const {w,p,foes,advance,cast}=encounter();cast(hound);cast(gn,foes[0]);const receipts=[];
 for(let i=0;i<3;i++){
  if(i===1){cast(feed);advance(6.8)}
  if(i===2){advance(6.9);cast(gn,foes[i]);advance(.3)}
  const damage:number[]=[];const off=w.onEvent(e=>{if(e.type==='damage' && e.srcId===p.id && e.targetId===foes[i].id && [hound,gn].includes(e.abilityId??''))damage.push(e.amount)});
  cast(sic,foes[i]);off();const pets=w.zones.filter(z=>z.def.bound && ['coalhound','gnawling'].includes(z.def.bound.fiend));assert.equal(pets.length,2);assert.ok(pets.every(z=>z.followId===foes[i].id));assert.ok(damage.length>=2);receipts.push({time:w.time,target:foes[i].id,damage});
 }console.log('F4.2',JSON.stringify(receipts));
}
{
 const {w,p,foes,cast}=encounter();cast(sic,foes[0]);cast(feed);assert.equal(w.zones.filter(z=>z.def.bound?.fiend==='emberling').length,1);assert.ok(w.hasStatus(p,'st.ash.fed'));console.log('F4.3 Sic then Feed: one fed Emberling');
}
{
 const {w,p,foes,advance,cast}=encounter();const t=foes[1];cast('ash.ult',t);advance(.4);const z=w.zones.find(z=>z.def.bound?.fiend==='ruinmaw')!,old={...z.shape.pos};for(const f of foes)w.teleport(f,{x:f.pos.x,z:f.pos.z+8});
 assert.ok(w.tryUseAbility(p,sic,{targetId:t.id}));assert.equal(z.delayLeft,.6);const left=z.timeLeft;advance(.5);assert.equal(z.timeLeft,left);advance(.15);assert.equal(z.delayLeft,0);assert.deepEqual(z.shape.pos,t.pos);assert.equal(vdist(old,z.shape.pos),8);cast(feed);console.log('F4.4 Ruinmaw reposted 8 m; binding paused during rise, Fed applied');
}
