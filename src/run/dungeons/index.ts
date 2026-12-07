import type { Blueprint } from '../blueprint';
import { EMBERFALL } from './emberfall';
import { MOONWAKE } from './moonwake';
import { RELIQUARY } from './reliquary';

export const BLUEPRINTS: readonly Blueprint[] = [EMBERFALL, RELIQUARY, MOONWAKE];

export function getBlueprint(dungeonId: string): Blueprint {
  const bp = BLUEPRINTS.find((b) => b.info.id === dungeonId);
  if (!bp) throw new Error('unknown dungeon id: ' + dungeonId);
  return bp;
}
