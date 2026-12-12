import { anchors, clipSpan, maxFxCount, type AxisClip } from '../timeline/axis';
import { channelNames, localTime, recordKey, sampleChannel, trimKeys, type Channel } from '../timeline/automation';
import { automationControls, drawCurveTrack } from '../timeline/curveTrack';
import { command } from '../timeline/contentBrowser';
import { fxObject } from '../objects/catalog';
import { effectClip, effectStart, releaseTime, setEffectStart, speedEffect, writeEffect } from './clipTiming';
import type { Notify, SkillMontage } from '../montage/model';
import type { Studio } from './montageCommands';
import { item } from './montageEdits';
import { favorite, starred, speedValue, trimValues } from '../objects/workbench';

export function effectActions(h:Studio,n:Notify):[string,()=>void][] {
  const clip=effectClip(h.value,n),asset=clip.asset,ref='fx/'+asset;
  return [
    ['打开特效资产',()=>{h.select(n.key);h.open({kind:'fx',id:asset});}],
    ['加速',()=>speedValue(clip.speed,s=>updateEffect(h,n.key,c=>speedEffect(c,s)))],
    ['裁剪',()=>trimValues(clip.trim,clip.duration,clip.speed,
      (t,d)=>updateEffect(h,n.key,c=>{
        trimKeys(c,(t-c.trim)/c.speed);c.trim=t;c.duration=d;
      }),t=>h.seek(Math.round((effectStart(h.value,n)+(t-clip.trim)/clip.speed)*60)))],
    [starred(ref)?'取消收藏':'收藏',()=>{
      favorite(ref);
      document.dispatchEvent(new Event('dr-favorite-change'));
    }],
  ];
}

let selection='',armed:Channel|undefined,expanded:Channel|undefined;
let cursor=0;
let sync:(()=>void)[]=[];
export function syncClipFields(frame:number){
  cursor=frame;
  for(const update of sync)update();
}
export function updateEffect(h:Studio,key:string,change:(c:AxisClip,n:Notify,m:SkillMontage)=>void){
  h.edit(m=>{
    const n=m.notifies.find(a=>a.key===key)!;
    const c=effectClip(m,n);
    const previous=c.at;
    change(c,n,m);
    if(previous!==c.at)setEffectStart(m,n,c.at+(c.trigger==='release'?releaseTime(m):0));
    writeEffect(m,n,c);
  },key);
}
const axes=['x','y','z'] as const;
const names={...channelNames,gain:'特效强度'};
const anchorNames=['施法者','武器','右手','左手','目标','地面','投射物'];
const triggers={start:'起手',release:'释放',hit:'命中',pulse:'脉冲',projectile:'投射物'};

/** Keep skill defaults on the skill itself. A selection exposes just its track and clip. */
export function clipDetails(panel:HTMLElement,h:Studio) {
  const {value:m,selected:key}=h,n=item(m,key);
  const track=m.tracks.find(t=>n&&'class'in n?n.track===t.id:key==='lane:'+t.id)
    ??m.slots.find(s=>n&&'asset'in n?s.segments.includes(n):key==='lane:'+s.id);
  const boundary=key.startsWith('section:');
  const head=panel.closest('.inspector')?.querySelector('h2');
  if(head)head.textContent=track?'轨道详情 · '+track.name:boundary?'阶段详情':'技能详情';
  sync=[];cursor=h.frame;
  if(selection!==m.id+'/'+key){
    selection=m.id+'/'+key;
    expanded=armed=undefined;
    if(panel.parentElement)panel.parentElement.scrollTop=0;
  }
  if(!n&&!track)return;
  const chain=panel.querySelector('.section-chain');
  if(chain)while(chain.nextSibling)chain.nextSibling.remove();
  chain?.remove();
  const nav=document.createElement('nav');nav.className='axis-sections';
  if(n&&track)nav.append(command('轨道属性',()=>h.select('lane:'+track.id)));
  if(n)nav.append(command('复制',()=>document.getElementById('copy')!.click()),
    command('删除',()=>document.getElementById('del')!.click()));
  nav.append(command('技能属性',()=>h.select('skill')));
  panel.prepend(nav);
  if(!n||!('class'in n)||!n.fx)return;
  const c=effectClip(m,n),start=effectStart(m,n);
  const card=panel.querySelector<HTMLElement>('.asset-reference');
  const advanced=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='高级 · 通知与条件';advanced.append(summary);
  for(const child of [...panel.children])if(child!==card&&child!==nav&&child.tagName!=='LABEL')advanced.append(child);
  panel.replaceChildren(nav);if(card)panel.append(card);
  const write=(op:(v:AxisClip,notify:Notify,m:SkillMontage)=>void)=>updateEffect(h,key,op);
  const time=()=>localTime(c,cursor/60-start);
  const title=(name:string)=>{const t=document.createElement('h3');t.textContent=name;panel.append(t);};
  function pick(label:string,choices:[string,string][],value:string,change:(v:string)=>void){
    const l=document.createElement('label'),s=document.createElement('select');
    s.ariaLabel=label;for(const [id,text] of choices)s.add(new Option(text,id));
    s.value=value;s.onchange=()=>change(s.value);l.append(label,s);panel.append(l);
  }
  function number(label:string,value:number,min:number,max:number,step:number,
    set:(a:AxisClip,value:number)=>void,channel?:Channel) {
    const row=document.createElement('label'),pair=document.createElement('span');
    const input=document.createElement('input'),range=document.createElement('input');
    input.type='number';input.min=String(min);input.step=step===1?'1':'any';input.ariaLabel=label;
    range.type='range';range.min=String(min);range.max=String(Math.max(value,max));range.step=String(step);
    range.ariaLabel='调整 · '+label;
    if(channel==='opacity'||step===1)input.max=String(max);
    const display=(v:number)=>{input.value=String(+v.toFixed(6));range.value=String(v);};
    display(value);
    const commit=(v:number)=>{
      if(!Number.isFinite(v)||v<min||(step===1&&(!Number.isInteger(v)||v>max))||(channel==='opacity'&&v>1)){
        display(value);h.error('请检查数值范围 · '+label);return;
      }
      write(a=>{if(channel&&armed===channel)recordKey(a,channel,time(),v);else set(a,v);});
    };
    input.onchange=()=>commit(input.valueAsNumber);
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();input.blur();}};
    range.oninput=()=>{input.value=range.value;};
    range.onchange=()=>commit(Number(range.value));
    pair.className='scrub-value';pair.append(range,input);row.append(label,pair);panel.append(row);
    if(!channel)return;
    const keys=c.curves?.[channel],recording=armed===channel;
    const toggle=()=>{
      expanded=channel;
      armed=recording?undefined:channel;
      if(!keys)write(a=>recordKey(a,channel,time(),sampleChannel(c,channel,time())));
      else h.select(key);
    };
    const diamond=command(keys?'◆':'◇',toggle);
    diamond.className='keyframe';diamond.ariaLabel='关键帧 · '+label;
    diamond.title='开始或停止录制，调整数值将写入当前帧';diamond.ariaPressed=String(recording);
    pair.append(diamond);
    if(!keys)return;
    input.disabled=range.disabled=!recording;
    const update=()=>{
      if(document.activeElement!==input && !range.matches(':active'))display(sampleChannel(c,channel,time()));
      diamond.classList.toggle('at-key',keys.some(p=>Math.abs(p.x-time())<1e-6));
    };
    sync.push(update);update();
    if(expanded===channel)automationControls(panel,label,keys,c.duration,min,max,recording,
      points=>write(a=>{(a.curves??={})[channel]=points;}),toggle,
      ()=>write(a=>recordKey(a,channel,time(),sampleChannel(c,channel,time()))),
      ()=>{expanded=armed=undefined;write(a=>{delete a.curves?.[channel];});});
  }
  title('播放时间');
  pick('触发',Object.entries(triggers),c.trigger,value=>{
    h.edit(d=>{
      const cue=d.notifies.find(a=>a.key===key)!;
      const trigger=value as AxisClip['trigger'];
      if(trigger==='start'||trigger==='release')delete cue.on;
      else cue.on={event:trigger};
      (cue.params??={}).trigger=trigger;
      setEffectStart(d,cue,Math.max(0,c.at)+(trigger==='release'?releaseTime(d):0));
    },key);
  });
  number('延迟 / 秒',c.at,0,4,.001,(a,v)=>{a.at=v;});
  number('时长 / 秒',c.duration,.001,5,.001,(a,v)=>{a.duration=v;});
  number('播放数量',c.count??1,1,maxFxCount,1,(a,v)=>{a.count=v;});
  if((c.count??1)>1){
    number('起始间隔 / 秒',c.interval??c.duration,0,3,.001,(a,v)=>{a.interval=v;});
    number('每次旋转 / 度',c.yawStep??0,-360,360,.1,(a,v)=>{a.yawStep=v;});
  }
  const span=document.createElement('small');
  span.textContent=`预计 ${+start.toFixed(3)} – ${+(start+clipSpan(c)).toFixed(3)} 秒 · ${Math.round(clipSpan(c)*60)} 帧`;
  panel.append(span);
  number('素材起点 / 秒',c.trim,0,5,.001,(a,v)=>{a.trim=v;});
  number('播放速度',c.speed,.001,4,.001,speedEffect);
  title('外观与位置');
  for(const channel of ['gain','scale','opacity','red','green','blue','x','y','z','yaw','pitch','roll'] as const){
    const pos=axes.indexOf(channel as typeof axes[number]);
    const angle=['yaw','pitch','roll'].includes(channel);
    const max=angle?360:pos>=0?10:channel==='opacity'?1:4;
    number(names[channel],sampleChannel(c,channel,time()),angle||pos>=0?-max:0,max,angle?.1:.001,
      (a,v)=>{if(channel==='x'||channel==='y'||channel==='z')a.offset[pos]=v;else a[channel]=v;},channel);
  }
  pick('挂点',anchors.map((a,i)=>[a,anchorNames[i]]),c.anchor,v=>write(a=>{a.anchor=v as AxisClip['anchor'];}));
  for(const p of fxObject(c.asset)?.parameters??[]){
    number(p.name,c.parameters?.[p.id]??p.value,p.min,p.max,.001,(a,v)=>{(a.parameters??={})[p.id]=Math.min(p.max,v);});
  }
  panel.append(advanced);
}

export function clipEnvelope(root:HTMLElement,h:Studio){
  const n=h.value.notifies.find(v=>v.key===h.selected);
  if(!n?.fx)return;
  const c=effectClip(h.value,n),channel=expanded??Object.keys(c.curves??{})[0] as Channel|undefined;
  if(!channel||!c.curves?.[channel])return;
  const host=[...root.querySelectorAll<HTMLElement>('.block')].find(el=>el.dataset.key===n.key)?.closest<HTMLElement>('.lane');
  if(!host)return;
  const line=document.createElement('div'),name=document.createElement('span'),rail=document.createElement('div');
  line.className='lane curve-lane';line.style.minWidth=host.style.minWidth;rail.className='track';
  name.textContent='◆ '+names[channel];
  name.onclick=()=>{expanded=channel;h.select(n.key);};
  line.append(name,rail);host.after(line);
  drawCurveTrack(rail,c.curves[channel],effectStart(h.value,n),c.duration,h.end/60,
    t=>h.seek(Math.round(t*60)),keys=>updateEffect(h,n.key,a=>{(a.curves??={})[channel]=keys;}));
}
