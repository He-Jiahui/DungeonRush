/**
 * AI module entry point: navigation, enemy brains + trash roster, companion and autoplay brains.
 */
import { hasBrain, registerAbilities, registerBrain, registerCustomEffect, registerEnemies, registerStatuses } from '../core/registry';
import { ENEMY_BRAINS, EnemyBrain } from './enemyBrain';
import { ENEMY_ABILITIES, ENEMY_DEFS, ENEMY_STATUSES } from './roster';

export { getNav } from './nav';
export { createAutoplayBrain, createCompanionBrain } from './party';
export { MELEE_SLOT_CAP, meleeSlotHolders } from './slots';

/** Registers every enemy brain, the twelve trash enemies, their abilities and statuses. Safe to call twice. */
export function registerAi(): void {
  if (hasBrain('ai.melee')) return;
  registerStatuses(ENEMY_STATUSES);
  registerAbilities(ENEMY_ABILITIES);
  registerEnemies(ENEMY_DEFS);
  for (const [id, arch] of Object.entries(ENEMY_BRAINS)) {
    registerBrain(id, (self, world, params) => new EnemyBrain(self, world, arch, params));
  }
  // the volatile minion's burst consumes it
  registerCustomEffect('e.selfDestruct', (world, ctx) => {
    if (ctx.caster.alive) world.kill(ctx.caster, null);
  });
}
