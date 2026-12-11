import type {HitVolumeEffect} from '../core/types';
import {allStatuses} from '../core/registry';
import {insideVolume,volumeLayer,type VolumePrimitive} from '../core/hitVolume';
import {assetReference} from './assetReference';
import {command} from './contentBrowser';

/** A horizontal section through the same solids queried by combat. */
export function volumeEditor(host:HTMLElement,source:HitVolumeEffect,commit:(v:HitVolumeEffect)=>void){
  const v=structuredClone(source),box=document.createElement('section');box.className='volume-inspector';host.append(box);
  function label(name:string,input:HTMLElement,parent:HTMLElement=box){const row=document.createElement('label');input.ariaLabel=name;row.append(name,input);parent.append(row);}
  function select(name:string,choices:Record<string,string>,value:string,set:(value:string)=>void,parent=box){const input=document.createElement('select');for(const [k,n] of Object.entries(choices))input.add(new Option(n,k));input.value=value;input.onchange=()=>{set(input.value);commit(v);};label(name,input,parent);}
  function numeric(name:string,value:number,set:(n:number)=>void,parent=box,min=-Infinity,max=Infinity){const input=document.createElement('input');input.type='number';input.step='any';if(Number.isFinite(min))input.min=String(min);if(Number.isFinite(max))input.max=String(max);input.value=String(value);input.onchange=()=>{if(input.checkValidity()&&Number.isFinite(input.valueAsNumber)){set(input.valueAsNumber);commit(v);}};label(name,input,parent);}
  const canvas=document.createElement('canvas');canvas.width=300;canvas.height=184;canvas.style.cssText='display:block;width:100%;background:#171a1e';canvas.ariaLabel='命中判定体水平切片';box.append(canvas);
  let slice=0;
  const scale=Math.max(4,...v.layers.map(l=>Math.hypot(l.x,l.z)+Math.max(l.radius,Math.hypot(l.width,l.length)/2)))*2/canvas.height;
  function paint(){const ctx=canvas.getContext('2d')!;ctx.clearRect(0,0,300,184);ctx.fillStyle='#53a9cb';for(let py=0;py<184;py+=2)for(let px=0;px<300;px+=2){if(insideVolume(v.layers,(px-150)*scale,slice,(92-py)*scale))ctx.fillRect(px,py,2,2);}ctx.fillStyle='#a6aab3';ctx.fillRect(149,0,1,184);ctx.fillRect(0,92,300,1);ctx.fillStyle='#fff';ctx.fillText(`Y ${slice.toFixed(1)} m`,6,15);}
  const height=document.createElement('input');height.type='range';height.min=String(-scale*92);height.max=String(scale*92);height.step='.1';height.value='0';height.oninput=()=>{slice=Number(height.value);paint();};label('切片高度',height);paint();
  select('持续方式',{instant:'瞬时',window:'持续片段'},v.duration?'window':'instant',n=>v.duration=n==='window'?.5:0);
  if(v.duration)numeric('持续帧数',Math.round(v.duration*60),n=>v.duration=Math.round(n)/60,box,1);
  select('原点',{caster:'施法者',target:'目标',aim:'指定位置'},v.anchor,n=>v.anchor=n as typeof v.anchor);
  select('位置采样',{follow:'跟随原点',lock:'锁定起始位置'},v.follow?'follow':'lock',n=>v.follow=n==='follow');
  select('命中对象',{enemies:'敌军',allies:'友军',self:'自身',all:'所有单位'},v.affects??'enemies',n=>v.affects=n as typeof v.affects);
  select('伤害结算',{each:'每目标全额',split:'本帧新命中者分摊'},v.splitDamage?'split':'each',n=>v.splitDamage=n==='split');
  const kinds={sphere:'球体',cylinder:'圆柱',sector:'扇形',box:'方形'};
  for(const [i,l] of v.layers.entries()){
    const pane=document.createElement('details'),head=document.createElement('summary');head.textContent=`${l.operation==='add'?'叠加':'排除'} · ${kinds[l.kind]}`;pane.append(head);box.append(pane);pane.open=true;
    select('几何体',kinds,l.kind,n=>l.kind=n as VolumePrimitive,pane);
    const onlyAdd=l.operation==='add'&&v.layers.filter(layer=>layer.operation==='add').length===1;
    if(!onlyAdd)select('组合规则',{add:'叠加',subtract:'排除'},l.operation,n=>l.operation=n as typeof l.operation,pane);
    for(const [k,name] of [['x','横向偏移'],['y','高度偏移'],['z','前向偏移'],['yaw','朝向（度）']] as const)numeric(name,l[k],n=>l[k]=n,pane);
    if(l.kind!=='box')numeric('半径',l.radius,n=>l.radius=n,pane,.01);
    if(l.kind!=='sphere')numeric('高度',l.height,n=>l.height=n,pane,.01);
    if(l.kind==='sector')numeric('夹角',l.arc,n=>l.arc=n,pane,.01,360);
    if(l.kind==='box'){numeric('宽度',l.width,n=>l.width=n,pane,.01);numeric('长度',l.length,n=>l.length=n,pane,.01);}
    if(!onlyAdd)pane.append(command('移除几何体',()=>{v.layers.splice(i,1);commit(v);}));
  }
  for(const op of ['add','subtract'] as const)box.append(command(op==='add'?'＋ 叠加几何体':'− 排除几何体',()=>{v.layers.push(volumeLayer('cylinder',op));commit(v);}));
  for(const [i,hit] of v.onHit.entries()){
    const pane=document.createElement('fieldset'),head=document.createElement('legend');head.textContent=hit.type==='damage'?'击中伤害':hit.type==='heal'?'击中治疗':'施加状态';pane.append(head);box.append(pane);
    if(hit.type==='status')assetReference(pane,{kind:'status',label:'命中状态',id:hit.status,choices:allStatuses().map(s=>[s.id,s.name]),compact:true,replace:id=>{hit.status=id;commit(v);}});
    else{numeric('固定量',hit.amount.base??0,n=>hit.amount.base=n,pane,0);numeric('威力系数',hit.amount.power??0,n=>hit.amount.power=n,pane,0);}
    if(v.onHit.length>1)pane.append(command('移除效果',()=>{v.onHit.splice(i,1);commit(v);}));
  }
  for(const type of ['damage','heal','status'] as const)box.append(command({damage:'＋ 伤害',heal:'＋ 治疗',status:'＋ 状态'}[type],()=>{v.onHit.push(type==='status'?{type,status:'st.sundered',shape:{kind:'target'}}:{type,shape:{kind:'target'},amount:{power:1}});commit(v);}));
}
