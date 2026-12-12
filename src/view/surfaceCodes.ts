import type { StatusDef, SurfaceDef } from '../core/types';

export const SKIN = { default: 0, stone: 1, ghost: 2, ghost_water: 3, ghost_fire: 4 } satisfies Record<
  NonNullable<SurfaceDef['skin']>,
  number
>;
export const RIM = { none: 0, eclipse: 1, fullmoon: 2 } satisfies Record<NonNullable<SurfaceDef['rim']>, number>;
// The numeric code doubles as overlay priority.
export const OVERLAY = { veil: 1, rime: 2, phased: 3, calcify: 4, frozen: 5, petrified: 6 } satisfies Record<
  NonNullable<StatusDef['surface']>,
  number
>;
