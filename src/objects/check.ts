import {checkPlayerSettings} from './playerSettings';
import {checkMachine} from './stateMachine';
import {checkNpc} from './npcBehavior';
import { authored, objectKey, fxObject, partTimes, captured, type GameObject, type FxObject } from './catalog';
import { hasEnemy, hasAbility, hasClass, hasBrain } from '../core/registry';
import type { ClassKey } from '../core/types';
import {validateSkill} from '../timeline/validate';
import {asMontage} from '../montage/projection';
import type {NotifyClass} from '../montage/model';
import { checkCurve } from './curve';
import {battles,type BattleAsset} from './battleAssets';
import {modelRecords,sourceModel} from './modelCatalog';
import {nativeMotionRecords,compatibleMotion} from '../timeline/assets';
import {enemyLooks} from '../art/actorModels';
import {compileModule} from './particleGraph';
import {emitterModules,evaluateStack} from './emitterStack';
import {activeProject,type ImportedModel} from './project';
import {roomCastById} from '../run/beats/casts';
export function checkObjects(rows: GameObject[], models:ImportedModel[]=activeProject.models??[], motions=activeProject.motions??[],battle:ReadonlyMap<string,BattleAsset>=battles,modelDefs=modelRecords,nativeMotions=nativeMotionRecords,refs:import('../montage/validate').MontageAssets={}) {
  const map = new Map(authored),
    ids = new Set<string>();
  for (const o of rows) {
    if (
      !o ||
      o.version !== 1 ||
      !['unit', 'fx', 'skill'].includes(o.kind) ||
      !/^[a-zA-Z0-9][\w./-]{0,100}$/.test(o.id) ||
      o.id.includes('..') ||
      !o.name?.trim()
    )
      throw Error('对象 ID、名称或版本无效');
    const k = objectKey(o);
    if (ids.has(k)) throw Error('重复对象 ' + k);
    ids.add(k);
    map.set(k, o);
  }
  const num = (n: number, field: string, min = -Infinity) => {
    if (!Number.isFinite(n) || n < min) throw Error(field + ' 数值无效');
  };
  function fx(o: FxObject, path: Set<string>) {
    if (path.has(o.id)) throw Error('特效引用成环 ' + [...path, o.id].join(' → '));
    const next = new Set(path).add(o.id);
    for(const curve of Object.values(o.envelopes??{}))checkCurve(curve);
    const params=new Set<string>();
    for(const p of o.parameters??[]){
      if(!p.id||params.has(p.id)||!p.name.trim()||![p.value,p.min,p.max].every(Number.isFinite)||p.value<p.min||p.value>p.max)throw Error('暴露参数名称、范围或默认值无效');
      params.add(p.id);
    }
    const values=Object.fromEntries((o.parameters??[]).map(p=>[p.id,p.value]));
    for(const p of o.attributes??[]){
      if(!p.id||!p.name.trim()||params.has(p.id)||(p.type==='color'?!/^#[\da-f]{6}$/i.test(String(p.value)):p.type==='boolean'?typeof p.value!=='boolean':!Array.isArray(p.value)||p.value.length!==3||!p.value.every(Number.isFinite)))throw Error('向量、颜色或布尔参数无效');
      params.add(p.id);
    }
    for(const m of o.modules??[])compileModule(m,values);
    num(o.duration, '时长', 0.001);
    num(o.tail, '拖尾', 0);
    num(o.opacity, '透明度', 0);
    num(o.brightness, '亮度', 0);
    if (!/^#[0-9a-f]{6}$/i.test(o.tint) || !o.frames.length || !o.layers.length)
      throw Error('需要主色、变换帧和素材层');
    let last = -1;
    for (const f of o.frames) {
      num(f.t, '关键帧', 0);
      if (f.t < last) throw Error('变换关键帧须按时间排列');
      last = f.t;
      num(f.scale, '缩放', 0);
      for (const v of [...f.position, ...f.rotation]) num(v, '变换');
    }
    for (const l of o.layers) {
      num(l.at, '层起点', 0);
      num(l.duration, '层时长', 0.001);
      num(l.speed, '倍率', 0.001);
      num(l.trim, '裁入', 0);
      if (l.asset === 'particles') {
        const e = l.emitter;
        if (!e || !e.curve.length) throw Error('发射器需要生命周期曲线');
        for(const [key,curve] of Object.entries(e.envelopes??{})){
          checkCurve(curve);
          if(!['alpha','size','speed'].includes(key)||curve[0].x<0||curve.at(-1)!.x>1)
            throw Error('粒子包络时间应为 0 到 1 之间的生命进度');
        }
        if(!Array.isArray(e.velocity)||e.velocity.length!==3||!e.velocity.every(Number.isFinite))
          throw Error('初始速度需要三个有限分量');
        for(const [id,type] of [[l.enabledParameter,'boolean'],[l.velocityParameter,'vector'],[l.colorParameter,'color']])
          if(id&&!o.attributes?.some(a=>a.id===id&&a.type===type))throw Error('粒子绑定参数类型不匹配 '+id);
        for(const id of Object.values(e.modules??{}))if(!o.modules?.some(m=>m.id===id))throw Error('找不到粒子模块');
        for(const id of Object.values(e.bindings??{}))if(!o.parameters?.some(p=>p.id===id))throw Error('发射器引用了未知数值参数 '+id);
        num(e.rate, '发射率', 0);
        num(e.life, '粒子寿命', 0.001);
        num(e.burst, '喷发数量', 0);
        num(e.spread, '扩散', 0);
        num(e.gravity, '重力');
        for(const op of e.stack??[]){
          if(!Object.hasOwn(emitterModules,op.type)||typeof op.enabled!=='boolean'||!Number.isFinite(op.value)||
             (!['lift','gravity'].includes(op.type)&&op.value<0))throw Error('发射器模块或参数无效');
        }
        const compiled=evaluateStack(e);
        if (compiled.burst + compiled.rate * compiled.life > 8192) throw Error('单发射器同时存活粒子超出 8192');
        let t = -1;
        for (const c of e.curve) {
          if (c.t < t || c.t < 0 || c.t > 1 || !/^#[0-9a-f]{6}$/i.test(c.color))
            throw Error('曲线时间或颜色无效');
          t = c.t;
          num(c.size, '粒子大小', 0);
          num(c.alpha, '粒子透明度', 0);
        }
        continue;
      }
      const child = map.get('fx/' + l.asset)??fxObject(l.asset);
      if (child?.kind === 'fx') fx(child, next);
      else if (!(l.asset.replace(/^native:/, '') in captured || l.asset.replace(/^native:/, '') in partTimes))
        throw Error('找不到特效 ' + l.asset);
    }
  }
  for (const o of rows) {
    if (o.kind === 'fx') fx(o, new Set());
    if (o.kind === 'unit') {
      if(o.profession){if(!o.player)throw Error('职业配置需要主控单位');checkPlayerSettings(o.profession,id=>hasAbility(id)||map.has('skill/'+id));}
      if(o.npc){if(o.player)throw Error('主控单位不能配置 NPC 行为树');checkNpc(o.npc,o.abilities);}
      for(const curve of [...Object.values(o.growth??{}),...Object.values(o.contributions??{})])checkCurve(curve);
      const exists = (id: string) => (o.player ? hasClass(id as ClassKey) : hasEnemy(id));
      const source=sourceModel(o.model,modelDefs),imported=models.find(m=>m.id===source);
      if (!exists(o.base) || (!exists(source)&&!imported)) throw Error('找不到单位模板或模型 ' + o.base + ' / ' + o.model);
      if (!o.player && !hasBrain(o.brain)) throw Error('未知 AI ' + o.brain);
      if (o.player && !o.loadout) throw Error('职业需要技能槽');
      for (const id of [...o.abilities, ...Object.values(o.loadout ?? {})])
        if (!hasAbility(id) && !map.has('skill/' + id)) throw Error('未知技能 ' + id);
      for (const [k, v] of Object.entries(o.stats)) num(v, k);
      num(o.radius, '半径', 0.01);
      if(o.lifecycle){
        if(o.player)throw Error('主控单位不能配置敌人生命周期');
        checkMachine(o.lifecycle,'lifecycle',o.abilities);
      }
      if(o.animation)checkMachine(o.animation,'animation',o.abilities);
      for (const id of [...Object.values(o.motions),...o.animation?.states.flatMap(s=>s.motion?[s.motion.id]:[])??[]]) {
        const native = !imported && compatibleMotion(id,o.visual.archetype,enemyLooks.get(source),nativeMotions);
        const embedded = imported?.motions.some(m=>m.id===id);
        const baked = motions.some(m=>sourceModel(m.target,modelDefs)===source&&m.id===id);
        if (!native && !embedded && !baked) throw Error('未知或骨架不兼容的动作 '+id);
      }
    }
    if (o.kind === 'skill') {
      if ((!hasAbility(o.base)&&!roomCastById.has(o.base)) || o.axis.id !== o.id) throw Error('技能模板或轴 ID 无效');
      validateSkill(o.axis, {
        ...refs,
        nativeMotions,
        battle,
        models,
        motions,
        ids: new Set([...map.values()].filter(item=>item.kind==='skill').map(item=>item.id)),
        fx: new Set([...map.values()].filter((x) => x.kind === 'fx').map((x) => x.id)),
      });
    }
  }
}
export function dependencyPack(root: GameObject) {
  const out = new Map<string, GameObject>();
  const templates=new Map<string,BattleAsset>();
  const classes=new Map<string,NotifyClass>();
  function add(o: GameObject) {
    const k = objectKey(o);
    if (out.has(k)) return;
    out.set(k, o);
    const child = (kind: string, id: string) => {
      const v = authored.get(kind + '/' + id);
      if (v) add(v);
    };
    if (o.kind === 'fx') o.layers.forEach((l) => child('fx', l.asset));
    else if (o.kind === 'unit') {
      for(const spec of Object.values(o.profession?.specs??{}))for(const id of [...spec.pool??[],...Object.values(spec.kit??{})])child('skill',id);
      o.abilities.forEach((id) => child('skill', id));
      Object.values(o.loadout ?? {}).forEach((id) => child('skill', id));
      child('unit', o.base);
      child('unit', o.model);
    } else {
      const m=asMontage(o.axis);
      for(const f of m.defaults.flows??[])for(const id of f.steps)child('skill',id);
      function battle(id:string){
        const item=battles.get(id);
        if(!item||templates.has(id))return;
        templates.set(id,item);walk(item.effect);
      }
      const walk = (v: unknown) => {
        if (!v || typeof v !== 'object') return;
        if('battle'in v&&typeof v.battle==='string')battle(v.battle);
        if('action'in v&&v.action==='fx'&&'args'in v&&Array.isArray(v.args)&&typeof v.args[1]==='string')child('fx',v.args[1]);
        if ('impactFx' in v && typeof v.impactFx === 'string') child('fx', v.impactFx);
        if ('enemyId' in v && typeof v.enemyId === 'string') child('unit', v.enemyId);
        Object.values(v).forEach(walk);
      };
      walk(m.triggers);
      for(const n of m.notifies){
        if(n.fx)child('fx',n.fx.asset);
        if(n.class.startsWith('battle.'))battle(n.class.slice(7));
        const cls=activeProject.notifyClasses?.find(c=>c.id===n.class);
        if(cls){classes.set(cls.id,cls);walk(cls);}
        for(const p of n.payload??[])if(p.eventAsset)battle(p.eventAsset.id);else walk(p.effect);
      }
      if (o.axis.source) child('fx', o.axis.source.family + '/' + o.axis.source.key);
      child('skill', o.base);
    }
  }
  add(root);
  const objects=[...out.values()].map(o=>o.kind==='skill'?{...o,axis:asMontage(o.axis)}:o);
  return {version:1,objects,...(classes.size?{notifyClasses:[...classes.values()]}:{}),
    ...(templates.size?{battleAssets:{items:[...templates.values()],removed:[]}}:{})};
}
