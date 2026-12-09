import { writeFileSync } from 'node:fs';
import { classOutfits, enemyLooks } from '../../src/art/actorModels';
import { installContent } from '../../src/content';
import { allClasses, allEnemies } from '../../src/core/registry';
import type { Entity } from '../../src/core/types';
import { createSession } from '../../src/game/session';
import { listDungeons } from '../../src/run';
import { progressedProfile } from '../../tests/integration/progress';

installContent();
const counts = new Map<string, number>();
const maps = new Map<string, Set<string>>();
for (const dungeon of listDungeons()) {
  const session = createSession({ dungeonId: dungeon.id, depth:6, role:'dps', partyMode:'party', seed:242, autoplay:true }, progressedProfile('dps',6));
  const seen = new Set<number>();
  function observe(actor?: Entity) {
    if (!actor || actor.team !== 'hostile' || seen.has(actor.id)) return;
    seen.add(actor.id);
    counts.set(actor.defId,(counts.get(actor.defId) ?? 0) + 1);
    const locations = maps.get(actor.defId) ?? new Set<string>();
    locations.add(dungeon.id);
    maps.set(actor.defId,locations);
  }
  session.world.entities.forEach(observe);
  for(let tick=0;tick<90000 && !session.run.result;tick++) {
    for(const event of session.step()) if(event.type==='spawn') observe(session.world.getEntity(event.id));
  }
  if (!session.run.result) throw Error(`Incomplete sample for ${dungeon.id}`);
  console.log(dungeon.id, session.run.result.success, seen.size);
}
const heroes = allClasses().map(c=>[c.key,classOutfits[c.key],'','']);
const bodies = allEnemies().map(e=>[e.id,enemyLooks.get(e.id) ?? e.visual.archetype,
  counts.get(e.id) ?? 0,[...(maps.get(e.id) ?? [])].join(' ')]);
bodies.sort((a,b)=>Number(b[2])-Number(a[2]) || String(a[0]).localeCompare(String(b[0])));
writeFileSync('design/body-audit.csv', [['id','body','spawns_depth6_seed242','maps'],...heroes,...bodies]
  .map(row=>row.join(',')).join('\n')+'\n');
