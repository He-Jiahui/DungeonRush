// Offline only. Execute with paths to the two pinned checkouts. No screenshot is used as a game texture.
// adapted from StarKnightt/golden-line/src/render/atmosphere.js at 279ad16b35cb5518c3bb581a433df336e0761625
// adapted from Leonxlnx/unsung-vale/src/engine/pipeline.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import { createSurfaceTextures } from '@gold/src/structures/textures.js';
import { createFoliageAtlas } from '@gold/src/vegetation/textures.js';
import * as T from 'three/webgpu';
import { vec3, uv, sin, cos } from 'three/tsl';
import { createAtmosphere } from '@gold/src/render/atmosphere.js';
import { createNoiseTextures } from '@gold/src/render/noise-textures.js';
import { createTimeOfDay } from '@gold/src/render/timeofday.js';
import { createGrassAtlas } from '@gold/src/vegetation/grass-textures.js';
const save = (name, canvas) => window.savePic(name, canvas.toDataURL('image/webp', 0.94).split(',')[1]);
window.bake = async () => {
  const stone = createSurfaceTextures();
  for (const [suffix, layer] of [
    ['ashlar', 0],
    ['brick', 1],
  ]) {
    const img = stone.albedo.image,
      cv = document.createElement('canvas');
    cv.width = cv.height = img.width;
    const dat = new Uint8ClampedArray(img.width * img.width * 4);
    const slope = new Uint8ClampedArray(dat.length);
    for (let j = 0; j < dat.length; j += 4) {
      const k = layer * dat.length + j,
        raw = img.data,
        tone = raw[k] / 255,
        grain = raw[k + 2] / 255,
        joint = raw[k + 1] / 255,
        ao = raw[k + 3] / 255;
      const c = layer ? [147, 86, 64] : [143, 132, 113];
      for (let h = 0; h < 3; h++)
        dat[j + h] = c[h] * (0.65 + 0.38 * tone + 0.25 * grain) * (1 - 0.52 * joint) * (0.7 + 0.3 * ao);
      dat[j + 3] = 255;
      const dx = (stone.normal.image.data[k] / 255 - 0.5) * 4,
        dy = (stone.normal.image.data[k + 1] / 255 - 0.5) * 4,
        n = Math.hypot(dx, dy, 1);
      slope.set([((dx / n) * 0.5 + 0.5) * 255, ((dy / n) * 0.5 + 0.5) * 255, ((1 / n) * 0.5 + 0.5) * 255, 255], j);
    }
    for (const [n, buf] of [
      [suffix, dat],
      [suffix + '-normal', slope],
    ]) {
      cv.getContext('2d').putImageData(new ImageData(buf, img.width, img.width), 0, 0);
      await save('golden-' + n, cv);
    }
  }
  const tex = createGrassAtlas(),
    c = document.createElement('canvas');
  c.width = c.height = 1024;
  c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(tex.image.data), 1024, 1024), 0, 0);
  await save('wheat', c);
  const leaves = createFoliageAtlas(),
    lc = document.createElement('canvas'),
    part = leaves.image;
  lc.width = part.width;
  lc.height = part.height;
  lc.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(part.data), lc.width, lc.height), 0, 0);
  const reduced = document.createElement('canvas');
  reduced.width = reduced.height = 768;
  reduced.getContext('2d').drawImage(lc, 0, 0, 768, 768);
  await save('foliage', reduced);
  const r = new T.WebGPURenderer({ forceWebGL: true, preserveDrawingBuffer: true });
  await r.init();
  r.setSize(2048, 1024);
  const s = new T.Scene(),
    sky = createAtmosphere({ renderer: r, scene: s, textures: createNoiseTextures() });
  sky.apply(createTimeOfDay({ start: 0.24 }).params);
  const a = uv().x.sub(0.5).mul(6.2831853),
    e = uv().y.sub(0.5).mul(3.14159265);
  const m = new T.MeshBasicNodeMaterial();
  m.colorNode = sky.skyColor(vec3(cos(a).mul(cos(e)), sin(e), sin(a).mul(cos(e)))).div(8);
  const screen = new T.Scene();
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), m));
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  cam.position.z = 1;
  r.render(screen, cam);
  await save('golden-sky', r.domElement);
};
