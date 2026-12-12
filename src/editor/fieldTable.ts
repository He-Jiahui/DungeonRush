import { nodes, matches, type Node } from '../montage/schema';
import { chooseAsset, command, dialogPage, dropRef, type AssetEntry, type AssetKind, type AssetRef } from '../timeline/contentBrowser';
import { curveEditor } from '../timeline/curveEditor';
import type { CurveKey } from '../objects/curve';
import ids from './fieldIds.json';
import type { FieldSchema } from './fieldSchema';

type Shape = Exclude<Node,string>;
type Row = Record<string,unknown>;
type Setter = (v:unknown)=>void;
type Options = { open?:boolean; locked?:string[]; reference?:AssetKind; };
const names:Record<string,string>={
  id:'标识',name:'名称',key:'键',type:'类型',kind:'种类',class:'通知类',start:'起始',at:'时间',duration:'持续时间',
  length:'总时长',loops:'循环上限',next:'下一片段',rate:'播放速率',timeScale:'时间缩放',tag:'阶段标签',entry:'入口',
  minSeconds:'最短秒数',seconds:'原始秒数',blendIn:'淡入',blendOut:'淡出',from:'源起点',to:'终点',asset:'资源',
  slot:'插槽',slots:'插槽轨道',segments:'动作序列',bones:'骨骼',loop:'循环',muted:'静音',track:'通知轨道',color:'颜色',
  defaults:'资产细节',sections:'蒙太奇片段',tracks:'通知轨道',notifies:'通知',curves:'曲线',keys:'关键帧',variables:'变量',triggers:'触发器',
  payload:'效果列表',params:'实例参数',parameters:'参数',when:'条件',branches:'分支',volume:'判定体',on:'响应事件',section:'所属片段',
  effect:'战斗效果',effects:'效果列表',eventAsset:'事件资产',telegraph:'预警',fx:'特效',look:'表现',shape:'形状',amount:'数值',
  description:'说明',range:'距离',cooldown:'冷却',cost:'消耗',gain:'回复',display:'显示',targeting:'目标方式',flows:'连招图',
  school:'属性',radius:'半径',speed:'速度',affects:'作用对象',power:'强度',enabled:'启用',actions:'动作',events:'事件',conditions:'条件',
  onBegin:'开始',onTick:'每帧',onEnd:'结束',initial:'初值',comment:'注释',source:'来源',version:'版本',transition:'混合模式',
};
const refs:Record<string,AssetKind>={model:'model',ability:'skill',skill:'skill',status:'status',motion:'motion',sound:'sound',battle:'battle',class:'notify',unit:'unit'};
let assets:()=>AssetEntry[]=()=>[];
export function fieldAssets(list:()=>AssetEntry[]){assets=list;}
let copied:unknown;
let focused:HTMLElement|undefined;
const obj=(i:number):Shape=>typeof nodes[i]==='string'?{}:nodes[i] as Shape;
function variants(i:number):number[]{return obj(i).union?.flatMap(variants)??[i];}
function properties(i:number):Shape {
  const s=obj(i);
  if(!s.all)return s;
  const parts=s.all.map(properties);
  return {props:Object.assign({},...parts.map(p=>p.props)),required:parts.flatMap(p=>p.required??[])};
}
const variant=(i:number,v:unknown)=>variants(i).find(j=>matches(j,v))??variants(i)[0];
function label(i:number) {
  const n=nodes[i],p=properties(i);
  if(typeof n==='string')return n;
  if('value'in n)return String(n.value);
  if(p.items!==undefined)return labelForArray(p.items);
  for(const k of ['type','kind','mode','action'])if(p.props?.[k]!==undefined&&'value'in obj(p.props[k]))return String(obj(p.props[k]).value);
  return Object.keys(p.props??{}).slice(0,3).join(' / ')||'对象';
}
function labelForArray(id:number){return String(typeof nodes[id]==='string'?nodes[id]:'对象')+'[]';}
export function initialValue(i:number,depth=0):unknown {
  if(depth>16)return undefined;
  const s=properties(i),make=(id:number)=>initialValue(id,depth+1);
  if('value'in s)return s.value;
  if(s.union)return make(s.union[0]);
  if(s.items!==undefined)return [];
  if(s.tuple)return s.tuple.map(make);
  if(s.props)return Object.fromEntries((s.required??[]).map(k=>[k,make(s.props![k])]));
  return nodes[i]==='number'?0:nodes[i]==='boolean'?false:'';
}
function text(v:unknown):string {
  if(v===undefined)return '未设置';
  if(v===null)return '无';
  if(Array.isArray(v))return `[${v.length}] `+v.slice(0,3).map(text).join(', ');
  if(typeof v==='object') {const r=v as Row;return String(r.name??r.type??r.kind??r.class??r.fn??r.action??r.key??JSON.stringify(v).slice(0,80));}
  return String(v);
}
function edit(i:number,key:string,value:unknown,parent:unknown,save:Setter,reference?:AssetKind){
  const d=dialogPage((names[key]??key)+' · '+key), content=document.createElement('div'),footer=document.createElement('footer'),error=document.createElement('output');
  d.classList.add('field-dialog');error.className='error';
  const choices=variants(i), kind=document.createElement('select'); kind.ariaLabel='值类型';
  for(const j of choices)kind.add(new Option(label(j),String(j)));
  kind.value=String(variant(i,value));
  let draft=structuredClone(value??initialValue(Number(kind.value)));
  if(value===null)draft=null;
  if(choices.length>1)d.append(kind);
  kind.onchange=()=>{draft=initialValue(Number(kind.value));draw();};
  function draw(){
    content.replaceChildren();
    const j=Number(kind.value),shape=properties(j);
    if('value'in shape)return;
    if(shape.props||shape.items!==undefined||shape.tuple){
      content.append(table(j, names[key]??key, draft as Row, parent as Row, v=>{draft=v;draw();},{open:true,reference}));
      if(key==='keys'&&Array.isArray(draft)&&draft.length&&typeof draft[0]?.x==='number'){
        const keys=draft as CurveKey[];
        curveEditor(content,keys,'曲线',{x:[0,Math.max(1,...keys.map(k=>k.x))],y:[Math.min(0,...keys.map(k=>k.y)),Math.max(1,...keys.map(k=>k.y))]},draw);
      }
    }else{
      const input=document.createElement('input'); input.ariaLabel=names[key]??key;
      input.type=nodes[j]==='number'?'number':'text'; input.step='any';input.value=String(draft??'');
      if(['start','at','duration','length','loops','cooldown','blendIn','blendOut','minSeconds','radius'].includes(key))input.min='0';
      if(key==='loops'){input.step='1';input.max='32';}
      input.oninput=()=>{draft=input.type==='number'?input.valueAsNumber:input.value;};
      input.onkeydown=e=>{if(e.key==='Enter')apply();};
      content.append(input);
      if(reference)content.append(command('选择资产',()=>chooseAsset('选择资产',assets().filter(r=>r.kind===reference),r=>{input.value=r.id;draft=r.id;})));
      input.select();
    }
  }
  function apply(){
    if(content.querySelector<HTMLInputElement>('input:invalid')?.reportValidity()===false)return;
    try{if(!matches(i,draft))throw Error('字段类型不匹配');save(draft);d.close();}catch(e){error.textContent=String(e);}
  }
  footer.append(command('取消',()=>d.close()),command('确定',apply)); d.append(content,error,footer);draw();
}

function table(i:number,title:string,data:Row,parent:Row|undefined,commit:Setter,opts:Options){
  const s=properties(variant(i,data)),group=document.createElement('details'),head=document.createElement('summary');
  group.className='field-table';group.open=!!opts.open;head.textContent=title;head.tabIndex=0;
  const bind=(el:HTMLElement,id:number,current:unknown,save:Setter)=>{
    const copy=()=>{copied=structuredClone(current);};
    const paste=()=>{if(matches(id,copied))save(structuredClone(copied));};
    el.onfocus=()=>{focused=el;};
    el.addEventListener('dr-copy',copy);el.addEventListener('dr-paste',paste);
    el.onkeydown=e=>{if(e.ctrlKey&&['KeyC','KeyV'].includes(e.code)){e.preventDefault();e.stopPropagation();(e.code==='KeyC'?copy:paste)();}};
  };
  bind(head,i,data,v=>{
    const copy=v as Row;for(const k of opts.locked??[])copy[k]=data[k];commit(copy);
  });
  const header=document.createElement('div');header.className='field-header';header.innerHTML='<span>名称</span><span>值</span>';
  group.append(head,header);
  const props={...s.props};
  if(s.items!==undefined||s.tuple||s.values!==undefined)for(const k of Object.keys(data))props[k]=s.tuple?.[Number(k)]??s.items??s.values!;
  for(const [key,id] of Object.entries(props)){
    const row=document.createElement('div'), name=document.createElement('span'),raw=document.createElement('span'),value=document.createElement('span');
    row.className='field-row';row.tabIndex=0;row.dataset.fieldKey=key;
    name.textContent=names[key]??key; raw.textContent=key;raw.className='raw-key';
    const v=data[key],original=parent?.[key],locked=opts.locked?.includes(key);
    const ref=refs[key]??(key==='asset'?(i===ids.segment?'motion':'fx'):key==='id'&&data.kind==='battle'?'battle':opts.reference);
    value.textContent=text(v);value.title=value.textContent; row.append(name,raw,value);
    if(parent&&JSON.stringify(v)!==JSON.stringify(original))row.classList.add('overridden');
    group.append(row);
    if(locked)continue;
    function set(next:unknown){
      const nextData=structuredClone(data);
      if(next===undefined){if(Array.isArray(nextData))nextData.splice(Number(key),1);else delete nextData[key];}
      else nextData[key]=next;
      commit(nextData);
    }
    bind(row,id,v,set);
    const open=()=>edit(id,key,v,original,set,ref);
    row.ondblclick=open;row.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();open();}});
    row.oncontextmenu=e=>{
      e.preventDefault();e.stopPropagation();const d=dialogPage(names[key]??key);
      const option=(name:string,fn:()=>void)=>d.append(command(name,()=>{d.close();fn();}));
      option('编辑',open);option('复制',()=>row.dispatchEvent(new Event('dr-copy')));option('粘贴',()=>row.dispatchEvent(new Event('dr-paste')));
      if(parent)option('重置为默认',()=>set(structuredClone(original)));
      if(!s.tuple&&!s.required?.includes(key))option('移除',()=>set(undefined));
      if(Array.isArray(data)&&!s.tuple)for(const delta of [-1,1]){
        const at=Number(key)+delta;if(at>=0&&at<data.length)option(delta<0?'上移':'下移',()=>{const copy=data.slice();copy.splice(at,0,...copy.splice(Number(key),1));commit(copy);});
      }
    };
    if(ref&&matches(id,'')){
      row.dataset.dropKind=ref;
      row.addEventListener('dr-drag-probe',e=>{if((e as CustomEvent<AssetRef>).detail.kind===ref)e.preventDefault();});
      row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();const r=dropRef(e);if(r?.kind===ref)set(r.id);};
    }
  }
  if(s.items!==undefined)group.append(command('添加项',()=>edit(s.items!,title,undefined,undefined,v=>commit([...(data as unknown as unknown[]),v]),opts.reference)));
  if(s.values!==undefined)group.append(command('添加字段',()=>{
    const d=dialogPage('添加字段'),key=document.createElement('input'); key.ariaLabel='字段名';
    d.append(key,command('确定',()=>{const k=key.value.trim();if(!k||k in data)return;d.close();edit(s.values!,k,undefined,undefined,v=>commit({...data,[k]:v}));}));
  }));
  return group;
}
export function fieldTable<K extends keyof FieldSchema>(root:K,title:string,data:FieldSchema[K],parent:FieldSchema[K]|undefined,commit:(value:FieldSchema[K])=>void,options:Options={}){
  return table(ids[root],title,data as unknown as Row,parent as unknown as Row,v=>commit(v as FieldSchema[K]),options);
}
export function fieldCommand(event:string){if(focused?.isConnected)focused.dispatchEvent(new Event(event));}
