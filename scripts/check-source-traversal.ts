import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { installContent } from '../src/content';
import { createSession } from '../src/game/session';
import { newProfile } from '../src/meta/profile';
import { listDungeons } from '../src/run';

installContent();
const dir='playtest-out/source-scenes/traversal';
mkdirSync(dir,{recursive:true});
const selected=new Set(process.argv.slice(2));
let failed=false;
for(const dungeon of listDungeons()) {
  if(!/^(gw|scene)\./.test(dungeon.id) || (selected.size && !selected.has(dungeon.id)))continue;
  for(const partyMode of ['solo','party'] as const){
    const session=createSession({dungeonId:dungeon.id,depth:1,role:'dps',classKey:'mage',partyMode,seed:7,autoplay:true},newProfile());
    const started=Date.now();
    while(!session.run.result && session.world.time<720)session.step();
    const state=session.run;
    const evidence={id:dungeon.id,partyMode,seed:7,classKey:'mage',simulationSeconds:session.world.time,wallSeconds:(Date.now()-started)/1000,
      success:state.result?.success??false,timed:state.result?.timed??false,deaths:state.deaths,forces:state.forces,required:state.forcesRequired,
      rooms:state.rooms.map(r=>({id:r.id,state:r.state})),outcomes:state.beats,player:session.player.pos,objective:state.objective};
    writeFileSync(`${dir}/${dungeon.id}-${partyMode}.json`,JSON.stringify(evidence,null,2)+'\n');
    failed ||= !evidence.success;
    console.log(dungeon.id,partyMode,evidence.success?'cleared':'failed',`${evidence.simulationSeconds.toFixed(1)}s`);
  }
}
assert.equal(failed,false,'See the individual route and objective records');
