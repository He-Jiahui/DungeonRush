// Fable A.4: run with tsx scripts/summon-balance.ts.

import {installContent} from '../src/content';
import {SIM_DT} from '../src/core/types';
import {autoTalents,meta,newProfile} from '../src/meta';
import {createWorld} from '../src/sim';
import {makeTestLayout,registerTestDummy} from '../src/sim/testing';
installContent();
const BIG=registerTestDummy('mob.test.sum_big',{stats:{maxHp:1e8,power:0,crit:0,poise:0},radius:0.6});
const SMALL=registerTestDummy('mob.test.sum_small',{stats:{maxHp:450,power:0,crit:0,poise:0},radius:0.6});
// The acceptance bands use Fable A.4 in the run order below.
const reference=[149.2,187.9,184.4,133.7,185.9,233.7,250.1,178.6,280.6,340.6,336.7,257.4,304,350.3,412.9,264];
let row=0;
const FI=new Set(['ash.gnawling','ash.ult','ash.fl.hound','ash.fl.feed','ash.fl.swarm']);
function run(label:string,loadout:string[],level:number,mode:'boss'|'churn',order?:string[], cls:'ashbinder'|'hawkreeve'='ashbinder'){
  const profile=newProfile(),progress=profile.roles[cls];
  progress.level=level;progress.spec=0;
  const ranks=level===20?autoTalents(cls,level):{};
  progress.talents=ranks;progress.specs={0:{talents:ranks,loadout:[...loadout]}};
  const kit=meta.buildMemberSpec(profile,cls,{isPlayer:true,spec:0});
  const world=createWorld({layout:makeTestLayout(60,60),seed:7});
  const actor=world.spawnPartyMember(kit,{x:30,z:8},0);
  const spots=[{x:30,z:28},{x:33,z:29},{x:27,z:29},{x:30,z:32}];
  let foes=mode==='boss'?[world.spawnEnemy(BIG,spots[0],{inCombat:true})]:spots.map(p=>world.spawnEnemy(SMALL,{...p},{inCombat:true}));
  const by:Record<string,number>={};let total=0,kills=0;
  world.onEvent(e=>{if(e.type==='damage'&&e.srcId===actor.id){total+=e.amount;const k=e.dot?'dot':(e.abilityId??'?');by[k]=(by[k]??0)+e.amount;}});
  const ids=[kit.loadout.ult!,...(order??loadout),kit.loadout.heavy!];
  const T=90;let zoneTicks:Record<string,[number,number]>={};
  let onBody=0,houndAlive=0;
  for(let i=0;i<T/SIM_DT;i++){
    if(mode==='churn'){for(let k=0;k<foes.length;k++)if(!foes[k].alive){kills++;foes[k]=world.spawnEnemy(SMALL,{x:spots[k].x+((kills*37)%5-2),z:spots[k].z+((kills*53)%5-2)},{inCombat:true});}}
    const live=foes.filter(f=>f.alive);
    // player keeps attacking its current target until it dies, then the nearest
    let target=live.find(f=>f.id===actor.targetId)??live.sort((a,b)=>Math.hypot(a.pos.x-actor.pos.x,a.pos.z-actor.pos.z)-Math.hypot(b.pos.x-actor.pos.x,b.pos.z-actor.pos.z))[0];
    actor.intent.aimPoint={...target.pos};actor.intent.aimYaw=Math.atan2(target.pos.x-actor.pos.x,target.pos.z-actor.pos.z);actor.intent.targetId=null;
    let used=false;
    for(const id of ids){const st=actor.abilities.find(a=>a.def.id===id);if(!st)continue;
      if(world.tryUseAbility(actor,id,{point:target.pos,targetId:target.id,yaw:actor.intent.aimYaw})){used=true;break;}}
    if(!used)actor.intent.use.push(kit.loadout.basic!);
    world.step(SIM_DT);world.drainEvents();
    for(const z of world.zones){if(z.ownerId!==actor.id||!FI.has(z.abilityId??''))continue;if(z.delayLeft>0)continue;
      const rec=zoneTicks[z.abilityId!]??=[0,0];rec[1]++;
      const R=(z.shape.radius??2);
      if(world.hostiles().some(h=>Math.hypot(h.pos.x-z.shape.pos.x,h.pos.z-z.shape.pos.z)<=R+h.radius))rec[0]++;
      if(z.abilityId==='ash.fl.hound'){houndAlive++;if(Math.hypot(z.shape.pos.x-actor.pos.x,z.shape.pos.z-actor.pos.z)<0.5)onBody++;}
    }
  }
  const share:Record<string,number>={};for(const k in by)share[k]=Math.round(by[k]/T*10)/10;
  const up:Record<string,string>={};for(const k in zoneTicks)up[k]=(100*zoneTicks[k][0]/zoneTicks[k][1]).toFixed(0)+'% of '+(zoneTicks[k][1]*SIM_DT).toFixed(0)+'s';
  const dps=Math.round(total/T*10)/10;
  if(process.argv.includes('--check') && cls==='ashbinder') {
    const before=reference[row++], delta=dps/before-1;
    const pass=mode==='boss'?delta>=-.03 && delta<=.08:delta>=0 && delta<=.12;
    console.error(`${pass?'PASS':'FAIL'} ${label} L${level} ${mode}: ${before} -> ${dps} (${(delta*100).toFixed(2)}%)`);
    if(!pass)process.exitCode=1;
  }
  if(process.argv.includes('--check') && cls==='hawkreeve') {
    // Same seeded boss scenario, Skyleash's own default rotation on a6713bd.
    const before=level===1?223.4:462.5, delta=dps/before-1, pass=Math.abs(delta)<=.02;
    console.error(`${pass?'PASS':'FAIL'} Skyleash L${level} boss: ${before} -> ${dps} (${(delta*100).toFixed(2)}%)`);
    if(!pass)process.exitCode=1;
  }
  console.log(JSON.stringify({label,level,mode,power:actor.stats.power,dps,kills,engaged:up,houndOnBodyPct:houndAlive?Math.round(100*onBody/houndAlive):null,by:share}));
}
const D=['ash.gnawling','ash.brand','ash.gate','ash.fl.hound'];
const L=['ash.gnawling','ash.fl.hound','ash.fl.sic','ash.fl.feed'];
const S=['ash.gnawling','ash.fl.hound','ash.fl.swarm','ash.fl.feed'];
const N=['ash.gnawling','ash.brand','ash.gate','ash.fl.sic'];
for(const level of [1,20])for(const mode of ['boss','churn'] as const){
  run('default',D,level,mode,['ash.fl.hound','ash.gnawling','ash.gate','ash.brand']);
  run('leash',L,level,mode,['ash.fl.hound','ash.gnawling','ash.fl.feed','ash.fl.sic']);
  run('swarm',S,level,mode,['ash.fl.hound','ash.gnawling','ash.fl.feed','ash.fl.swarm']);
  run('sic-nofiendskill',N,level,mode,['ash.gnawling','ash.gate','ash.fl.sic','ash.brand']);
}

if(process.argv.includes('--hawk')) for(const level of [1,20])run('skyleash',['hawk.sl.harry','hawk.sl.circle','hawk.sl.talon','hawk.sl.sight'],level,'boss',undefined,'hawkreeve');
