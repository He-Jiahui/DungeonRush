/** One-minute level 1 / level 20 measurements on a stationary target with starter equipment. */
import {installContent} from '../src/content';
import {allClasses} from '../src/core/registry';
import {specsFor} from '../src/core/specs';
import {SIM_DT,type ClassDef,type SpecDef} from '../src/core/types';
import {autoTalents,meta,newProfile} from '../src/meta';
import {createWorld} from '../src/sim';
import {makeTestLayout,registerTestDummy} from '../src/sim/testing';
installContent();
const targetId=registerTestDummy('mob.test.spec_balance',{stats:{maxHp:1e8,power:0,crit:0,poise:0}});
function measure(cls:ClassDef,spec:SpecDef,level:number){
  const profile=newProfile(),progress=profile.roles[cls.key];
  progress.level=level;progress.spec=spec.index;
  if(level===20){const ranks=autoTalents(cls.key,level);progress.talents=ranks;progress.specs={[spec.index]:{talents:ranks,loadout:[...spec.defaultLoadout]}};}
  const kit=meta.buildMemberSpec(profile,cls.key,{isPlayer:true,spec:spec.index});
  const world=createWorld({layout:makeTestLayout(40,40),seed:7});
  const actor=world.spawnPartyMember(kit,{x:20,z:17},0),target=world.spawnEnemy(targetId,{x:20,z:20});
  const ally=spec.role==='healer'?world.spawnPartyMember({...meta.buildMemberSpec(profile,'tank',{isPlayer:false}),stats:{...kit.stats,maxHp:100000},passives:[]},{x:21,z:18},0):null;
  let damage=0,healing=0;
  world.onEvent(e=>{if(e.type==='damage'&&e.srcId===actor.id&&e.targetId===target.id)damage+=e.amount;if(e.type==='heal'&&e.srcId===actor.id&&e.targetId===ally?.id)healing+=e.amount;});
  const ids=[kit.loadout.ult!,kit.loadout.heavy!,...spec.defaultLoadout];
  for(let i=0;i<60/SIM_DT;i++){
    if(ally)ally.hp=1000;
    actor.intent.aimPoint={...target.pos};actor.intent.aimYaw=Math.atan2(target.pos.x-actor.pos.x,target.pos.z-actor.pos.z);actor.intent.targetId=target.id;
    const dist=Math.hypot(target.pos.x-actor.pos.x,target.pos.z-actor.pos.z);
    actor.intent.move=dist>2.9?{x:(target.pos.x-actor.pos.x)/dist,z:(target.pos.z-actor.pos.z)/dist}:{x:0,z:0};
    let used=false;
    for(const id of ids){const def=actor.abilities.find(a=>a.def.id===id)!.def;
      if(def.cooldown===0&&spec.role==='healer'&&actor.resource<65)continue;
      const beneficial=def.targeting==='ally'||(def.targeting==='ground'&&def.hudTags?.includes('group_heal'));
      const aim=beneficial?(ally??actor):target;
      if(world.tryUseAbility(actor,id,{point:aim.pos,targetId:aim.id,yaw:actor.intent.aimYaw})){used=true;break;}
    }
    if(!used)actor.intent.use.push(kit.loadout.basic!);
    world.step(SIM_DT);world.drainEvents();
  }
  return {spec:spec.id,level,dps:Number((damage/60).toFixed(1)),hps:Number((healing/60).toFixed(1))};
}
for(const cls of allClasses())if(specsFor(cls).length===3)for(const spec of specsFor(cls))for(const level of [1,20])console.log(JSON.stringify(measure(cls,spec,level)));
