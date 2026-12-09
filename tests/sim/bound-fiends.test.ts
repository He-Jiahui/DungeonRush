import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,member,dummy,run,resetContent,ofType} from './helpers';
import {registerClassContent} from '../../src/data';
import {getAbility,allAbilities} from '../../src/core/registry';
import {SIM_DT,type Entity} from '../../src/core/types';
import {vdist} from '../../src/core/math';
import {followerSlot} from '../../src/core/follower';
import {leashTiles} from '../../src/ui/hud/leash';
import {CLASS_ZONE_VISUALS} from '../../src/view/classZones';
const gn='ash.gnawling',hound='ash.fl.hound',sic='ash.fl.sic',feed='ash.fl.feed',swarm='ash.fl.swarm',warden='ash.fl.warden',ult='ash.ult';
function setup(){resetContent();registerClassContent();const {world,events}=arena(90,90);const owner=member(world,'dps',[gn,hound,sic,feed,swarm,warden,ult].map(getAbility),12,12,true);
 const apply=(id:string,t?:Entity)=>world.applyEffects(owner,getAbility(id).effects,{target:t??null,abilityId:id,aimPoint:t?.pos??owner.pos});
 const pet=(kind:string)=>world.zones.find(z=>z.def.bound?.fiend===kind)!;
 const hits=(id:string,t?:Entity)=>ofType(events,'damage').filter(e=>e.abilityId===id && (!t||t.id===e.targetId));
 return {world,owner,events,apply,pet,hits,step:()=>world.step(SIM_DT)};}

test('a single bind reaches the first target, Sic switches prey, and the hound returns after combat',()=>{
  const {world,owner,pet,hits,step}=setup();
  owner.resource=100;
  const first=dummy(world,12,32), second=dummy(world,28,12);
  owner.targetId=first.id;
  assert.ok(world.tryUseAbility(owner,hound));
  function elapsedUntil(condition:()=>boolean, limit:number) {
    let ticks=0;
    while(!condition() && ticks<Math.ceil(limit/SIM_DT)) { step(); ticks++; }
    assert.ok(condition(),'pet response exceeded '+limit+' seconds');
    return ticks*SIM_DT;
  }
  elapsedUntil(()=>hits(hound,first).length>0,1);
  assert.ok(world.tryUseAbility(owner,sic,{targetId:second.id}));
  elapsedUntil(()=>hits(hound,second).length>0,SIM_DT);
  owner.targetId=null;
  world.kill(first,owner.id); world.kill(second,owner.id);
  const dog=pet('coalhound'), heel=followerSlot(world,dog,owner);
  elapsedUntil(()=>dog.followId===owner.id && vdist(dog.shape.pos,heel)<.25,1.15);
});

test('T1–3: commands, owner, current prey and combat scent; long-range recall never pulls',()=>{
 const {world,owner,apply,pet,step}=setup();apply(hound);const z=pet('coalhound'),a=dummy(world,15,12),b=dummy(world,17,12),c=dummy(world,20,12);step();assert.equal(z.followId,owner.id);
 a.inCombat=true;step();assert.equal(z.followId,a.id);owner.targetId=b.id;step();assert.equal(z.followId,b.id);owner.targetId=null;step();assert.equal(z.followId,b.id);
 world.commandLeash(owner,c);owner.targetId=b.id;run(world,5.9);assert.equal(z.followId,c.id);run(world,.2);assert.equal(z.followId,b.id);
 world.kill(c);b.pos.x=46;step();assert.equal(z.followId,a.id);world.kill(a);step();assert.equal(z.followId,owner.id);
 z.shape.pos={x:75,z:70};step();assert.ok(Math.abs(vdist(owner.pos,z.shape.pos)-2)<1e-6);
});
test('T4–5,14: hold one bite while travelling; the hound ignites and cleaves about prey from either flank',()=>{
 for(const side of [-1,1]){
 const {world,owner,apply,pet,hits,step}=setup();apply(hound);const z=pet('coalhound');run(world,3);
 const foe=dummy(world,30,12),near=dummy(world,30,14),far=dummy(world,30,15.5);owner.targetId=foe.id;
 run(world,.5);assert.equal(hits(hound).length,0);z.shape.pos={x:30+side*1.4,z:12};step();
 assert.deepEqual(hits(hound).map(e=>[e.targetId,e.amount]),[[foe.id,18],[near.id,18]]);assert.equal(hits(hound,far).length,0);
 for(const e of [near,foe]){assert.ok(world.hasStatus(e,'st.ignited'));world.removeStatus(e,'st.ignited')};run(world,.8);assert.equal(hits(hound,foe).length,1);run(world,.3);assert.ok(world.hasStatus(near,'st.ignited'));assert.equal(hits(hound,foe).length,2);assert.equal(owner.custom.houndBites,undefined);
 }});
test('T6–7: host loss to heel, new latch; rebind at full duration, oldest of two leaves',()=>{
 const {world,owner,apply,pet,step}=setup();const a=dummy(world,20,12),b=dummy(world,21,12);apply(gn,a);const first=pet('gnawling');world.kill(a);step();assert.equal(first.followId,owner.id);assert.ok(vdist(first.shape.pos,owner.pos)>1.5);owner.targetId=b.id;step();assert.equal(first.followId,b.id);
 apply(gn,b);assert.ok(!world.zones.includes(first));const second=pet('gnawling');owner.abilities.find(a=>a.def.id===gn)!.def={...getAbility(gn),charges:2};apply(gn,b);assert.equal(world.zones.length,2);apply(gn,b);assert.equal(world.zones.length,2);assert.ok(!world.zones.includes(second));
 apply(hound);run(world,1);const old=pet('coalhound');apply(hound);assert.ok(!world.zones.includes(old));assert.equal(pet('coalhound').timeLeft,30);
});
test('T8,12: fixed pounce, hop, re-post with paused binding and bite on rise; guard stays',()=>{
 const {world,owner,apply,pet,hits,step}=setup(),a=dummy(world,17,12),b=dummy(world,25,12);apply(ult,a);apply(warden);run(world,1);apply(feed);assert.ok(pet('emberling'));assert.equal(pet('emberling').timeLeft,11);apply(hound);apply(gn,a);
 const r=pet('ruinmaw'),guard=pet('warden'),left=r.timeLeft,at={...guard.shape.pos};apply(sic,b);assert.deepEqual(pet('gnawling').shape.pos,b.pos);assert.ok(vdist(pet('coalhound').shape.pos,b.pos)>b.radius);assert.equal(r.delayLeft,.6);assert.deepEqual(r.shape.pos,b.pos);assert.deepEqual(guard.shape.pos,at);step();assert.ok(hits(hound,b).length);run(world,.5);assert.equal(r.timeLeft,left);assert.equal(hits(ult,b).length,0);run(world,.1);assert.equal(hits(ult,b).length,1);
 assert.equal(world.zones.filter(z=>z.def.bound?.fiend==='emberling').length,1);assert.equal(guard.followId,owner.id);
});
test('T9,13: Fed applies to later binds and refreshes without altering definitions or direct damage',()=>{
 const {world,owner,apply,pet,hits}=setup(),foe=dummy(world,17,12);foe.stats.maxHp=foe.hp=1e6;owner.targetId=foe.id;apply(hound);const z=pet('coalhound'),def=z.def;apply(feed);assert.equal(z.timeLeft,33);assert.equal(pet('emberling'),undefined);run(world,4);apply(gn,foe);const latch=pet('gnawling');run(world,.05);assert.deepEqual(hits(gn,foe).map(e=>e.amount),[25,17]);
 const n=hits(gn).length;run(world,.8);assert.equal(hits(gn).length,n+1);apply(feed);assert.equal(latch.def.bound?.hold,'latch');world.applyStatus(owner,'st.ash.fed',{srcId:owner.id});run(world,8.15);assert.equal(world.hasStatus(owner,'st.ash.fed'),false);run(world,1.1);assert.equal(z.def,def);assert.equal(hits(hound,foe).at(-1)?.amount,18);assert.ok(hits(hound,foe).some(e=>e.amount===26));
});
test('T10: seed resolves on chosen moving target behind a body; refusal spends nothing',()=>{
 const {world,owner,pet,hits}=setup();const outside=dummy(world,50,12);owner.intent.targetId=outside.id;const resource=owner.resource,st=owner.abilities.find(a=>a.def.id===gn)!;assert.equal(world.canUse(owner,gn),'noTarget');assert.equal(world.tryUseAbility(owner,gn),false);assert.equal(owner.resource,resource);assert.equal(st.cooldownLeft,0);const block=dummy(world,12,16),chosen=dummy(world,12,24);assert.ok(world.tryUseAbility(owner,gn,{targetId:chosen.id}));run(world,.15);chosen.pos.x+=4;run(world,.2);assert.equal(pet('gnawling').followId,chosen.id);assert.equal(hits(gn,block).length,0);assert.equal(hits(gn,chosen)[0].amount,25);assert.equal(world.projectiles.length,0);
});
test('T11–12: lash always hits for 60, pins and marks; both empty-leash verbs bind once',()=>{
 for(let n=0;n<=3;n++) {const {world,owner,pet,apply,hits}=setup();const foe=dummy(world,18,12);for(const id of [hound,gn,swarm].slice(0,n))apply(id,foe);owner.resource=40;assert.ok(world.tryUseAbility(owner,sic,{targetId:foe.id}));assert.equal(hits(sic,foe)[0].amount,60);assert.equal(owner.resource,50);assert.equal(world.getStatus(foe,'st.ash.grip')?.timeLeft,1.5);assert.equal(world.getStatus(foe,'st.ash.prey')?.timeLeft,6);assert.equal(!!pet('emberling'),!n);run(world,.1);if(!n)assert.ok(hits(sic,foe).some(e=>e.amount===9));else assert.ok(hits(hound,foe).some(e=>e.amount===24));}
 for(const id of [sic,feed]){const {world,apply,pet}=setup(),f=dummy(world,16,12);apply(ult,f);apply(id,f);const e=pet('emberling');assert.ok(e);apply(id,f);assert.equal(pet('emberling'),e);}
});
test('T15,18–19: summon visuals, four six-second hawk orders, uniqueness and Circle High labels',()=>{
 const {world,owner,apply,pet,step}=setup(),a=dummy(world,17,12),b=dummy(world,20,12);
 for(const id of ['hawk.sl.stoop','hawk.sl.harry','hawk.sl.talon','hawk.ts.signal']){world.applyStatus(owner,'st.hawk.glove',{srcId:owner.id});const z=pet('hawk');apply(id,a);owner.targetId=b.id;step();assert.equal(z.followId,a.id);run(world,5.8);assert.equal(z.followId,a.id);run(world,.3);assert.equal(z.followId,b.id);assert.equal(z.duration,86400);assert.equal(world.zones.filter(z=>z.def.bound?.fiend==='hawk').length,1);}
 assert.deepEqual(getAbility('hawk.sl.circle').hudTags,['aoe_damage']);const posted=new Set(['tank.wc.standard','heal.dm.lamp','priest.vk.candle','gale.post','gale.ult','gale.rp.ult','gale.rp.post','gale.rp.spring','gale.gw.warpost']);
 for(const a of allAbilities().filter(a=>a.hudTags?.includes('summon') && !posted.has(a.id))){apply(a.id,b);const z=a.id==='hawk.sl.ult'?pet('hawk'):world.zones.find(z=>z.abilityId===a.id);assert.ok(z?.def.bound && CLASS_ZONE_VISUALS.some(v=>v===z.def.visual),a.id);}
});
test('T17: fixed slot order, Fed, empty tile, threshold and guard expiry',()=>{
 const {world,owner,apply,step}=setup(),f=dummy(world,15,12);owner.loadout={a1:hound,a2:gn,a3:swarm};owner.targetId=f.id;apply(gn,f);apply(hound);apply(feed);step();const tiles=leashTiles(owner,world.zones);assert.deepEqual(tiles.map(t=>[t.kind,t.state,t.fed]),[['coalhound','hunting',true],['gnawling','hunting',true],['swarm','unbound',false]]);tiles[0].zone!.timeLeft=3;assert.equal(leashTiles(owner,world.zones)[0].ending,false);step();assert.equal(leashTiles(owner,world.zones)[0].ending,true);
});
