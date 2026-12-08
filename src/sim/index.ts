import type { DungeonLayout, IWorld } from '../core/types';
import { World } from './world';

export { registerSimContent, ST_STAGGERED, ST_TAUNTED } from './builtins';
export { resolveShape, autoTelegraph } from './shapes';

/** creates the deterministic headless simulation for a dungeon layout (the layout's solid grid is mutated by doors) */
export function createWorld(opts: { layout: DungeonLayout; seed: number; depth?:number }): IWorld {
  return new World(opts.layout, opts.seed, opts.depth);
}
