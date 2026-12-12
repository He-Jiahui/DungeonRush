import { command, checkControl, numberControl, selectControl, textControl } from '../timeline/authorControls';
import { assetReference } from '../timeline/assetReference';
import { animationConditions, lifecycleConditions, checkMachine, conditions, stepMachine,
  type Machine, type Condition, type Cursor, type Signals } from './stateMachine';
import type { UnitObject } from './catalog';

export function statePage(u:UnitObject,kind:'animation'|'lifecycle',assets:[string,string][],save:()=>void){
  const animation=kind==='animation';
  const graph:Machine=structuredClone(u[kind]??{initial:'start',states:[{id:'start',name:animation?'待机':'第一阶段'}],edges:[]});
  let selected=graph.initial,linking=false,cursor:Cursor|undefined;
  const d=document.createElement('dialog');
  d.className='machine-editor';
  document.body.append(d);
  d.onclose=()=>d.remove();
  const inputs:Signals={hp:1,speed:0,distance:4,casting:false};
  function draw(){
    d.innerHTML='<header></header><div><section class="machine-map"></section><section class="machine-fields"></section></div><footer></footer><output></output>';
    const header=d.querySelector('header')!,map=d.querySelector<HTMLElement>('.machine-map')!,
      panel=d.querySelector<HTMLElement>('.machine-fields')!,foot=d.querySelector('footer')!,note=d.querySelector('output')!;
    const states=graph.states.map(s=>[s.id,s.name] as [string,string]);
    const selectedState=graph.states.find(s=>s.id===selected)!;
    const actions=animation?animationConditions:lifecycleConditions;
    function connect(to:string) {
      graph.edges.push({from:selected,to,when:animation?'moving':'health',value:animation?.1:.5,priority:0,blend:animation?.15:0});
      linking=false;draw();
    }
    header.append(animation?'动作动画状态机':'敌人生命周期',command('＋ 状态',()=>{
      selected=crypto.randomUUID();
      graph.states.push({id:selected,name:'状态 '+(states.length+1)});
      linking=false;draw();
    }),command(linking?'取消连线':'从当前状态连线',()=>{linking=!linking;draw();}));
    selectControl(header,'起始状态',states,graph.initial,v=>{graph.initial=v;cursor=undefined;draw();});
    header.append(command('取消',()=>d.close()),command('应用',()=>{
      try{
        const skills=[...new Set([...u.abilities,...graph.states.flatMap(s=>s.skill?[s.skill.id]:[])])];
        checkMachine(graph,kind,skills);
        u[kind]=graph;u.abilities=skills;save();d.close();
      }catch(e){note.textContent=String(e);}
    }));
    if(u[kind])header.append(command('移除状态机',()=>{delete u[kind];save();d.close();}));
    for(const s of graph.states){
      const card=document.createElement('article');
      const name=command((graph.initial===s.id?'▶ ':'')+s.name,()=>{
        if(linking&&s.id!==selected)connect(s.id);
        else{selected=s.id;linking=false;draw();}
      });
      name.ariaPressed=String(s.id===selected);
      card.dataset.state=s.id;
      card.classList.toggle('running',cursor?.id===s.id);
      card.append(name,s.motion?.id||s.skill?.id?'  '+(assets.find(a=>a[0]===(s.motion??s.skill)?.id)?.[1]??'待映射'):'');
      for(const e of graph.edges.filter(e=>e.from===s.id||e.from==='*')){
        const link=command((e.from==='*'?'任意态 · ':'')+conditions[e.when]+
          (['hit','casting','ready','dead'].includes(e.when)?'':' '+e.value)+' → '+states.find(a=>a[0]===e.to)?.[1],
          ()=>{selected=s.id;draw();d.querySelector('[data-edge="'+graph.edges.indexOf(e)+'"]')?.scrollIntoView({block:'center'});});
        link.className=cursor?.edge===e?'traversed':'';
        card.append(link);
      }
      map.append(card);
    }
    textControl(panel,'状态名称',selectedState.name,v=>{selectedState.name=v;draw();});
    const ref=(k:'motion'|'skill')=>{
      assetReference(panel,{kind:k,label:animation?'播放动作':'入场施放技能',compact:true,id:selectedState[k]?.id??'',choices:assets,
        replace:id=>{if(k==='motion')selectedState.motion={kind:k,id};else selectedState.skill={kind:k,id};draw();}});
      if(selectedState[k])panel.append(command('清除引用',()=>{delete selectedState[k];draw();}));
    };
    if(animation){
      ref('motion');
      checkControl(panel,'循环',selectedState.loop??true,v=>selectedState.loop=v);
      numberControl(panel,'倍率',selectedState.speed??1,v=>selectedState.speed=v,0);
    }else{
      ref('skill');
      numberControl(panel,'重复间隔 / 秒（0 仅一次）',selectedState.interval??0,v=>selectedState.interval=v,0);
      checkControl(panel,'靠近目标',selectedState.approach!==undefined,v=>{if(v)selectedState.approach=2;else delete selectedState.approach;draw();});
      if(selectedState.approach!==undefined)numberControl(panel,'停止距离 / 米',selectedState.approach,v=>selectedState.approach=v,0);
    }
    if(states.length>1)panel.append(command('删除状态及连线',()=>{
      graph.states=graph.states.filter(v=>v.id!==selected);
      graph.edges=graph.edges.filter(e=>e.from!==selected&&e.to!==selected);
      if(graph.initial===selected)graph.initial=graph.states[0].id;
      selected=graph.initial;cursor=undefined;draw();
    }));
    for(const e of graph.edges.filter(e=>e.from===selected||e.from==='*')){
      const box=document.createElement('fieldset');box.dataset.edge=String(graph.edges.indexOf(e));panel.append(box);
      selectControl(box,'从',[['*','任意状态'],...states.filter(([id])=>id!==e.to)],e.from,v=>{e.from=v;draw();});
      selectControl(box,'转到',states.filter(([id])=>id!==e.from),e.to,v=>{e.to=v;draw();});
      selectControl(box,'条件',actions.map(k=>[k,conditions[k]]),e.when,v=>{e.when=v as Condition;draw();});
      if(!['hit','dead','casting','ready'].includes(e.when))numberControl(box,'阈值',e.value,v=>{e.value=v;draw();},0,e.when==='health'?1:Infinity);
      numberControl(box,'优先级',e.priority,v=>e.priority=v);
      if(animation)numberControl(box,'过渡 / 秒',e.blend,v=>e.blend=v,0);
      box.append(command('删除连线',()=>{graph.edges.splice(graph.edges.indexOf(e),1);draw();}));
    }
    numberControl(foot,'生命比例',inputs.hp,v=>inputs.hp=v,0,1);
    if(animation){
      numberControl(foot,'速度',inputs.speed!,v=>inputs.speed=v,0);
      checkControl(foot,'受击',!!inputs.hit,v=>inputs.hit=v);
    }else numberControl(foot,'距离',inputs.distance!,v=>inputs.distance=v,0);
    checkControl(foot,'施法中',inputs.casting,v=>inputs.casting=v);
    foot.append(command('试跑 0.1 秒',()=>{cursor=stepMachine(graph,cursor,{...inputs,dead:inputs.hp===0},.1);draw();}),
      command('重置',()=>{cursor=undefined;draw();}));
    note.textContent=linking?'点击左侧目标状态建立转移':cursor?'正在试跑 · '+graph.states.find(s=>s.id===cursor?.id)?.name+' · '+cursor.age.toFixed(1)+' 秒':
      animation?'技能动作轨优先于状态动作。留空时使用单位的默认动作。':'应用后由阶段状态机接管 AI。移除后恢复原控制器。';
  }
  draw();d.showModal();
}
