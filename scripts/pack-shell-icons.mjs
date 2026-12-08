// Copy the hand-drawn shell portraits into the inspection atlas. No external art source.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { readFile, writeFile } from 'node:fs/promises';
const folder = 'assets/icons/', atlas = 'atlas_shell';
const [manifest, provenance] = await Promise.all(['manifest','PROVENANCE'].map(async name => JSON.parse(await readFile(folder + name + '.json'))));
const program = await build({stdin:{resolveDir:process.cwd(),contents:`
  import { installContent } from './src/content'; import { allStatuses } from './src/core/registry';
  import { GEAR_SLOTS } from './src/core/types'; import { ITEM_BASES } from './src/data/items'; import { gearGlyph, glyph } from './src/ui/glyphs';
  import { statusDrawings } from './src/ui/glyphs/status/marks'; import { statusArtId } from './src/ui/iconArt';
  installContent(); window.tiles = () => [
    ...GEAR_SLOTS.map(slot => ({id:'slot.'+slot, text:slot, file:'src/ui/glyphs/verb/paths.ts', draw:()=>gearGlyph(slot,slot)})),
    ...ITEM_BASES.map(b => ({id:'gear.'+b.id, text:b.name, file:'src/ui/glyphs/equipment.ts', draw:()=>gearGlyph(b.slot,b.name,b.id,undefined,b.role)})),
    ...allStatuses().map(s => ({id:statusArtId(s.id), text:s.description, file:'src/ui/glyphs/status/gear.ts', draw:()=>glyph({layers:[],drawing:statusDrawings[s.id]},s.name,32)}))];
`},bundle:true,write:false});
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({deviceScaleFactor:1});
  await page.addScriptTag({content:program.outputFiles[0].text});
  const existing = Object.keys(manifest.icons).filter(k=>manifest.icons[k].atlas!==atlas);
  const {entries,data,width,height} = await page.evaluate(existing=>{
    const tiles = window.tiles().filter(t=>!existing.includes(t.id)).sort((a,b)=>a.id.localeCompare(b.id,'en'));
    const sheet = document.createElement('canvas'); sheet.width=8*32; sheet.height=Math.ceil(tiles.length/8)*32;
    const entries=tiles.map(({id,text,file,draw},i)=>{const x=i%8*32,y=Math.floor(i/8)*32;sheet.getContext('2d').drawImage(draw(),x,y);return {id,text,file,x,y};});
    return {entries,data:sheet.toDataURL('image/webp',1).split(',')[1],width:sheet.width,height:sheet.height};
  },existing);
  for (const [id, rect] of Object.entries(manifest.icons)) if (rect.atlas === atlas) { delete manifest.icons[id]; delete provenance.icons[id]; }
  manifest.atlases[atlas]={w:width,h:height};
  for(const {id,text,file,x,y} of entries){manifest.icons[id]={atlas,x,y,w:32,h:32};provenance.icons[id]={source:'original-code',sourcePath:file,license:'Original DungeonRush artwork',groundingQuote:text};}
  const fields = obj => Object.keys(obj).sort().map(k=>'  '+JSON.stringify(k)+':'+JSON.stringify(obj[k])).join(',\n');
  for (const [file,obj] of [['manifest',manifest],['PROVENANCE',provenance]]) await writeFile(folder+file+'.json','{\n'+Object.entries(obj).map(([k,v])=>JSON.stringify(k)+':{\n'+fields(v)+'\n}').join(',\n')+'\n}\n');
  await writeFile(folder+atlas+'.webp',Buffer.from(data,'base64')); console.log(`${entries.length} authored portraits packed`);
} finally { await browser.close(); }
