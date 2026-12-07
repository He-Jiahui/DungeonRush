import {HUD_ROLE_TAGS,type AbilityDef,type HudRoleTag} from './types';

/** Rebuild from the resolved timing: a talent can remove a chip as well as add one. */
export function timingTags(def:AbilityDef):HudRoleTag[]{
  const result:HudRoleTag[]=[];
  if(def.castTime>=.5)result.push('charge');
  if((def.channel?.duration??0)>0)result.push('channel');
  for(const tag of HUD_ROLE_TAGS)if(tag!=='charge'&&tag!=='channel'&&def.hudTags?.includes(tag))result.push(tag);
  return result;
}
export function spenderCosts(defs:readonly Pick<AbilityDef,'cost'>[]):number[]{
  return [...new Set(defs.map(d=>d.cost??0).filter(n=>n>0))].sort((a,b)=>a-b);
}
