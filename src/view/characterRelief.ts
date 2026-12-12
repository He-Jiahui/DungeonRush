import { Color, DataTexture, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { hash2, valueNoise } from './util';

// The same UVs as character-paint. RG encode slopes, B polish variation, A dye wear.
// Keeping every channel centred on 1/2 lets the last mips approach a neutral surface.
const cell = 96;
const surfaces = [
  'skin', 'hide', 'hide', 'hair',
  'hair', 'hair', 'hide', 'hide',
  'hide', 'plate', 'hide', 'twill',
  'chain', 'hair', 'rock', 'hide',
  'plate', 'twill', 'skin', 'hide',
  'hair', 'hide', 'twill', 'hair',
  'skin', 'twill', 'twill', 'twill',
  'hide', 'twill', 'hide', 'skin',
] as const;
type Surface = typeof surfaces[number];

/** A diffuse floor probe for the parts of a character facing away from the sky.
 * Keep only part of the floor's chroma: the room's lights already supply most of the tint. */
export function floorBounce(floor: number) {
  const c = new Color(floor);
  const gain = .16 / Math.max(.035, c.r, c.g, c.b);
  return c.multiplyScalar(gain).addScalar(.13);
}

function makeSwatch(kind: Surface) {
  const height = new Float32Array(cell * cell);
  const data = new Uint8ClampedArray(cell * cell * 4);
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const i = y * cell + x;
      const speck = hash2(x, y) - .5;
      const grain = valueNoise(x / 3, y / 3) - .5;
      const broad = valueNoise(x / 15, y / 15) - .5;
      let h: number, wear: number;
      switch (kind) {
        case 'plate': {
          const brush = valueNoise(x * .075, y + grain * .4) - .5;
          const cut = Math.max(0, valueNoise(x / 19, y + x * .45) - .81);
          h = .24 * broad + .085 * brush + .045 * speck - 1.3 * cut;
          wear = .26 * broad + .18 * brush + .12 * speck - 1.45 * cut;
          break;
        }
        case 'chain': {
          const v = y % 6 - 3, u = (x + 4 * (Math.floor(y / 6) % 2)) % 8 - 4;
          const link = Math.max(0, 1 - Math.abs(Math.hypot(u, v * 1.3) - 2.8));
          h = link * .26 + .03 * speck;
          wear = (link - .35) * .45 + .14 * broad;
          break;
        }
        case 'twill': {
          const warp = Math.sin(x * 1.57 + grain * .46), weft = Math.sin(y * 1.57 + broad * .83);
          const over = Math.sin((x - y) * .78 + grain);
          h = .078 * (warp + weft + over * (warp - weft)) + .12 * grain;
          wear = h * .94 + .12 * broad + .07 * speck;
          break;
        }
        case 'hair':
          h = .21 * (valueNoise(x + 2 * broad, y / 17) - .5) + .04 * speck;
          wear = h * 1.7 + .16 * broad;
          break;
        case 'hide': {
          const crease = Math.max(0, .13 - Math.abs(grain + broad * .52));
          h = .09 * speck + .15 * grain - 1.1 * crease;
          wear = h * 1.2 + .24 * broad;
          break;
        }
        case 'rock': {
          const vein = Math.max(0, .085 - Math.abs(broad + grain * .22));
          h = .19 * speck + .42 * grain - vein * 2.65;
          wear = .48 * broad + .66 * h - 1.74 * vein;
          break;
        }
        case 'skin':
          h = .061 * speck + .046 * grain;
          wear = .073 * broad + .064 * grain + .036 * speck;
          break;
      }
      const edge = Math.min(1, x / 3, y / 3, (cell - 1 - x) / 3, (cell - 1 - y) / 3);
      height[i] = h * edge;
      data[4 * i + 2] = 128 + (grain * 26 - wear * 170) * edge;
      data[4 * i + 3] = 128 + wear * 255 * edge;
    }
  }
  // Differentiate inside each cell, before packing. Do not borrow a normal from an adjacent material.
  for (let i = 0; i < height.length; i++) {
    const border = i < cell || i >= height.length - cell || i % cell === 0 || i % cell === cell - 1;
    data[4 * i] = border ? 128 : 128 + 94 * (height[i - 1] - height[i + 1]);
    data[4 * i + 1] = border ? 128 : 128 + 94 * (height[i - cell] - height[i + cell]);
  }
  return data;
}

export function characterRelief() {
  const width = 4 * cell, height = 8 * cell;
  const atlas = new Uint8Array(width * height * 4);
  const swatches = new Map<Surface, Uint8ClampedArray>();
  surfaces.forEach((kind, tile) => {
    let pixels = swatches.get(kind);
    if (!pixels) swatches.set(kind, pixels = makeSwatch(kind));
    const x = (tile % 4) * cell, y = (7 - Math.floor(tile / 4)) * cell;
    for (let row = 0; row < cell; row++) {
      atlas.set(pixels.subarray(4 * cell * row, 4 * cell * (row + 1)), 4 * ((y + row) * width + x));
    }
  });
  const map = new DataTexture(atlas, width, height);
  map.name = 'Character relief';
  map.generateMipmaps = true;
  map.minFilter = LinearMipmapLinearFilter;
  map.magFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}
