import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdirSync, writeFileSync } from 'node:fs';
import {join} from 'node:path';
import { WebSocket, WebSocketServer } from 'ws';
import { createSession } from '../src/game/session';
import { RunHost } from '../src/server/runHost';
import { NetSession } from '../src/net/netSession';
import { parse, stringify, wireLayout, Writer } from '../src/net/replicate';
import { listDungeons } from '../src/run';
import { newProfile } from '../src/meta/profile';
import { summaryFromProfile } from '../src/meta/summary';
import { getAbility, getClass, getEnemy } from '../src/core/registry';
import { authored, makeFx, objectKey, type GameObject } from '../src/objects/catalog';
import { dependencyPack } from '../src/objects/check';
import { installObject, unitFrom } from '../src/objects/install';
import { validateProject } from '../src/objects/projectValidation';
import nativeAxes from '../src/data/skill-axes';
import { axisProjection } from '../src/montage/projection';
import type { ClassKey, EffectDef, Entity, IGameSession, ReplicatedEntity, RunOptions, SimEvent } from '../src/core/types';

const profile=newProfile();
const server=new WebSocketServer({host:'127.0.0.1',port:0});
await once(server,'listening');
const addr=server.address();
assert.ok(addr && typeof addr==='object');
const url=`ws://127.0.0.1:${addr.port}`;
async function connect(){
  const accepted=once(server,'connection');
  const client=new WebSocket(url);
  await once(client,'open');
  const [sender]=await accepted;
  return {client,sender:sender as WebSocket};
}
const sockets=[await connect(),await connect()];

function stage(session:IGameSession){
  const w=session.world,healer=session.player;
  const recipient=w.party().find(e=>e.partySeat==='tank')??healer;
  const interrupt=recipient===healer?'heal.pw.refract':'tank.slam';
  const center=w.layout.rooms.find(r=>r.kind==='boss')!.center;
  for(const e of w.hostiles()) w.despawn(e.id);
  for(const [i,e] of w.party().entries()){
    e.brain=null;
    w.teleport(e,w.nearestWalkable({x:center.x+i*1.8,z:center.z},e.radius));
  }
  const elite=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:recipient.pos.x,z:recipient.pos.z+1.9},.75),
    {abilities:['mech.006'],inCombat:true});
  elite.brain=null;
  const hunter=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:recipient.pos.x+4,z:recipient.pos.z+2},.75),
    {abilities:['mech.067','mech.093']});
  hunter.brain=null;
  // Explicit loadout for the scene; all effects, timings and targeting use the live definitions.
  function equip(e:Entity,id:string){
    if(!e.abilities.some(s=>s.def.id===id))e.abilities=[...e.abilities,{def:getAbility(id),charges:1,cooldownLeft:0,lockout:0}];
  }
  equip(recipient,interrupt);equip(healer,'heal.mend');equip(healer,'heal.ward');
  recipient.hp=Math.floor(recipient.stats.maxHp*.6);
  const cast=(src:Entity,id:string,target:Entity)=>{
    src.resource=src.stats.maxResource;
    assert.ok(w.tryUseAbility(src,id,{targetId:target.id,point:{...target.pos},yaw:Math.atan2(target.pos.x-src.pos.x,target.pos.z-src.pos.z)}),id);
  };
  return {healer,recipient,elite,hunter,at(tick:number){
    if(tick===0){ cast(elite,'mech.006',recipient);cast(healer,'heal.mend',recipient);cast(hunter,'mech.067',recipient); }
    if(tick===63)w.applyStatus(recipient,'st.mech.fray',{srcId:hunter.id});
    if(tick===72){w.applyStatus(recipient,'st.mech.rot',{srcId:elite.id});cast(healer,'heal.ward',recipient);}
    if(tick===120)cast(hunter,'mech.093',recipient);
    if(tick===190)cast(recipient,interrupt,elite);
  }};
}
function vitals(e:ReplicatedEntity){
  return [e.id,e.alive,e.hp,e.shield,e.action,e.fixation??null,e.statuses.map(s=>[s.id,s.stacks,s.timeLeft])];
}
const relevant=new Set(['damage','heal','cleansed','statusApplied','statusRemoved','abilityStart','abilityRelease','abilityEnd','interrupted','abilityPulse','shieldChange','fixation']);
function checkSettlements(events:SimEvent[]){
  const pulses=events.filter(e=>e.type==='abilityPulse');
  const channel=pulses.filter(e=>e.abilityId==='mech.006');
  assert.equal(channel.length,1);
  const [pulse]=channel;
  assert.ok(pulse.castId && pulse.simTick!==undefined);
  const hits=events.filter(e=>e.type==='damage' && e.castId===pulse.castId);
  assert.ok(hits.length>0);
  assert.ok(hits.every(e=>e.simTick===pulse.simTick && e.simTime===pulse.simTime));
  assert.ok(events.some(e=>e.type==='interrupted' && e.castId===pulse.castId && e.simTick!>pulse.simTick!));
  const washes=pulses.filter(e=>e.abilityId==='mech.067');
  assert.equal(washes.length,1);
  assert.ok(events.some(e=>e.type==='cleansed' && e.zoneId===washes[0].zoneId && e.simTick===washes[0].simTick));
  assert.deepEqual(events.filter(e=>e.type==='fixation').map(e=>e.phase),['start','end']);
  assert.ok(events.some(e=>e.type==='heal' && e.abilityId==='heal.mend' && e.amount>0));
  assert.ok(events.some(e=>e.type==='shieldChange' && e.phase==='gain' && e.abilityId==='heal.ward'));
  return pulse;
}
function runSolo(options:RunOptions,ticks:number){
  const session=createSession({...options,partyMode:'solo'},profile);
  assert.equal(session.world.party(true).length,1);
  const sample=stage(session),settlements:SimEvent[]=[];
  session.world.onEvent(event=>{
    if(!relevant.has(event.type))return;
    assert.equal(event.simTick,session.world.tick);
    assert.equal(event.simTime,session.world.time);
    settlements.push(event);
  });
  for(let i=0;i<ticks;i++){
    sample.at(i);
    session.step();
  }
  const pulse=checkSettlements(settlements);
  assert.deepEqual(settlements.filter(e=>e.type==='damage' && e.castId===pulse.castId).map(e=>e.targetId),[session.playerId]);
  return {members:1,pulseTick:pulse.simTick,settlements};
}
async function checkSummoner(){
  const hero=unitFrom(getClass('tank')), pet=unitFrom(getEnemy('mob.ember.crusher'));
  hero.id='test.lan.summoner';pet.id='test.lan.spirit';
  const fx=makeFx('test.lan.poison','native:slash');
  const base='tank.slam',montage=structuredClone(nativeAxes.find(row=>row.id===base)!);
  montage.id='test.lan.summon';
  montage.defaults.targeting='ground';
  const prepare=montage.notifies.find(n=>n.key==='prepare');
  assert.ok(prepare?.fx);
  prepare.fx.asset=fx.id;
  const summon=(lifetime:number|null):EffectDef=>({type:'summon',enemyId:pet.id,count:1,team:'caster',lifetime});
  const scatter:EffectDef={
    type:'scatter',count:5,radius:4,perWave:1,interval:.1,spacing:.5,delay:.05,afterCast:true,
    shape:{kind:'circle',radius:.8},visual:'fire_pool',
    onHit:[{type:'damage',shape:{kind:'target'},amount:{base:2},school:'fire'}],
    residue:{type:'zone',at:'aim',shape:{kind:'circle',radius:1},duration:4,visual:'poison',
      onTick:[{type:'damage',shape:{kind:'target'},amount:{base:1},school:'nature'}]},
  };
  // Replace the template's combat payload before projecting the object references.
  montage.notifies=montage.notifies.filter(n=>n.class!=='Effects');
  for(const [i,effect] of [scatter,summon(.6),summon(null)].entries()){
    const key='custom-'+i;
    montage.notifies.push({key,class:'Effects',section:'windup',at:0,track:'battle',
      params:{phase:'windup',offset:0},payload:[{key,effect}]});
  }
  const axis=axisProjection(montage);
  const skill:GameObject={kind:'skill',version:1,id:axis.id,axis,base,name:'召唤毒灵'};
  hero.abilities.push(skill.id);
  hero.loadout!.heavy=skill.id;
  const source=[hero,pet,skill,fx];
  for(const o of source)authored.set(objectKey(o),o);
  const json=JSON.stringify(dependencyPack(hero));
  for(const o of source)authored.delete(objectKey(o));
  const pack=JSON.parse(json);
  assert.deepEqual(pack.objects.map(objectKey).sort(),source.map(objectKey).sort());
  validateProject({...pack,axes:nativeAxes});
  for(const o of pack.objects)authored.set(objectKey(o),o);
  for(const kind of ['fx','skill','unit'])for(const o of pack.objects)if(o.kind===kind)installObject(o);
  const classKey=hero.id as ClassKey,custom=newProfile();
  const options:RunOptions={role:'tank',classKey,depth:1,seed:242,partyMode:'party',dungeonId:'dg.emberfall'};
  const host=new RunHost(options,[{seat:'tank',classKey,summary:summaryFromProfile(custom,classKey)}],false,custom.companions);
  const w=host.session.world,p=host.entity('tank');
  assert.equal(p.classKey,classKey);
  assert.equal(p.loadout.heavy,skill.id);
  for(const e of w.hostiles())w.despawn(e.id);
  for(const e of w.party())e.brain=null;
  w.teleport(p,w.layout.rooms.find(r=>r.kind==='boss')!.center,0);
  const writer=new Writer(false),ids=[p.id,host.entity('healer').id];
  const peers=ids.map(id=>new NetSession(options,id,wireLayout(w.layout)));
  const read=(world:NetSession['world']|typeof w)=>({
    spirits:world.entities.filter(e=>e.team==='party'&&e.kind==='enemy').map(e=>[e.id,e.team] as const),
    zones:world.zones.filter(z=>z.abilityId===skill.id).map(z=>[z.id,z.def.visual,z.shape.pos]),
  });
  assert.ok(w.tryUseAbility(p,skill.id,{point:{...p.pos}}));
  const frames=[],casts:string[]=[];
  let batch:SimEvent[]=[];
  for(let tick=0;tick<=270;tick++){
    if(tick===91){
      const spirit=w.getEntity(frames[2].spirits[0][0])!;
      const dummy=w.spawnEnemy(pet.base,w.nearestWalkable({x:spirit.pos.x+1.8,z:spirit.pos.z},.85));
      dummy.brain=null;
      w.onEvent(e=>{
        if(e.type==='abilityStart'&&e.id===spirit.id)casts.push(e.abilityId);
      });
    }
    if(tick)batch.push(...host.step());
    if(tick%3)continue;
    // Drop the second transport and its entire replica while both summons still exist.
    const reconnect=tick===21;
    if(reconnect){
      sockets[1].client.terminate();sockets[1].sender.terminate();
      sockets[1]=await connect();
      peers[1]=new NetSession(options,ids[1],wireLayout(w.layout));
    }
    const message=stringify(writer.snap(host.session,batch,reconnect));
    const expected=read(w);
    await Promise.all(sockets.map(async({client,sender},i)=>{
      const received=once(client,'message');sender.send(message);
      const [data]=await received;
      peers[i].apply(parse(data.toString()));
      assert.deepEqual(peers[i].drain(),parse(stringify(batch)));
      assert.equal(peers[i].world.getEntity(p.id)?.classKey,classKey);
      assert.deepEqual(read(peers[i].world),parse(stringify(expected)));
    }));
    batch=[];
    if(tick===0||reconnect||tick===90)frames.push({tick,...expected});
  }
  assert.equal(frames[0].zones.length,5);
  assert.deepEqual(frames.map(f=>f.spirits.length),[2,2,1]);
  assert.equal(frames[2].zones.filter(z=>z[1]==='poison').length,5);
  assert.ok(casts.some(id=>pet.abilities.includes(id)),'the surviving summon must cast one of its own skills');
  console.log('Custom class, dependent skill, FX and unit round-tripped. Two WebSocket peers matched warnings, pools and summon expiry across reconnect.');
  return {objects:pack.objects.map(objectKey),frames,casts};
}
const rows=[];
try{
  const maps=['dg.emberfall','dg.reliquary','dg.moonwake','dg.steppe','dg.tallowgate','dg.crags'];
  const registered=new Set(listDungeons().map(d=>d.id));
  for(const dungeonId of maps){
    assert.ok(registered.has(dungeonId),dungeonId);
    const options={dungeonId,depth:1,seed:242,role:'healer' as const,classKey:'healer' as const,partyMode:'party' as const,autoplay:false};
    const local=createSession(options,profile);
    const host=new RunHost(options,[{seat:'healer',classKey:'healer',summary:summaryFromProfile(profile,'healer')}],false,profile.companions);
    // A second seat takes over the existing tank. Its build matches the single-player companion.
    host.drive('tank','player','Tank');
    const a=stage(local),b=stage(host.session),writer=new Writer();
    const replicas=[b.healer,b.recipient].map(e=>new NetSession(options,e.id,wireLayout(host.session.world.layout)));
    local.world.drainEvents();host.session.world.drainEvents();
    const counts:Record<string,number>={};
    const settlements:SimEvent[]=[];
    host.session.world.onEvent(event=>{
      if(!relevant.has(event.type))return;
      assert.equal(event.simTick,host.session.world.tick);
      assert.equal(event.simTime,host.session.world.time);
      settlements.push(event);
    });
    let batch:SimEvent[]=[], packets=0;
    const ticks=690;
    for(let tick=0;tick<ticks;tick++){
      a.at(tick);b.at(tick);
      const localEvents=local.step(),hostEvents=host.step();
      assert.deepEqual(hostEvents.filter(e=>relevant.has(e.type)),localEvents.filter(e=>relevant.has(e.type)),`${dungeonId} tick ${tick}`);
      batch.push(...hostEvents);
      for(const e of hostEvents) counts[e.type]=(counts[e.type]??0)+1;
      if(tick%3!==2)continue;
      const message=stringify(writer.snap(host.session,batch));
      await Promise.all(sockets.map(async({client,sender},i)=>{
        const received=once(client,'message');sender.send(message);
        const [data]=await received;const replica=replicas[i];replica.apply(parse(data.toString()));
        assert.deepEqual(replica.drain(),parse(stringify(batch)));
        assert.equal(replica.world.tick,local.world.tick);
        const pool=(zones:typeof local.world.zones)=>zones.filter(z=>z.abilityId==='mech.067').map(z=>[z.id,z.shape,z.team]);
        assert.deepEqual(pool(replica.world.zones),pool(local.world.zones));
        for(const e of [b.healer,b.recipient,b.elite,b.hunter]){
          assert.deepEqual(vitals(replica.world.getEntity(e.id)!),parse(stringify(vitals(e))));
          assert.deepEqual(vitals(e),vitals(local.world.getEntity(e.id)!));
        }
      }));
      batch=[];packets++;
    }
    const partyPulse=checkSettlements(settlements);
    const solo=runSolo(options,ticks);
    assert.equal(solo.pulseTick,partyPulse.simTick);
    rows.push({dungeonId,seed:242,ticks,peers:replicas.length,packetsPerPeer:packets,counts,settlements,solo});
    console.log(dungeonId,'solo and party settled; identical party events across local/host and',packets,'snapshots per client');
  }
  const report=process.env.DR_REPORT||'.cache/quality';
  mkdirSync(report,{recursive:true});
  writeFileSync(join(report,'timeline-lan.json'),JSON.stringify(rows,null,2));
  writeFileSync(join(report,'summoner-lan.json'),JSON.stringify(await checkSummoner(),null,2));
}finally{
  for(const {client,sender} of sockets){client.terminate();sender.terminate();}
  server.close();
}
