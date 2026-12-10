import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdirSync, writeFileSync } from 'node:fs';
import { WebSocket, WebSocketServer } from 'ws';
import { createSession } from '../src/game/session';
import { RunHost } from '../src/server/runHost';
import { NetSession } from '../src/net/netSession';
import { parse, stringify, wireLayout, Writer } from '../src/net/replicate';
import { listDungeons } from '../src/run';
import { newProfile } from '../src/meta/profile';
import { summaryFromProfile } from '../src/meta/summary';
import { getAbility } from '../src/core/registry';
import type { Entity, IGameSession, ReplicatedEntity, SimEvent } from '../src/core/types';

const profile=newProfile();
const server=new WebSocketServer({host:'127.0.0.1',port:0});
await once(server,'listening');
const addr=server.address();
assert.ok(addr && typeof addr==='object');
const sockets=[];
for(let i=0;i<2;i++){
  const accepted=once(server,'connection');
  const client=new WebSocket(`ws://127.0.0.1:${addr.port}`);
  await once(client,'open');
  const [sender]=await accepted;
  sockets.push({client,sender:sender as WebSocket});
}

function stage(session:IGameSession){
  const w=session.world,healer=session.player;
  const tank=w.party().find(e=>e.partySeat==='tank')!;
  const center=w.layout.rooms.find(r=>r.kind==='boss')!.center;
  for(const e of w.hostiles()) w.despawn(e.id);
  for(const [i,e] of w.party().entries()){
    e.brain=null;
    w.teleport(e,w.nearestWalkable({x:center.x+i*1.8,z:center.z},e.radius));
  }
  const elite=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:tank.pos.x,z:tank.pos.z+1.9},.75),
    {abilities:['mech.006'],inCombat:true});
  elite.brain=null;
  const hunter=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:tank.pos.x+4,z:tank.pos.z+2},.75),
    {abilities:['mech.067','mech.093']});
  hunter.brain=null;
  // Explicit loadout for the scene; all effects, timings and targeting use the live definitions.
  function equip(e:Entity,id:string){
    if(!e.abilities.some(s=>s.def.id===id))e.abilities=[...e.abilities,{def:getAbility(id),charges:1,cooldownLeft:0,lockout:0}];
  }
  equip(tank,'tank.slam');equip(healer,'heal.mend');equip(healer,'heal.ward');
  tank.hp=Math.floor(tank.stats.maxHp*.6);
  const cast=(src:Entity,id:string,target:Entity)=>{
    src.resource=src.stats.maxResource;
    assert.ok(w.tryUseAbility(src,id,{targetId:target.id,point:{...target.pos},yaw:Math.atan2(target.pos.x-src.pos.x,target.pos.z-src.pos.z)}),id);
  };
  return {healer,tank,elite,hunter,at(tick:number){
    if(tick===0){ cast(elite,'mech.006',tank);cast(healer,'heal.mend',tank);cast(hunter,'mech.067',tank); }
    if(tick===63)w.applyStatus(tank,'st.mech.fray',{srcId:hunter.id});
    if(tick===72){w.applyStatus(tank,'st.mech.rot',{srcId:elite.id});cast(healer,'heal.ward',tank);}
    if(tick===120)cast(hunter,'mech.093',tank);
    if(tick===190)cast(tank,'tank.slam',elite);
  }};
}
function vitals(e:ReplicatedEntity){
  return [e.id,e.alive,e.hp,e.shield,e.action,e.fixation??null,e.statuses.map(s=>[s.id,s.stacks,s.timeLeft])];
}
const relevant=new Set(['damage','heal','cleansed','statusApplied','statusRemoved','abilityStart','abilityRelease','abilityEnd','interrupted','abilityPulse','shieldChange','fixation']);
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
    const replicas=[b.healer,b.tank].map(e=>new NetSession(options,e.id,wireLayout(host.session.world.layout)));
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
        for(const e of [b.healer,b.tank,b.elite,b.hunter]){
          assert.deepEqual(vitals(replica.world.getEntity(e.id)!),parse(stringify(vitals(e))));
          assert.deepEqual(vitals(e),vitals(local.world.getEntity(e.id)!));
        }
      }));
      batch=[];packets++;
    }
    const pulses=settlements.filter(e=>e.type==='abilityPulse');
    assert.equal(pulses.filter(e=>e.abilityId==='mech.006').length,1);
    const washes=pulses.filter(e=>e.abilityId==='mech.067');
    assert.equal(washes.length,1);
    assert.ok(settlements.some(e=>e.type==='cleansed' && e.zoneId===washes[0].zoneId && e.simTick===washes[0].simTick));
    assert.deepEqual(settlements.filter(e=>e.type==='fixation').map(e=>e.phase),['start','end']);
    assert.ok(counts.interrupted && counts.heal && counts.damage && counts.shieldChange);
    const pulse=pulses.find(e=>e.abilityId==='mech.006');
    assert.ok(pulse?.castId && pulse.simTick !== undefined);
    const hits=settlements.filter(e=>e.type==='damage' && e.castId===pulse.castId);
    assert.ok(hits.length>0);
    assert.ok(hits.every(e=>e.simTick===pulse.simTick && e.simTime===pulse.simTime));
    rows.push({dungeonId,seed:242,ticks,peers:replicas.length,packetsPerPeer:packets,counts,settlements});
    console.log(dungeonId,packets,'snapshots, same local/host events and both seat replicas');
  }
  mkdirSync('.cache/quality',{recursive:true});
  writeFileSync('.cache/quality/timeline-lan.json',JSON.stringify(rows,null,2));
}finally{
  for(const {client,sender} of sockets){client.terminate();sender.terminate();}
  server.close();
}
