import {allAbilities,hasAbility,getAbility} from '../core/registry';
import type {UnitObject} from './catalog';
import {npcDefaults,type BehaviorNode,type NpcSettings} from './npcBehavior';
import {section,selectControl,numberControl,checkControl,command} from '../timeline/authorControls';
import {assetReference} from '../timeline/assetReference';

export function npcInspector(host:HTMLElement,u:UnitObject,changed:()=>void){
  const cfg=u.npc??npcDefaults(),panel=section(host,'NPC 行为与交互');panel.dataset.field='行为树';
  const save=()=>{u.npc=cfg;changed();};
  selectControl(panel,'NPC 类型',[['enemy','敌人'],['summon','召唤物'],['proxy','技能马甲']],cfg.category,v=>{
    cfg.category=v as NpcSettings['category'];if(v==='proxy'&&!u.npc)Object.assign(cfg,{canBeHit:false,invulnerable:true,showHealthBar:false,controller:'idle'});save();
  });
  for(const [key,name] of [['canBeHit','允许被攻击命中'],['invulnerable','无敌'],['showHealthBar','显示头顶血条']] as const)checkControl(panel,name,cfg[key],v=>{cfg[key]=v;save();});
  selectControl(panel,'AI 控制器',[['native','单位原有 AI'],['tree','行为树'],['idle','无自主行动']],cfg.controller,v=>{
    cfg.controller=v as NpcSettings['controller'];if(v==='tree')cfg.tree??={kind:'selector',children:[{kind:'stop'}]};save();
  });
  if(cfg.controller!=='tree'||!cfg.tree)return;
  const types={selector:'优先选择',sequence:'顺序执行',healthBelow:'生命低于比例',targetNear:'敌人在范围内',approach:'靠近目标',cast:'施放技能',wait:'等待',stop:'待机'};
  function node(kind:BehaviorNode['kind']):BehaviorNode{
    if(kind==='selector'||kind==='sequence')return {kind,children:[]};
    if(kind==='cast')return {kind,skill:u.abilities[0]??''};
    if(kind==='stop')return {kind};return {kind,value:kind==='healthBelow'?.5:kind==='wait'?1:3};
  }
  function paint(parent:HTMLElement,n:BehaviorNode,replace:(next:BehaviorNode)=>void){
    const box=document.createElement('article');box.className='behavior-node';parent.append(box);
    selectControl(box,'节点类型',Object.entries(types).filter(([k])=>k!=='cast'||u.abilities.length>0),n.kind,v=>{replace(node(v as BehaviorNode['kind']));save();});
    if('children' in n){
      n.children.forEach((child,i)=>{
        const childHost=document.createElement('div');box.append(childHost);paint(childHost,child,next=>n.children[i]=next);
        const up=command('上移',()=>{[n.children[i],n.children[i-1]]=[n.children[i-1],n.children[i]];save();});up.disabled=i===0;
        childHost.append(up,command('移除节点',()=>{n.children.splice(i,1);save();}));
      });box.append(command('＋ 子节点',()=>{n.children.push({kind:'stop'});save();}));
    }else if(n.kind==='cast')assetReference(box,{kind:'skill',id:n.skill,label:'AI 施放技能',compact:true,choices:u.abilities.filter(hasAbility).map(id=>[id,getAbility(id).name]),replace:id=>{n.skill=id;save();}});
    else if('value' in n)numberControl(box,n.kind==='wait'?'等待秒数':n.kind==='healthBelow'?'生命比例':'距离（米）',n.value,v=>{n.value=v;save();},0,n.kind==='healthBelow'?1:Infinity);
  }
  paint(panel,cfg.tree,next=>cfg.tree=next);
}
