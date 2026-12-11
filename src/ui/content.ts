import {unitObject} from '../objects/catalog';
import {statusAssets} from '../objects/statusLibrary';
import {getLocale} from '../i18n';
import {SETS,SPECIALS} from '../data/gear/powers';
import { getAbility, hasAbility, getClass, getEnemy, hasEnemy, hasStatusDef, getStatus } from '../core/registry';
import type { ClassKey, AbilityDef, AffixDef, ClassDef, DungeonInfo, ReplicatedEntity, Item, Role, TalentDef } from '../core/types';
import { getItemBase, getPerk, RARITY } from '../data/items';
import { BLUEPRINTS } from '../run/dungeons';
import { vigilStatusId } from '../run/solo';
import { tc } from '../i18n/messages';
import { t } from '../i18n';
export const className=(d:ClassDef)=>tc('class',d.id,'name',d.name);
export const classText=(d:ClassDef,field:'resourceName'|'tagline'|'description')=>(field==='resourceName'&&unitObject(d.key)?.profession?.resource?.name)||tc('class',d.id,field,d[field]);
export const branchName=(d:ClassDef,i:number)=>tc('class',d.id,`branch.${i}`,d.branchNames[i]);
export function abilityName(value:string|AbilityDef) {
  const id=typeof value==='string'?value:value.id;
  const override=(typeof value==='string'?(hasAbility(id)?getAbility(id):undefined):value)?.display?.name;
  if(override)return override;
  if(id==='beat.patrolCall'||id==='beat.shiftWhistle'||id==='beat.choirLine'||id==='beat.stoke'||id==='beat.pourGuest'||id==='beat.siltBell')return t(id);
  const d=typeof value==='string'?(hasAbility(value)?getAbility(value):undefined):value;
  return tc('ability',d?.id??String(value),'name',d?.name);
}
export const abilityDesc=(d:AbilityDef)=>d.display?.description??tc('ability',d.id,'description',d.description);
export const talentName=(d:TalentDef)=>tc('talent',d.id,'name',d.name);
export const talentDesc=(d:TalentDef)=>tc('talent',d.id,'description',d.description);
export const dungeonName=(d:DungeonInfo)=>tc('dungeon',d.id,'name',d.name);
export const dungeonBlurb=(d:DungeonInfo)=>tc('dungeon',d.id,'blurb',d.blurb);
export const bossName=(id:string)=>tc('boss',id,'name');
export const finalBossName=(d:DungeonInfo)=>{const id=BLUEPRINTS.find(bp=>bp.info.id===d.id)?.bosses.find(b=>b.final)?.enemyId;return id?bossName(id):d.bossName;};
export const roomName=(dungeon:string,id:string)=>tc('room',dungeon+'/'+id,'name');
export const affixName=(d:AffixDef)=>tc('affix',d.id,'name',d.name);
export const affixDesc=(d:AffixDef)=>tc('affix',d.id,'description',d.description);
export const vigilText=(role:Role)=>tc('status',vigilStatusId(role),'description',getStatus(vigilStatusId(role)).description);
export const statusName=(id:string)=>statusAssets.get(id)?.name??tc('status',id,'name',hasStatusDef(id)?getStatus(id).name:undefined);
export function companionName(key:ClassKey, n?:number) {
  const name=tc('companion',key,'name');
  return n ? t('party.numbered', { name, n }) : name;
}
export const memberName=(key:ClassKey,isPlayer:boolean,n?:number)=>isPlayer?className(getClass(key)):companionName(key,n);
export const roomZone=(dungeon:string,id:string)=>tc('room',dungeon+'/'+id,'zone');
export function entityName(e:ReplicatedEntity) {
  if(e.kind==='companion' && e.role) return companionName(e.classKey ?? e.role,e.companionOrdinal);
  if(e.kind==='player') return tc('class',e.defId,'name');
  if(e.tier==='boss'||e.tier==='miniboss') return bossName(e.defId);
  return tc('enemy',e.defId,'name',hasEnemy(e.defId)?getEnemy(e.defId).name:undefined);
}
export function itemName(item:Pick<Item,'baseId'|'grade'> & Partial<Pick<Item,'setId'|'slot'|'specials'|'name'>>) {
  const base=tc('itemBase',item.baseId,'name',getItemBase(item.baseId)?.name);
  if(item.setId&&item.slot){const set=SETS.find(s=>s.id===item.setId);if(set&&item.slot in set.pieces&&getLocale()==='en')return set.pieces[item.slot as keyof typeof set.pieces].name;if(set&&item.slot in set.pieces)return tc('gear',set.id,'name',set.name)+' · '+t(`fmt.slot.${item.slot}`);}
  if(item.specials?.length){const first=SPECIALS.find(s=>s.id===item.specials![0].id);if(first)return base+', '+tc('gear',first.id,'name',first.name);}
  if(item.grade==='green'||item.grade==='orange'||item.grade==='gold')return item.name??base;
  const old=item.grade==='blue'?'rare':item.grade==='purple'?'epic':item.grade==='yellow'?'mythic':'common';
  const prefix=RARITY[old].prefix;
  return prefix?t('fmt.item.name',{prefix:tc('rarity',old,'prefix',prefix),base}):base;
}
export const perkName=(p:{id:string})=>tc('perk',p.id,'name',getPerk(p.id)?.name);
export const perkDesc=(p:{id:string})=>tc('perk',p.id,'description',getPerk(p.id)?.description);

/** Fallback glyph for content without an authored icon. Skip the pseudo diagnostic delimiter. */
export function initial(text:string):string {
  return Array.from(text.replace(/^⟦/, ''))[0]?.toUpperCase() ?? '·';
}
