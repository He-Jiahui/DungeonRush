import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';

// Mirror the published site's high-tier baked scene, including every cell and texture LOD.
const base='https://zalo.github.io/LanternTown/';
const root='public/scenes/lantern-town';
const baked='out/web/_next/';
const manifest='assets/lanterntown/stream-files.json';
const sha=b=>createHash('sha256').update(b).digest('hex');
const upstream=process.env.DR_LANTERN_ORIGINAL || '.cache/lantern-stream';
const originals='418abf7169390294af1209a00256a3a9099941ced898fe64dc34a3be33880224';
const known=Object.fromEntries(JSON.parse(await readFile(manifest,'utf8')).map(o=>[o.path,o]));
const compact=path=>path===baked+'manifest.json'||/\.(png|webp)$/.test(path)&&!path.startsWith(baked+'n512_');
async function acquire(path){
  const expected=known[path].sourceSha256??known[path].sha256;
  const file=join(compact(path)?upstream:root,path);
  let bytes;
  try{bytes=await readFile(file);}catch(e){if(e.code!=='ENOENT')throw e;}
  if(!bytes||sha(bytes)!==expected){
    if(process.env.DR_LANTERN_ORIGINAL)throw Error(`Missing or changed local original ${path}`);
    for(let attempt=0;;attempt++)try{
      const res=await fetch(base+path,{signal:AbortSignal.timeout(120000)});
      if(!res.ok)throw Error(`${res.status} ${path}`);
      bytes=Buffer.from(await res.arrayBuffer());break;
    }catch(e){if(attempt>=2)throw e;}
    if(sha(bytes)!==expected)throw Error(`Upstream changed ${path}`);
    await mkdir(dirname(file),{recursive:true});await writeFile(file,bytes);
  }
}
const main=known[baked+'manifest.json'];
if((main.sourceSha256??main.sha256)!==originals)throw Error('Unrecognized Lantern Town bake');
const all=Object.keys(known);
let cursor=0;
await Promise.all(Array.from({length:8},async()=>{
  while(cursor<all.length)await acquire(all[cursor++]);
}));
execFileSync(process.env.PYTHON||'python3',['scripts/scene-bake/lantern-textures.py',join(upstream,baked),join(root,baked)],{stdio:'inherit'});
const records=[];
for(const path of all){
  if(!compact(path)){records.push(known[path]);continue;}
  const bytes=await readFile(join(root,path));
  records.push({path,sha256:sha(bytes),size:bytes.length,sourceSha256:known[path].sourceSha256??known[path].sha256});
}
await writeFile(manifest,JSON.stringify(records,null,2)+'\n');
console.log(records.length,'LanternTown assets;',records.reduce((n,r)=>n+r.size,0),'bytes');
