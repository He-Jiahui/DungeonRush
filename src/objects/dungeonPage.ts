import {allStatuses} from '../core/registry';
import {BLUEPRINTS} from '../run/dungeons';
import {section,numberControl,textControl,command} from '../timeline/authorControls';
import {assetReference} from '../timeline/assetReference';
import {nativeSceneId,worldContent} from './worldContent';
import {worldHistory} from './worldHistory';

export function dungeonPage(host:HTMLElement,id:string,dirty:(name:string)=>void){
  function render(){
    const data=worldContent(),draft=structuredClone(data.dungeons.find(d=>d.id===id)!);
    const scenes:[string,string][]=[...new Map([...BLUEPRINTS.map(b=>[nativeSceneId(b.info.id),b.info.name] as const),...data.scenes.map(s=>[s.id,s.name] as const)])];
    const statuses:[string,string][]=allStatuses().filter(s=>s.kind==='debuff').map(s=>[s.id,s.name]);
    host.innerHTML='<section class="world-editor"><header><h2></h2></header><div class="world-columns"><section class="stage-list"></section><section class="dungeon-settings"></section></div></section>';
    host.querySelector('h2')!.textContent=draft.name;const flow=host.querySelector<HTMLElement>('.stage-list')!,fields=host.querySelector<HTMLElement>('.dungeon-settings')!;
    const save=worldHistory(host.querySelector('header')!,draft,dirty,render);
    const basic=section(fields,'地下城属性');textControl(basic,'地下城名称',draft.name,n=>{draft.name=n;save();});textControl(basic,'地下城说明',draft.description,n=>{draft.description=n;save();});numberControl(basic,'限时（秒）',draft.timeLimit,n=>{draft.timeLimit=n;save();},1);
    draft.stages.forEach((id,i)=>{const row=section(flow,'场景 '+(i+1));assetReference(row,{kind:'scene',label:'流程场景',id,choices:scenes,compact:true,replace:v=>{draft.stages[i]=v;save();}});if(i)row.append(command('上移场景',()=>{[draft.stages[i],draft.stages[i-1]]=[draft.stages[i-1],id];save();}));if(draft.stages.length>1)row.append(command('移除场景',()=>{draft.stages.splice(i,1);save();}));});
    assetReference(flow,{kind:'scene',label:'追加场景',id:'',choices:scenes,compact:true,replace:v=>{draft.stages.push(v);save();}});
    const scale=section(fields,'难度倍率');for(const [i,row] of draft.difficulty.entries()){const band=section(scale,'难度 '+row.depth+' 起');numberControl(band,'生效难度',row.depth,v=>{row.depth=v;draft.difficulty.sort((a,b)=>a.depth-b.depth);save();},1,50,'1');numberControl(band,'生命倍率',row.hp,v=>{row.hp=v;save();},.001);numberControl(band,'伤害倍率',row.damage,v=>{row.damage=v;save();},0);band.append(command('删除档位',()=>{draft.difficulty.splice(i,1);save();}));}
    const add=command('＋ 难度档位',()=>{draft.difficulty.push({depth:(draft.difficulty.at(-1)?.depth??0)+1,hp:1,damage:1});save();});add.disabled=(draft.difficulty.at(-1)?.depth??0)>=50;scale.append(add);
    const penalties=section(fields,'全局负面效果');for(const [i,p] of draft.penalties.entries()){const row=section(penalties,'全队效果');numberControl(row,'最低难度',p.depth,v=>{p.depth=v;save();},1,50,'1');assetReference(row,{kind:'status',id:p.status,label:'负面状态',choices:statuses,compact:true,replace:v=>{p.status=v;save();}});row.append(command('移除全局效果',()=>{draft.penalties.splice(i,1);save();}));}
    assetReference(penalties,{kind:'status',label:'添加负面效果',id:'',choices:statuses,compact:true,replace:v=>{draft.penalties.push({depth:1,status:v});save();}});
  }
  render();
}
