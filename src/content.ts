/** Registers every content module exactly once. Safe to call repeatedly. */
import { registerSimContent } from './sim';
import { registerClassContent } from './data';
import { registerAi } from './ai';
import { registerBosses } from './bosses';
import { registerRunContent } from './run';

let installed = false;

export function installContent(): void {
  if (installed) return;
  installed = true;
  registerSimContent();
  registerClassContent();
  registerAi();
  registerBosses();
  registerRunContent();
}
