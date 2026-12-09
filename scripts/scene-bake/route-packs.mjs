// Offline import of the four playable reference routes. Only the pinned upstream generators run here.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gunzipSync, gzipSync } from 'node:zlib';
import { runInNewContext } from 'node:vm';
import * as THREE from 'three';

const ref = (name, commit, file) => execFileSync('git', ['-C', `references/${name}`, 'show', `${commit}:${file}`], { encoding: 'utf8' });
const dirs = ['steppe', 'crags', 'tallowgate'];
await Promise.all(dirs.map(id => mkdir(`public/hd/${id}`, { recursive: true })));
const round = n => Math.round(n * 1000) / 1000;
const json = (path, obj) => writeFile(path, JSON.stringify(obj, (_, n) => typeof n === 'number' ? round(n) : n) + '\n');
const section = (text, a, b) => {
  const start = text.indexOf(a), end = text.indexOf(b, start + a.length);
  if (start < 0 || end < 0) throw Error(`Missing upstream section ${a}`);
  return text.slice(start, end);
};

const stones = ref('stonehenge-solstice', 'fa8720e', 'index.html');
const source = [
  section(stones, 'const DEG =', 'const app ='),
  section(stones, 'const latticeCache', 'const stoneMat ='),
  section(stones, 'const TINT =', 'let monumentState'),
].join('\n');
const { mesh, pieces, feet } = runInNewContext(`${source}
  ({mesh:buildStones('today'), pieces:buildLayout('today'), feet:footprints.today})`,
  { THREE, scene: new THREE.Scene(), stoneMat: new THREE.MeshStandardMaterial() });
const pos = mesh.geometry.attributes.position, color = mesh.geometry.attributes.color, indices = mesh.geometry.index;
const binary = Buffer.alloc(8 + pos.count * 9 + indices.count * 4);
binary.writeUInt32LE(pos.count); binary.writeUInt32LE(indices.count, 4);
for (let i = 0; i < pos.count * 3; i++) {
  binary.writeInt16LE(Math.round(pos.array[i] * 256), 8 + i * 2);
  binary[8 + pos.count * 6 + i] = Math.round(Math.min(1, color.array[i]) * 255);
}
for (let i = 0; i < indices.count; i++) binary.writeUInt32LE(indices.array[i], 8 + pos.count * 9 + i * 4);
await writeFile('public/hd/steppe/monument.gz', gzipSync(binary, { level: 9 }));
const low = pieces.map(s => {
  if (s.mode === 'arc') {
    const a = s.azMid * Math.PI / 180;
    return [Math.sin(a) * 15.35, s.y0, -Math.cos(a) * 15.35, -a, s.len, s.h, s.w];
  }
  if (s.mode === 'fallen') {
    const a = s.heading * Math.PI / 180;
    return [s.x + Math.sin(a) * s.h / 2, 0, s.z - Math.cos(a) * s.h / 2, -a, s.w, s.d, s.h];
  }
  return [s.x, s.y0 ?? 0, s.z, s.yaw, s.w, s.h, s.d];
});
await json('src/run/dungeons/solstice-survey.json', { pieces: low, feet: feet.map(f => [f.x, f.z, f.yaw, f.hw, f.hd]) });

const treeCode = ref('golden-line', '956bb2f', 'src/world/chunk.js');
const trees = runInNewContext(section(treeCode, "const P = 'poplar'", 'function rowsFor') + '\nOPENING_TREES');
await json('public/hd/steppe/opening-trees.json', trees);

const townDir = process.argv[2] ?? '.cache/reference-scene-sources';
async function pinned(name, hash) {
  const buf = await readFile(`${townDir}/${name}`);
  if (createHash('sha256').update(buf).digest('hex') !== hash) throw Error(`Wrong ${name} build`);
  return buf;
}
const town = JSON.parse(await pinned('town.json', '4c3f552658b42ae2afd1d6cbbe2eff072211ac19bb685cde1f9b39cd72648618'));
const glb = await pinned('town_lo.glb', '646b51718e616338e0064c85a888649b3e8fdce2bb313969155c34e4fe5b1bef');
const glbHead = glb.readUInt32LE(12), doc = JSON.parse(glb.subarray(20, 20 + glbHead));
const tex = doc.materials.find(m => m.name === 'cobble_granite').pbrMetallicRoughness.baseColorTexture.index;
const img = doc.images[doc.textures[tex].extensions.EXT_texture_webp.source];
const view = doc.bufferViews[img.bufferView], start = 28 + glbHead + (view.byteOffset ?? 0);
await writeFile('public/hd/tallowgate/cobble.webp', glb.subarray(start, start + view.byteLength));
await json('public/hd/tallowgate/court.json', town.items.filter(i => i.tag === 'ring_bench' || i.tag === 'ring_lamp')
  .map(i => [i.tag === 'ring_lamp' ? 6 : 8, i.pos[0] + 1, i.pos[1], i.rot]));

const vale = 'references/unsung-vale/public/world';
const meta = JSON.parse(await readFile(`${vale}/world.json`)).core;
const heightBytes = gunzipSync(await readFile(`${vale}/core_h.bin`));
const terrain = { heightAt(x, z) {
  const u = (x / meta.size + .5) * meta.res - .5, v = (z / meta.size + .5) * meta.res - .5;
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const get = (dx, dz) => heightBytes.readUInt16LE(((j + dz) * meta.res + i + dx) * 2);
  return meta.min + ((1-b)*((1-a)*get(0,0)+a*get(1,0)) + b*((1-a)*get(0,1)+a*get(1,1))) / 65535 * (meta.max-meta.min);
} };
const waterfalls = ref('unsung-vale', '9f61b0d', 'src/world/waterfalls.js');
const poolCode = ref('unsung-vale', '9f61b0d', 'src/world/layout.js');
const pools = runInNewContext(section(poolCode, 'export const POOLS =', '];').replace('export ', '') + ']; POOLS;');
const geometry = runInNewContext(`const {sin,cos}=Math;const pos=[],info=[],idx=[],mist=[];
  const self={falls:[]}; (function(){ ${section(waterfalls, 'const addFall =', '// Far falls:')} }).call(self);
  ({pos,info,idx,mist});`, { terrain, POOLS: pools.filter(p => p.id === 'petalPool'), rnd: (() => { let a = 314; return () => (a = Math.imul(a, 1664525) + 1013904223 >>> 0) / 4294967296; })() });
const lip = [geometry.pos[0],geometry.pos[1],geometry.pos[2]];
for (let i=0; i<geometry.pos.length; i++) geometry.pos[i] -= lip[i%3];
for (const p of geometry.mist) for (let i=0; i<3; i++) p[i] -= lip[i];
await json('public/hd/crags/petal-falls.json', geometry);
console.log(`${pieces.length} survey stones, ${trees.length} opening trees, ${geometry.idx.length / 3} fall faces`);
