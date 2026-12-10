import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installContent } from '../../src/content';
import { newProfile } from '../../src/meta/profile';
import { summaryFromProfile } from '../../src/meta/summary';
import { idleIntent,NetSession } from '../../src/net/netSession';
import { parse,stringify,wireLayout,Writer } from '../../src/net/replicate';
import { greyWolfDungeons } from '../../src/run/dungeons/greywolf';
import { getNav } from '../../src/ai/nav';
import { RunHost } from '../../src/server/runHost';
import { keystones } from '../../src/run/keystones';

installContent();
for(const bp of greyWolfDungeons)test(`${bp.info.id}: two seats share one charge and regroup at a reachable checkpoint`,()=>{
  const profile=newProfile(),opts={dungeonId:bp.info.id,depth:1,seed:7,role:'tank',partyMode:'party'} as const;
  const host=new RunHost(opts,[{seat:'tank',classKey:'tank',summary:summaryFromProfile(profile,'tank')},{seat:'dps2',classKey:'mage',summary:summaryFromProfile(profile,'mage')}],false);
  const s=host.session, room=s.world.layout.rooms[1],world=s.world;
  const a=host.entity('tank'), b=host.entity('dps2');
  const peers=[a,b].map(p=>({view:new NetSession(opts,p.id,wireLayout(world.layout)),writer:new Writer(false)}));
  function replicate(full=false){
    const events=host.step();
    for(const peer of peers)peer.view.apply(parse(stringify(peer.writer.snap(s,events,full))));
    return events;
  }
  const use=()=>{for(const seat of ['tank','dps2'] as const)host.input(seat,{...idleIntent(),interact:true});return replicate();};
  for(const p of world.party())world.teleport(p,room.entry);
  replicate(true);
  const route=keystones[bp.info.id];
  if(route.task==='priority')world.kill(world.hostiles().find(e=>!e.custom.optional&&e.defId===route.lead)!);
  for(let i=0;i<420&&s.run.beat?.actors.some(actor=>!actor.done);i++){
    const point=s.run.beat.actors.find(actor=>!actor.done)!;
    world.teleport(a,point);world.teleport(b,point);
    for(const seat of ['tank','dps2'] as const)host.input(seat,{...idleIntent(),interact:true});
    host.step();
  }
  for(const p of world.party())world.teleport(p,room.entry);
  for(let i=0;i<600&&!s.run.beat?.grade;i++){
    for(const enemy of world.hostiles().filter(e=>e.custom.room===room.id))world.kill(enemy);
    host.step();
  }
  // Rejoin from independent full snapshots. No original pickup or death events are replayed.
  replicate(true);
  assert.equal(s.run.threadTokens,1);
  for(const peer of peers)assert.equal(peer.view.run.threadTokens,1);
  for(const p of world.party())p.hp=p.stats.maxHp*.5;
  const events=use();
  assert.equal(events.filter(e=>e.type==='announce'&&'key' in e.msg&&e.msg.key==='route.aidUsed').length,1);
  for(const peer of peers){
    assert.equal(peer.view.run.threadTokens,0);
    assert.equal(peer.view.run.beats[0].aidSpent,true);
    assert.equal(peer.view.world.layout.doors[0].open,true);
  }
  for(const p of world.party())world.teleport(p,world.layout.rooms[2].entry);
  replicate();
  const cp={...s.run.checkpoint};
  for(const p of world.party())world.kill(p);
  let wipes=0;
  for(let i=0;i<600 && world.party(true).some(p=>!p.alive);i++)wipes+=host.step().filter(e=>e.type==='wipe').length;
  replicate(true);
  assert.equal(world.party().length,5);
  assert.equal(wipes,1);
  const nav=getNav(world);
  for(const peer of peers){
    assert.deepEqual(peer.view.run.checkpoint,cp);
    assert.equal(peer.view.run.penalty,s.run.penalty);
    assert.ok(peer.view.player.alive);
    assert.ok(Math.hypot(cp.x-peer.view.player.pos.x,cp.z-peer.view.player.pos.z)<5);
    assert.ok(nav.reachable(peer.view.player.pos,world.layout.rooms[2].center));
  }
});
