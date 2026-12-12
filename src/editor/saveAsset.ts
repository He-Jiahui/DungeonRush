import type { ProjectConfig } from '../objects/project';
import type { AssetRef } from '../timeline/contentBrowser';

/** The server PUT is atomic for a whole project. Only overlay the selected asset on the acknowledged snapshot. */
export function saveAsset(clean:ProjectConfig, draft:ProjectConfig, {kind,id}:AssetRef) {
  const next=structuredClone(clean);
  function merge<T extends {id:string}>(old:T[]=[],current:T[]=[],key=id) {
    const value=current.find(r=>r.id===key);
    if(!value)return old.filter(r=>r.id!==key);
    return old.some(r=>r.id===key)?old.map(r=>r.id===key?value:r):[...old,value];
  }
  switch(kind){
    case 'skill': case 'unit': case 'fx': {
      if(kind==='skill')next.axes=merge(next.axes,draft.axes);
      const item=draft.objects.find(o=>o.kind===kind&&o.id===id);
      const idx=next.objects.findIndex(o=>o.kind===kind&&o.id===id);
      if(item)next.objects[idx<0?next.objects.length:idx]=item;
      else if(idx>=0)next.objects.splice(idx,1);
      break;
    }
    case 'motion': next.motions=merge(next.motions,draft.motions);next.motionAssets=merge(next.motionAssets,draft.motionAssets);
      for(const m of draft.models??[])if(m.motions.some(r=>r.id===id))next.models=merge(next.models,draft.models,m.id);
      break;
    case 'model':next.models=merge(next.models,draft.models);next.modelAssets=merge(next.modelAssets,draft.modelAssets);break;
    case 'gear':next.equipment=merge(next.equipment,draft.equipment);break;
    case 'status':next.statuses=merge(next.statuses,draft.statuses);break;
    case 'notify':next.notifyClasses=merge(next.notifyClasses,draft.notifyClasses);break;
    case 'scene':case 'dungeon':{
      const world=next.worldContent??={scenes:[],dungeons:[]};
      if(kind==='scene')world.scenes=merge(world.scenes,draft.worldContent?.scenes);
      else world.dungeons=merge(world.dungeons,draft.worldContent?.dungeons);
      break;
    }
    case 'battle':{
      const lib=next.battleAssets??={items:[],removed:[]};
      lib.items=merge(lib.items,draft.battleAssets?.items);
      lib.removed=lib.removed.filter(k=>k!==id);
      if(draft.battleAssets?.removed.includes(id))lib.removed.push(id);
      break;
    }
    default:throw Error('此资产没有独立的项目记录');
  }
  return next;
}
