import { actions, actionInputs, events, functions } from '../montage/logic/library';
import type { Action, EventRef, Expr, NotifyClass, SkillMontage, ValueType, VariableDecl } from '../montage/model';
import { validateClass, validateMontage } from '../montage/validate';
import { battles } from '../objects/battleAssets';
import { activeProject } from '../objects/project';
import { command, dialogPage, chooseAsset } from '../timeline/contentBrowser';
import { fieldTable } from './fieldTable';

const labels:Record<ValueType,string>={number:'数值',boolean:'布尔',text:'文本',unit:'单位',point:'坐标',group:'单位组'};
const types=Object.keys(labels) as ValueType[];
const initial=(t:ValueType)=>({number:0,boolean:true,text:'',unit:-1,point:{x:0,z:0},group:[]})[t];
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{
  const e=document.createElement(tag);e.textContent=text;return e;
};
function box(title:string){
  const d=dialogPage(title);d.classList.add('logic-dialog');return d;
}
function input(title:string,value:string,set:(v:string)=>void){
  const l=el('label',title),i=el('input');i.value=value;i.onchange=()=>set(i.value);i.ariaLabel=title;l.append(i);return l;
}
function toggle(title:string,value:boolean,set:(v:boolean)=>void){
  const l=el('label',title),i=el('input');i.type='checkbox';i.checked=value;i.onchange=()=>set(i.checked);l.prepend(i);return l;
}
function menu(title:string,items:Iterable<[string,{group:string;text:string}]>,pick:(id:string)=>void){
  const d=box(title),list=el('div'),q=el('input'),groups=new Map<string,HTMLElement>();
  q.type='search';q.placeholder='查找';d.append(q,list);q.focus();
  for(const [id,line] of items){
    let g=groups.get(line.group);
    if(!g){g=el('section');g.append(el('h3',line.group));list.append(g);groups.set(line.group,g);}
    const b=command(line.text.replace(/\{\d+\}/g,'…'),()=>{d.close();pick(id);});b.dataset.op=id;g.append(b);
  }
  q.oninput=()=>{for(const b of list.querySelectorAll('button'))b.hidden=!(b.textContent+b.dataset.op!).includes(q.value);};
}
function sentence(text:string,part:(i:number)=>HTMLElement){
  const span=el('span');span.className='sentence';
  for(const chunk of text.split(/(\{\d+\})/g))span.append(/^\{\d+\}$/.test(chunk)?part(Number(chunk.slice(1,-1))):chunk);
  return span;
}
type Line=Action|EventRef|Expr;
type Kind='event'|'condition'|'action';
interface Scope {variables:VariableDecl[];m?:SkillMontage;draw:()=>void}
let copied:{kind:Kind;line:Line}|undefined;
function presets(s:Scope,k:string,i:number){
  const {m}=s;
  if(k==='set'&&i===0)return s.variables.map(v=>v.name);
  if(['entered','left','jump','rate','next','section'].includes(k))return m?.sections.map(v=>v.id);
  if(['hit','miss','blocked','fired','began','finished','pulse'].includes(k))return m?.notifies.map(n=>n.key);
  if(k==='curve')return m?.curves?.map(v=>v.id);
  if(k==='enable')return m?.triggers?.map(v=>v.id);
  if(k==='units')return ['circle','cone','line','ring'];
  if(k==='flag')return ['stunned','rooted','knockbackImmune'];
  if(['pressed','released','charges','cooldown','refund'].includes(k))return m?[m.id]:[];
  return [];
}
function expression(id:string):Expr{return {fn:id,args:functions.get(id)!.inputs.map(initial)};}
function hole(s:Scope,type:ValueType,v:Expr,set:(v:Expr)=>void,choices:string[]=[],literal=false):HTMLElement{
  const outer=el('span');
  const fn=typeof v==='object'&&'fn'in v?v:undefined;
  const pick=(next:Expr)=>{set(next);s.draw();};
  const label=fn?'ƒ':typeof v==='object'&&'var'in v?v.var:typeof v==='boolean'?v?'真':'假':typeof v==='object'?JSON.stringify(v):String(v)||'任意';
  const b=command(label,()=>{
    const d=box('参数 · '+labels[type]);
    const done=(v:Expr)=>{d.close();pick(v);};
    const preset:Expr[]=type==='text'?choices:type==='boolean'?[true,false]:type==='number'?[0,1,2,10]:[];
    d.append(el('h3','预设'));
    if(!literal&&type==='unit')for(const k of ['caster','target','hitUnit','triggerUnit'])d.append(command(functions.get(k)!.text,()=>done(expression(k))));
    for(const value of preset)d.append(command(value===true?'真':value===false?'假':String(value),()=>done(value)));
    if(!literal){
      d.append(el('h3','变量'));
      for(const a of s.variables)if(a.type===type)d.append(command(a.name,()=>done({var:a.name})));
      d.append(el('h3','函数'),command('选择函数',()=>menu('选择函数',[...functions].filter(([,f])=>f.result===type),id=>done(expression(id)))));
    }
    const i=el('input'),err=el('output');i.ariaLabel='值';
    i.value=typeof v==='object'?JSON.stringify(fn||'var'in v?initial(type):v):String(v);
    if(type==='number'||type==='unit'){i.type='number';i.step='any';}
    const accept=()=>{
      try{done(type==='text'?i.value:JSON.parse(i.value));}catch{err.textContent='值格式无效';}
    };
    d.append(el('h3','值'),i,command('确定',accept),err);i.onkeydown=e=>{if(e.key==='Enter')accept();};i.select();
  });
  b.className='logic-hole';b.title=labels[type];outer.append(b);
  if(fn){
    const f=functions.get(fn.fn);
    if(f)outer.append('(',sentence(f.text,i=>hole(s,f.inputs[i],fn.args[i],x=>fn.args[i]=x,presets(s,fn.fn,i))),')');
  }
  return outer;
}

function lines(s:Scope,title:string,kind:Kind,list:Line[]){
  const area=el('section'),heading=el('h3',title);area.className='logic-lines';area.append(heading);
  const append=(line:Line)=>{list.push(line);s.draw();};
  const add=()=>{
    if(kind==='event')return menu('选择事件',events,event=>append({event}));
    if(kind==='condition')return menu('选择条件',[...functions].filter(([,f])=>f.result==='boolean'),id=>append(expression(id)));
    menu('选择动作',actions,action=>{
      const a:Action={action,args:actions.get(action)!.inputs.map(initial)};
      if(action==='effects'||action==='groupEffects'){
        a.battle='damage';a.args=[action==='effects'?expression('target'):[],1];
      }
      if(action==='set'&&s.variables.length)a.args=[s.variables[0].name,s.variables[0].initial];
      if(action==='rate')a.args=[s.m?.sections[0].id??'',1];
      append(a);
    });
  };
  const paste=()=>{if(copied?.kind===kind)append(structuredClone(copied.line));};
  heading.append(command('添加'+title,add),command('粘贴',paste));
  let drag=-1;
  list.forEach((v,j)=>{
    const row=el('div');row.className='logic-line';row.tabIndex=0;row.draggable=true;
    row.ondragstart=e=>{drag=j;e.dataTransfer?.setData('text/plain',String(j));};
    row.ondragover=e=>e.preventDefault();row.ondrop=e=>{e.preventDefault();if(drag>=0){list.splice(j,0,list.splice(drag,1)[0]);s.draw();}};
    const copy=()=>{copied={kind,line:structuredClone(v)};};
    row.onkeydown=e=>{if(e.ctrlKey||e.metaKey){if(e.key==='c')copy();else if(e.key==='v')paste();else return;e.preventDefault();}};
    const disabled=typeof v==='object'&&'disabled' in v&&!!v.disabled;
    row.classList.toggle('disabled',disabled);
    row.append(toggle('',!disabled,on=>{
      if(typeof v==='object'&&('action'in v||'event'in v||'fn'in v))v.disabled=!on;
      else list[j]={fn:'and',args:[v as Expr,true],disabled:!on};s.draw();
    }));
    if(kind==='event'){
      const r=v as EventRef,f=events.get(r.event)!;
      row.append(sentence(f.text,i=>hole(s,f.inputs[i],r.event==='resource'?r.threshold??0:r.key??'',x=>{
        if(r.event==='resource')r.threshold=Number(x);else r.key=String(x);
      },presets(s,r.event,i),true)));
    }else if(kind==='condition')row.append(hole(s,'boolean',v as Expr,x=>list[j]=x));
    else{
      const a=v as Action,f=actions.get(a.action)!,args=a.args??=[],inputs=actionInputs(a,new Map(s.variables.map(v=>[v.name,v.type])));
      row.append(sentence(f.text,i=>hole(s,inputs[i],args[i],x=>{
        args[i]=x;
        if(i===0&&a.action==='set')args[1]=s.variables.find(v=>v.name===x)?.initial??0;
      },presets(s,a.action,i),a.action==='set'&&i===0)));
      if(a.action==='effects'||a.action==='groupEffects')row.append(command(a.battle??'内联效果',()=>chooseAsset('战斗效果',
        [...battles.values()].map(b=>({kind:'battle',id:b.id,name:b.name})),r=>{a.battle=r.id;delete a.effects;s.draw();})),
        command('编辑效果',()=>{
          const d=box('效果列表');const edit=structuredClone(a);
          if(edit.battle){edit.effects=[structuredClone(battles.get(edit.battle)!.effect)];delete edit.battle;}
          d.append(fieldTable('action','执行效果',edit,undefined,next=>{delete a.battle;Object.assign(a,next);d.close();s.draw();},{open:true,locked:['action','args']}));
        }));
      if(a.action==='timer')row.append(toggle('结束后保留',!!a.outlive,on=>a.outlive=on));
    }
    row.append(command('复制',copy),command('删除',()=>{list.splice(j,1);s.draw();}));area.append(row);
    if(kind==='action'){
      const a=v as Action;
      if(a.action==='if'||a.action==='each')area.append(lines(s,a.action==='if'?'则':'执行','action',a.then??=[]));
      if(a.action==='if')area.append(lines(s,'否则','action',a.else??=[]));
    }
  });
  return area;
}

export function conditions(m:SkillMontage|undefined,data:Expr[],save:(value:Expr[])=>void){
  const d=box('条件'),v=structuredClone(data),body=el('div');
  function draw(){body.replaceChildren(lines({m,variables:m?.variables??[],draw},'条件','condition',v));}
  d.append(body,command('应用条件',()=>{save(v);d.close();}));draw();
}
function variables(s:Scope,title:string){
  const d=box(title),body=el('div'),items=s.variables;
  const draw=()=>{
    body.replaceChildren();
    items.forEach((v,i)=>{
      const pick=el('select');pick.ariaLabel='变量类型';for(const k of types)pick.add(new Option(labels[k],k));pick.value=v.type;
      pick.onchange=()=>{v.type=pick.value as ValueType;v.initial=initial(v.type);draw();};
      const row=el('div');row.className='logic-line';
      row.append(input('名称',v.name,x=>v.name=x),pick,el('span','初始值'),hole({...s,draw},v.type,v.initial,x=>v.initial=x as VariableDecl['initial'],[],true),
        command('删除',()=>{items.splice(i,1);draw();}));body.append(row);
    });
  };
  d.append(body,command('添加变量',()=>{items.push({name:'变量'+(items.length+1),type:'number',initial:0});draw();}));
  d.addEventListener('close',s.draw);draw();
}
export function triggerEditor(asset:SkillMontage|NotifyClass,save:(value:SkillMontage|NotifyClass)=>void,openVariables=false){
  const data=structuredClone(asset),m='version'in data?data:undefined,cls='parameters'in data?data:undefined;
  const d=box((m?'触发器':'通知类')+' · '+data.id),body=el('div'),tree=el('aside'),panel=el('div'),bar=el('footer'),out=el('output');
  d.classList.add('trigger-dialog');body.className='logic-body';body.append(tree,panel);d.append(body,out,bar);
  const scope:Scope={m,draw,variables:cls?cls.parameters:(m!.variables??=[])};
  const vars=()=>variables(scope,cls?'参数':'变量');
  let index=0;
  function draw(){
    tree.replaceChildren(el('h3',data.id));panel.replaceChildren();
    if(m){
      const triggers=m.triggers??=[];
      triggers.forEach((t,i)=>{
        const b=command(t.name,()=>{index=i;draw();});b.ariaPressed=String(i===index);tree.append(b);
      });
      tree.append(command('新建触发器',()=>{index=triggers.length;triggers.push({id:crypto.randomUUID(),name:'触发器 '+(index+1),events:[],conditions:[],actions:[]});draw();}));
      const t=triggers[index];
      if(t){
        panel.append(input('名称',t.name,x=>{t.name=x;tree.querySelectorAll('button')[index].textContent=x;}),
          toggle('启用',t.enabled!==false,on=>t.enabled=on),command('删除触发器',()=>{triggers.splice(index,1);index=0;draw();}),
          input('注释',t.comment??'',x=>t.comment=x),lines(scope,'事件','event',t.events),lines(scope,'条件','condition',t.conditions),lines(scope,'动作','action',t.actions));
      }
      tree.append(el('h3','通知类'));
      for(const c of activeProject.notifyClasses??[])tree.append(command(c.name,()=>document.dispatchEvent(new CustomEvent('dr-notify',{detail:c.id}))));
    }
    if(cls){
      const select=el('select');select.add(new Option('即时','instant'));select.add(new Option('状态','state'));select.value=cls.kind;
      select.onchange=()=>{cls.kind=select.value as NotifyClass['kind'];draw();};
      panel.append(input('名称',cls.name,x=>cls.name=x),select,lines(scope,'开始','action',cls.onBegin??=[]));
      if(cls.kind==='state')panel.append(lines(scope,'每帧','action',cls.onTick??=[]),lines(scope,'结束','action',cls.onEnd??=[]));
    }
    tree.append(el('h3',cls?'参数':'变量'),command(cls?'参数表':'变量表',vars));
    for(const v of scope.variables)tree.append(command(v.name+' : '+labels[v.type]+' = '+JSON.stringify(v.initial),vars));
  }
  const key=(e:KeyboardEvent)=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='b'&&[...document.querySelectorAll('dialog[open]')].at(-1)===d){
      e.preventDefault();e.stopImmediatePropagation();vars();
    }
  };
  document.addEventListener('keydown',key,true);
  d.addEventListener('close',()=>document.removeEventListener('keydown',key,true));
  bar.append(command('查看数据',()=>{const page=box('查看数据');page.append(el('pre',JSON.stringify(data,null,2)));}),command('应用到草稿',()=>{
    try{if(cls)validateClass(cls);else validateMontage(m);save(data);d.close();}catch(e){out.textContent=String(e);}
  }));
  draw();if(openVariables)vars();
}
