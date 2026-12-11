import {dialogPage,command,chooseAsset,dropRef} from '../timeline/contentBrowser';
import {curveEditor} from '../timeline/curveEditor';
import {sampleCurve} from './curve';
import type {UnitObject} from './catalog';
import {defaultStats,applyStatMods} from '../core/stats';
import type {StatKey} from '../core/types';
import {statLabel} from '../ui/format';
import {HP_PER_LEVEL,POWER_PER_LEVEL,LEVEL_CAP} from '../meta/progression';
import {ITEM_BASES,gradedItem,type ItemBase} from '../data/items';
import {mainPool} from '../data/gear/lines';
import {gearConversions} from '../data/gear/conversions';
import {getClass} from '../core/registry';
import type {ClassKey} from '../core/types';
const tips:Partial<Record<StatKey,string>>={maxHp:'生命上限，单位为点。生命降至零时倒地或死亡。',power:'威力点数，乘以技能系数参与伤害和治疗。',armor:'减伤比例，0.2 表示减少 20% 伤害。',haste:'施法与冷却速度，0.2 表示加快 20%。',crit:'暴击概率，0.1 表示 10%。',moveSpeed:'移动速度，单位为米／秒。',maxResource:'施法资源上限，单位为点。',resourceRegen:'每秒回复的资源点数。',poise:'失衡阈值，零表示不触发失衡。'};
export function unitStatsPage(u:UnitObject,changed:()=>void){
  const d=dialogPage(`${u.name} · 属性与成长`);d.classList.add('stat-workspace');
  const stat=document.createElement('select'),mode=document.createElement('select'),base=document.createElement('input'),slider=document.createElement('input'),result=document.createElement('output'),plot=document.createElement('section');
  const all=defaultStats(u.stats);for(const id of Object.keys(all) as StatKey[])stat.add(new Option(statLabel(id),id));stat.value='maxHp';
  mode.add(new Option('属性成长倍率','growth'));if(u.player){mode.add(new Option('装备贡献倍率','gear'));mode.add(new Option('天赋贡献倍率','talent'));}
  const limit=u.player?LEVEL_CAP:50; slider.type='range';slider.min='1';slider.max=String(limit);slider.value='1';base.type='number';base.step='any';
  let item:ItemBase|undefined;
  function label(text:string,c:HTMLElement){const l=document.createElement('label');l.append(text,c);d.append(l);}
  label('属性',stat);label('基础值',base);label('曲线',mode);label(u.player?'预览等级':'预览层数',slider);
  if(u.player){
    const role=getClass(u.base as ClassKey).role,choices=ITEM_BASES.filter(b=>!b.role||b.role===role);
    const pick=command('试穿装备',()=>chooseAsset('试穿装备',choices.map(b=>({kind:'gear',id:b.id,name:b.name})),r=>wear(r.id)));
    function wear(id:string){item=choices.find(b=>b.id===id);pick.textContent=item?.name??'试穿装备';read();}
    pick.ondragover=e=>e.preventDefault();pick.ondrop=e=>{e.preventDefault();const r=dropRef(e);if(r?.kind==='gear')wear(r.id);};d.append(pick);
  }
  d.append(result,plot);
  function read(){
    const key=stat.value as StatKey,level=Number(slider.value),baseStats=defaultStats(u.stats);
    if(u.player){baseStats.maxHp=Math.round(baseStats.maxHp*(1+HP_PER_LEVEL*(level-1)));baseStats.power=Math.round(baseStats.power*(1+POWER_PER_LEVEL*(level-1))*10)/10;}
    const curve=u.growth?.[key];const grown=(baseStats[key]??0)*(curve?sampleCurve(curve,level):1);
    baseStats[key]=grown;
    const gear=item?gradedItem('preview',item,'blue',level,[{attr:mainPool(item.slot,item.role??getClass(u.base as ClassKey).role,'blue')[0],q:1}]):undefined;
    const scale=u.contributions?.gear?sampleCurve(u.contributions.gear,level):1;
    const final=applyStatMods(baseStats,gearConversions((gear?.stats??[]).map(m=>({...m,add:(m.add??0)*scale}))))[key]??0;
    result.textContent=`${u.player?'等级':'层数'} ${level}　 基础 ${all[key]??0}　 成长后 ${+grown.toFixed(2)}　 试穿后 ${+final.toFixed(2)}`;
  }
  function draw(){
    const key=stat.value as StatKey,source=mode.value as 'growth'|'gear'|'talent';base.value=String(u.stats[key]??all[key]??0);
    base.title=tips[key]??`${statLabel(key)}，参与单位的实战属性计算。`;plot.replaceChildren();const note=document.createElement('p');note.textContent=base.title;plot.append(note);
    const keys=(source==='growth'?u.growth?.[key]:u.contributions?.[source])??[{x:1,y:1},{x:limit,y:1}];
    curveEditor(plot,keys,mode.selectedOptions[0].text,{x:[1,limit],y:[0,Math.max(3,...keys.map(k=>k.y))]},()=>{
      if(source==='growth')(u.growth??={})[key]=keys;else (u.contributions??={})[source]=keys;changed();read();
    });read();
  }
  slider.oninput=read;stat.onchange=mode.onchange=draw;base.onchange=()=>{if(Number.isFinite(base.valueAsNumber)){u.stats[stat.value as StatKey]=base.valueAsNumber;changed();read();}};draw();
}
