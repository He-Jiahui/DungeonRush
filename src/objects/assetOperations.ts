import type { ProjectConfig } from './project';
import type { AssetRef } from '../timeline/contentBrowser';
import type { SkillAxis } from '../timeline/axis';
import {sourceModel} from './modelCatalog';
import {nativeSource} from '../timeline/assets';
/** Rewrite only typed references. Names, labels and unrelated IDs can legitimately have identical text. */
export function replaceReferences(p: ProjectConfig, from: AssetRef, to: string) {
  if(from.kind==='model'){
    const records=new Map(p.modelAssets?.map(r=>[r.id,r])),source=p.models?.find(m=>m.id===from.id);
    if(source){
      const target=p.models?.find(m=>m.id===sourceModel(to,records));
      const used=new Set([...p.axes.flatMap(a=>a.clips.filter(c=>c.kind==='motion').map(c=>c.asset)),
        ...p.objects.flatMap(o=>o.kind==='unit'?Object.values(o.motions):o.kind==='skill'?o.axis.clips.filter(c=>c.kind==='motion').map(c=>c.asset):[]),...(p.motions??[]).map(m=>m.source)]);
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
      else if(k==='enemyId'&&typeof child==='string')value[k]=swap('unit',child);else event(child);
    }
  }
  function axis(a: SkillAxis) {
    for (const c of a.clips) c.asset = swap(c.kind, c.asset);
    if (a.motion) a.motion.clip = swap('motion', a.motion.clip) as typeof a.motion.clip;
    if (a.source && from.kind === 'fx' && a.source.family + '/' + a.source.key === from.id) {
      const slash = to.indexOf('/');
      if (slash < 0) throw Error('完整法术需要同类法术资产');
      a.source.family = to.slice(0, slash);
      a.source.key = to.slice(slash + 1);
    }
    if (a.rules?.comboNext) a.rules.comboNext = swap('skill', a.rules.comboNext);
    for (const f of a.flows ?? []) {
      f.owner=swap('unit',f.owner);
      f.steps = f.steps.map((id) => swap('skill', id));
      for (const edge of f.edges ?? []) {
        edge.from = swap('skill', edge.from);
        edge.to = swap('skill', edge.to);
      }
    }
    for(const k of a.events)if(k.eventAsset)k.eventAsset.id=swap('battle',k.eventAsset.id);
    event(a.events);
  }
  p.axes.forEach(axis);
  for(const previous of p.equipmentReplacements??[])previous.to.id=swap('gear',previous.to.id);
  for(const item of p.battleAssets?.items??[])event(item.effect);
  for(const m of p.modelAssets??[])if(m.source)m.source.id=swap('model',m.source.id);
  if(from.kind==='motion'){
    const source=nativeSource(to,new Map(p.motionAssets?.map(m=>[m.id,m])));
    for(const m of p.motionAssets??[])if(m.id!==from.id&&m.source.id===from.id)m.source.id=source;
  }
  for(const m of p.motions??[]){m.source=swap('motion',m.source);m.target=swap('model',m.target);}
  for (const o of p.objects) {
    if (o.kind === 'skill') {
      o.base = swap('skill', o.base);
      axis(o.axis);
    } else if (o.kind === 'fx') {
      for (const l of o.layers) l.asset = swap('fx', l.asset);
    } else {
      o.base = swap('unit', o.base);
      o.model = swap('model', o.model);
      o.abilities = o.abilities.map((v) => swap('skill', v));
      for (const [k, v] of Object.entries(o.motions)) o.motions[k] = swap('motion', v);
      if (o.loadout)
        for (const [k, v] of Object.entries(o.loadout)) Object.assign(o.loadout, { [k]: swap('skill', v) });
    }
  }
}
