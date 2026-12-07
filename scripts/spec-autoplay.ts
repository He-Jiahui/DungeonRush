/** Exercise the shipped loadouts through normal player autoplay, using explicit seeds. */
import {installContent} from '../src/content';
import {allClasses} from '../src/core/registry';
import {specsFor} from '../src/core/specs';
import {createSession} from '../src/game/session';
import {newProfile} from '../src/meta';
import {SIM_DT} from '../src/core/types';
import {listDungeons} from '../src/run';
installContent();
let failures=0;
for(const cls of allClasses()) {
  if(specsFor(cls).length<3) continue;
  for(const spec of specsFor(cls)) {
    const dungeonId=listDungeons()[0].id;
    const s=createSession({classKey:cls.key,spec:spec.index,role:spec.role,dungeonId,partyMode:'party',depth:1,seed:303,autoplay:true},newProfile());
    const casts=new Set<string>();
    for(let tick=0;tick<22*60/SIM_DT&&!s.run.result;tick++){
      for(const event of s.step())if(event.type==='abilityRelease'&&event.id===s.playerId)casts.add(event.abilityId);
    }
    const result=s.run.result;
    console.log(JSON.stringify({spec:spec.id,dungeonId,success:result?.success??false,timed:result?.timed??false,seconds:result?.finalTime,deaths:s.run.deaths,casts:[...casts]}));
    if(!result?.success)failures++;
  }
}
process.exitCode=failures?1:0;
