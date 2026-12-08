// adapted from StarKnightt/golden-line/src/vegetation/textures.js at 279ad16b35cb5518c3bb581a433df336e0761625
const CELL = 512;
export const FOLIAGE_GRID = 4;
export const LEAF = {
  OAK_A: 0,
  OAK_B: 1,
  BEECH: 2,
  SPRUCE_A: 3,
  SPRUCE_B: 4,
  PINE_A: 5,
  PINE_B: 6,
  POPLAR: 7,
  BIRCH: 8,
  BUSH_A: 9,
  BUSH_B: 10,
  BRACKEN: 11,
  SPRUCE_TOP: 12,
  DENSE: 13,
  BARK: 14,
};

/** UV rectangle [u0, v0, u1, v1] of a foliage cell, inset to stop bleeding. v grows downward (image rows). */
export function leafRect(cell) {
  const pad = 5 / (CELL * FOLIAGE_GRID);
  const cx = cell % FOLIAGE_GRID,
    cy = Math.floor(cell / FOLIAGE_GRID);
  return [
    cx / FOLIAGE_GRID + pad,
    cy / FOLIAGE_GRID + pad,
    (cx + 1) / FOLIAGE_GRID - pad,
    (cy + 1) / FOLIAGE_GRID - pad,
  ];
}
