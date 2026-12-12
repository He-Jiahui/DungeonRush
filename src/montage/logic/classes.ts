import { battles } from '../../objects/battleAssets';
import { activeProject } from '../../objects/project';
import type { NotifyClass } from '../model';

export function classCatalog(rows=activeProject.notifyClasses??[],library=battles){
  const result=new Map<string,NotifyClass>();
  for(const [key,b] of library){
    const id='battle.'+key;
    result.set(id,{id,name:b.name,kind:'instant',parameters:[{name:'scale',type:'number',initial:1}],
      onBegin:[{action:'effects',battle:key,args:[{fn:'target',args:[]},{var:'scale'}]}]});
  }
  for(const row of rows)result.set(row.id,row);
  return result;
}
