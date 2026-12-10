import {patterns, overlays} from '../mechanics/library';
import {SETS,SPECIALS} from '../data/gear/powers';
import { roadScripts } from '../bosses/roadBosses';
import { keystoneBossScripts } from '../bosses/keystoneGuardians';
import {specsFor} from '../core/specs';
import { bossScript as bellwarden } from '../bosses/bellwarden';
import { bossScript as eclipsed } from '../bosses/eclipsed';
import { allAbilities, allStatuses, allEnemies, allAffixes, hasAbility, getAbility, hasEnemy, getEnemy, hasStatusDef, getStatus } from '../core/registry';
import { ITEM_BASES, RARITY, PERKS, getPerk } from '../data/items';
import type { ContentKind } from './types';
import { CLASS_DEFS, COMPANION_NAMES } from '../data';
import { BOSS_INFO } from '../bosses/info';
import { bossScript as abbot } from '../bosses/abbot';
import { bossScript as dross } from '../bosses/dross';
import { bossScript as vharn } from '../bosses/vharn';
import { bossScript as ysolde } from '../bosses/ysolde';
import { BLUEPRINTS } from '../run/dungeons';
import type { Ref } from './types';
type Source = Required<Ref> & {key:string; english:string};
const entries = new Map<string,Source>();
export const contentKey = (kind:Ref['content'], id:string, field='name') => `${kind}:${id}.${field}`;
function add(kind:Ref['content'],id:string,field:string,text?:string) {
  if (!text) return;
  const key = contentKey(kind,id,field);
  entries.set(key,{key,content:kind,id,field,english:text});
}
for(const row of patterns.values())for(const field of ['name','description'] as const)add('pattern',row.id,field,row[field]);
for(const o of overlays)add('overlay',o.id,'name',o.name);
for(const set of SETS){add('gear',set.id,'name',set.name);for(const [k,v] of Object.entries(set.text))add('gear',set.id,k,v);}
for(const special of SPECIALS){add('gear',special.id,'name',special.name);add('gear',special.id,'text',special.text);}
for (const c of CLASS_DEFS) {
  for (const field of ['name','description','tagline','resourceName'] as const) add('class',c.id,field,c[field]);
  for(const spec of specsFor(c))add('class',c.id,`spec.${spec.index}.name`,spec.name);
  for(const spec of specsFor(c).filter(s=>s.index>0))add('class',c.id,`spec.${spec.index}.tagline`,spec.tagline),add('class',c.id,`spec.${spec.index}.description`,spec.description);
  for(const spec of specsFor(c)){
    if(spec.resourceName) add('class',c.id,`spec.${spec.index}.resourceName`,spec.resourceName);
    if(spec.gauge) add('class',c.id,`spec.${spec.index}.gauge`,spec.gauge.label);
  }
  c.branchNames.forEach((s,i)=>add('class',c.id,'branch.'+i,s));
  for (const t of c.talents) for (const field of ['name','description'] as const) add('talent',t.id,field,t[field]);
}
for (const [role,name] of Object.entries(COMPANION_NAMES)) add('companion',role,'name',name);
for (const item of ITEM_BASES) add('itemBase',item.id,'name',item.name);

for (const r of Object.values(RARITY)) { add('rarity',r.rarity,'prefix',r.prefix); add('rarity',r.rarity,'label',r.label); }
for (const d of BLUEPRINTS) for (const field of ['name','blurb'] as const) add('dungeon',d.info.id,field,d.info[field]);
for (const d of BLUEPRINTS) for (const r of d.rooms) {
  add('room',d.info.id+'/'+r.id,'name',r.name);
  add('room',d.info.id+'/'+r.id,'zone',r.zone);
}
for (const script of [abbot,dross,vharn,ysolde,bellwarden,eclipsed,...roadScripts,...keystoneBossScripts]) {
  const info = BOSS_INFO[script.id];
  for (const field of ['name','title','intro'] as const) add('boss',script.id,field,info[field]);
  add('boss',script.id,'enrage',script.enrageText);
  script.phases.forEach((p,i)=>{
    add('boss',script.id,`phase.${i+1}.name`,p.name);
    add('boss',script.id,`phase.${i+1}.announce`,p.announce);
    add('boss',script.id,`phase.${i+1}.intermission`,p.intermission?.announce);
  });
}
/** Call after the game has installed its registries. Static source data needs no registration. */
export function contentManifest() {
  const manifest = [...entries.values()];
  const registry = (kind:ContentKind, defs:readonly {id:string;name:string;description?:string}[]) => {
    for (const d of defs) for (const field of ['name','description'] as const) {
      const english = d[field];
      if (english) manifest.push({key:contentKey(kind,d.id,field),content:kind,id:d.id,field,english});
    }
  };
  registry('perk',PERKS); registry('ability',allAbilities()); registry('status',allStatuses()); registry('enemy',allEnemies()); registry('affix',allAffixes());
  return manifest;
}

/** Look up live registry entries directly; rendering never depends on running the coverage report. */
export function englishRef({content,id,field='name'}:Ref):string|undefined {
  let def: {name:string; description?:string}|undefined;
  switch (content) {
    case 'perk': def=getPerk(id); break;
    case 'ability': def=hasAbility(id)?getAbility(id):undefined; break;
    case 'enemy': def=hasEnemy(id)?getEnemy(id):undefined; break;
    case 'status': def=hasStatusDef(id)?getStatus(id):undefined; break;
    case 'affix': def=allAffixes().find(a=>a.id===id); break;
    default: return entries.get(contentKey(content,id,field))?.english;
  }
  return field==='name'||field==='description' ? def?.[field] : undefined;
}
