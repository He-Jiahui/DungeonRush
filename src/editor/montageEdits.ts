import type {Notify,Segment,SkillMontage} from '../montage/model';
import {sectionEnd} from '../montage/model';
import {releaseTime,setEffectStart,trimEffect} from './clipTiming';

export const frame=(s:number)=>Math.round(s*60);
export const items=(m:SkillMontage)=>[...m.notifies,...m.slots.flatMap(s=>s.segments)];
export const item=(m:SkillMontage,key:string)=>items(m).find(n=>n.key===key);
export type Handle='move'|'start'|'end'|'slip'|'blendIn'|'blendOut';
export function moveBoundary(m:SkillMontage,i:number,to:number,ripple:boolean){
  if(i<=0)return;
  const start=m.sections[i].start;
  const t=Math.max(m.sections[i-1].start,Math.min(ripple?Infinity:sectionEnd(m,i),frame(to)/60));
  const diff=t-start;
  delete m.sections[i-1].seconds;
  if(!ripple){m.sections[i].start=t;delete m.sections[i].seconds;return;}
  for(const section of m.sections.slice(i))section.start+=diff;
  m.length+=diff;
  const warp=(s:number)=>s>=start?s+diff:Math.min(s,t);
  for(const n of items(m)){
    if('on' in n&&n.on)continue;
    if('class'in n&&n.fx){
      setEffectStart(m,n,warp(n.at+Number(n.params?.delay??0)));
      continue;
    }
    const at=warp(n.at);
    if(n.duration!==undefined)n.duration=Math.max(0,warp(n.at+n.duration)-at);
    n.at=at;
  }
  for(const c of m.curves??[]){
    for(const key of c.keys)key.x=warp(key.x);
    c.keys=c.keys.filter((k,i)=>!c.keys[i+1]||k.x<c.keys[i+1].x);
  }
}

/** Remove time, including the last recovery span. Keep the zero-length boundary for graph references. */
export function collapsePhase(m:SkillMontage,id:string){
  const i=m.sections.findIndex(s=>s.id===id);if(i<0)return;
  const section=m.sections[i],end=sectionEnd(m,i);
  if(section.tag==='channel'){
    m.notifies=m.notifies.filter(n=>!(n.class==='Pulse'&&n.at>=section.start&&n.at<end)&&n.on?.event!=='pulse');
  }
  // An end boundary makes a final phase follow exactly the same ripple rules as a middle phase.
  const last=i===m.sections.length-1;
  if(last)m.sections.push({id:'',name:'',start:end});
  moveBoundary(m,i+1,section.start,true);
  if(last)m.sections.pop();
  if(section.tag==='windup')delete section.minSeconds;
}

export function deleteLane(m:SkillMontage,lane:string){
  const gone=new Set<string>();
  for(const n of m.notifies){
    if(n.track===lane)gone.add(n.key);
    if(n.payload)n.payload=n.payload.filter(p=>{
      if(p.track===lane||gone.has(n.key)){gone.add(p.key);return false;}
      return true;
    });
  }
  m.notifies=m.notifies.filter(n=>n.track!==lane);
  for(const n of m.notifies)if(n.on?.source&&gone.has(n.on.source))delete n.on.source;
  m.slots=m.slots.filter(s=>s.id!==lane);
  m.tracks=m.tracks.filter(t=>t.id!==lane);
}
export function snapDelta(m:SkillMontage,main:Notify|Segment,keys:Set<string>,delta:number,edge:Handle,tolerance:number){
  const anchor=main.at+(edge==='end'?main.duration??0:0);
  let move=frame(delta)/60, distance=tolerance;
  const points=[0,m.length,...m.sections.map(s=>s.start),...m.notifies.filter(n=>!keys.has(n.key)).flatMap(n=>[n.at,n.at+(n.duration??0)])];
  for(const p of points){const d=Math.abs(p-anchor-delta);if(d<distance){distance=d;move=p-anchor;}}
  return move;
}
export function moveItems(m:SkillMontage,keys:Set<string>,handle:Handle,seconds:number,destination?:string){
  const release=releaseTime(m);
  const moving=items(m).filter(n=>keys.has(n.key));
  const shift=Math.max(seconds,-Math.min(...moving.map(n=>n.at)));
  for(const n of moving){
    const duration=n.duration??0;
    if('class'in n && n.fx){
      if(handle==='move'){
        setEffectStart(m,n,n.at+Number(n.params?.delay??0)+shift);
        if(m.tracks.some(t=>t.id===destination))n.track=destination!;
      }else if(handle==='start'||handle==='end')trimEffect(m,n,handle,seconds);
      continue;
    }
    if(handle==='move'){
      n.at+=shift;
      if('class'in n){
        if(seconds)delete n.section;
        if(m.tracks.some(t=>t.id===destination)){
          n.track=destination!;
          if(n.params?.track)n.params.track=n.track;
          for(const p of n.payload??[])if(p.track)p.track=n.track;
        }
      }else{
        const slot=m.slots.find(s=>s.id===destination);
        if(slot&&!slot.segments.includes(n)){
          for(const row of m.slots)row.segments=row.segments.filter(s=>s!==n);
          slot.segments.push(n);
        }
      }
    }else if(handle==='start'){
      const delta=Math.max(-n.at,Math.min(duration-1/60,seconds));
      n.at+=delta;n.duration=duration-delta;
      if('from'in n&&duration)n.from=Math.max(0,n.from+delta*(n.to-n.from)/duration);
      if('class'in n)delete n.section;
    }else if(handle==='end'){
      n.duration=Math.max(1/60,duration+seconds);
      if('from'in n&&duration)n.to=Math.min(1,n.from+(n.to-n.from)*n.duration/duration);
    }else if('from'in n){
      if(handle==='slip'){
        const delta=Math.max(-n.from,Math.min(1-n.to,seconds*(n.to-n.from)/Math.max(duration,1/60)));
        n.from+=delta;n.to+=delta;
      }else n[handle]=Math.max(0,Math.min(duration,(n[handle]??0)+(handle==='blendIn'?seconds:-seconds)));
    }
    if('class'in n&&!n.on)m.length=Math.max(m.length,n.at+(n.duration??0));
    else if('asset'in n)m.length=Math.max(m.length,n.at);
  }
  const delta=releaseTime(m)-release;
  if(delta)for(const n of m.notifies){
    if(n.on||keys.has(n.key))continue;
    if(n.fx&&n.params?.trigger==='release')setEffectStart(m,n,n.at+Number(n.params.delay??0)+delta);
    else if(n.key==='$release'||n.params?.phase==='release'){
      n.at=Math.max(0,n.at+delta);
      delete n.section;
      m.length=Math.max(m.length,n.at+(n.duration??0));
    }
  }
}
export function removeSection(m:SkillMontage,id:string){
  const i=m.sections.findIndex(s=>s.id===id);if(i<=0)return;
  m.sections.splice(i,1);delete m.sections[i-1].seconds;
  if(m.entry===id)delete m.entry;
  for(const s of m.sections)if(s.next===id)delete s.next;
  for(const n of m.notifies){
    if(n.section===id)delete n.section;
    if(n.params?.to===id)n.params.to=m.sections[i-1].id;
    if(n.branches)n.branches=n.branches.filter(b=>b.to!==id);
  }
}
