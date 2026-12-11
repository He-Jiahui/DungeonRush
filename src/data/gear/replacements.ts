import type {ItemBase} from '../items';

/** The frozen base describes an existing roll. New drops and starter grants use the replacement. */
export interface EquipmentReplacement {
  previous: ItemBase;
  to: {kind:'gear'; id:string};
}

export function compatibleEquipment(previous:ItemBase, replacement:ItemBase) {
  return previous.id!==replacement.id && previous.slot===replacement.slot &&
    (replacement.role===undefined || replacement.role===previous.role);
}

export function resolveEquipmentId(id:string, replacements:ReadonlyMap<string,EquipmentReplacement>):string {
  if(!replacements.has(id))return id;
  const seen=new Set<string>();
  while(replacements.has(id)){
    if(seen.has(id))throw Error('装备替换形成循环 '+id);
    seen.add(id);
    id=replacements.get(id)!.to.id;
  }
  return id;
}

export function checkEquipmentReplacements(rows:readonly EquipmentReplacement[], bases:ReadonlyMap<string,ItemBase>){
  const replacements=new Map(rows.map(row=>[row.previous?.id,row]));
  if(replacements.size!==rows.length)throw Error('同一装备有多个删除记录');
  for(const row of rows){
    const previous=row.previous;
    if(!previous?.id || !previous.name?.trim() || !Array.isArray(previous.secondaries) ||
      row.to?.kind!=='gear' || !row.to.id)throw Error('装备替换记录不完整');
    const target=bases.get(resolveEquipmentId(previous.id,replacements));
    if(!target||!compatibleEquipment(previous,target))throw Error(`「${previous.name}」需要同部位且可供原职业穿戴的替代装备`);
  }
  return replacements;
}
