import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {dirname,join} from 'node:path';

// Mirror the published site's high-tier baked scene, including every cell and texture LOD.
const base='https://zalo.github.io/LanternTown/';
const root='public/scenes/lantern-town';
const baked='out/web/_next/';
const manifest='assets/lanterntown/stream-files.json';
const sha=b=>createHash('sha256').update(b).digest('hex');
let known={};
try{known=Object.fromEntries(JSON.parse(await readFile(manifest,'utf8')).map(o=>[o.path,o.sha256]));}catch(e){if(e.code!=='ENOENT')throw e;}
async function acquire(path,expected){
  const file=join(root,path);
  let bytes;
  try{bytes=await readFile(file);}catch(e){if(e.code!=='ENOENT')throw e;}
  if(!bytes||expected&&sha(bytes)!==expected){
    for(let attempt=0;;attempt++)try{
      const res=await fetch(base+path,{signal:AbortSignal.timeout(120000)});
      if(!res.ok)throw Error(`${res.status} ${path}`);
      bytes=Buffer.from(await res.arrayBuffer());break;
    }catch(e){if(attempt>=2)throw e;}
    if(expected&&sha(bytes)!==expected)throw Error(`Upstream changed ${path}`);
    await mkdir(dirname(file),{recursive:true});await writeFile(file,bytes);
  }
  return {path,sha256:sha(bytes),size:bytes.length};
}
const main=await acquire(baked+'manifest.json','418abf7169390294af1209a00256a3a9099941ced898fe64dc34a3be33880224');
const man=JSON.parse(await readFile(join(root,main.path),'utf8'));
const paths=new Set([man.glb.base.file,man.gao.file,man.gsh.file,man.pvs.file]);
for(const c of man.chunks)for(const key of ['mid','near','ring','fine'])if(c[key]?.file)paths.add(c[key].file.replace(/\.bin$/,'.glb'));
for(const set of [man.tex,man.texl,man.texn])for(const layer of Object.values(set))
  for(const file of layer.pages||layer.files)if(file)paths.add(file+'.webp');
const all=[...paths].map(p=>baked+p).concat('out/town/town.json');
const records=[main];
let cursor=0;
await Promise.all(Array.from({length:8},async()=>{
  while(cursor<all.length){const path=all[cursor++];records.push(await acquire(path,known[path]));}
}));
records.sort((a,b)=>a.path.localeCompare(b.path,'en'));
await writeFile(manifest,JSON.stringify(records,null,2)+'\n');
console.log(records.length,'LanternTown assets;',records.reduce((n,r)=>n+r.size,0),'bytes');
