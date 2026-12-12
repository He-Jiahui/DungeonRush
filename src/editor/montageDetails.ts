import {command} from '../timeline/contentBrowser';
import {assetReference} from '../timeline/assetReference';
import {battles} from '../objects/battleAssets';
import {getAbility,hasAbility} from '../core/registry';
import {bakeLook} from '../view/vfx/skillTimeline';
import {defaultWindow,removedWindow,successor,type Notify} from '../montage/model';
import {fieldTable} from './fieldTable';
import {conditions} from './triggerEditor';
import {classCatalog} from '../montage/logic/classes';
import {addSection,remove,restoreWindow,type Studio,id} from './montageCommands';
import {frame,item} from './montageEdits';

export function montageDetails(panel:HTMLElement,h:Studio){
  const {value:m,parent:p,selected:key,edit}=h;
  const n=item(m,key),original=p&&item(p,key);
  const groups=[...panel.querySelectorAll('details[open] summary')].map(s=>s.textContent);
  panel.replaceChildren();
  const labels={buffer:'输入缓冲窗口',link:'连段取消窗口',dodge:'闪避取消窗口'};
  for(const marker of m.notifies){
    const kind=defaultWindow(marker);
    if(!kind)continue;
    if(removedWindow(marker))panel.append(command('恢复'+labels[kind],()=>restoreWindow(h,marker.key)));
    else if(marker.key===key)panel.append(command('删除'+labels[kind],()=>remove({...h,multi:new Set()})));
  }
  const append=(group:HTMLDetailsElement)=>{if(groups.includes(group.firstChild?.textContent??''))group.open=true;panel.append(group);};
  const choices=(kind:string):[string,string][]=>h.entries().filter(r=>r.kind===kind).map(r=>[r.id,r.name]);
  if(n){
    const update=(fn:(cue:Notify)=>void)=>edit(v=>fn(v.notifies.find(s=>s.key===key)!));
    const timing=(label:string,k:'at'|'duration',v:number)=>{
      const row=document.createElement('label'),input=document.createElement('input');input.type='number';input.min='0';input.value=String(frame(v));
      input.onchange=()=>edit(d=>{const a=item(d,key)!;a[k]=Math.max(0,input.valueAsNumber)/60;d.length=Math.max(d.length,a.at+(a.duration??0));});
      row.append(label,input);panel.append(row);
    };
    timing('开始帧','at',n.at);if(n.duration!==undefined)timing('持续帧','duration',n.duration);
    if('asset'in n||n.fx){
      const kind='asset'in n?'motion':'fx';
      assetReference(panel,{label:'片段资产',kind,id:'asset'in n?n.asset:n.fx!.asset,choices:choices(kind),open:id=>h.open({kind,id}),
        replace:id=>edit(d=>{const a=item(d,key)!;if('asset'in a)a.asset=id;else a.fx!.asset=id;})});
    }
    if('class'in n){
      panel.append(command('通知条件 · '+(n.when?.length??0),()=>conditions(m,n.when??[],v=>update(c=>c.when=v))));
      for(const [i,b] of (n.branches??[]).entries())panel.append(command('分支条件 · '+b.to,()=>conditions(m,b.when,v=>update(c=>c.branches![i].when=v))));
      const cls=classCatalog().get(n.class);
      if(cls){
        panel.append(command('通知类 · '+cls.name,()=>h.open({kind:'notify',id:cls.id})));
        for(const p of cls.parameters)append(fieldTable('variable','参数 · '+p.name,{...p,initial:(n.params?.[p.name]??p.initial) as typeof p.initial},p,
          v=>update(c=>(c.params??={})[p.name]=v.initial),{open:true,locked:['type','name']}));
      }
      for(const [i,a] of (n.payload??[]).entries()){
        const effect=(a.eventAsset&&battles.get(a.eventAsset.id)?.effect)??a.effect;
        assetReference(panel,{label:'战斗事件引用',kind:'battle',id:a.eventAsset?.id??'',choices:[['','独立事件'],...choices('battle')],compact:true,
          replace:id=>update(v=>{const b=v.payload![i];b.eventAsset=id?{kind:'battle',id}:undefined;b.effect=structuredClone(id?battles.get(id)!.effect:effect);})});
        if(effect){
          const override=(value:typeof effect)=>update(v=>{v.payload![i].effect=value;delete v.payload![i].eventAsset;});
          if('amount'in effect&&typeof effect.amount==='object'&&'power'in effect.amount){
            const label=document.createElement('label'),power=document.createElement('input');power.type='number';power.step='any';power.value=String(effect.amount.power??0);
            power.onchange=()=>{const v=structuredClone(effect);Object.assign(v.amount!,{power:power.valueAsNumber});override(v);};
            label.append('威力系数',power);panel.append(label);
          }
          append(fieldTable('effect','战斗效果 · '+a.key,effect,(original as Notify)?.payload?.[i]?.effect,override));
        }
      }
      append(fieldTable('notify','通知 · '+n.class,n,original as Notify|undefined,v=>update(c=>{
        for(const k of Object.keys(c))Reflect.deleteProperty(c,k);Object.assign(c,v);
      }),{open:true,locked:['key']}));
    }else append(fieldTable('segment','动作片段',n,original&&'asset'in original?original:undefined,v=>edit(d=>{
      const slot=d.slots.find(t=>t.segments.some(s=>s.key===key))!;slot.segments[slot.segments.findIndex(s=>s.key===key)]=v;
    }),{open:true,locked:['key']}));
  }
  const section=m.sections.find(s=>'section:'+s.id===key);
  if(section)append(fieldTable('section','片段细节',section,p?.sections.find(s=>s.id===section.id),v=>edit(d=>{d.sections[m.sections.indexOf(section)]=v;}),{open:true,locked:['id']}));
  const slot=m.slots.find(s=>'lane:'+s.id===key),lane=m.tracks.find(t=>'lane:'+t.id===key);
  if(slot)append(fieldTable('slot','插槽轨道',slot,p?.slots.find(s=>s.id===slot.id),v=>edit(d=>{d.slots[m.slots.indexOf(slot)]=v;}),{open:true,locked:['id']}));
  if(lane)append(fieldTable('track','通知轨道',lane,p?.tracks.find(t=>t.id===lane.id),v=>edit(d=>{d.tracks[m.tracks.indexOf(lane)]=v;}),{open:true,locked:['id']}));
  const chain=document.createElement('section');chain.className='section-chain';
  const title=document.createElement('h3');title.textContent='蒙太奇片段';chain.append(title);
  let source=-1;
  m.sections.forEach((s,i)=>{
    const dest=m.sections[successor(m,i)];
    const b=command(s.name+' → '+(dest?.name??'结束'),()=>{
      if(source<0){source=i;b.ariaPressed='true';return;}
      edit(d=>{d.sections[source].next=s.id;},'section:'+m.sections[source].id);
    });b.dataset.section=s.id;chain.append(b);
  });
  chain.append(document.createElement('br'),command('新建片段',()=>addSection(h)),command('默认链接',()=>edit(d=>d.sections.forEach(s=>delete s.next))),
    command('清除',()=>edit(d=>{if(source>=0)d.sections[source].next=null;else d.sections.forEach(s=>s.next=null);})),
    command('预览链',()=>h.preview(m.sections[source]?.id??section?.id??m.entry)),command('预览全部',()=>h.preview(undefined,true)));
  panel.append(chain);
  panel.append(command('触发器 · '+(m.triggers?.length??0)+' / 变量 · '+(m.variables?.length??0),()=>document.getElementById('triggerHome')!.click()));
  if(m.triggers?.length||m.variables?.length){
    const list=document.createElement('select');list.ariaLabel='变量和触发器';list.size=4;
    for(const [i,t] of (m.triggers??[]).entries())list.add(new Option('触发器 · '+t.name,String(i)));
    for(const v of m.variables??[])list.add(new Option(v.name+' : '+v.type+' = '+JSON.stringify(v.initial),'-1'));
    const open=()=>document.dispatchEvent(new CustomEvent('dr-trigger',{detail:Number(list.value)}));
    list.ondblclick=open;list.onkeydown=e=>{if(e.key==='Enter')open();};panel.append(list);
  }
  append(fieldTable('defaults','资产细节',m.defaults,p?.defaults,v=>edit(d=>{d.defaults=v;}),{open:!n&&!section}));
  append(fieldTable('montage','蒙太奇',m,p,v=>edit(d=>{for(const k of Object.keys(d))Reflect.deleteProperty(d,k);Object.assign(d,v);}),{locked:['id','version']}));
  for(const c of m.curves??[])append(fieldTable('curve','曲线 · '+c.name,c,p?.curves?.find(a=>a.id===c.id),v=>edit(d=>{d.curves![m.curves!.indexOf(c)]=v;}),{open:key==='curve:'+c.id}));
  panel.append(command('添加曲线',()=>{const k=id();edit(d=>(d.curves??=[]).push({id:k,name:'曲线',keys:[{x:0,y:1},{x:1,y:1}]}),'curve:'+k);}));
  if(m.look&&hasAbility(m.id))panel.append(command('烘焙演出',()=>edit(d=>bakeLook(d,getAbility(m.id)))));
}
