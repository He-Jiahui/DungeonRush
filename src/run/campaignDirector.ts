import {affixesFor} from './affixes';
import type {DungeonAsset,SceneAsset} from '../objects/worldContent';
import {sceneAsset} from '../objects/worldContent';
import {dungeonInfo} from './campaignLayout';
import {buildLayout} from './layout';
import type {IWorld,RunOptions,RunState,IRunDirector} from '../core/types';
import {baseScaling,deathLimitFor} from './scaling';
import {buildResult} from './result';
export interface CampaignStage {
  scene:SceneAsset;hp:number;damage:number;end:(success:boolean,reason?:'deaths'|'abandoned')=>void;
}
export function campaignDirector(w:IWorld,opts:RunOptions,d:DungeonAsset,stageDirector:(o:RunOptions,stage:CampaignStage)=>IRunDirector):IRunDirector{
  const stages=d.stages.map(id=>sceneAsset(id));const row=d.difficulty.filter(r=>r.depth<=opts.depth).at(-1);
  const state:RunState={options:opts,info:dungeonInfo(d),beats:[],threadTokens:0,pockets:[],affixes:affixesFor(d.id,opts.depth),phase:'intro',timeLimit:d.timeLimit,elapsed:0,penalty:0,deaths:0,deathLimit:deathLimitFor(opts.depth,opts.partyMode),forces:0,forcesRequired:stages.length,
    rooms:stages.map((s,i)=>({id:`stage.${i}`,kind:'arena',name:s.name,state:'pending',wave:0,waves:s.waves.length})),roomIndex:0,objective:null,objectivePos:null,checkpoint:{...w.layout.spawn},bossId:null,bossPhase:0,bossPhases:0,scaling:{...baseScaling(opts.depth,opts.partyMode),adaptive:0},respawns:{},result:null};
  let child:IRunDirector,advance=false,priorDeaths=0,priorPenalty=0;
  let failure:'deaths'|'abandoned'|undefined;
  function finish(success:boolean,reason?:'deaths'|'abandoned'){
    if(state.result)return;state.phase=success?'complete':'failed';state.result=buildResult(state,w,success,reason);state.objectivePos=null;w.emit({type:'runPhase',phase:state.phase});w.emit({type:'runComplete',result:state.result});
  }
  function enter(index:number){
    const scene=stages[index];state.roomIndex=index;state.rooms[index].state='active';
    if(index){const next=buildLayout(scene.source,(opts.seed??w.seed)+index);if(!w.enterScene)throw Error('该战斗世界不支持切换场景');w.enterScene(next);}
    state.checkpoint={...w.layout.spawn};
    child=stageDirector({...opts,dungeonId:scene.source},{scene,hp:row?.hp??1,damage:row?.damage??1,end:(success,reason)=>{if(success)advance=true;else failure=reason??'deaths';}});
    child.begin();
  }
  return {state,begin(){if(state.phase!=='intro')return;state.phase='active';enter(0);},abandon(){child?.abandon();finish(false,'abandoned');},update(dt){
    if(state.phase==='intro'){state.phase='active';enter(0);}
    if(state.phase!=='active')return;state.elapsed+=dt;
    for(const e of w.party())for(const pen of d.penalties)if(pen.depth<=opts.depth&&!w.hasStatus(e,pen.status))w.applyStatus(e,pen.status,{duration:Infinity,srcId:null});
    child.update(dt);const s=child.state;state.deaths=priorDeaths+s.deaths;state.penalty=priorPenalty+s.penalty;
    state.objective=s.objective;state.objectivePos=s.objectivePos;state.checkpoint=s.checkpoint;state.scaling=s.scaling;state.bossId=s.bossId;state.bossPhase=s.bossPhase;state.bossPhases=s.bossPhases;state.respawns=s.respawns;
    state.rooms[state.roomIndex].wave=s.rooms[s.roomIndex]?.wave??0;
    if(failure||state.deaths>=state.deathLimit){finish(false,failure??'deaths');return;}
    if(!advance||state.result)return;advance=false;state.rooms[state.roomIndex].state='cleared';state.forces++;priorDeaths=state.deaths;priorPenalty=state.penalty;
    state.beats.push(...s.beats);state.threadTokens+=s.threadTokens;if(state.roomIndex+1===stages.length)finish(true);else enter(state.roomIndex+1);
  }};
}
