import {registerMechanicAbilities} from '../mechanics/abilities';
import { registerGathering } from '../sim/gathering';
import { registerRoadFighters } from './roadRoster';
import { registerSourceRoster } from './sourceRoster';
/**
 * AI module entry point: navigation, enemy brains + trash rosters, companion and autoplay brains.
 */
import { hasBrain, registerAbilities, registerBrain, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { ENEMY_BRAINS, EnemyBrain } from './enemyBrain';
import { ENEMY_ABILITIES, ENEMY_DEFS, ENEMY_STATUSES } from './roster';
import { MOON_ENEMY_ABILITIES, MOON_ENEMY_DEFS, MOON_ENEMY_STATUSES } from './rosterMoonwake';

export { getNav } from './nav';
export { createAutoplayBrain, createCompanionBrain } from './party';
export { MELEE_SLOT_CAP, meleeSlotHolders } from './slots';

/**
 * Registers every enemy brain, the trash enemies of every dungeon (the founding twelve and the six Moonwake
 * defenders), their abilities and statuses. Safe to call twice.
 */
export function registerAi(): void {
  if (hasBrain('ai.melee')) return;
  registerMechanicAbilities();
  registerGathering();
  registerStatuses(ENEMY_STATUSES);
  registerStatuses(MOON_ENEMY_STATUSES);
  registerAbilities(ENEMY_ABILITIES);
  registerAbilities(MOON_ENEMY_ABILITIES);
  registerEnemies(ENEMY_DEFS);
  registerRoadFighters();
  registerEnemies(MOON_ENEMY_DEFS);
  registerSourceRoster();
  for (const [id, arch] of Object.entries(ENEMY_BRAINS)) {
    registerBrain(id, (self, world, params) => new EnemyBrain(self, world, arch, params));
  }
  // the volatile minion's burst consumes it
  registerCustomEffect('e.selfDestruct', (world, ctx) => {
    if (ctx.caster.alive) world.kill(ctx.caster, null);
  });
}
export { yukaSeek, yukaArrive, yukaFlee } from './yukaSteer';
