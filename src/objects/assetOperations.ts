import {behaviorSkills} from './npcBehavior';
import type { ProjectConfig } from './project';
import type { AssetRef } from '../timeline/contentBrowser';
import type { SkillAxis } from '../timeline/axis';
import type { Action } from '../montage/model';
import {sourceModel} from './modelCatalog';
import {nativeSource,spells} from '../timeline/assets';
import {captured,accents,partTimes,sourceDuration} from './catalog';
import {axisTracks} from '../timeline/axis';

export function builtInAsset(p:ProjectConfig,r:AssetRef){
  if(r.kind==='skill')return p.axes.some(a=>a.id===r.id);
  if(r.kind==='unit')return !p.objects.some(o=>o.kind==='unit'&&o.id===r.id&&o.base!==r.id);
  return r.kind==='fx'&&[captured,accents,partTimes].some(table=>Object.hasOwn(table,r.id));
}
/** Rewrite only typed references. Names, labels and unrelated IDs can legitimately have identical text. */
export function replaceReferences(p: ProjectConfig, from: AssetRef, to: string) {
  if(from.kind==='model'){
    const records=new Map(p.modelAssets?.map(r=>[r.id,r])),source=p.models?.find(m=>m.id===from.id);
    if(source){
      const target=p.models?.find(m=>m.id===sourceModel(to,records));
      const used=new Set([...p.axes.flatMap(a=>a.clips.filter(c=>c.kind==='motion').map(c=>c.asset)),
        ...p.objects.flatMap(o=>o.kind==='unit'?[...Object.values(o.motions),...o.animation?.states.flatMap(s=>s.motion?[s.motion.id]:[])??[]]:o.kind==='skill'?o.axis.clips.filter(c=>c.kind==='motion').map(c=>c.asset):[]),...(p.motions??[]).map(m=>m.source)]);
      for(const clip of source.motions.filter(c=>used.has(c.id))){
        const compatible=target?.motions.filter(m=>m.name===clip.name);
        if(compatible?.length!==1)throw Error(`「${clip.name}」仍被引用。请先在引用位置指定目标骨架上兼容的动作。`);
        replaceReferences(p,{kind:'motion',id:clip.id},compatible[0].id);
      }
    }
  }
  const swap = (kind: AssetRef['kind'], v: string) => (kind === from.kind && v === from.id ? to : v);
  function event(v:unknown){
    if(!v||typeof v!=='object')return;const value=v as Record<string,unknown>;
    for(const [k,child] of Object.entries(value)){
      if(k==='impactFx'&&typeof child==='string')value[k]=swap('fx',child);
      else if(k==='status'&&typeof child==='string')value[k]=swap('status',child);
      else if(k==='enemyId'&&typeof child==='string')value[k]=swap('unit',child);else event(child);
    }
  }
  function actions(list?:Action[]){
    for(const a of list??[]){
      if(a.battle)a.battle=swap('battle',a.battle);
      if(a.action==='sound'&&typeof a.args?.[0]==='string')a.args[0]=swap('sound',a.args[0]);
      if(a.action==='fx'&&typeof a.args?.[1]==='string')a.args[1]=swap('fx',a.args[1]);
      if((a.action==='apply'||a.action==='remove')&&typeof a.args?.[1]==='string')a.args[1]=swap('status',a.args[1]);
      event(a.effects);actions(a.then);actions(a.else);
    }
  }
  for(const c of p.notifyClasses??[])for(const list of [c.onBegin,c.onTick,c.onEnd])actions(list);
  function axis(a: SkillAxis) {
    for (const c of a.clips) c.asset = swap(c.kind, c.asset);
    if (a.motion) a.motion.clip = swap('motion', a.motion.clip) as typeof a.motion.clip;
    if (a.source && from.kind === 'fx' && a.source.family + '/' + a.source.key === from.id) {
      const slash = to.indexOf('/');
      if(spells.has(to)){
        a.source.family = to.slice(0, slash);
        a.source.key = to.slice(slash + 1);
      }else{
        if(a.sourceGain!==0){
          const tracks=axisTracks(a), lane=tracks.find(t=>t.kind==='fx'&&!t.muted);
          const uniqueKey=(base:string,used:string[])=>{let key=base;while(used.includes(key))key+='-';return key;};
          const track=lane?.id??uniqueKey('source-fx',tracks.map(t=>t.id));
          if(!lane)a.tracks=[...tracks,{id:track,kind:'fx',name:'释放特效'}];
          const key=uniqueKey('source-release',[...a.clips,...a.events,...a.windows??[]].map(c=>c.key));
          const effect=p.objects.find(o=>o.kind==='fx'&&o.id===to);
          a.clips.push({key,kind:'fx',asset:to,track,trigger:'release',at:0,duration:effect?.kind==='fx'?effect.duration:sourceDuration(to),
            anchor:['ground','target'].includes(a.source.placement)?'ground':'caster',offset:[0,0,0],yaw:0,scale:a.sourceGain??1,speed:1,trim:0,blend:0});
        }
        a.source=null;
      }
    }
    if (a.rules?.comboNext) a.rules.comboNext = swap('skill', a.rules.comboNext);
    for (const f of a.flows ?? []) {
      f.owner=swap('unit',f.owner);
      f.steps = f.steps.map((id,i) => i===0?id:swap('skill', id));
      for (const edge of f.edges ?? []) {
        edge.from = swap('skill', edge.from);
        edge.to = swap('skill', edge.to);
      }
    }
    for(const k of a.events)if(k.eventAsset)k.eventAsset.id=swap('battle',k.eventAsset.id);
    event(a.events);
    if(a.montage){
      const m=a.montage;m.source=a.source;
      for(const trigger of m.triggers??[]){
        for(const ref of trigger.events)if(ref.key&&['pressed','released','cancelled'].includes(ref.event))ref.key=swap('skill',ref.key);
        actions(trigger.actions);
      }
      for(const slot of m.slots)for(const s of slot.segments)s.asset=swap('motion',s.asset);
      for(const n of m.notifies){
        n.class=swap('notify',n.class);
        if(n.class.startsWith('battle.'))n.class='battle.'+swap('battle',n.class.slice(7));
        if(n.fx)n.fx.asset=swap('fx',n.fx.asset);
        for(const p of n.payload??[])if(p.eventAsset)p.eventAsset.id=swap('battle',p.eventAsset.id);
      }
      m.defaults.flows=[...a.flows??[],...m.defaults.flows?.filter(f=>f.id==='$repeat')??[]];
      for(const f of m.defaults.flows)if(f.id==='$repeat'){
        f.steps=f.steps.map(id=>swap('skill',id));for(const e of f.edges??[])e.to=swap('skill',e.to);
      }
      event(m.notifies);
    }
  }
  if(from.kind==='skill'){
    const all=p.axes.concat(p.objects.flatMap(o=>o.kind==='skill'?[o.axis]:[]));
    const destination=all.find(a=>a.id===to);
    for(const origin of all.filter(a=>a.id===from.id&&a.flows?.length)){
      if(!destination)throw Error('目标技能缺少时间轴');
      for(const flow of origin.flows??[]){
        const copy=structuredClone(flow);
        copy.steps[0]=to;
        const flows=destination.flows??=[];
        if(!flows.some(f=>f.name===copy.name&&f.owner===copy.owner&&JSON.stringify(f.steps)===JSON.stringify(copy.steps.map(s=>swap('skill',s)))))flows.push(copy);
      }
      origin.flows=[];
    }
  }
  p.axes.forEach(axis);
  for(const s of p.worldContent?.scenes??[]){
    for(const point of s.placements??[])point.unit.id=swap('unit',point.unit.id);
    for(const w of s.waves)for(const m of w.members)m.unit=swap('unit',m.unit);
    for(const waves of Object.values(s.arenas??{}))for(const w of waves)if(w.lead)w.lead=swap('unit',w.lead);
    for(const r of s.rules)for(const a of r.actions)if(a.kind==='status')a.status=swap('status',a.status);
  }
  for(const d of p.worldContent?.dungeons??[]){
    d.stages=d.stages.map(k=>swap('scene',k));
    for(const penalty of d.penalties)penalty.status=swap('status',penalty.status);
  }
  for(const s of p.statuses??[])for(const m of s.authoredModifiers??[])if(m.mode==='periodic'){
    if(m.action==='skill'&&m.skill)m.skill=swap('skill',m.skill);
    if(m.action==='status'&&m.status)m.status=swap('status',m.status);
  }
  for(const previous of p.replacements??[])previous.to.id=swap(previous.to.kind,previous.to.id);
  for(const previous of p.equipmentReplacements??[])previous.to.id=swap('gear',previous.to.id);
  for(const item of p.battleAssets?.items??[])event(item.effect);
  for(const m of p.modelAssets??[])if(m.source)m.source.id=swap('model',m.source.id);
  if(from.kind==='motion'){
    const source=nativeSource(to,new Map(p.motionAssets?.map(m=>[m.id,m])));
    for(const m of p.motionAssets??[])if(m.id!==from.id&&m.source.id===from.id)m.source.id=source;
  }
  for(const m of p.motions??[]){m.source=swap('motion',m.source);m.target=swap('model',m.target);}
  // A clone inherits the native template even when its playable ID redirects to another clone.
  const targetObject=p.objects.find(o=>o.id===to&&o.kind===from.kind);
  const targetBase=targetObject&&targetObject.kind!=='fx'?targetObject.base:to;
  for (const o of p.objects) {
    if (o.kind === 'skill') {
      if(from.kind==='skill'&&o.base===from.id&&o.id!==to)o.base=targetBase;
      axis(o.axis);
    } else if (o.kind === 'fx') {
      for (const l of o.layers) l.asset = swap('fx', l.asset);
    } else {
      if(from.kind==='unit'&&o.base===from.id&&o.id!==to)o.base=targetBase;
      o.model = swap('model', o.model);
      for(const spec of Object.values(o.profession?.specs??{})){if(spec.pool)spec.pool=spec.pool.map(id=>swap('skill',id));if(spec.kit)for(const [k,id] of Object.entries(spec.kit))Object.assign(spec.kit,{[k]:swap('skill',id)});}
      behaviorSkills(o.npc?.tree,node=>node.skill=swap('skill',node.skill));
      for(const s of o.lifecycle?.states??[])if(s.skill)s.skill.id=swap('skill',s.skill.id);
      for(const s of o.animation?.states??[])if(s.motion)s.motion.id=swap('motion',s.motion.id);
      o.abilities = o.abilities.map((v) => swap('skill', v));
      for (const [k, v] of Object.entries(o.motions)) o.motions[k] = swap('motion', v);
      if (o.loadout)
        for (const [k, v] of Object.entries(o.loadout)) Object.assign(o.loadout, { [k]: swap('skill', v) });
    }
  }
}
