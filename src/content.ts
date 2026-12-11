/** Registers every content module exactly once. Safe to call repeatedly. */
import './audio/presets';
import './data/progressionRules';
import './timeline/assets';
import './run/beats/casts';
import {registeringNative} from './core/registry';
import {installObjects} from './objects/install';
import {installStatusAssets} from './objects/statusLibrary';
import { registerMechanicAbilities } from './mechanics/abilities';
import { bindMechanics } from './mechanics/bindings';
import { registerSimContent } from './sim';
import { registerClassContent } from './data';
import { registerAi } from './ai';
import { registerBosses } from './bosses';
import { registerRunContent } from './run';

let installed = false;

export function installContent(): void {
  if (installed) return;
  installed = true;
  registeringNative(true);
  try {
  registerSimContent();
  registerClassContent();
  registerAi();
  registerBosses();
  registerRunContent();
  registerMechanicAbilities();
  bindMechanics();
  } finally { registeringNative(false); }
  installStatusAssets();
  installObjects();
}
