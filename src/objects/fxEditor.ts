import {curveEditor} from '../timeline/curveEditor';
import {command,chooseAsset,dropRef} from '../timeline/contentBrowser';
import {emitter,type FxObject,type Emitter} from './catalog';
import {askValues} from './workbench';
const fieldNames={rate:'每秒生成',burst:'起始爆发',life:'寿命（秒）',spread:'速度散布',gravity:'重力'};
export function fxEditor(root:HTMLElement,fx:FxObject,refresh:(rebuild:boolean)=>void,assets:()=>string[]) {
  const selectLayer=document.createElement('select'),panel=document.createElement('section');
  fx.layers.forEach((l,i)=>selectLayer.add(new Option(`${i+1} · ${l.emitter?'粒子发射器':l.asset}`,String(i))));
  const title=document.createElement('h3');title.textContent='发射器模块';
  root.append(title,selectLayer,panel);
  function draw(){
    const l=fx.layers[selectLayer.selectedIndex];panel.replaceChildren();if(!l)return;
    const mute=command(l.muted?'启用层':'静音层',()=>{l.muted=!l.muted;draw();refresh(false);});panel.append(mute);
    if(!l.emitter){
      const assign=(id:string)=>{l.asset=id;refresh(true);};
      const btn=command('引用 · '+l.asset,()=>chooseAsset('选择引用特效',assets().filter(id=>id!==fx.id).map(id=>({id,name:id,kind:'fx'})),r=>assign(r.id)));
      btn.ondragover=e=>e.preventDefault();btn.ondrop=e=>{e.preventDefault();const r=dropRef(e);if(r?.kind==='fx'&&r.id!==fx.id)assign(r.id);};panel.append(btn);return;
    }
    const em=l.emitter;
    for(const [k,label] of Object.entries(fieldNames)){
      const field=k as keyof typeof fieldNames,row=document.createElement('label'),n=document.createElement('input'),binding=document.createElement('select');
      row.textContent=label;n.type='number';n.step=field==='burst'?'1':'.1';n.value=String(em[field]);
      n.onchange=()=>{if(Number.isFinite(n.valueAsNumber)){em[field]=n.valueAsNumber;refresh(false);}};
      binding.add(new Option('固定值',''));for(const p of fx.parameters??[])binding.add(new Option(p.name,p.id));
      binding.value=em.bindings?.[field]??'';n.disabled=!!binding.value;
      binding.onchange=()=>{const binds=em.bindings??={};if(binding.value)binds[field]=binding.value;else delete binds[field];draw();refresh(false);};
      row.append(n,binding);panel.append(row);
    }
    const colorRow=document.createElement('div');colorRow.className='gradient-stops';panel.append(colorRow);
    for(const key of em.curve){const c=document.createElement('input'),time=document.createElement('input');
      c.type='color';c.value=key.color;c.title='生命周期颜色';time.type='range';time.min='0';time.max='1';time.step='.01';time.value=String(key.t);time.ariaLabel='色标位置';
      c.onchange=()=>{key.color=c.value;refresh(false);};time.onchange=()=>{key.t=Number(time.value);em.curve.sort((a,b)=>a.t-b.t);draw();refresh(false);};colorRow.append(c,time);}
    colorRow.append(command('＋ 色标',()=>{em.curve.push({...em.curve[0],t:.5});em.curve.sort((a,b)=>a.t-b.t);draw();refresh(false);}));
    for(const [k,name] of [['alpha','透明度'],['size','尺寸'],['speed','速度倍率']] as const){
      const curve=em.envelopes?.[k]??em.curve.map(c=>({x:c.t,y:k==='speed'?1:c[k]}));
      curveEditor(panel,curve,name,{x:[0,1],y:[0,Math.max(k==='alpha'?1:2,...curve.map(v=>v.y))]},()=>{(em.envelopes??={})[k]=curve;refresh(false);});
    }
  }
  selectLayer.onchange=draw;draw();
  root.append(command('注册参数',()=>askValues('暴露数值参数',[['名称','强度'],['默认值','1'],['最小值','0'],['最大值','10'],['说明','']],([name,v,lo,hi,description])=>{
    const value=Number(v),min=Number(lo),max=Number(hi);
    if(!name.trim()||![value,min,max].every(Number.isFinite)||min>value||max<value)throw Error('检查名称、范围及默认值');
    (fx.parameters??=[]).push({id:'p-'+Date.now().toString(36),name,value,min,max,description});refresh(true);
  })));
  root.append(command('＋ 发射器',()=>{fx.layers.push({asset:'particles',at:0,duration:fx.duration,trim:0,speed:1,emitter:emitter()});refresh(true);}));
}
