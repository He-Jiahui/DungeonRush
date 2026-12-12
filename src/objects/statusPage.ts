import {allAbilities,allStatuses,hasAbility,hasStatusDef} from '../core/registry';
import type {StatKey} from '../core/types';
import {statLabel} from '../ui/format';
import {statusName} from '../ui/content';
import {curveEditor} from '../timeline/curveEditor';
import {command} from '../timeline/contentBrowser';
import {assetReference} from '../timeline/assetReference';
import {checkStatusAssets,constantMagnitude,modifierStats,type StatusAsset,type StatusModifier} from './statusAsset';
import {readStatusAsset,storeStatusAsset} from './statusLibrary';
import {fieldTable} from '../editor/fieldTable';
import {statusParent} from './statusLibrary';

type OptionList=readonly (readonly [string,string])[];
const stats:OptionList=modifierStats.map(k=>[k,statLabel(k)]);
const history=new Map<string,{undo:StatusAsset[];redo:StatusAsset[]}>();
export function statusPage(host:HTMLElement,id:string,onChange:(name:string)=>void){
  const stack=history.get(id)??{undo:[],redo:[]};history.set(id,stack);
  function draw(){
    const original=readStatusAsset(id),draft=structuredClone(original);
    host.innerHTML='<section class="status-workspace"><header><h2></h2><div></div></header><div class="status-columns"><aside><h3>效果属性</h3></aside><section><h3>修改器</h3></section></div><output role="status"></output></section>';
    const root=host.querySelector('.status-workspace')!, props=root.querySelector('aside')!, modules=root.querySelector<HTMLElement>('.status-columns > section')!,tools=root.querySelector('header div')!;
    root.querySelector('h2')!.textContent=draft.name;
    const commit=()=>{try{checkStatusAssets([draft],hasStatusDef,hasAbility);storeStatusAsset(draft);stack.undo.push(original);if(stack.undo.length>60)stack.undo.shift();stack.redo.length=0;onChange(draft.name);draw();}catch(error){root.querySelector('output')!.textContent=String(error);}};
    function move(redo:boolean){const from=redo?stack.redo:stack.undo,to=redo?stack.undo:stack.redo;const next=from.pop();if(next){to.push(original);storeStatusAsset(next);onChange(next.name);draw();}}
    const undo=command('撤销',()=>move(false)),redo=command('重做',()=>move(true));undo.disabled=!stack.undo.length;redo.disabled=!stack.redo.length;tools.append(undo,redo);
    undo.id='statusUndo';redo.id='statusRedo';
    props.append(fieldTable('status','状态字段',draft,statusParent(draft.base??id),v=>{for(const k of Object.keys(draft))Reflect.deleteProperty(draft,k);Object.assign(draft,v);commit();},{locked:['id']}));
    function row(parent:HTMLElement,label:string,input:HTMLElement){const line=document.createElement('label');line.append(label,input);input.ariaLabel=label;parent.append(line);}
    function choose(parent:HTMLElement,label:string,choices:OptionList,value:string,set:(v:string)=>void){const select=document.createElement('select');for(const [v,n] of choices)select.add(new Option(n,v));select.value=value;select.onchange=()=>{set(select.value);commit();};row(parent,label,select);}
    function number(parent:HTMLElement,label:string,value:number,set:(v:number)=>void,min=-Infinity,step='any'){const n=document.createElement('input');n.type='number';n.step=step;if(Number.isFinite(min))n.min=String(min);n.value=String(value);n.onchange=()=>{if(n.checkValidity()&&Number.isFinite(n.valueAsNumber)){set(n.valueAsNumber);commit();}};row(parent,label,n);}
    function check(parent:HTMLElement,label:string,value:boolean,set:(v:boolean)=>void){const input=document.createElement('input');input.type='checkbox';input.checked=value;input.onchange=()=>{set(input.checked);commit();};row(parent,label,input);}
    for(const [key,label] of [['name','名称'],['description','说明']] as const){const input=document.createElement('input');input.value=draft[key];input.onchange=()=>{draft[key]=input.value.trim();commit();};row(props,label,input);}
    choose(props,'分类',[['buff','正面效果'],['debuff','负面效果']],draft.kind,v=>draft.kind=v as StatusAsset['kind']);
    check(props,'光环',!!draft.aura,v=>draft.aura=v);
    if(draft.aura){number(props,'光环半径（米）',draft.auraRadius??5,v=>draft.auraRadius=v,0);choose(props,'光环影响其他单位',[['allies','附近友军'],['enemies','附近敌军']],draft.auraTeam??'allies',v=>draft.auraTeam=v as StatusAsset['auraTeam']);}
    check(props,'永久持续',draft.duration===null,v=>draft.duration=v?null:5);
    if(draft.duration!==null)number(props,'持续秒数',draft.duration,v=>draft.duration=v,0);
    number(props,'叠层上限',draft.maxStacks??1,v=>draft.maxStacks=v,1,'1');
    choose(props,'重复施加',[['replace','刷新持续时间'],['keep','保留剩余时间'],['extend','仅接受更长持续时间']],draft.refresh??'replace',v=>draft.refresh=v as StatusAsset['refresh']);
    check(props,'再次施加时重置周期间隔',!!draft.tickRefresh,v=>draft.tickRefresh=v);
    function card(title:string,remove:()=>void){const box=document.createElement('article'),head=document.createElement('header'),h=document.createElement('h4');h.textContent=title;head.append(h,command('移除',()=>{remove();commit();}));box.append(head);modules.append(box);return box;}
    for(const [i,m] of (draft.mods??[]).entries()){
      const box=card('每层属性 · '+statLabel(m.stat),()=>draft.mods!.splice(i,1));choose(box,'属性',stats,m.stat,v=>m.stat=v as StatKey);
      if(m.add!==undefined)number(box,'每层加值',m.add,v=>m.add=v);if(m.mul!==undefined)number(box,'每层乘数',m.mul,v=>m.mul=v);
    }
    for(const key of ['dot','hot'] as const){const tick=draft[key];if(!tick)continue;const box=card(key==='dot'?'持续伤害':'持续治疗',()=>delete draft[key]);number(box,'间隔（秒）',tick.interval,v=>tick.interval=v,1/60);
      for(const [field,label] of [['base','固定量'],['power','施加者威力系数'],['targetMaxHpPct','目标生命上限系数'],['basePower','基础威力系数'],['casterMaxHpPct','施加者生命上限系数'],['targetMissingHpPct','已损生命系数']] as const)number(box,label,tick.amount[field]??0,v=>tick.amount[field]=v);
    }
    const ops=draft.authoredModifiers??=[];
    for(const [i,op] of ops.entries()){
      const box=card(op.mode==='continuous'?'持续修改':'间歇触发',()=>ops.splice(i,1));
      if(op.mode==='continuous'){
        choose(box,'目标属性',stats,op.stat,v=>op.stat=v as StatKey);
        choose(box,'运算',[['add','加算'],['multiply','乘算'],['divide','除算'],['override','覆盖最终值']],op.operation,v=>op.operation=v as typeof op.operation);
      }else{
        number(box,'间隔（秒）',op.interval,v=>op.interval=v,1/60);
        choose(box,'效果',[['damage','伤害'],['heal','治疗'],['resource','修改资源'],['skill','触发技能释放效果'],['status','施加状态']],op.action,v=>{op.action=v as typeof op.action;if(v==='skill')op.skill??=allAbilities()[0]?.id;if(v==='status')op.status??=id;});
        choose(box,'目标',[['holder','持有者'],['allies','附近其他友军'],['enemies','附近敌军']],op.target,v=>op.target=v as typeof op.target);
        if(op.target!=='holder')number(box,'作用半径（米）',op.radius,v=>op.radius=v,0);
        if(op.action==='skill'||op.action==='status'){
          const kind=op.action;assetReference(box,{label:kind==='skill'?'触发技能':'施加状态',kind,id:op[kind]??'',choices:kind==='skill'?allAbilities().map(a=>[a.id,a.name]):allStatuses().map(a=>[a.id,statusName(a.id)]),compact:true,replace:v=>{op[kind]=v;commit();}});
        }
      }
      if(op.mode==='periodic'&&op.action==='status')continue;
      const m=op.amount;number(box,'基础值',m.flat,v=>m.flat=v);choose(box,'引用持有者基础属性',stats,m.stat,v=>m.stat=v as StatKey);number(box,'属性系数',m.coefficient,v=>m.coefficient=v);number(box,'每额外一层加值',m.perStack,v=>m.perStack=v);number(box,'每剩余一秒加值',m.perSecond,v=>m.perSecond=v);
      curveEditor(box,m.levelCurve,'等级倍率',{x:[1,60],y:[0,Math.max(3,...m.levelCurve.map(k=>k.y))]},commit);
    }
    function add(op:StatusModifier){ops.push(op);commit();}
    modules.append(command('＋ 持续修改器',()=>add({mode:'continuous',stat:'power',operation:'add',amount:constantMagnitude(5)})),command('＋ 间歇修改器',()=>add({mode:'periodic',interval:1,action:'damage',target:'holder',radius:5,amount:constantMagnitude(5)})));
  }
  draw();
}
