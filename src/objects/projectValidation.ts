import {checkGameplayLinks} from './gameplayLinks';
import {checkGameplay} from './gameplayData';
import {validateWorldContent} from './worldContent';
import nativeRows from '../data/skill-axes';
import { hasEnemy,hasClass,hasAbility,hasStatusDef } from '../core/registry';
import {checkStatusAssets} from './statusAsset';
import type {ClassKey} from '../core/types';
import {sourceModel} from './modelCatalog';
import {validateNativeMotion} from '../timeline/assets';
import { validateAxis,validateSkill } from '../timeline/validate';
import {storedSkill,asMontage,axisProjection} from '../montage/projection';
import {classCatalog} from '../montage/logic/classes';
import {validateClass} from '../montage/validate';
import { checkObjects } from './check';
import type { ProjectConfig } from './project';
import { embeddedClipIndex } from './project';
import { accents,captured,partTimes } from './catalog';
import { CLASS_ROLE } from '../core/types';
import { isAttribute } from '../data/gear/attributes';
import { GRADE_ORDER,SLOT_WEIGHT } from '../data/gear/budget';
import {SETS,SPECIALS} from '../data/gear/powers';
import {motionSamples} from './motionData';
import {battleCatalog,intrinsicBattle} from './battleAssets';
import {equipmentCatalog} from '../data/items';
import {checkEquipmentReplacements} from '../data/gear/replacements';

export function validateProject(config: ProjectConfig) {
  if (!config || config.version !== 1 || !Array.isArray(config.axes) || !Array.isArray(config.objects))
    throw Error('项目格式无效');
  checkGameplay(config.gameplay);
  checkGameplayLinks(config);
  const ids = new Set(nativeRows.map((a) => a.id));
  const gearIds=new Set<string>();
  for(const s of config.gearPowers?.sets??[])if(!SETS.some(b=>b.id===s.id)||!isAttribute(s.bonus2.attune.extra.attr)||![s.bonus2.attune.extra.value,s.bonus2.attune.attunement,s.bonus6.crown.icd??0].every(Number.isFinite))throw Error('套装奖励无效');
  for(const s of config.gearPowers?.specials??[])if(!SPECIALS.some(b=>b.id===s.id)||!s.name?.trim()||![s.magnitude.base,s.icd??0,s.trigger?.chance??1].every(Number.isFinite))throw Error('装备特效无效');
  for(const t of config.equipment??[]){
    const d=t.drop;
    if(!t.id||gearIds.has(t.id)||!t.name?.trim()||!Object.hasOwn(SLOT_WEIGHT,t.slot)||!d||
      ![d.minDepth,d.maxDepth,d.weight].every(Number.isFinite)||d.minDepth<1||d.maxDepth<d.minDepth||d.weight<0||
      !['any','0','2','4'].includes(d.source)||(t.grade&&!GRADE_ORDER.includes(t.grade))||t.lines?.some(a=>!isAttribute(a)))throw Error('装备模板或掉落条件无效 '+t.id);
    gearIds.add(t.id);
  }
  const extraIds=new Set(config.objects.filter(o=>o?.kind==='skill').map(o=>o.id));
  if(config.worldContent)validateWorldContent(config.worldContent,id=>hasEnemy(id)||config.objects.some(o=>o.kind==='unit'&&!o.player&&o.id===id),id=>hasStatusDef(id)||!!config.statuses?.some(s=>s.id===id));
  checkStatusAssets(config.statuses??[],hasStatusDef,id=>hasAbility(id)||extraIds.has(id));
  const unitObjects=new Map(config.objects.flatMap(o=>o.kind==='unit'?[[o.id,o] as const]:[]));
  const unitFamily=(id:string)=>{
    const base=unitObjects.get(id)?.base??id;
    return hasClass(base as ClassKey)?CLASS_ROLE[base as ClassKey]:hasEnemy(base)?'enemy':undefined;
  };
  const redirects=config.replacements??[];
  const roomSkill=(id:string)=>(config.objects.find(o=>o.kind==='skill'&&o.id===id) as import('./catalog').SkillObject|undefined)?.base.startsWith('beat.')??id.startsWith('beat.');
  const retiredRefs=new Set(redirects.map(r=>r.from.kind+'/'+r.from.id));
  if(retiredRefs.size!==redirects.length)throw Error('重复的资产替换记录');
  const nativeFx=(id:string)=>[accents,captured,partTimes].some(table=>Object.hasOwn(table,id));
  for(const {from,to} of redirects){
    if(from.kind!==to.kind||retiredRefs.has(to.kind+'/'+to.id))throw Error('资产替换循环或类型不匹配');
    const valid=from.kind==='skill'?ids.has(from.id)&&(ids.has(to.id)||extraIds.has(to.id))&&roomSkill(from.id)===roomSkill(to.id):
      from.kind==='unit'?!!unitFamily(from.id)&&unitFamily(from.id)===unitFamily(to.id):
      from.kind==='fx'&&nativeFx(from.id)&&(nativeFx(to.id)||config.objects.some(o=>o.kind==='fx'&&o.id===to.id));
    if(!valid)throw Error('替代资产不存在或不兼容 '+from.id+' → '+to.id);
  }
  const retired=checkEquipmentReplacements(config.equipmentReplacements??[],equipmentCatalog(config.equipment??[]));
  for(const id of retired.keys())if(gearIds.has(id))throw Error('装备同时出现在当前模板和删除记录中 '+id);
  const fx = new Set(config.objects.filter((o) => o?.kind === 'fx').map((o) => o.id));
  const library=config.battleAssets??{items:[],removed:[]};
  if(!Array.isArray(library.items)||!Array.isArray(library.removed)||library.removed.some(id=>!intrinsicBattle(id))||new Set(library.removed).size!==library.removed.length)throw Error('战斗事件目录无效');
  const battle=battleCatalog(library);
  const nativeMotions=new Map((config.motionAssets??[]).map(record=>[record.id,record]));
  if(nativeMotions.size!==(config.motionAssets??[]).length)throw Error('重复的原生动作资产');
  for(const record of nativeMotions.values())validateNativeMotion(record);
  const classes=classCatalog(config.notifyClasses??[],battle);
  if(classes.size!==battle.size+(config.notifyClasses?.length??0))throw Error('重复通知类');
  const docs=new Map([...config.axes,...config.objects.flatMap(o=>o.kind==='skill'?[o.axis]:[])].map(a=>[a.id,a]));
  const refs={classes,status:(id:string)=>hasStatusDef(id)||!!config.statuses?.some(s=>s.id===id),
    skill:(id:string)=>docs.has(id)||hasAbility(id),section:(id:string,key:string)=>!!docs.has(id)&&asMontage(docs.get(id)!).sections.some(s=>s.id===key)};
  const known={...refs,ids:extraIds,fx,models:config.models,motions:config.motions??[],battle,nativeMotions};
  for(const cls of config.notifyClasses??[])validateClass(cls,known);
  const eventIds=new Set<string>();
  for(const item of library.items){
    if(!item?.name?.trim()||!item.id||eventIds.has(item.id)||library.removed.includes(item.id))throw Error('战斗事件名称或标识无效');
    eventIds.add(item.id);
    validateAxis({...axisProjection(nativeRows[0]),events:[{key:item.id,phase:'release',at:0,effect:item.effect}],clips:[],tracks:undefined,windows:undefined,flows:[]},known);
  }
  for (const axis of config.axes) {
    if (!ids.delete(axis?.id)) throw Error('重复或未知的基础技能 ' + axis?.id);
    try {
      validateSkill(axis,known);
    } catch (e) {
      throw Error(axis.id + ' · ' + (e as Error).message);
    }
  }
  if (ids.size) throw Error('项目缺少基础技能 ' + ids.values().next().value);
  const objects = config.objects;
  const units = new Set(objects.filter((o) => o.kind === 'unit' && !o.player).map((o) => o.id));
  function references(value: unknown) {
    if (!value || typeof value !== 'object') return;
    if (
      'enemyId' in value &&
      typeof value.enemyId === 'string' &&
      !hasEnemy(value.enemyId) &&
      !units.has(value.enemyId)
    )
      throw Error('未知召唤单位 ' + value.enemyId);
    for (const v of Object.values(value)) references(v);
  }
  for (const o of objects) {
    if (
      o.kind === 'unit' &&
      (!o.visual ||
        !['humanoid', 'beast', 'floater', 'golem', 'serpent', 'swarm'].includes(o.visual.archetype) ||
        !Number.isFinite(o.visual.primary) ||
        !Number.isFinite(o.visual.secondary))
    )
      throw Error('单位外观无效 ' + o.id);
  }
  const hashes=new Set<string>();
  for(const m of config.models??[]){
    if(!/^[0-9a-f]{64}$/.test(m.hash)||m.id!=='glb.'+m.hash||!m.name||hashes.has(m.hash)||
      !Array.isArray(m.motions)||new Set(m.motions.map(v=>v.id)).size!==m.motions.length||
      m.motions.some(v=>embeddedClipIndex(m.id,v.id)<0||!v.name?.trim()||!Number.isFinite(v.duration)||v.duration<0))throw Error('模型资源信息无效');
    hashes.add(m.hash);
  }
  const motionIds=new Set<string>();
  for(const m of config.motions??[]){
    if(!m.id.startsWith('rt.')||motionIds.has(m.id)||!m.name?.trim()||!m.target||!m.source)throw Error('重定向动作标识无效');
    motionIds.add(m.id);motionSamples(m);
  }
  const modelDefs=new Map((config.modelAssets??[]).map(m=>[m.id,m]));
  if(modelDefs.size!==(config.modelAssets?.length??0))throw Error('模型资产标识重复');
  function existsModel(id:string){return hasClass(id as ClassKey)||hasEnemy(id)||config.models?.some(m=>m.id===id);}
  for(const record of modelDefs.values()){
    if(!record.name.trim()||!record.id||record.source&&record.source.kind!=='model')throw Error('模型资产信息无效');
    if((!record.removed||record.source)&&!existsModel(sourceModel(record.id,modelDefs)))throw Error('模型源不存在 '+record.name);
  }
  for(const m of config.motions??[])if(!existsModel(sourceModel(m.target,modelDefs)))throw Error('重定向动作目标模型不存在 '+m.name);
  checkObjects(objects,config.models??[],config.motions??[],battle,modelDefs,nativeMotions,refs);
  for (const a of [...config.axes, ...objects.flatMap((o) => (o.kind === 'skill' ? [o.axis] : []))])
    {const data=storedSkill(a);references(data.version===2?data.notifies:data.events);}
  for(const item of library.items)references(item.effect);
}
