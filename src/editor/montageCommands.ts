import {defaultWindow,nativeClasses,type SkillMontage,type Notify,type NativeClass} from '../montage/model';
import {hitWindow} from '../montage/showcases';
import type {VolumePrimitive} from '../core/hitVolume';
import {battles} from '../objects/battleAssets';
import {classCatalog} from '../montage/logic/classes';
import {chooseAsset,command,dialogPage,type AssetEntry,type AssetRef} from '../timeline/contentBrowser';
import {trackDialog} from '../timeline/trackDialog';
import {frame,items,removeSection} from './montageEdits';

export type Operation=(m:SkillMontage)=>void;
export interface Studio {
  value:SkillMontage;parent?:SkillMontage;selected:string;multi:Set<string>;frame:number;end:number;
  edit:(op:Operation,selected?:string)=>void;select:(key:string,extend?:boolean)=>void;
  seek:(f:number)=>void;preview:(section?:string,all?:boolean)=>void;
  entries:()=>AssetEntry[]; open:(r:AssetRef)=>void; error:(e:unknown)=>void;
}
export const id=()=>crypto.randomUUID();
export function track(h:Studio){
  trackDialog({id:id(),name:'战斗事件',kind:'battle'},true,({kind,...t})=>h.edit(m=>{
    if(kind==='motion')m.slots.push({...t,slot:'full',segments:[]});else m.tracks.push(t);
  },'lane:'+t.id));
}
function form(title:string){
  const d=dialogPage(title),f=document.createElement('form');d.classList.add('cue-form');d.append(f);
  function field(label:string,v:string|number,entries?:string[][]){
    const l=document.createElement('label'),control=document.createElement(entries?'select':'input');
    if(control instanceof HTMLSelectElement)for(const [key,name] of entries!)control.add(new Option(name,key));
    else if(typeof v==='number'){control.type='number';control.min='0';control.step='1';}
    control.value=String(v);control.required=true;control.ariaLabel=label;l.append(label,control);f.append(l);return control;
  }
  function finish(apply:()=>void){
    const ok=document.createElement('button'),out=document.createElement('output');ok.textContent='确定';ok.className='primary';
    f.append(out,ok);f.onsubmit=e=>{e.preventDefault();try{apply();d.close();}catch(e){out.textContent=String(e);}};
    f.querySelector('input')?.select();
  }
  return {field,finish};
}
export function addSection(h:Studio,at=h.frame){
  const {field,finish}=form('新建片段'),name=field('片段名','片段 '+(h.value.sections.length+1)),start=field('起始帧',at);
  finish(()=>{
    const t=Number(start.value)/60,key=id();
    if(!t||t>=h.value.length||h.value.sections.some(s=>s.start===t))throw Error('起始帧必须位于片段内部');
    h.edit(m=>{m.sections.push({name:name.value,id:key,start:t});m.sections.sort((a,b)=>a.start-b.start);},'section:'+key);
  });
}
export function addCue(h:Studio,track:string,cls:string,f=h.frame,state=false){
  const source=h.value.notifies.filter(n=>n.class==='HitWindow').map(n=>[n.key,n.key]);
  const sections=h.value.sections.map(s=>[s.id,s.name]);
  const {field,finish}=form((nativeClasses[cls as NativeClass]?.[0]??cls)+' · '+cls);
  const key=field('通知标识',cls+'-'+(h.value.notifies.length+1)),start=field('开始帧',f);
  const dur=state&&field('持续帧',6);
  const shape=cls==='HitWindow'&&field('形状','cylinder',[['cylinder','圆柱'],['sphere','球'],['box','盒'],['sector','扇形']]);
  const by=cls==='CancelWindow'&&field('取消方式','link',[['link','连段'],['dodge','闪避']]);
  const hit=cls==='Branch'&&field('命中通知',source.at(-1)?.[0]??'',source);
  const to=(cls==='Branch'||cls==='Jump')&&field('跳转片段',sections.at(-1)![0],sections);
  const named=cls==='Emit'||cls==='SetVariable'||cls==='StatusWindow'?field('名称',cls==='SetVariable'?h.value.variables?.[0]?.name??'':''):undefined;
  finish(()=>{
    const k=key.value.trim(),at=Number(start.value)/60;
    if(!k||items(h.value).some(n=>n.key===k))throw Error('通知标识重复或为空');
    const n:Notify=shape?hitWindow(k,at,shape.value as VolumePrimitive):{key:k,class:cls,at,track};
    n.track=track;if(dur)n.duration=Number(dur.value)/60;
    const custom=classCatalog().get(cls);
    if(custom)n.params=Object.fromEntries(custom.parameters.map(p=>[p.name,p.initial]));
    if(by)n.params={by:by.value};
    if(to&&hit)n.branches=[{when:[{fn:'hit',args:[hit.value]}],to:to.value}];
    else if(to)n.params={to:to.value};
    if(cls==='Pulse')n.params={interval:.2};
    if(cls==='MoveScale')n.params={scale:.5};
    if(cls==='RootMotion')n.params={distance:1};
    if(named)n.params=cls==='StatusWindow'?{status:named.value}:{name:named.value,value:1};
    if(cls==='Fx')n.fx={asset:'ring',anchor:'caster',offset:[0,0,0],scale:1,speed:1,trim:0,yaw:0,blend:0};
    if(['Effects','Pulse','Camera','Sound','HitPause'].includes(cls)){
      const asset=({Camera:'camera',Sound:'soundCue',HitPause:'hitPause'} as Record<string,string>)[cls]??'damage';
      n.payload=[{key:k,effect:structuredClone(battles.get(asset)!.effect)}];
    }
    h.edit(m=>{m.notifies.push(n);m.length=Math.max(m.length,at+(n.duration??0));},k);
  });
}
export function chooseCue(h:Studio,lane:string,f:number,state:boolean){
  const entries=h.entries().filter(a=>a.kind==='notify'&&['both',state?'state':'instant'].includes(nativeClasses[a.id as NativeClass]?.[1]??a.categories?.[0]??''));
  chooseAsset(state?'添加通知状态':'添加通知',entries,r=>addCue(h,lane,r.id,f,state));
}
export function insertAsset(h:Studio,r:AssetRef,lane?:string,f=h.frame){
  if(r.kind==='notify')return addCue(h,lane??h.value.tracks[0].id,r.id,f,(nativeClasses[r.id as NativeClass]?.[1]??classCatalog().get(r.id)?.kind)==='state');
  const key=id(),at=Math.max(0,f)/60;
  h.edit(m=>{
    if(r.kind==='motion'){
      let slot=m.slots.find(t=>t.id===lane)??m.slots.find(t=>t.id!=='$weapon');
      if(!slot)m.slots.push(slot={id:id(),name:'动作',slot:'full',segments:[]});
      slot.segments.push({key,at,duration:.5,asset:r.id,from:0,to:1});m.length=Math.max(m.length,at);return;
    }
    let row=m.tracks.find(t=>t.id===(lane??(r.kind==='fx'?'fx':'battle')));
    if(!row)m.tracks.push(row={id:lane??id(),name:r.kind==='fx'?'特效':'通知'});
    const n:Notify={key,at,track:row.id,class:'Effects'};
    if(r.kind==='fx'){
      n.class='Fx';n.fx={asset:r.id,anchor:'caster',offset:[0,0,0],yaw:0,scale:1,speed:1,trim:0,blend:0};n.params={lifetime:.3};
    }else if(r.kind==='battle')n.payload=[{key,effect:structuredClone(battles.get(r.id)!.effect),eventAsset:{kind:'battle',id:r.id}}];
    else if(r.kind==='sound'){n.class='Sound';n.payload=[{key,effect:{type:'soundCue',sound:r.id,gain:1,duration:.1}}];}
    else if(r.kind==='status'){n.class='StatusWindow';n.duration=.2;n.params={status:r.id};}
    else throw Error('轨道类型不兼容');
    m.length=Math.max(m.length,n.at+(n.duration??0));m.notifies.push(n);
  },key);
}

let clipboard:SkillMontage|undefined;
export function copy(h:Studio){
  const keys=new Set([...h.multi,h.selected]);clipboard=structuredClone(h.value);
  clipboard.notifies=clipboard.notifies.filter(n=>keys.has(n.key));
  for(const slot of clipboard.slots)slot.segments=slot.segments.filter(n=>keys.has(n.key));
}
export function paste(h:Studio,f=h.frame){
  if(!clipboard)return;
  const source=structuredClone(clipboard),all=items(source);if(!all.length)return;
  const delta=f/60-Math.min(...all.map(n=>n.at)),keys=new Map(all.map(n=>[n.key,id()]));
  for(const n of all){n.key=keys.get(n.key)!;n.at+=delta;}
  h.edit(m=>{
    for(const n of source.notifies){
      delete n.section;
      if(!m.tracks.some(t=>t.id===n.track))n.track=m.tracks[0].id;
      for(const p of n.payload??[])p.key=keys.get(p.key)??id();
      if(n.on?.source)n.on.source=keys.get(n.on.source)??n.on.source;
      m.notifies.push(n);m.length=Math.max(m.length,n.at+(n.duration??0));
    }
    for(const s of source.slots)if(s.segments.length){
      const dest=m.slots.find(t=>t.id===s.id);if(dest)dest.segments.push(...s.segments);else m.slots.push(s);
      for(const seg of s.segments)m.length=Math.max(m.length,seg.at);
    }
  },all[0].key);
}
export function remove(h:Studio){
  const keys=new Set([...h.multi,h.selected]);
  h.edit(m=>{
    if(h.selected.startsWith('section:'))removeSection(m,h.selected.slice(8));
    m.notifies=m.notifies.filter(n=>{
      if(!keys.has(n.key))return true;
      if(!defaultWindow(n))return false;
      // Keep the marker and its edited frame range for restore, including after save.
      n.params!.disabled=true;
      return true;
    });
    for(const n of m.notifies)if(n.on?.source&&keys.has(n.on.source))delete n.on.source;
    for(const s of m.slots)s.segments=s.segments.filter(n=>!keys.has(n.key));
  },'timing');
}

export function restoreWindow(h:Studio,key:string){
  h.edit(m=>{
    const n=m.notifies.find(n=>n.key===key);
    if(n&&defaultWindow(n))delete n.params!.disabled;
  },key);
}
