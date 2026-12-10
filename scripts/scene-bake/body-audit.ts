import { writeFileSync } from 'node:fs';
import { classOutfits, enemyLooks, outfitParts, type ActorLook } from '../../src/art/actorModels';
import { dungeonEnvironments, foePresentation } from '../../src/view/scenes/greywolf-foes';
import { routeEnemy } from '../../src/run/keystones';
import { installContent } from '../../src/content';
import { allClasses, allEnemies } from '../../src/core/registry';
import type { Entity } from '../../src/core/types';
import { createSession } from '../../src/game/session';
import { listDungeons } from '../../src/run';
import { progressedProfile } from '../../tests/integration/progress';

installContent();
const counts = new Map<string, Map<string,number>>();
// This series measures the six authored routes. Source-level additions have separate encounters and samples.
for (const dungeon of listDungeons().filter(d=>Object.hasOwn(dungeonEnvironments,d.id))) {
  const session = createSession({ dungeonId: dungeon.id, depth:6, role:'dps', partyMode:'party', seed:242, autoplay:true }, progressedProfile('dps',6));
  const seen = new Set<number>();
  function observe(actor?: Entity) {
    if (!actor || actor.team !== 'hostile' || seen.has(actor.id)) return;
    seen.add(actor.id);
    const perMap=counts.get(actor.defId) ?? new Map<string,number>();
    perMap.set(dungeon.id,(perMap.get(dungeon.id) ?? 0)+1);
    counts.set(actor.defId,perMap);
  }
  session.world.entities.forEach(observe);
  for(let tick=0;tick<90000 && !session.run.result;tick++) {
    for(const event of session.step()) if(event.type==='spawn') observe(session.world.getEntity(event.id));
  }
  if (!session.run.result) throw Error(`Incomplete sample for ${dungeon.id}`);
  console.log(dungeon.id, session.run.result.success, seen.size);
}
function sources(look:ActorLook) {
  const parts=outfitParts(look==='abbot'?'priest':look);
  return parts.length ? parts.join(' ') : look;
}
const heroes = allClasses().map(c=>{
  const look=classOutfits[c.key];
  return [c.key,look,sources(look),'','',''];
});
const bodies = allEnemies().map(e=>{
  const look=enemyLooks.get(routeEnemy(e.id)??e.id);
  const perMap=counts.get(e.id) ?? new Map<string,number>();
  const rendered=[...perMap.keys()].map(map=>{
    const native=foePresentation(map,dungeonEnvironments[map][0],e.id);
    if(!native) return `${map}=${look??e.visual.archetype}`;
    if('asset' in native) return `${map}=GreyWolf/${native.asset}`;
    return `${map}=GreyWolf/${native.costume}/${native.form??native.look??native.role}`;
  });
  return [e.id,look??e.visual.archetype,look?sources(look):e.visual.archetype,
    [...perMap.values()].reduce((a,b)=>a+b,0),
    [...perMap].map(([map,count])=>`${map}=${count}`).join(' '),rendered.join(' ')];
});
bodies.sort((a,b)=>Number(b[3])-Number(a[3]) || String(a[0]).localeCompare(String(b[0])));
writeFileSync('design/body-audit.csv', [['id','outfit','body_parts_or_rig','spawns_depth6_seed242','map_counts','visible_rig_by_map'],...heroes,...bodies]
  .map(row=>row.join(',')).join('\n')+'\n');
