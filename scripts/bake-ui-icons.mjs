// Offline only: node --import tsx scripts/bake-ui-icons.mjs (Chrome, cwebp and Git history).
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { installContent } from '../src/content.ts';
import { allAbilities, allStatuses } from '../src/core/registry.ts';
import { paths } from '../src/ui/glyphs/verb/paths.ts';

const root = 'assets/icons/';
const manifest = JSON.parse(await readFile(root + 'manifest.json', 'utf8'));
const provenance = JSON.parse(await readFile(root + 'PROVENANCE.json', 'utf8'));

// Hue, signature, warrant, breaker, ground. The exposed window echoes the
// signature silhouette, with a different surround than the cast itself.
const routes = {
  emberfall: [15, 'ember'], reliquary: [191, 'wave'], moonwake: [245, 'ring'],
  steppe: [41, 'dash'], tallowgate: [27, 'lamp'], crags: [280, 'ward'],
  courtyard: [159, 'arc', 'signet', 'split', 'edge'],
  outpost: [21, 'banner', 'lens', 'maul', 'rain'],
  sunken_bell_mine: [203, 'bell', 'crack', 'hammerfall', 'burst'],
  huangquan_ferry: [180, 'wave', 'ring', 'anchor', 'coil'],
  yanluo_hall: [352, 'crown', 'book', 'cut', 'sigil'],
  'stonehenge-solstice': [49, 'sun', 'veil', 'wall', 'ring'],
  lanterntown: [29, 'lamp', 'fuse', 'maul', 'ember'],
  'golden-line': [39, 'dash', 'pin', 'stance', 'bolt'],
  'unsung-vale': [282, 'horn', 'mark', 'coil', 'wave'],
  'night-watch': [228, 'paw', 'lens', 'spear', 'snare'],
  'rune-court': [263, 'sigil', 'book', 'breakBolt', 'knot'],
  'bending-yard': [147, 'coil', 'post', 'grips', 'crack'],
  'ritual-circle': [9, 'star', 'charm', 'chain', 'fuse'],
};
const statusMarks = {
  pace: 'dash', parry: 'shield', shift: 'wing', cracked: 'crack', rattled: 'burst',
  oath: 'signet', moored: 'anchor', mist: 'veil', toll: 'ring', verdict: 'book',
  manacled: 'chain', brimstone: 'ember', dawn: 'sun', dark: 'veil', steam: 'lunge',
  harmony: 'knot', pinned: 'pin', hunt: 'mark', snared: 'net', bitten: 'claw',
  static: 'bolt', breeze: 'feather', pressed: 'hammerfall', votive: 'lamp',
  wick: 'fuse', smothered: 'veil', wax: 'ember',
};
const moves = ['signature', 'warrant', 'breaker', 'ground'];
installContent();
const tiles = [];
function add(def, cast) {
  const [, , route, action] = def.id.split('.');
  const [hue, ...marks] = routes[route];
  const exposed = action === 'exposed';
  const mark = cast ? marks[moves.indexOf(action)] : exposed ? marks[0] : statusMarks[action];
  if (!paths[mark]) throw Error(`Missing route symbol: ${def.id}`);
  const id = (cast ? 'skill.' : 'status.') + def.id;
  tiles.push({id, name: def.name, mark, path: paths[mark], hue, cast, exposed});
}
for (const a of allAbilities()) if (a.id.startsWith('boss.keystone.')) add(a, true);
for (const s of allStatuses()) if (s.id.startsWith('st.src.')) add(s, false);

const atlas = 'atlas_routes', cell = 36, columns = 14;
const dimensions = {w: cell * columns, h: cell * Math.ceil(tiles.length / columns)};
manifest.atlases[atlas] = dimensions;
for (const [id, rect] of Object.entries(manifest.icons)) {
  if (rect.atlas === atlas) {
    delete manifest.icons[id];
    delete provenance.icons[id];
  }
}
for (const [i, {id, name, mark}] of tiles.entries()) {
  if (manifest.icons[id]) throw Error(`Already illustrated: ${id}`);
  manifest.icons[id] = {atlas, x: i % columns * cell, y: Math.floor(i / columns) * cell, w: cell, h: cell};
  provenance.icons[id] = {source: 'DungeonRush route glyph', sourcePath: 'src/ui/glyphs/verb/paths.ts',
    license: 'Original DungeonRush artwork', groundingQuote: name, name: mark};
}

const browser = await chromium.launch({channel: 'chrome'});
let png;
try {
  const page = await browser.newPage();
  png = await page.evaluate(({tiles, columns}) => {
    const sheet = document.createElement('canvas');
    sheet.width = 128 * columns;
    sheet.height = 128 * Math.ceil(tiles.length / columns);
    const ctx = sheet.getContext('2d');
    ctx.scale(2, 2);
    for (const [i, {path, hue, cast, exposed}] of tiles.entries()) {
      ctx.save();
      ctx.translate(i % columns * 64, Math.floor(i / columns) * 64);
      const symbol = new Path2D(path);
      const field = ctx.createLinearGradient(0, 0, 44, 64);
      field.addColorStop(0, `hsl(${hue} 80% 46%)`);
      field.addColorStop(.52, `hsl(${hue} 74% 19%)`);
      field.addColorStop(1, '#0c0c16');
      ctx.fillStyle = field;
      ctx.fillRect(0, 0, 64, 64);
      ctx.strokeStyle = cast ? '#ffcf83' : exposed ? '#ff7562' : '#8de8ed';
      ctx.lineWidth = 3;
      if (cast) ctx.stroke(new Path2D('M0 20L20 0M44 64L64 44'));
      else if (exposed) ctx.stroke(new Path2D('M32 1L63 32 32 63 1 32Z'));
      else ctx.stroke(new Path2D('M3 19V3H19M45 61H61V45'));
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0a0b14';
      ctx.stroke(symbol);
      const metal = ctx.createLinearGradient(20, 9, 40, 56);
      metal.addColorStop(0, '#fffdf1');
      metal.addColorStop(.58, cast ? '#ffdf92' : exposed ? '#ffb3a2' : '#a3f4ff');
      metal.addColorStop(1, cast ? '#ef9734' : exposed ? '#ff7363' : '#5fb9dc');
      ctx.fillStyle = metal;
      ctx.fill(symbol, 'evenodd');
      ctx.restore();
    }
    return sheet.toDataURL().split(',')[1];
  }, {tiles, columns});
} finally { await browser.close(); }

function encode(input, {w, h}, quality, alpha = 100) {
  const image = execFileSync('cwebp', ['-quiet', '-m', '6', '-resize', String(w), String(h),
    '-q', String(quality), '-alpha_q', String(alpha), '-o', '-', '--', '-'], {input});
  if (image.length >= 256000) throw Error(`Oversize icon sheet: ${image.length} bytes`);
  return image;
}
const sheets = {[atlas]: encode(Buffer.from(png, 'base64'), dimensions, 80)};
// Always resample from the originals. The UI uses percentages of a logical
// 52px grid, so each edition needs the same number of whole cells.
for (const [name, count, quality, alpha] of [['skills', 3, 50, 12], ['status', 2, 72, 30]]) {
  const parts = await Promise.all(Array.from({length: count}, (_, i) => readFile(`public/hd/ui-${name}/part-0${i}.bin`)));
  const key = `atlas_${name}`, {w, h} = manifest.atlases[key];
  sheets[key] = encode(Buffer.concat(parts), {w: w / 52 * cell, h: h / 52 * cell}, quality, alpha);
}
// These two sheets have no HD edition. Read the pre-LFS masters, not the
// previous bake, and give the larger talent illustrations a 40 px grid.
const masters = '69e73d8fb63ee26fb419f7a924391eb1fe69ad23';
for (const key of ['atlas_talents', 'atlas_specials']) {
  const original = execFileSync('git', ['show', `${masters}:${root}${key}.webp`]);
  const {w, h} = manifest.atlases[key];
  sheets[key] = encode(original, {w: w / 52 * 40, h: h / 52 * 40}, 81, 60);
}
for (const [key, image] of Object.entries(sheets)) {
  await writeFile(`${root}${key}.webp`, image);
  console.log(key, image.length, 'bytes');
}
// Preserve the existing one-record-per-line layout for small diffs.
for (const [file, data] of [['manifest', manifest], ['PROVENANCE', provenance]]) {
  const groups = Object.entries(data).map(([group, values]) => {
    const entries = Object.entries(values).map(([id, row]) => `  ${JSON.stringify(id)}:${JSON.stringify(row)}`);
    return `${JSON.stringify(group)}:{\n${entries.join(',\n')}\n}`;
  });
  await writeFile(`${root}${file}.json`, `{\n${groups.join(',\n')}\n}\n`);
}
