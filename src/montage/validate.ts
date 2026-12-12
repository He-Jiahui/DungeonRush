import { battles, type BattleAsset } from '../objects/battleAssets';
import { fxObject } from '../objects/catalog';
import { checkCurve } from '../objects/curve';
import { checkAutomation } from '../timeline/automation';
import { maxFxCount } from '../timeline/axis';
import { fxClip } from './projection';
import { hasNativeMotion, parts, spells } from '../timeline/assets';
import { nativeClasses, ordered, owner, sectionEnd, successor, type NativeClass, type NotifyClass,
  type SkillMontage, type ValueType } from './model';
import { matches } from './schema';
import roots from '../editor/fieldIds.json';
import { actions, actionInputs, events, functions } from './logic/library';
import { classCatalog } from './logic/classes';
import type { Action, Expr, VariableDecl } from './model';

export interface MontageAssets {
  classes?: ReadonlyMap<string, NotifyClass>;
  battle?: ReadonlyMap<string, BattleAsset>;
  fx?: ReadonlySet<string>;
  motion?: (id: string) => boolean;
  status?: (id: string) => boolean;
  skill?: (id: string) => boolean;
  section?: (id:string,section:string)=>boolean;
}
function requireValue(ok: unknown, message: string): asserts ok {
  if (!ok) throw Error(message);
}
function distinct(keys: string[]) {
  const ids = new Set<string>();
  for (const id of keys) {
    requireValue(id?.trim() && !ids.has(id), '缺少或重复标识: ' + id);
    ids.add(id);
  }
  return ids;
}
export function valueIs(type: ValueType, v: unknown) {
  switch (type) {
    case 'number': return Number.isFinite(v);
    case 'boolean': return typeof v === 'boolean';
    case 'text': return typeof v === 'string';
    case 'unit': return Number.isSafeInteger(v);
    case 'point': return !!v && typeof v === 'object' && 'x' in v && 'z' in v && Number.isFinite(v.x) && Number.isFinite(v.z);
    case 'group': return Array.isArray(v) && v.length <= 64 && v.every(x => Number.isSafeInteger(x));
  }
}

export function validateClass(cls:NotifyClass,assets:MontageAssets={}){
  requireValue(matches(roots.notifyClass,cls)&&cls.id.trim()&&cls.name.trim()&&!Object.hasOwn(nativeClasses,cls.id),'通知类无效');
  requireValue(distinct(cls.parameters.map(p=>p.name)).size<=32,'参数超过上限');
  for(const v of cls.parameters)requireValue(valueIs(v.type,v.initial),'参数初始值类型错误');
  const check=logicChecks(assets,cls.parameters);
  for(const list of [cls.onBegin,cls.onTick,cls.onEnd])check.list(list);
}

function logicChecks(assets:MontageAssets,variables:VariableDecl[],m?:SkillMontage,handler=false){
  const types=new Map(variables.map(v=>[v.name,v.type]));
  const timers=new Set<string>();
  const section=(v:Expr)=>requireValue(!m||typeof v!=='string'||m.sections.some(s=>s.id===v),'未知片段: '+v);
  const cue=(v:Expr)=>requireValue(!m||!v||typeof v!=='string'||m.notifies.some(n=>n.key===v),'未知通知: '+v);
  function args(values:Expr[],inputs:ValueType[],level:number){
    requireValue(values.length===inputs.length,'参数数量不匹配');
    values.forEach((v,i)=>expr(v,inputs[i],level));
  }
  function expr(v:Expr,type:ValueType,level=0){
    if(typeof v==='object'&&'var' in v)requireValue(types.get(v.var)===type,'未知变量或类型不符: '+v.var);
    else if(typeof v==='object'&&'fn' in v){
      const f=functions.get(v.fn);
      requireValue(level<8&&f?.result===type,'函数类型或深度错误: '+v.fn);
      args(v.args,f.inputs,level+1);
      if(v.fn==='hit')cue(v.args[0]);
      if(v.fn==='curve'&&m&&typeof v.args[0]==='string')requireValue(m.curves?.some(c=>c.id===v.args[0]),'曲线不存在');
    }else requireValue(valueIs(type,v),'值类型错误或单位组超过上限: '+type);
  }
  const conditions=(values?:Expr[])=>values?.forEach(v=>expr(v,'boolean'));
  function list(items?:Action[],level=1):number{
    if(!items?.length)return 0;
    requireValue(level<=8,'动作嵌套超过上限');
    let count=0;
    for(const a of items){
      requireValue(actions.has(a.action),'未知动作: '+a.action);
      const values=a.args??[],[k,v]=values;
      args(values,actionInputs(a,types),0);
      if(a.action==='jump'||a.action==='next'||a.action==='rate')section(k);
      if(a.action==='next')section(v);
      if(a.action==='rate'&&typeof v==='number')requireValue(v>0,'片段倍率无效');
      if(a.action==='set')requireValue(types.has(String(k)),'未知变量: '+k);
      if(a.action==='enable'&&m&&typeof k==='string')requireValue(m.triggers?.some(t=>t.id===k),'未知触发器: '+k);
      if(a.action==='timer'&&typeof k==='string')requireValue(k.trim()&&timers.add(k).size<=16,'计时器无效或超过上限');
      if(a.action==='effects'||a.action==='groupEffects')requireValue(a.battle?(assets.battle??battles).has(a.battle):a.effects?.length,'战斗效果不存在');
      if((a.action==='apply'||a.action==='remove')&&typeof v==='string'&&assets.status)requireValue(assets.status(v),'状态不存在: '+v);
      if(a.action==='fx'&&typeof v==='string')requireValue(Object.hasOwn(parts,v)||spells.has(v)||fxObject(v)||assets.fx?.has(v),'未知特效: '+v);
      const yes=list(a.then,level+1),no=list(a.else,level+1);
      count+=1+Math.max(yes*(a.action==='each'&&Array.isArray(k)?k.length:1),no);
      requireValue(count<=256,'动作步骤超过上限');
    }
    return count;
  }
  for(const t of handler?[]:m?.triggers??[]){
    for(const r of t.events){
      const line=events.get(r.event);
      requireValue(line,'未知事件: '+r.event);
      if(r.key&&line.group==='通知')cue(r.key);
      if(r.key&&(r.event==='entered'||r.event==='left'))section(r.key);
    }
    conditions(t.conditions);list(t.actions);
  }
  return {conditions,list,expr};
}

function usesRandom(v:Expr):boolean {
  return typeof v==='object' && 'fn' in v &&
    (v.fn==='randomInt'||v.fn==='randomReal'||v.args.some(usesRandom));
}

export function validateMontage(raw: unknown, assets: MontageAssets = {}): asserts raw is SkillMontage {
  requireValue(matches(0, raw), '蒙太奇数据类型或必要字段错误');
  const m = raw as SkillMontage;
  const { defaults: d } = m;
  requireValue(m.id.trim() && m.sections.length && m.sections[0].start === 0 && m.length >= 0 &&
    (m.blendIn ?? 0) >= 0 && (m.blendOut ?? 0) >= 0, '蒙太奇起点或长度无效');
  requireValue(d.cooldown >= 0 && (d.charges ?? 1) >= 1 && (d.cost ?? 0) >= 0 && (d.range ?? 0) >= 0, '技能数值无效');
  const sections = distinct(m.sections.map(s => s.id)), lanes = distinct(m.tracks.map(t => t.id));
  const vars = distinct((m.variables ?? []).map(v => v.name));
  distinct((m.triggers ?? []).map(t => t.id));
  distinct(m.slots.map(s => s.id));
  distinct((m.curves ?? []).map(c => c.id));
  for (const c of m.curves ?? []) checkCurve(c.keys);
  requireValue(vars.size <= 32 && (m.triggers?.length ?? 0) <= 32, '变量或触发器超过上限');
  for (const v of m.variables ?? []) requireValue(valueIs(v.type, v.initial), '变量初始值类型错误: ' + v.name);
  const check=logicChecks(assets,m.variables??[],m);
  for(const flow of d.flows??[]){
    for(const id of flow.steps)if(assets.skill)requireValue(assets.skill(id),'未知技能: '+id);
    for(const edge of flow.edges??[]){
      requireValue((edge.from==='*'||flow.steps.includes(edge.from))&&flow.steps.includes(edge.to)&&edge.start>=0&&
        edge.end>edge.start&&edge.minResource>=0,'连招边无效');
      if(edge.section&&assets.section)requireValue(assets.section(edge.to,edge.section),'连招目标片段不存在');
      check.conditions(edge.when);
    }
  }
  const keys = distinct([...m.notifies, ...m.slots.flatMap(s => s.segments)].map(n => n.key));
  for (const n of m.notifies) for (const p of n.payload ?? []) {
    if (p.key !== n.key) requireValue(p.key && !keys.has(p.key), '重复效果标识: ' + p.key);
    keys.add(p.key);
  }
  const checkSection = (id: unknown) => requireValue(typeof id === 'string' && sections.has(id), '未知片段: ' + id);
  if (m.entry !== undefined) checkSection(m.entry);
  for (const [i, s] of m.sections.entries()) {
    requireValue(s.start <= sectionEnd(m, i) && (s.rate ?? 1) > 0 && (s.minSeconds ?? 0) >= 0 &&
      (s.seconds ?? 0) >= 0 && (s.loops === undefined || Number.isSafeInteger(s.loops) && s.loops > 0), '片段排序或速率无效: ' + s.id);
    if (s.next != null) checkSection(s.next);
  }
  for (const slot of m.slots) for (const s of slot.segments) {
    requireValue(s.at >= 0 && s.at <= m.length && s.duration >= 0 && s.from >= 0 && s.from <= s.to && s.to <= 1 &&
      (s.blendIn ?? 0) >= 0 && (s.blendOut ?? 0) >= 0, '动作区间无效: ' + s.key);
    requireValue((assets.motion ?? hasNativeMotion)(s.asset) || ['bash','guard','kick','bow','cast','raise','toss','dashF'].includes(s.asset), '未知动作: ' + s.asset);
  }
  if (m.source) requireValue(spells.has(m.source.family + '/' + m.source.key), '完整法术素材不存在');
  let classes=assets.classes;
  for (const n of m.notifies) {
    const cls = Object.hasOwn(nativeClasses,n.class)?undefined:(classes??=classCatalog()).get(n.class);
    check.conditions(n.when);
    for(const b of n.branches??[])check.conditions(b.when);
    const kind = Object.hasOwn(nativeClasses, n.class) ? nativeClasses[n.class as NativeClass][1] : cls?.kind;
    requireValue(kind && (kind === 'both' || kind === (n.duration === undefined ? 'instant' : 'state')), '未知或不兼容的通知类: ' + n.class);
    requireValue(lanes.has(n.track) && (!n.section || sections.has(n.section)), '未知轨道或片段: ' + n.key);
    requireValue(n.at >= 0 && (n.duration ?? 0) >= 0 && (n.on ? n.class === 'Fx' : n.at + (n.duration ?? 0) <= m.length + 1e-9), '通知越界: ' + n.key);
    if (n.on?.source) requireValue(keys.has(n.on.source), '响应来源不存在: ' + n.key);
    if (n.class === 'Pulse') requireValue(typeof n.params?.interval === 'number' && n.params.interval > 0, '脉冲间隔无效');
    if (n.class === 'Jump') checkSection(n.params?.to);
    for (const b of n.branches ?? []) checkSection(b.to);
    if (n.class === 'SetVariable') requireValue(vars.has(String(n.params?.name)), '变量不存在: ' + n.params?.name);
    if(n.class==='SetVariable')requireValue(valueIs(m.variables!.find(v=>v.name===n.params?.name)!.type,n.params?.value),'变量类型不符');
    if(n.class==='Emit')requireValue(typeof n.params?.name==='string'&&n.params.name.trim(),'自定义事件名无效');
    if (n.params?.curve) requireValue(m.curves?.some(c => c.id === n.params!.curve), '曲线不存在');
    if (n.class === 'StatusWindow' && assets.status) requireValue(assets.status(String(n.params?.status)), '状态不存在');
    if (n.class === 'HitWindow') requireValue(n.volume?.layers.some(l => l.operation === 'add') && n.payload?.length, '判定窗口缺少体积或效果');
    if (n.class === 'Fx') {
      const id = n.fx?.asset;
      requireValue(!n.when?.some(usesRandom),'特效条件不能消耗战斗随机数');
      requireValue(id && (Object.hasOwn(parts, id) || spells.has(id) || fxObject(id) || assets.fx?.has(id)), '未知特效: ' + id);
      const clip=fxClip(n,0);
      requireValue(Number.isFinite(clip.duration)&&clip.duration>=0&&clip.speed>0&&clip.trim>=0&&
        Number.isInteger(clip.count??1)&&(clip.count??1)>=1&&(clip.count??1)<=maxFxCount&&
        (clip.interval??0)>=0&&Number.isFinite(clip.at),'特效片段时长、数量或速度无效 · '+n.key);
      try{checkAutomation(clip);}catch(e){throw Error('特效包络无效 · '+n.key+' · '+String(e));}
    }
    for (const p of n.payload ?? []) {
      requireValue(!p.track || lanes.has(p.track), '未知效果轨道: ' + p.track);
      requireValue(n.class !== 'Fx' && (p.eventAsset ? (assets.battle ?? battles).has(p.eventAsset.id) : p.effect), '战斗效果不存在: ' + p.key);
    }
    if(cls){
      validateClass(cls,assets);
      for(const p of cls.parameters)requireValue(valueIs(p.type,n.params?.[p.name]??p.initial),'参数类型错误: '+p.name);
      const bound=logicChecks(assets,cls.parameters,m,true);
      for(const list of [cls.onBegin,cls.onTick,cls.onEnd])bound.list(list);
    }
  }
  const edges = m.sections.map((_, i) => new Set([successor(m, i)]));
  const commits = m.sections.map(() => 0);
  for (const n of ordered(m)) {
    const i = owner(m, n);
    if (n.class === 'Commit') commits[i]++;
    const jump = (to: unknown) => edges[i].add(m.sections.findIndex(s => s.id === to));
    if (n.class === 'Jump') jump(n.params!.to);
    for (const b of n.branches ?? []) jump(b.to);
  }
  // Removing bounded vertices must leave a DAG, even for a disconnected preview chain.
  const done = new Set<number>(), path = new Set<number>();
  function cycle(i: number) {
    if (i < 0 || done.has(i) || m.sections[i].loops) return;
    requireValue(!path.has(i), '循环片段需要指定次数');
    path.add(i);
    edges[i].forEach(cycle);
    path.delete(i);
    done.add(i);
  }
  edges.forEach((_, i) => cycle(i));
  const seen = new Set<string>();
  function releases(i: number, first = -1) {
    if (i < 0 || seen.has(`${i}:${first}`)) return;
    seen.add(`${i}:${first}`);
    requireValue(commits[i] < 2 && (!commits[i] || first < 0 || first === i), '同一路径存在多个释放点');
    edges[i].forEach(j => releases(j, commits[i] ? i : first));
  }
  releases(m.entry ? m.sections.findIndex(s => s.id === m.entry) : 0);
}
