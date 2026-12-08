// adapted from StarKnightt/golden-line/src/vegetation/grass-textures.js at 279ad16b35cb5518c3bb581a433df336e0761625
const SIZE = 1024;

/** [u0, v0, u1, v1] with v increasing downwards (image rows). */
const rect = (x, y, w, h, pad = 3) => [(x + pad) / SIZE, (y + pad) / SIZE, (x + w - pad) / SIZE, (y + h - pad) / SIZE];
export const GRASS_CELLS = {
  ear: [0, 1, 2, 3].map((i) => rect(i * 128, 0, 128, 512)),
  seed: [0, 1, 2, 3].map((i) => rect(512 + i * 128, 0, 128, 256)),
  flower: [0, 1, 2, 3].map((i) => rect(512 + i * 128, 256, 128, 128, 4)),
  solid: rect(512 + 16, 400, 96, 96, 8),
  plume: rect(640, 384, 128, 128, 3),
  wheatCard: rect(0, 512, 1024, 256, 2),
  grassCard: rect(0, 768, 1024, 256, 2),
};
