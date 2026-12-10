import { registerMechanicAbilities } from '../mechanics/abilities';
import { registerRoadBosses } from './roadBosses';
import { registerKeystoneGuardians } from './keystoneGuardians';
import { mechanicDecks } from '../mechanics/bindings';
/**
 * Boss encounters: Kiln-Warden Dross and Vharn the Unquenched (Emberfall Foundry), The Silt Abbot and
 * Ysolde of the Still Water (Drowned Reliquary), Bell-Warden Ostric and Saint Ilvane the Eclipsed (Moonwake
 * Citadel). registerBosses() installs their EnemyDefs, brains, abilities,
 * statuses, add EnemyDefs and scripted custom effects; BOSS_INFO feeds the engage card.
 */
import { hasEnemy } from '../core/registry';
import { registerAbbot } from './abbot';
import { registerAddBrain } from './adds';
import { registerBellwarden } from './bellwarden';
import { registerDross } from './dross';
import { registerEclipsed } from './eclipsed';
import { registerSharedBossContent } from './mechanics';
import { VHARN, registerVharn } from './vharn';
import { registerYsolde } from './ysolde';

export { BOSS_INFO, type BossInfo } from './info';

/** installs every boss; repeated calls are no-ops */
export function registerBosses(): void {
  if (hasEnemy(VHARN)) return;
  registerMechanicAbilities();
  registerSharedBossContent();
  registerAddBrain();
  registerDross();
  registerRoadBosses();
  registerAbbot();
  registerVharn();
  registerYsolde();
  registerBellwarden();
  registerEclipsed();
  registerKeystoneGuardians(mechanicDecks);
}
