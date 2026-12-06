/**
 * Boss encounters: Kiln-Warden Dross and Vharn the Unquenched (Emberfall Foundry), The Silt Abbot and
 * Ysolde of the Still Water (Drowned Reliquary). registerBosses() installs their EnemyDefs, brains, abilities,
 * statuses, add EnemyDefs and scripted custom effects; BOSS_INFO feeds the engage card.
 */
import { registerAbbot } from './abbot';
import { registerAddBrain } from './adds';
import { registerDross } from './dross';
import { registerSharedBossContent } from './mechanics';
import { registerVharn } from './vharn';
import { registerYsolde } from './ysolde';

export { BOSS_INFO, type BossInfo } from './info';

export function registerBosses(): void {
  registerSharedBossContent();
  registerAddBrain();
  registerDross();
  registerAbbot();
  registerVharn();
  registerYsolde();
}
