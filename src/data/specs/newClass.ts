import type {ClassDef,ClassKit,ClassPerk,SpecDef,TalentDef,TalentMod} from '../../core/types';

/** Allocate one complete spec branch, then invest remaining points in the other opening talents. */
export function companionOrder(tree: TalentDef[], branch: number): string[] {
  const order = tree.filter(t=>t.branch===branch).flatMap(t=>Array<string>(t.maxRank).fill(t.id));
  const other = tree.filter(t=>t.branch!==branch && t.tier===0);
  for (let rank=0;order.length<20 && rank<5;rank++) for (const t of other) if(order.length<20) order.push(t.id);
  return order;
}
export type TalentRow = [string,string,string,number,TalentMod[]];
export function talentTree(prefix:string,rows:TalentRow[]):TalentDef[] {
  return rows.map(([id,name,description,maxRank,mods],n)=>({id:`${prefix}.t.${id}`,name,description:n%4===3?`Capstone: ${description}`:description,maxRank,mods,branch:Math.floor(n/4),tier:n%4,icon:['◆','✧','❖'][Math.floor(n/4)]}));
}
export function addNewClass(def:ClassDef,data:{skills:ClassKit['abilities'];statuses:ClassKit['statuses'];customEffects:ClassKit['customEffects'];specs:(cls:ClassDef)=>SpecDef[]},perks:ClassPerk[]):ClassKit {
  def.specs=data.specs(def).map(spec=>({...spec,companionBuild:companionOrder(def.talents,spec.index)}));
  return {def,abilities:data.skills,statuses:data.statuses,customEffects:data.customEffects,perks,companionBuild:companionOrder(def.talents,0)};
}
