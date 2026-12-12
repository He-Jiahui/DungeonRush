import {nativeClasses,removedWindow,sectionEnd,type NativeClass,type Notify,type Segment} from '../montage/model';
import {chooseAsset,command,dropRef,type AssetRef} from '../timeline/contentBrowser';
import {menu,askValues} from '../objects/workbench';
import {laneColors} from '../timeline/trackDialog';
import {addSection,chooseCue,copy,insertAsset,paste,remove,track,type Studio} from './montageCommands';
import {frame,moveBoundary,moveItems,removeSection,snapDelta,type Handle} from './montageEdits';
import {clipSpan} from '../timeline/axis';
import {effectClip,effectStart} from './clipTiming';
import {effectActions} from './clipDetails';

let priorClick:{asset:string;time:number}|undefined;

export function montageTimeline(root:HTMLElement,h:Studio){
  const m=h.value,zoom=document.querySelector<HTMLInputElement>('#axisZoom')!,total=h.end;
  const scroll=[root.scrollLeft,root.scrollTop];root.replaceChildren();
  const pct=(s:number)=>`${s*60/total*100}%`;
  const pos=(row:HTMLElement,e:MouseEvent)=>Math.max(0,Math.round((e.clientX-row.getBoundingClientRect().left)*total/row.clientWidth));
  const context=(ev:MouseEvent,options:[string,()=>void][])=>{ev.stopPropagation();menu(ev,options);};
  function row(key:string,name:string,kind:string,color:string,add?:()=>void){
    const line=document.createElement('div'),label=document.createElement('span'),rail=document.createElement('div');
    line.className='lane';line.dataset.row=key;line.dataset.kind=kind;line.style.setProperty('--lane-color',color);
    line.style.minWidth=Number(zoom.value)*100+'%';label.textContent=name;label.title=name;
    label.onclick=e=>{if(e.target===label)h.select('lane:'+key);};
    if(add){const b=command('＋',add);b.title='添加 · '+name;label.append(b);}
    rail.className='track';line.append(label,rail);root.append(line);
    rail.onpointerdown=e=>{
      if(e.button===2||e.target!==rail)return;
      const x=e.clientX,y=e.clientY,left=root.scrollLeft,top=root.scrollTop;
      rail.setPointerCapture(e.pointerId);
      const box=document.createElement('div');box.className='selection-box';
      const pan=e.button===1||e.altKey,scrub=key==='ruler';
      if(!pan&&!scrub)document.body.append(box);
      rail.onpointermove=v=>{
        if(pan)root.scrollTo(left+x-v.clientX,top+y-v.clientY);
        else if(scrub)h.seek(pos(rail,v));
        else Object.assign(box.style,{left:Math.min(x,v.clientX)+'px',top:Math.min(y,v.clientY)+'px',width:Math.abs(v.clientX-x)+'px',height:Math.abs(v.clientY-y)+'px'});
      };
      const clear=()=>{rail.onpointermove=null;rail.onpointerup=null;box.remove();};rail.onpointercancel=clear;
      rail.onpointerup=v=>{
        const rect=box.getBoundingClientRect();clear();if(pan)return;
        if(scrub||rect.width<4){h.seek(pos(rail,v));return;}
        const picked=[...root.querySelectorAll<HTMLElement>('.block[data-edit]')].filter(n=>{
          const b=n.getBoundingClientRect();return b.left<=rect.right&&b.right>=rect.left&&b.bottom>=rect.top&&b.top<=rect.bottom;
        }).map(b=>b.dataset.key!);
        if(picked.length){h.multi.clear();for(const k of picked)h.multi.add(k);h.select(picked[0],true);}
      };
    };
    return rail;
  }
  const stacks=new Map<HTMLElement,number[]>();
  const byKey=new Map<string,HTMLElement>();
  function block(rail:HTMLElement,key:string,text:string,at:number,duration?:number){
    const stack=stacks.get(rail)??[];stacks.set(rail,stack);
    const width=duration===undefined?14:Math.max(4,duration*60*rail.clientWidth/total);
    const x=at*60*rail.clientWidth/total;
    let index=stack.findIndex(end=>end<=x);if(index<0)index=stack.length;stack[index]=x+width;
    const b=command(text,()=>h.select(key));b.className='block';b.dataset.key=key;b.title=`${text} · ${frame(at)} F`;
    b.classList.toggle('sel',key===h.selected||h.multi.has(key));
    b.onclick=e=>h.select(key,e.shiftKey||e.ctrlKey||e.metaKey);
    b.style.left=pct(at);b.style.top=(index*24+3)+'px';
    if(duration!==undefined)b.style.width=pct(duration);else b.classList.add('diamond');
    rail.style.height=stack.length*24+6+'px';rail.append(b);return b;
  }
  const ruler=row('ruler','帧','ruler','#777');
  const step=Math.max(1,Math.ceil(total*42/Math.max(1,ruler.clientWidth)));
  for(let i=0;i<total;i+=step){const t=document.createElement('span');t.className='ticks';t.style.left=pct(i/60);t.textContent=String(i);ruler.append(t);}
  const headers=row('sections','蒙太奇','sections','#5488b7',()=>addSection(h));
  headers.oncontextmenu=e=>context(e,[['新建片段',()=>addSection(h,pos(headers,e))]]);
  m.sections.forEach((s,i)=>{
    const key='section:'+s.id,b=block(headers,key,s.name,s.start,sectionEnd(m,i)-s.start);
    b.oncontextmenu=e=>context(e,[['新建片段',()=>addSection(h,pos(headers,e))],
      ['重命名',()=>askValues('片段名称',[['名称',s.name]],([name])=>h.edit(v=>{v.sections[i].name=name;},key))],
      ['删除',()=>h.edit(v=>removeSection(v,s.id),'timing')]]);
    if(!i)return;
    b.onpointerdown=e=>{
      if(e.button!==0)return;b.setPointerCapture(e.pointerId);const start=e.clientX;
      b.onpointermove=v=>{b.style.transform=`translateX(${v.clientX-start}px)`;};
      b.onpointercancel=()=>{b.style.transform='';b.onpointermove=null;};
      b.onpointerup=v=>{b.style.transform='';b.onpointermove=null;
        if(Math.abs(v.clientX-start)>2)h.edit(d=>moveBoundary(d,i,s.start+(v.clientX-start)*total/headers.clientWidth/60,!v.altKey),key);
      };
    };
  });
  function drop(rail:HTMLElement,lane:string,motion:boolean){
    const accepts=(r:AssetRef)=>motion?r.kind==='motion':['battle','notify','fx','sound','status'].includes(r.kind);
    rail.dataset.dropKind=motion?'motion':'notify';
    rail.addEventListener('dr-drag-probe',e=>{if(accepts((e as CustomEvent<AssetRef>).detail))e.preventDefault();});
    rail.ondragover=e=>e.preventDefault();rail.ondrop=e=>{e.preventDefault();const r=dropRef(e);if(r&&accepts(r))insertAsset(h,r,lane,pos(rail,e));};
  }
  function clip(rail:HTMLElement,n:Notify|Segment,at=n.at){
    const instant='class'in n,cls=instant?nativeClasses[n.class as NativeClass]?.[0]??n.class:n.asset;
    const title=instant?(n.on?`响应 ${n.on.event} · `:'')+(n.fx?.asset??cls):`${cls}  ${n.from.toFixed(2)} → ${n.to.toFixed(2)}`;
    const fx=instant&&n.fx?effectClip(m,n):undefined;
    const span=fx?clipSpan(fx):n.duration;
    if(fx&&instant)at=effectStart(m,n);
    const b=block(rail,n.key,fx?`${(fx.count??1)>1?'×'+fx.count+' ':''}${title} · ${+span!.toFixed(3)} s`:title,at,span);
    b.dataset.edit='';b.dataset.class=instant?n.class:'Segment';
    byKey.set(n.key,b);
    if(span!==undefined)b.classList.add('resizable');
    if(fx&&span)for(let i=1;i<(fx.count??1);i++){
      const tick=document.createElement('i');tick.className='repeat-start';
      tick.style.left=100*i*(fx.interval??fx.duration)/span+'%';b.append(tick);
    }
    if(fx||!instant)b.onclick=e=>{
      const now=performance.now(),asset=m.id+'/'+n.key;
      const open=priorClick?.asset===asset&&now-priorClick.time<400&&!e.ctrlKey&&!e.shiftKey;
      priorClick=open?undefined:{asset,time:now};
      h.select(n.key,e.shiftKey||e.ctrlKey||e.metaKey);
      if(open)h.open(fx?{kind:'fx',id:fx.asset}:{kind:'motion',id:(n as Segment).asset});
    };
    if(instant&&n.on){b.classList.add('response');b.dataset.source=n.on.source??'';}
    if(!instant)for(const side of ['blendIn','blendOut'] as const){
      const handle=document.createElement('i');handle.dataset.handle=side;handle.title=side==='blendIn'?'淡入':'淡出';
      handle.style[side==='blendIn'?'left':'right']=Math.min(90,100*(n[side]??0)/Math.max(.001,n.duration))+'%';b.append(handle);
    }
    b.oncontextmenu=e=>{
      const focus={...h,selected:n.key,multi:h.multi.has(n.key)?h.multi:new Set<string>()};
      context(e,[['编辑',()=>h.select(n.key)],...(instant&&n.fx?effectActions(focus,n):[]),
        ['复制',()=>copy(focus)],['粘贴',()=>paste(h,pos(rail,e))],[fx?'删除所选片段':'删除',()=>remove(focus)]]);
    };
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      const bounds=b.getBoundingClientRect(),x=e.clientX,y=e.clientY,edge=Math.min(bounds.width/3,6);
      const handle:Handle=(e.target as HTMLElement).dataset.handle as Handle||(!instant&&e.altKey?'slip':span===undefined?'move':x<bounds.left+edge?'start':x>bounds.right-edge?'end':'move');
      b.setPointerCapture(e.pointerId);
      const reset=()=>{b.onpointermove=null;b.style.transform='';b.style.width=span===undefined?'':pct(span);};
      b.onpointercancel=reset;
      b.onpointermove=v=>{
        const dx=v.clientX-x;if(handle!=='end')b.style.transform=`translateX(${dx}px)`;
        if(handle==='start'||handle==='end')b.style.width=Math.max(4,bounds.width+dx*(handle==='start'?-1:1))+'px';
      };
      b.onpointerup=v=>{
        reset();if(Math.abs(x-v.clientX)<1&&Math.abs(y-v.clientY)<3)return;
        const dest=document.elementFromPoint(v.clientX,v.clientY)?.closest<HTMLElement>('.lane')?.dataset.row;
        const keys=handle==='move'&&h.multi.has(n.key)?h.multi:new Set([n.key]);
        const perPixel=total/60/rail.clientWidth;
        const delta=snapDelta(m,fx&&instant?{...n,at,duration:span}:n,keys,(v.clientX-x)*perPixel,handle,v.shiftKey||handle==='slip'||handle.startsWith('blend')?0:3*perPixel);
        h.edit(d=>moveItems(d,keys,handle,delta,dest),n.key);
      };
    };
  }
  function pick(kind:AssetRef['kind'],lane:string,f=h.frame){chooseAsset('选择素材',h.entries().filter(r=>r.kind===kind),r=>insertAsset(h,r,lane,f));}
  for(const slot of m.slots){
    const rail=row(slot.id,slot.name,'motion',laneColors.motion,()=>pick('motion',slot.id));
    drop(rail,slot.id,true);rail.parentElement!.classList.toggle('muted',!!slot.muted);
    rail.oncontextmenu=e=>context(e,[['添加动作',()=>pick('motion',slot.id,pos(rail,e))],['粘贴',()=>paste(h,pos(rail,e))]]);
    for(const s of slot.segments)clip(rail,s);
  }
  const events=m.notifies.filter(n=>n.on);
  for(const t of m.tracks){
    const cues=m.notifies.filter(n=>n.track===t.id&&!n.on&&!removedWindow(n));
    const kind=t.id==='fx'||t.color===laneColors.fx||cues.some(n=>n.fx)?'fx':t.color===laneColors.timing?'timing':'battle';
    const rail=row(t.id,t.name,t.id==='$control'?'control':kind,t.color??laneColors[kind],()=>kind==='fx'?pick('fx',t.id):chooseCue(h,t.id,h.frame,kind==='timing'));
    rail.parentElement!.classList.toggle('muted',!!t.muted);drop(rail,t.id,false);
    rail.oncontextmenu=e=>{const f=pos(rail,e);context(e,[['添加通知',()=>chooseCue(h,t.id,f,false)],['添加通知状态',()=>chooseCue(h,t.id,f,true)],
      ['在此帧添加战斗事件…',()=>pick('battle',t.id,f)],['粘贴',()=>paste(h,f)],['新建通知轨道',()=>track(h)]]);};
    for(const n of cues)clip(rail,n);
  }
  const responses=row('responses','事件响应','responses','#ac83c5');
  for(const n of events){
    const key=n.on!.source;
    const source=key?m.notifies.find(s=>s.key===key||s.payload?.some(p=>p.key===key)):
      m.notifies.find(c=>c.class===(n.on!.event==='pulse'?'Pulse':'Commit'));
    clip(responses,n,(source?.at??0)+n.at);
    const from=source&&byKey.get(source.key),to=byKey.get(n.key)!;
    if(!from)continue;
    const line=document.createElement('span'),start=from.getBoundingClientRect().bottom;
    line.className='response-link';line.style.left=pct(source!.at);line.style.width=pct(n.at);
    line.style.height=Math.max(0,to.getBoundingClientRect().top-start)+'px';line.style.top=(start-responses.getBoundingClientRect().top)+'px';
    responses.append(line);
  }
  const timing=row('derived','时序','derived','#74838a');
  m.sections.forEach((s,i)=>{
    const length=sectionEnd(m,i)-s.start;
    if(length<=1e-9)return;
    const names={windup:'前摇',channel:'引导',recovery:'后摇'};
    const label=s.tag&&names[s.tag]||s.name;
    const b=block(timing,s.tag&&s.id===s.tag?s.tag+'-span':'section:'+s.id,label,s.start,length);
    if(s.tag)b.oncontextmenu=e=>context(e,[['编辑',()=>b.click()],['删除阶段',()=>{b.click();document.getElementById('del')!.click();}]]);
  });
  for(const n of m.notifies)if(!removedWindow(n)&&['CancelWindow','InputBuffer','HitWindow','Commit'].includes(n.class)){
    const b=block(timing,'derived:'+n.key,n.class,n.at,n.duration);b.onclick=()=>h.select(n.key);
    if(n.class==='Commit')timing.style.setProperty('--commit',pct(n.at));
  }
  for(const c of m.curves??[]){
    const rail=row('curve:'+c.id,c.name,'curve','#69a4c4',()=>h.select('curve:'+c.id));
    for(const [i,k] of c.keys.entries())block(rail,'curve:'+c.id+':'+i,String(k.y),k.x).onclick=()=>h.select('curve:'+c.id);
  }
  root.scrollTo(...scroll as [number,number]);
}
