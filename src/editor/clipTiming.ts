import type { Notify, SkillMontage } from '../montage/model';
import { asMontage, fxClip } from '../montage/projection';
import type { AxisClip, SkillAxis } from '../timeline/axis';
import { clipSpan } from '../timeline/axis';
import { editorAxis } from '../timeline/trackEdits';
import { trimKeys, retimeKeys } from '../timeline/automation';

/** Project the inherited spell only for display. An unrelated edit must not bake it. */
export function studioMontage(axis:SkillAxis) {
  const base=asMontage(axis);
  if(!base.source)return {value:base,finish:(_m:SkillMontage)=>{}};
  const legacy=editorAxis(axis);
  const clip=legacy.clips.at(-1)!;
  const {key:original,kind,track,at,trigger,duration,...fx}=clip;
  let key=original, lane=track!;
  while(base.notifies.some(n=>n.key===key)||base.slots.some(s=>s.segments.some(n=>n.key===key)))key+='_';
  while(base.tracks.some(t=>t.id===lane)||base.slots.some(s=>s.id===lane))lane+='_';
  const row={id:lane,name:'法术特效'};
  const notify:Notify={class:'Fx',key,track:lane,at:releaseTime(base),fx,
    params:{trigger:'release',lifetime:duration}};
  const value:SkillMontage={...base,source:null,tracks:[...base.tracks,row],notifies:[...base.notifies,notify]};
  const initial=JSON.stringify([row,notify]);
  return {value,finish(m:SkillMontage){
    const members=m.notifies.filter(n=>n.track===lane);
    if(members.length===1&&JSON.stringify([m.tracks.find(t=>t.id===lane),members[0]])===initial){
      m.tracks=m.tracks.filter(t=>t.id!==lane);
      m.notifies=m.notifies.filter(n=>n.key!==key);
      m.source=base.source;
    }else delete m.sourceGain;
  }};
}

export function releaseTime(m:SkillMontage){
  return m.notifies.find(n=>n.class==='Commit')?.at??0;
}
export function effectStart(m:SkillMontage,n:Notify) {
  const source=n.on&&m.notifies.find(s=>s.key===n.on!.source||s.payload?.some(p=>p.key===n.on!.source));
  return (n.on?source?.at??releaseTime(m):0)+n.at+Number(n.params?.delay??0);
}
export function effectClip(m:SkillMontage,n:Notify){return fxClip(n,releaseTime(m));}

/** A visual tail is allowed past recovery. It must never lengthen a playable ability. */
export function writeEffect(m:SkillMontage,n:Notify,clip:AxisClip) {
  const {kind,key,track,event,trigger,duration,at,...fx}=clip;
  n.fx=fx;
  if(n.duration!==undefined && (n.on||n.at+duration<=m.length+1e-9)){
    n.duration=duration;
    if(n.params)delete n.params.lifetime;
  }else{
    delete n.duration;
    (n.params??={}).lifetime=duration;
  }
}
export function setEffectStart(m:SkillMontage,n:Notify,time:number){
  const clip=effectClip(m,n), start=Math.max(0,time);
  n.at=n.on?start:Math.min(m.length,start);
  delete n.section;
  if(start>n.at)(n.params??={}).delay=start-n.at;
  else if(n.params)delete n.params.delay;
  writeEffect(m,n,clip);
}
export function trimEffect(m:SkillMontage,n:Notify,edge:'start'|'end',seconds:number){
  const c=effectClip(m,n);
  if((c.count??1)>1)c.interval??=c.duration;
  if(edge==='start'){
    const time=n.at+Number(n.params?.delay??0);
    const shift=Math.max(-time,-c.trim/c.speed,Math.min(c.duration-1/60,seconds));
    setEffectStart(m,n,time+shift);
    c.trim=Math.max(0,c.trim+shift*c.speed);trimKeys(c,shift);c.duration-=shift;
  }else c.duration=Math.max(1/60,c.duration+seconds);
  writeEffect(m,n,c);
}
export function speedEffect(c:AxisClip,speed:number){
  const ratio=c.speed/speed;
  retimeKeys(c,ratio);
  c.duration*=ratio;c.speed=speed;
}
export function effectEnd(m:SkillMontage){
  return Math.max(0,...m.notifies.filter(n=>n.fx).map(n=>effectStart(m,n)+clipSpan(effectClip(m,n))));
}
