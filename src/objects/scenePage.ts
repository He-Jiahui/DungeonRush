import {authoredWaves} from '../run/encounterSites';
import {allStatuses} from '../core/registry';
import {buildLayout} from '../run/layout';
import {Grid} from '../sim/geometry';
import {getBlueprint} from '../run/dungeons';
import {units} from './install';
import {command,section,textControl,numberControl,checkControl,selectControl} from '../timeline/authorControls';
import {assetReference} from '../timeline/assetReference';
import {regionMap} from './regionMap';
import {sceneAsset,type SceneRule,type SceneAction,type SceneCondition} from './worldContent';
import {worldHistory} from './worldHistory';
const views=new Map<string,{tab:string;region:string;rule:string;wave:string;point?:string}>();
const uid=()=>globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2);
export function scenePage(host:HTMLElement,id:string,dirty:(name:string)=>void,focus?:string){
  const view=views.get(id)??{tab:'区域',region:'',rule:'',wave:''};views.set(id,view);
  const initial=sceneAsset(id),layout=buildLayout(initial.source,242),base=getBlueprint(initial.source);
  const grid=new Grid(layout);
  if(focus){
    if(initial.placements?.some(p=>p.id===focus)){view.tab='放置单位';view.point=focus;}
    else if(initial.waves.some(p=>p.id===focus)){view.tab='怪物波次';view.wave=focus;}
    else if(initial.rules.some(p=>p.id===focus)){view.tab='触发器';view.rule=focus;}
  }
  function render(){
    const draft=structuredClone(sceneAsset(id));
    host.innerHTML='<section class="world-editor"><header><h2></h2><nav></nav></header><div class="world-columns"><section class="scene-map"><div></div><small>金色标记为队伍出生点</small></section><section class="world-fields"></section></div></section>';
    host.querySelector('h2')!.textContent=draft.name;const tabs=host.querySelector('nav')!,fields=host.querySelector<HTMLElement>('.world-fields')!;
    for(const name of ['区域','放置单位','怪物波次','触发器','原生竞技场']){const btn=command(name,()=>{view.tab=name;render();});btn.ariaPressed=String(view.tab===name);tabs.append(btn);}
    const commit=worldHistory(tabs,draft,dirty,render);
    const save=()=>{
      const point=draft.placements?.find(p=>p.id===view.point);
      if(point&&view.tab==='放置单位')Object.assign(point,grid.nearestWalkable({x:point.x,z:point.z},.6));
      commit();
    };
    const regions=draft.regions.map(r=>[r.id,r.name] as const),waves=draft.waves.map(w=>[w.id,w.name] as const);
    const enemyChoices:[string,string][]=[...units().values()].filter(u=>!u.player).map(u=>[u.id,u.name]);const statuses:[string,string][]=allStatuses().map(s=>[s.id,s.name]);
    const points=draft.placements??[];
    const place=(id:string,x:number,z:number)=>{
      const p={id:uid(),name:enemyChoices.find(c=>c[0]===id)![1]+' '+(points.length+1),
        x,z,yaw:0,unit:{kind:'unit' as const,id},onStart:true,inCombat:false};
      (draft.placements??=[]).push(p);view.point=p.id;view.tab='放置单位';save();
    };
    regionMap(host.querySelector('.scene-map div')!,layout,draft.regions,view.region,k=>{view.region=k;view.tab='区域';render();},save,{
      items:points,active:view.point,accepts:k=>enemyChoices.some(c=>c[0]===k),add:place,
      pick:(key,moved)=>{view.point=key;view.tab='放置单位';if(moved)save();else render();},
    });
    host.querySelector('small')!.textContent='金色方块是出生点 · 从抽屉拖入单位，拖动圆点调整位置';
    if(view.tab==='放置单位'){
      assetReference(fields,{kind:'unit',label:'放置到出生点',id:'',choices:enemyChoices,compact:true,
        replace:k=>place(k,layout.spawn.x,layout.spawn.z)});
      const p=points.find(q=>q.id===view.point)??points[0];if(!p)return;
      view.point=p.id;
      selectControl(fields,'选中单位',points.map(q=>[q.id,q.name]),p.id,k=>{view.point=k;render();});
      textControl(fields,'实例名称',p.name,v=>{p.name=v;save();});
      assetReference(fields,{kind:'unit',label:'单位模板',id:p.unit.id,choices:enemyChoices,compact:true,replace:v=>{p.unit.id=v;save();}});
      for(const [k,name] of [['x','位置 X'],['z','位置 Z'],['yaw','朝向 / 度']] as const)
        numberControl(fields,name,+p[k].toFixed(3),v=>{p[k]=v;save();});
      checkControl(fields,'场景开始时生成',p.onStart,v=>{p.onStart=v;save();});
      checkControl(fields,'立即参战',p.inCombat,v=>{p.inCombat=v;save();});
      const del=command('删除放置',()=>{draft.placements=points.filter(q=>q!==p);save();});
      del.disabled=draft.rules.some(r=>[r.event,...r.conditions,...r.actions].some(a=>'wave'in a&&a.wave===p.id));
      if(del.disabled)del.title='请先解除触发器引用';
      fields.append(command('复制放置',()=>{const copy=structuredClone(p);copy.id=uid();copy.name+=' 副本';copy.z+=2;points.push(copy);view.point=copy.id;save();}),del);
      fields.append(' 位置会吸附到可通行地面。触发器的波次列表可选中该单位。');
    }else if(view.tab==='区域'){
      textControl(fields,'场景名称',draft.name,n=>{draft.name=n;save();});const r=draft.regions.find(r=>r.id===view.region)??draft.regions[0];
      if(r){selectControl(fields,'当前区域',regions,r.id,v=>{view.region=v;render();});textControl(fields,'区域名称',r.name,n=>{r.name=n;save();});
        for(const [k,name] of [['x','中心 X'],['z','中心 Z'],['width','宽度'],['length','长度']] as const)numberControl(fields,name,Math.round(r[k]*100)/100,v=>{r[k]=v;save();},k==='width'||k==='length'?.1:-Infinity);
        const del=command('删除区域',()=>{draft.regions=draft.regions.filter(v=>v.id!==r.id);save();});del.disabled=draft.waves.some(w=>w.region===r.id)||draft.rules.some(t=>'region'in t.event&&t.event.region===r.id);fields.append(del);
      }
      fields.append(command('＋ 区域',()=>{const r={id:uid(),name:'区域 '+(regions.length+1),...layout.spawn,width:5,length:5};draft.regions.push(r);view.region=r.id;save();}));
    }else if(view.tab==='怪物波次'){
      const w=draft.waves.find(w=>w.id===view.wave)??draft.waves[0];
      if(w){selectControl(fields,'当前波次',waves,w.id,v=>{view.wave=v;render();});textControl(fields,'波次名称',w.name,n=>{w.name=n;save();});selectControl(fields,'投放区域',regions,w.region,v=>{w.region=v;save();});
        for(const [i,m] of w.members.entries()){const row=section(fields,'单位 '+(i+1));assetReference(row,{kind:'unit',label:'波次单位',id:m.unit,choices:enemyChoices,compact:true,replace:v=>{m.unit=v;save();}});numberControl(row,'数量',m.count,v=>{m.count=v;save();},1,Infinity,'1');if(w.members.length>1)row.append(command('移除单位',()=>{w.members.splice(i,1);save();}));}
        fields.append(command('＋ 波次单位',()=>{w.members.push({unit:enemyChoices[0][0],count:1});save();}));
        const del=command('删除波次',()=>{draft.waves=draft.waves.filter(x=>x.id!==w.id);save();});del.disabled=draft.rules.some(r=>[r.event,...r.conditions,...r.actions].some(a=>'wave'in a&&a.wave===w.id));fields.append(del);
      }
      const add=command('＋ 波次',()=>{const w={id:uid(),name:'波次 '+(waves.length+1),region:regions[0][0],members:[{unit:'mob.ember.crusher',count:1}]};draft.waves.push(w);view.wave=w.id;save();});add.disabled=!regions.length;fields.append(add);
    }else if(view.tab==='原生竞技场'){
      if(!base.arenas.length)fields.append('当前场景没有原生竞技场，可在怪物波次中添加遭遇。');
      for(const arena of base.arenas){const box=section(fields,arena.room);const rows=(draft.arenas??={})[arena.room]??=structuredClone(authoredWaves(base.info.id,base.rooms.findIndex(r=>r.id===arena.room),arena).waves);
        rows.forEach((w,i)=>{const row=section(box,'第 '+(i+1)+' 波');numberControl(row,'怪物预算',w.budget,n=>{w.budget=n;save();},1);selectControl(row,'生成表',Object.keys(base.tables).map(k=>[k,k]),w.table??arena.table,v=>{w.table=v;save();});if(rows.length>1)row.append(command('移除波次',()=>{rows.splice(i,1);save();}));});box.append(command('＋ 原生波次',()=>{rows.push(structuredClone(rows.at(-1)!));save();}));}
    }else{
      for(const p of points)waves.push([p.id,'单位 · '+p.name]);
      const rule=draft.rules.find(r=>r.id===view.rule)??draft.rules[0];
      const add=command('＋ 触发器',()=>{const r:SceneRule={id:uid(),name:'触发器 '+(draft.rules.length+1),once:true,event:{kind:'start'},conditions:[],actions:[]};draft.rules.push(r);view.rule=r.id;save();});fields.append(add);if(!rule)return;
      selectControl(fields,'当前触发器',draft.rules.map(r=>[r.id,r.name]),rule.id,v=>{view.rule=v;render();});textControl(fields,'触发器名称',rule.name,n=>{rule.name=n;save();});checkControl(fields,'仅触发一次',rule.once,v=>{rule.once=v;save();});
      const event=section(fields,'事件'),conditions=section(fields,'条件 · 全部满足'),actions=section(fields,'动作 · 顺序执行');
      const ev=rule.event;selectControl(event,'事件类型',Object.entries({start:'场景开始',enter:'进入区域',exit:'离开区域',clear:'波次清空',timer:'场景计时'}).filter(([k])=>k==='clear'?waves.length:k==='enter'||k==='exit'?regions.length:true),ev.kind,k=>{
        rule.event=k==='clear'?{kind:k,wave:waves[0][0]}:k==='enter'||k==='exit'?{kind:k,region:regions[0][0]}:k==='timer'?{kind:k,seconds:1}:{kind:'start'};save();});
      if('region'in ev)selectControl(event,'事件区域',regions,ev.region,v=>{ev.region=v;save();});if('wave'in ev)selectControl(event,'监听波次',waves,ev.wave,v=>{ev.wave=v;save();});if(ev.kind==='timer')numberControl(event,'延迟（秒）',ev.seconds,n=>{ev.seconds=n;save();},0);
      rule.conditions.forEach((c,i)=>{const row=section(conditions,'条件 '+(i+1));if(c.kind==='depth')numberControl(row,'最低难度',c.min,n=>{c.min=n;save();},1,50,'1');if(c.kind==='flag'){textControl(row,'标记名',c.name,n=>{c.name=n;save();});checkControl(row,'要求已设置',c.value,v=>{c.value=v;save();});}if(c.kind==='cleared')selectControl(row,'已清空波次',waves,c.wave,v=>{c.wave=v;save();});row.append(command('移除条件',()=>{rule.conditions.splice(i,1);save();}));});
      function condition(c:SceneCondition){rule!.conditions.push(c);save();}
      conditions.append(command('＋ 难度',()=>condition({kind:'depth',min:1})),command('＋ 标记条件',()=>condition({kind:'flag',name:'完成',value:true})));if(waves.length)conditions.append(command('＋ 已清空',()=>condition({kind:'cleared',wave:waves[0][0]})));
      rule.actions.forEach((a,i)=>{const row=section(actions,`${i+1} · `+({spawn:'生成波次',status:'队伍状态',door:'控制门',flag:'修改标记',advance:'完成场景'}[a.kind]));
        if(a.kind==='spawn')selectControl(row,'生成波次',waves,a.wave,v=>{a.wave=v;save();});if(a.kind==='status')assetReference(row,{kind:'status',label:'队伍状态',id:a.status,choices:statuses,compact:true,replace:v=>{a.status=v;save();}});
        if(a.kind==='flag'){textControl(row,'动作标记名',a.name,n=>{a.name=n;save();});checkControl(row,'设置标记',a.value,v=>{a.value=v;save();});}if(a.kind==='door'){selectControl(row,'场景门',layout.doors.map(d=>[d.id,d.id]),a.door,v=>{a.door=v;save();});checkControl(row,'打开',a.open,v=>{a.open=v;save();});}
        if(i)row.append(command('上移动作',()=>{[rule.actions[i],rule.actions[i-1]]=[rule.actions[i-1],a];save();}));row.append(command('移除动作',()=>{rule.actions.splice(i,1);save();}));});
      function action(a:SceneAction){rule!.actions.push(a);save();}
      if(waves.length)actions.append(command('＋ 生成波次',()=>action({kind:'spawn',wave:waves[0][0]})));if(layout.doors.length)actions.append(command('＋ 控制门',()=>action({kind:'door',door:layout.doors[0].id,open:true})));
      actions.append(command('＋ 队伍状态',()=>action({kind:'status',status:'st.chilled'})),command('＋ 修改标记',()=>action({kind:'flag',name:'完成',value:true})),command('＋ 完成场景',()=>action({kind:'advance'})));
      fields.append(command('删除触发器',()=>{draft.rules=draft.rules.filter(r=>r.id!==rule.id);save();}));
    }
  }
  render();
}
