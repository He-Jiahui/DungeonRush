// Bake the donor's two RGBA render targets, including transparent metal/normal data.
// Run with node scripts/scene-bake/greywolf-materials.mjs from the repository root.
import { chromium } from 'playwright-core';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const source = await readFile('assets/greywolf/library.js', 'utf8');
function moduleSource(name) {
  const start = source.indexOf(`const ${name} = (function(){`);
  const end = source.indexOf('\n})();', start);
  if (start < 0 || end < 0) throw Error(`Missing donor module ${name}`);
  return source.slice(start, end + 6);
}
const bundle = await build({stdin:{resolveDir:process.cwd(),contents:`import * as THREE from 'three';
${moduleSource('__m101_texbake_js')}
${moduleSource('__m170_mat_recipes_js')}
const { SETS, RECIPE_GROUPS } = __m170_mat_recipes_js;
${moduleSource('__m100_class_fabrics_js').split('const recipes = ')[1].split('function surfaceKind')[0].replace(/^/, 'const recipes = ')}
const renderer = new THREE.WebGLRenderer();
const baker = __m101_texbake_js.createBaker(renderer, 1);
window.sets = Object.entries(SETS).flatMap(([name,d]) => [...new Set([512,1024].map(n=>Math.max(256,n/(d.div||1))))].map(size=>({name,size})));
window.sets.push(...Object.keys(recipes).map(kind=>({name:'fabric-'+kind,size:512})));
window.bake = async function({name,size}) {
  const d=SETS[name];
  const fabric=recipes[name.slice(7)];
  const spec=d ? {...d,name,code:RECIPE_GROUPS[d.group],seed:0,size}
    : {name,group:'class_tailoring',code:RECIPE,kind:fabric[0],tile:fabric[1],relief:fabric[2],p:fabric[3],seed:124,size};
  const {target}=baker.bake(spec);
  const pixels = new Uint8Array(size*size*8);
  for(let i=0;i<2;i++) renderer.readRenderTargetPixels(target,0,0,size,size,pixels.subarray(i*size*size*4,(i+1)*size*size*4),undefined,i);
  if(pixels.every(v=>v===0)) throw Error('Empty readback: '+name);
  target.dispose();
  // Encoded bottom row first, exactly as the source render target. Subtract the
  // previous pixel within each row so the compressor can preserve all eight channels.
  for(let y=0;y<size*2;y++) for(let x=size*4-1;x>=4;x--){const i=y*size*4+x;pixels[i]-=pixels[i-4];}
  return await new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.readAsDataURL(new Blob([pixels]));});
};`},bundle:true,write:false,format:'iife'});
const server=createServer((req,res)=>{if(req.url==='/bake.js'){res.setHeader('Content-Type','application/javascript');res.end(bundle.outputFiles[0].contents);}else res.end('<script src="/bake.js"></script>');});
server.listen(0,'127.0.0.1');await once(server,'listening');let browser;
try {
  browser=await chromium.launch(process.env.DR_BROWSER?{executablePath:process.env.DR_BROWSER}:{channel:'msedge'});
  const page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.address().port}/`);
  const dir='public/hd/greywolf-materials';await mkdir(dir,{recursive:true});
  for(const set of await page.evaluate(()=>window.sets)) {
    if(process.argv.includes('--fabrics') && !set.name.startsWith('fabric-'))continue;
    const data=Buffer.from(await page.evaluate(set=>window.bake(set),set),'base64');
    if(data.length!==set.size**2*8)throw Error('Truncated texture '+set.name);
    await writeFile(`${dir}/${set.name}-${set.size}.gz`,gzipSync(data,{level:9}));
    console.log(set.name,set.size);
  }
}finally{await browser?.close();server.close();}
