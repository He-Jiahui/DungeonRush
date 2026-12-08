/** Compare the displayed StatusStrip bitmap, without stack/duration chrome. */
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir = process.argv[2];
assert.ok(dir, 'Supply evidence directory');
await mkdir(dir, { recursive: true });
const { outputFiles } = await build({stdin:{resolveDir:process.cwd(), contents:`
import { installContent } from './src/content'; import { allStatuses } from './src/core/registry';
import { StatusStrip } from './src/ui/hud/parts'; import { statusDrawings } from './src/ui/glyphs/status/marks';
import { gearGlyph, currencyGlyph } from './src/ui/glyphs'; import { ITEM_BASES } from './src/data/items';
installContent();Object.assign(window,{allStatuses,StatusStrip,statusDrawings,gearGlyph,currencyGlyph,ITEM_BASES});`},bundle:true,write:false});
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({deviceScaleFactor:1,viewport:{width:1050,height:620}});
  await page.setContent('<body style="background:#20252a;color:white;font:13px system-ui"><main style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px"></main></body>');
  await page.addScriptTag({content:outputFiles[0].text});
  const pixels=await page.evaluate(()=>{
    const strip=new StatusStrip('',1), main=document.querySelector('main');
    function shot(c,id,sheet=true){if(sheet){const e=document.createElement('span');e.append(c,id);main.append(e)}const {data}=c.getContext('2d').getImageData(0,0,c.width,c.height);return btoa(String.fromCharCode(...data))}
    const statuses={},gear={},currency={},weapons={};
    for(const {id} of allStatuses()){if(!Object.hasOwn(statusDrawings,id))throw Error('Missing art: '+id);strip.update([{id,stacks:1,duration:10,timeLeft:5}]);const c=strip.el.querySelector('canvas');if(c.width!==24)throw Error('Expected 24px');statuses[id]=shot(c,id)}
    for(const slot of new Set(ITEM_BASES.filter(b=>b.role).map(b=>b.slot)))for(const role of ['tank','dps','healer']){const id=slot+'.'+role;gear[id]=shot(gearGlyph(slot,id,undefined,undefined,role),id)}
    for(const b of ITEM_BASES.filter(b=>b.slot==='weapon'))weapons[b.id]=shot(gearGlyph(b.slot,b.id,b.id,undefined,b.role),b.id);
    for(const id of ['bindthread','emberglass'])currency[id]=shot(currencyGlyph(id,id),id);
    return {statuses,gear,currency,weapons};
  });
  const hash=(b)=>createHash('sha256').update(Buffer.from(b,'base64')).digest('hex');
  const rows=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,hash(v)]));
  const hashes=rows(pixels.statuses),groups=Object.groupBy(Object.keys(hashes),id=>hashes[id]);
  const duplicates=Object.values(groups).filter(g=>g.length>1);
  const status={method:'Chrome at DPR 1, actual StatusStrip canvas, 24 px RGBA, one stack, 5 of 10 seconds; all installed statuses',registered:Object.keys(hashes).length,distinct:Object.keys(groups).length,duplicates,hashes};
  const silhouettes=Object.fromEntries(Object.entries(pixels.gear).map(([id,v])=>[id,createHash('sha256').update(Buffer.from(v,'base64').filter((_,i)=>i%4===3)).digest('hex')]));
  const gear={method:'32px RGBA alpha only, same tint, no emblem, grade or stars',silhouettes,weaponFamilies:rows(pixels.weapons),currenciesAt16:rows(pixels.currency)};
  for(const [name,data] of [['status-pixels',status],['gear-currency-pixels',gear]])await writeFile(`${dir}/t727u-${name}.json`,JSON.stringify(data,null,2)+'\n');
  await page.screenshot({path:`${dir}/t727u-icon-sheet.png`,fullPage:true});
  console.log({registered:status.registered,distinct:status.distinct,duplicates,seatSilhouettes:Object.keys(silhouettes).length});
  assert.deepEqual(duplicates,[]);for(const o of [silhouettes,gear.weaponFamilies,gear.currenciesAt16])assert.equal(new Set(Object.values(o)).size,Object.keys(o).length);
} finally {await browser.close()}
