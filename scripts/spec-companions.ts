/** Exercise each AI candidate in its actual seat before enabling it in the hub. */
import {installContent} from '../src/content';
import {allClasses} from '../src/core/registry';
import {specsFor} from '../src/core/specs';
import {createSession} from '../src/game/session';
import {newProfile} from '../src/meta';
import {SIM_DT} from '../src/core/types';
import {listDungeons} from '../src/run';
installContent();
const requested=process.argv.slice(2);
for(const cls of allClasses()) for(const spec of specsFor(cls)) {
  if(requested.length && !requested.includes(cls.key))continue;
  const original=spec.ai;
  // In this isolated harness, allow this candidate through the same picker the hub uses.
  spec.ai='ready';
  try {
    for(const seed of [303,611]) for(const dungeon of listDungeons()) {
      const role=spec.role==='tank'?'healer':'tank';
      const seat=spec.role;
      const session=createSession({role,classKey:role,dungeonId:dungeon.id,depth:1,partyMode:'party',seed,autoplay:true,
        companions:{[seat]:cls.key},companionSpecs:{[seat]:spec.index}},newProfile());
      const member=session.world.party().find(e=>e.partySeat===seat);
      if(member?.specId!==spec.id||member.kind!=='companion')throw new Error('Companion not fielded: '+spec.id);
      for(let tick=0;tick<22*60/SIM_DT&&!session.run.result;tick++)session.step();
      const result=session.run.result;
      console.log(JSON.stringify({spec:spec.id,dungeon:dungeon.id,seed,deaths:session.run.deaths,limit:session.run.deathLimit,timed:!!result?.timed,clear:!!result?.success&&!!result.timed&&session.run.deaths<=session.run.deathLimit}));
    }
  } finally { spec.ai=original; }
}
