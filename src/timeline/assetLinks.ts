import {behaviorSkills} from '../objects/npcBehavior';
import type { AssetRef } from './contentBrowser';
import type { SkillAxis } from './axis';
import type { FxObject, UnitObject } from '../objects/catalog';
import {flowAssetId} from './flows';
import type {ProjectConfig} from '../objects/project';
import {STARTER_BASES} from '../data/items';
import {GEAR_SLOTS,ROLES} from '../core/types';
import {resolveEquipmentId} from '../data/gear/replacements';
export interface AssetLink {
  owner: AssetRef;
  ref: AssetRef;
  field: string;
  clip?: string;
}
export function assetLinks(axes: SkillAxis[], units: UnitObject[], effects: FxObject[], project?:ProjectConfig) {
  const links: AssetLink[] = [];
  const replacements=new Map(project?.replacements?.map(r=>[r.from.kind+'/'+r.from.id,r.to.id]));
  function link(
    owner: AssetRef,
    kind: AssetRef['kind'],
    id: string | undefined,
    field: string,
    clip?: string,
  ) {
    if (!id||replacements.has(owner.kind+'/'+owner.id))return;
    const target=replacements.get(kind+'/'+id)??id;
    if(field==='继承模板'&&owner.kind===kind&&owner.id===target)return;
    links.push({ owner, ref: { kind, id:target }, field, clip });
  }
  const gearReplacements=new Map((project?.equipmentReplacements??[]).map(r=>[r.previous.id,r]));
  function actions(owner:AssetRef,list?:import('../montage/model').Action[],key?:string){
    for(const a of list??[]){
      if(a.battle)link(owner,'battle',a.battle,'触发效果',key);
      const [first,second]=a.args??[];
      if(typeof first==='string'&&a.action==='sound')link(owner,'sound',first,'声音',key);
      if(typeof second==='string'&&a.action==='fx')link(owner,'fx',second,'触发特效',key);
      if(typeof second==='string'&&(a.action==='apply'||a.action==='remove'))link(owner,'status',second,'触发状态',key);
      actions(owner,a.then,key);actions(owner,a.else,key);
    }
  }
  for(const c of project?.notifyClasses??[])for(const list of [c.onBegin,c.onTick,c.onEnd])actions({kind:'notify',id:c.id},list);
  for(const role of ROLES){
    for(const slot of GEAR_SLOTS){
      const id=resolveEquipmentId(STARTER_BASES[role][slot],gearReplacements);
      link({kind:'unit',id:role},'gear',id,'初始装备 · '+slot,'starter/'+slot);
    }
  }
  for (const a of axes) {
    const owner: AssetRef = { kind: 'skill', id: a.id };
    for(const n of a.montage?.notifies??[]){
      link(owner,'notify',n.class,'通知类',n.key);
      if(n.class.startsWith('battle.'))link(owner,'battle',n.class.slice(7),'战斗通知',n.key);
    }
    for(const c of a.montage?.curves??[])link(owner,'curve',a.id+'/'+c.id,'曲线','curve:'+c.id);
    for(const t of a.montage?.triggers??[]){
      for(const r of t.events)if(['pressed','released','cancelled'].includes(r.event))link(owner,'skill',r.key,'技能事件',t.id);
      actions(owner,t.actions,t.id);
    }
    for (const c of a.clips) link(owner, c.kind, c.asset, '片段', c.key);
    if (a.source) link(owner, 'fx', a.source.family + '/' + a.source.key, '完整法术', 'source');
    link(owner, 'motion', a.motion?.clip, '基础动作', 'base');
    link(owner, 'skill', a.rules?.comboNext, '后续技能');
    for(const [index,f] of (a.flows??[]).entries()){
      const flow:AssetRef={kind:'flow',id:flowAssetId(a.id,f,index)};
      link(owner,'flow',flow.id,'连招状态机');
      if(units.some(u=>u.id===f.owner))link(flow,'unit',f.owner,'连招所有者');
      for(const id of f.steps)link(flow,'skill',id,'状态',id);
    }
    function visit(v: unknown, key: string) {
      if (!v || typeof v !== 'object') return;
      for (const [field, child] of Object.entries(v)) {
        if(field==='status'&&typeof child==='string')link(owner,'status',child,'状态效果',key);
        else if (field === 'impactFx' && typeof child === 'string') link(owner, 'fx', child, '命中特效', key);
        else if (field === 'enemyId' && typeof child === 'string')
          link(owner, 'unit', child, '召唤单位', key);
        else visit(child, key);
      }
    }
    for (const e of a.events){
      if(e.eventAsset)link(owner,'battle',e.eventAsset.id,'战斗事件',e.key);
      else visit(e.effect,e.key);
    }
  }
  for (const u of units) {
    const owner: AssetRef = { kind: 'unit', id: u.id };
    if(u.base!==u.id)link(owner,'unit',u.base,'继承模板');
    for(const [i,spec] of Object.entries(u.profession?.specs??{}))for(const id of [...spec.pool??[],...Object.values(spec.kit??{})])link(owner,'skill',id,'专精 '+i+' · 技能');
    behaviorSkills(u.npc?.tree,n=>link(owner,'skill',n.skill,'行为树施法','行为树'));
    for(const s of u.lifecycle?.states??[])if(s.skill)link(owner,'skill',s.skill.id,'阶段 · '+s.name,s.id);
    for(const s of u.animation?.states??[])if(s.motion)link(owner,'motion',s.motion.id,'动画 · '+s.name,s.id);
    link(owner, 'model', u.model, '单位模型','模型');
    for (const [slot, id] of Object.entries(u.motions)) link(owner, 'motion', id, slot,slot);
    for (const id of u.abilities) link(owner, 'skill', id, '单位技能','skill/'+id);
    for (const [slot, id] of Object.entries(u.loadout ?? {})) link(owner, 'skill', id, slot,slot);
  }
  for (const fx of effects)
    fx.layers.forEach((l, i) => {
      if (l.asset !== 'particles' && !l.asset.startsWith('native:'))
        link({ kind: 'fx', id: fx.id }, 'fx', l.asset, `第 ${i + 1} 层`,String(i));
    });
  for(const obj of project?.objects??[])if(obj.kind==='skill'&&obj.id!==obj.base)link({kind:'skill',id:obj.id},'skill',obj.base,'继承模板');
  for(const item of project?.battleAssets?.items??[]){
    const owner:AssetRef={kind:'battle',id:item.id};
    function walk(v:unknown){
      if(!v||typeof v!=='object')return;
      if('status' in v&&typeof v.status==='string')link(owner,'status',v.status,'状态效果');
      if('impactFx' in v&&typeof v.impactFx==='string')link(owner,'fx',v.impactFx,'命中特效');
      if('enemyId' in v&&typeof v.enemyId==='string')link(owner,'unit',v.enemyId,'召唤单位');
      Object.values(v).forEach(walk);
    }
    walk(item.effect);
  }
  for(const m of project?.models??[])for(const a of m.motions)link({kind:'motion',id:a.id},'model',m.id,'所属骨架');
  for(const m of project?.modelAssets??[])if(m.source&&!m.removed)link({kind:'model',id:m.id},'model',m.source.id,'源模型');
  for(const m of project?.motionAssets??[])if(!m.removed&&m.source.id!==m.id)link({kind:'motion',id:m.id},'motion',m.source.id,'源动作');
  for(const m of project?.motions??[]){
    link({kind:'motion',id:m.id},'model',m.target,'目标骨架');
    link({kind:'motion',id:m.id},'motion',m.source,'源动作');
  }
  for(const s of project?.statuses??[])for(const m of s.authoredModifiers??[])if(m.mode==='periodic'&&(m.action==='skill'||m.action==='status'))link({kind:'status',id:s.id},m.action,m[m.action],'周期触发');
  for(const s of project?.worldContent?.scenes??[]){
    const owner={kind:'scene' as const,id:s.id};
    for(const p of s.placements??[])link(owner,'unit',p.unit.id,'场景单位 · '+p.name,p.id);
    for(const w of s.waves)for(const m of w.members)link(owner,'unit',m.unit,'波次 · '+w.name,w.id);
    for(const r of s.rules)for(const a of r.actions)if(a.kind==='status')link(owner,'status',a.status,'触发器 · '+r.name,r.id);
  }
  for(const d of project?.worldContent?.dungeons??[]){const owner={kind:'dungeon' as const,id:d.id};for(const [i,s] of d.stages.entries())link(owner,'scene',s,'场景 '+(i+1));for(const p of d.penalties)link(owner,'status',p.status,'难度 '+p.depth+' · 全局效果');}
  return links;
}
