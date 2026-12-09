// Run with node --import tsx scripts/encounter-cadence.ts. Output raw counts and exposure for paired comparisons.
import { createSession } from '../src/game/session';
import { progressedProfile, starterProfile } from '../tests/integration/progress';
import { AIM, DIRGE, WEAK_LINK } from '../src/mechanics/pressure';
import { SIM_DT, type PartyMode } from '../src/core/types';

function sample(map: string, partyMode: PartyMode, depth: number, seed: number) {
  const session = createSession({ dungeonId: `dg.${map}`, role: 'dps', depth, seed, partyMode, autoplay: true },
    depth === 1 ? starterProfile() : progressedProfile('dps', depth));
  const { world, run } = session;
  const counts = { boss: 0, trash: 0, floor: 0, wide: 0, mark: 0, bossSeconds: 0, trashSeconds: 0, combatSeconds: 0 };
  world.onEvent(event => {
    if (event.type === 'zoneSpawn') {
      const zone = world.zones.find(z => z.id === event.id);
      if (zone?.team === 'hostile' && zone.delay > 0) counts.floor++;
    }
    if (event.type !== 'abilityRelease') return;
    const entity = world.getEntity(event.id);
    if (entity?.team !== 'hostile') return;
    if (entity.tier === 'boss' || entity.tier === 'miniboss') counts.boss++;
    else counts.trash++;
    const ability = entity.abilities.find(a => a.def.id === event.abilityId)?.def;
    if (!ability) return;
    if (ability.id === AIM || ability.id === WEAK_LINK) counts.mark++;
    // Count one completed cast even if it hits all five seats or ticks repeatedly.
    if (ability.id === DIRGE || ability.id === 'mech.007' ||
      [...ability.effects, ...(ability.channelEffects ?? [])].some(e => e.type === 'damage' && e.unavoidable === 'party') ||
      ability.effects.some(e => 'shape' in e && ((e.shape.kind === 'circle' && e.shape.radius >= 6) ||
        (e.shape.kind === 'ring' && e.shape.outer >= 6)))) counts.wide++;
  });
  while (!run.result && world.time < 1200) {
    let boss = false, trash = false;
    for (const e of world.entities) if (e.alive && e.inCombat && e.team === 'hostile') {
      if (e.tier === 'boss' || e.tier === 'miniboss') boss = true;
      else trash = true;
    }
    if (boss) counts.bossSeconds += SIM_DT;
    if (trash) counts.trashSeconds += SIM_DT;
    if (boss || trash) counts.combatSeconds += SIM_DT;
    session.step();
  }
  return { map, partyMode, depth, seed, cleared: run.result?.success ?? false, timed: run.result?.timed ?? false,
    deaths: run.deaths, elapsed: Math.round(run.elapsed), ...counts };
}

for (const map of ['steppe','emberfall','reliquary','moonwake','crags','tallowgate']) {
  console.log(JSON.stringify(sample(map, 'party', 1, 7)));
}
for (const map of ['steppe','emberfall']) {
  console.log(JSON.stringify(sample(map, 'party', 6, 242)));
  console.log(JSON.stringify(sample(map, 'solo', 1, 7)));
}
