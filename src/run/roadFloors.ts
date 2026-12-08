import type { Entity, IWorld, RunState, Vec2 } from '../core/types';
import { vdistSq } from '../core/math';
import type { Blueprint } from './blueprint';

/** The host owns all lamp timers. Their replicated bits drive both the floor and the post. */
export function roadFloors(world:IWorld,bp:Blueprint,state:RunState) {
  const patches=bp.overlays??[];
  state.floorActive=patches.map(p=>p.kind!=='unlit'||p.room==='snuffed'||(p.room==='tollyard'&&p.at.x!==94));
  const active=state.floorActive, progress=patches.map(()=>0);
  function douse(at:Vec2,radius:number, room?:string) {
    patches.forEach((p,i)=>{if(p.kind==='unlit' && (!room||room===p.room) && vdistSq(p.at,at)<=radius*radius) { active[i]=true;progress[i]=0; }});
  }
  world.onEvent(ev=>{
    if(ev.type==='abilityRelease' && /snuffer\.main|boss\.wickless\.(?:1|signature)$/.test(ev.abilityId)) douse(ev.pos,10);
    if(ev.type==='bossPhase' && ev.defId==='boss.burgrave' && ev.phase===2) douse(world.getEntity(ev.id)?.pos??bp.spawn,60,'counting');
  });
  return (dt:number,room:string)=>{
    for(const [i,p] of patches.entries()) {
      if(p.kind!=='unlit'||!active[i]) continue;
      if(!world.party().some(e=>vdistSq(e.pos,p.at)<=2.2**2)) { progress[i]=0; continue; }
      progress[i]+=dt;
      if(progress[i]+1e-6>=(state.options.partyMode==='solo'?1:2)) active[i]=false;
    }
    const enemies=world.hostiles();
    for(const e of enemies) {
      const unlit=patches.some((p,i)=>p.kind==='unlit'&&active[i]&&vdistSq(p.at,e.pos)<=p.radius**2);
      e.custom.roadGuard=unlit && (e.tags.includes('wickless') || e.defId==='boss.wickless' || (e.defId==='boss.burgrave'&&e.custom.phase===2)) ? (e.defId==='boss.wickless'?.6:.8) : 1;
    }
    for(const e of world.party()) {
      delete e.custom.roadGoal;
      if(e.kind==='player'||(e.role!=='healer'&&e.role!=='dps'))continue;
      const safe=patches.find((p,i)=>p.kind==='unlit'&&active[i]&&p.room===room&&vdistSq(e.pos,p.at)<18**2&&!enemies.some(h=>vdistSq(h.pos,p.at)<64));
      if(safe) e.custom.roadGoal=safe.at;
    }
  };
}
