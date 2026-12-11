import { installContent } from '../src/content';
import { authored, objectKey } from '../src/objects/catalog';
import { installObject } from '../src/objects/install';
import { validateProject } from '../src/objects/projectValidation';
import type { ProjectConfig } from '../src/objects/project';
import {battleCatalog,battles} from '../src/objects/battleAssets';
export function checkProject(config: ProjectConfig) {
  installContent();
  validateProject(config);
  battles.clear();
  for(const [id,asset] of battleCatalog(config.battleAssets??{items:[],removed:[]}))battles.set(id,asset);
  for (const o of config.objects) authored.set(objectKey(o), o);
  for (const o of config.objects.filter((o) => o.kind === 'skill')) installObject(o);
  for (const o of config.objects.filter((o) => o.kind === 'unit')) installObject(o);
}
