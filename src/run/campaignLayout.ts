import type {DungeonInfo} from '../core/types';
import {worldContent,sceneAsset,type DungeonAsset} from '../objects/worldContent';
import {BLUEPRINTS} from './dungeons';
export function dungeonAsset(id:string){return worldContent().dungeons.find(d=>d.id===id);}
export function dungeonInfo(d:DungeonAsset):DungeonInfo{
  const first=sceneAsset(d.stages[0]),last=sceneAsset(d.stages.at(-1)!);
  const base=BLUEPRINTS.find(b=>b.info.id===first.source)!;
  return {...base.info,id:d.id,name:d.name,blurb:d.description,parTime:d.timeLimit,roomCount:d.stages.length,bossName:last.name,shape:undefined,thread:undefined};
}
