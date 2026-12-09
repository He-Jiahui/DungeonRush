import { CRAGS } from './crags';
import { TALLOWGATE } from './tallowgate';
import type { Blueprint } from '../blueprint';
import { EMBERFALL } from './emberfall';
import { MOONWAKE } from './moonwake';
import { RELIQUARY } from './reliquary';

import { STEPPE } from './steppe';
import { greyWolfDungeons } from './greywolf';
export const ROADS: readonly Blueprint[] = [STEPPE, TALLOWGATE, CRAGS];

export const BLUEPRINTS: readonly Blueprint[] = [EMBERFALL, RELIQUARY, MOONWAKE, ...ROADS, ...greyWolfDungeons];

export function getBlueprint(dungeonId: string): Blueprint {
  const bp = BLUEPRINTS.find((b) => b.info.id === dungeonId);
  if (!bp) throw new Error('unknown dungeon id: ' + dungeonId);
  return bp;
}
