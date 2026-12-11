import {equipmentTemplates,installEquipment,ITEM_BASES,gradedItem,type EquipmentTemplate,type ItemBase} from '../data/items';
import {SLOT_WEIGHT,GRADE_ORDER,type Grade} from '../data/gear/budget';
import {PRIMARY,SECONDARY,ADVANCED,type AttrKey} from '../data/gear/attributes';
import {SETS,SPECIALS} from '../data/gear/powers';
import {command} from '../timeline/contentBrowser';
import {rollLoot} from '../meta/gear';
import {newProfile} from '../meta/profile';
import {makeRng} from '../core/math';
import {slotLabel,statLabel} from '../ui/format';
import {iconArt} from '../ui/iconArt';
import {askValues} from './workbench';
export function gearPage(host:HTMLElement,base:ItemBase,changed:()=>void,open:(id:string)=>void){
  const t:EquipmentTemplate=structuredClone(equipmentTemplates.get(base.id)??{...base,drop:{source:'any',minDepth:1,maxDepth:50,weight:1}});
  host.innerHTML='<aside><h2>装备模板</h2></aside><section><h2>属性与掉落</h2></section><aside><h2>试算</h2></aside>';
  const [meta,form,sim]=host.children as unknown as [HTMLElement,HTMLElement,HTMLElement];
  meta.append(iconArt('item.'+t.id,t.icon));
  const commit=()=>{installEquipment(structuredClone(t));changed();preview();};
  function field(root:HTMLElement,label:string,input:HTMLElement){const row=document.createElement('label');row.style.display='grid';row.textContent=label;row.append(input);root.append(row);}
  function text(label:string,val:string,set:(v:string)=>void){const n=document.createElement('input');n.value=val;n.onchange=()=>{if(n.value.trim()){set(n.value.trim());commit();}};field(meta,label,n);}
  function number(root:HTMLElement,label:string,v:number,min:number,max:number,set:(v:number)=>void){const n=document.createElement('input');n.type='number';n.value=String(v);n.min=String(min);n.max=String(max);n.onchange=()=>{if(n.checkValidity()&&Number.isFinite(n.valueAsNumber)){set(n.valueAsNumber);commit();}};field(root,label,n);}
  function select(root:HTMLElement,label:string,items:[string,string][],val:string,select:(v:string)=>void){const s=document.createElement('select');items.forEach(([v,name])=>s.add(new Option(name,v)));s.value=val;s.onchange=()=>{select(s.value);commit();};field(root,label,s);}
  const attrs=Object.keys({...PRIMARY,...SECONDARY,...ADVANCED}) as AttrKey[];
  text('名称',t.name,v=>t.name=v);text('图标',t.icon,v=>t.icon=v);
  select(meta,'部位',Object.keys(SLOT_WEIGHT).map(v=>[v,slotLabel(v as ItemBase['slot'])]),t.slot,v=>t.slot=v as ItemBase['slot']);
  select(meta,'穿戴定位',[['','通用'],['tank','坦克'],['dps','输出'],['healer','治疗']],t.role??'',v=>t.role=v as ItemBase['role']||undefined);
  select(form,'掉落品质',[['','随掉落'],...GRADE_ORDER.map(v=>[v,v] as [string,string])],t.grade??'',v=>t.grade=v as Grade||undefined);
  select(form,'掉落来源',[['any','全部'],['0','普通'],['2','精英奖励'],['4','首领奖励']],t.drop.source,v=>t.drop.source=v as EquipmentTemplate['drop']['source']);
  number(form,'起始层',t.drop.minDepth,1,50,v=>t.drop.minDepth=v);number(form,'结束层',t.drop.maxDepth,1,50,v=>t.drop.maxDepth=v);
  number(form,'同部位抽取权重',t.drop.weight,0,100000,v=>t.drop.weight=v);
  for(let i=0;i<Math.min(7,(t.lines?.length??0)+1);i++)select(form,`词条 ${i+1}`,[['','沿用随机词条'],...attrs.map(v=>[v,statLabel(v)] as [string,string])],t.lines?.[i]??'',v=>{
    const lines=t.lines??=[];if(v)lines[i]=v as AttrKey;else lines.splice(i,1);installEquipment(t);gearPage(host,t,changed,open);
  });
  select(form,'绿色套装',[['','按职业匹配'],...SETS.map(s=>[s.id,s.name] as [string,string])],t.setId??'',v=>t.setId=v||undefined);
  select(form,'特殊效果',[['','按品质抽取'],...SPECIALS.map(s=>[s.id,s.name] as [string,string])],t.specialId??'',v=>t.specialId=v||undefined);
  let level=20,upgrade=0,depth=6;const output=document.createElement('output'),drops=document.createElement('p');
  const preview=()=>{const item=gradedItem('preview',t,t.grade??'blue',level,(t.lines?.length?t.lines:['maxHp' as const]).map(attr=>({attr,q:1})),upgrade);
    output.textContent=item.stats.map(s=>`${statLabel(s.stat)} +${(s.add??0).toFixed(2)}`).join('　');};
  number(sim,'物品等级',level,1,200,v=>level=v);number(sim,'强化次数',upgrade,0,10,v=>upgrade=v);number(sim,'试投层数',depth,1,50,v=>depth=v);
  sim.append(output,command('试投 100 件',()=>{const profile=newProfile(),rng=makeRng(14339),cls=t.role==='healer'?'healer':t.role==='dps'?'dps':'tank';const rolled=rollLoot(profile,rng,{cls,depth,count:100,luck:0,guaranteeRare:false,sources:Array(100).fill(Number(t.drop.source)||0)});drops.textContent=`${rolled.length} 件掉落 · 本模板 ${rolled.filter(v=>v.baseId===t.id).length} 件`; }),drops);
  meta.append(command('克隆装备',()=>askValues('克隆装备',[['名称',t.name+' 副本']],([name])=>{const o=structuredClone(t);o.id='gear.'+Date.now().toString(36);o.name=name;installEquipment(o);changed();open(o.id);})));
  preview();
}
