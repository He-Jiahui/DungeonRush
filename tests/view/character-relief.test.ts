import test from 'node:test';
import assert from 'node:assert/strict';
import { LinearMipmapLinearFilter, NoColorSpace, BoxGeometry } from 'three';
import { characterRelief, floorBounce } from '../../src/view/characterRelief';
import { dressShard, shardFacets } from '../../src/art/characterFinish';
import { surfaceUV } from '../../src/art/livery';

test('relief follows the paint UVs, with distinct fibres, hard surfaces and soft skin in one linear mip chain', () => {
  const map = characterRelief();
  const { data, width, height } = map.image;
  assert.equal(map.colorSpace, NoColorSpace);
  assert.equal(map.flipY, false);
  assert.equal(map.generateMipmaps, true);
  assert.equal(map.minFilter, LinearMipmapLinearFilter);
  assert.equal(width * 2, height);
  assert.ok(data.byteLength <= 1.2 * 1024 * 1024);
  const measure = (tile: number) => {
    const sums = [0, 0, 0, 0];
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const [u, v] = surfaceUV(tile, x / 63, y / 63);
      const i = 4 * (Math.floor(v * height) * width + Math.floor(u * width));
      for (let c = 0; c < 4; c++) sums[c] += (data[i + c] - 128) ** 2;
    }
    return sums.map(sum => Math.sqrt(sum / 4096));
  };
  const [metal, hide, fabric, chain, rock, hair, skin] = [9, 10, 11, 12, 14, 20, 24].map(measure);
  for (const swatch of [metal, hide, fabric, chain, rock, hair, skin]) {
    assert.ok(swatch[0] > 1 && swatch[1] > 1 && swatch[2] > 3 && swatch[3] > 3);
  }
  assert.ok(hair[0] > hair[1] * 2);
  assert.ok(fabric[0] > skin[0] * 3 && hide[1] > skin[1] * 2);
  assert.ok(metal[2] > skin[2] * 2 && chain[3] > metal[3]);
  assert.ok(rock[3] > hide[3]);
  map.dispose();
});

test('both rock LODs use the mineral cell, including the bevels', () => {
  const cube = new BoxGeometry();
  const facets = shardFacets(cube);
  for (const low of [true, false]) {
    const g = dressShard(facets, 0x876655, low);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) {
      assert.equal(Math.floor(uv.getX(i) * 4), 2);
      assert.equal(Math.floor(uv.getY(i) * 8), 4);
    }
    g.dispose();
  }
  cube.dispose();
});

test('floor fill carries the room colour but cannot wash out or black out the material', () => {
  const warm = floorBounce(0x854219), cold = floorBounce(0x2f4c75);
  assert.ok(warm.r > warm.b && cold.r < cold.b);
  for (const c of [warm, cold, floorBounce(0), floorBounce(0xffffff)]) {
    for (const channel of c.toArray()) assert.ok(channel >= .13 && channel < .30);
  }
});
