import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import * as THREE from '../../public/scenes/solstice-r160.mjs';

// Run the pinned source's CPU bakers with its own Three version. Only the hidden
// compass labels require a DOM and they do not contribute to any of the four maps.
const source=(await readFile('assets/stonehenge/scene.js','utf8'))
  .replace(/(function label\([^)]*\)\s*\{)/,'$1 return;')
  .replace('return {scene,camera,hemi,sunLight,','return {textures:U,scene,camera,hemi,sunLight,');
const {buildMonument}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const scene=buildMonument(THREE,{capabilities:{getMaxAnisotropy:()=>8},shadowMap:{}});
const sha=b=>createHash('sha256').update(b).digest('hex');
const chunks=[],maps={};
let offset=0;
for(const [key,uniform] of Object.entries({noise:'uNoise',normal:'uNoiseN',height:'uHeightTex',splat:'uSplat'})){
  const {data,width,height}=scene.textures[uniform].value.image;
  const chunk=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
  maps[key]={offset,length:chunk.length,width,height,sha256:sha(chunk)};
  chunks.push(chunk);offset+=chunk.length;
}
const bytes=Buffer.concat(chunks),hash=sha(bytes),file=`solstice-surfaces-${hash.slice(0,12)}.bin.gz`;
await mkdir('public/scenes',{recursive:true});
await writeFile('public/scenes/'+file,gzipSync(bytes,{level:9}));
await writeFile('assets/stonehenge/surfaces.json',JSON.stringify({file,bytes:bytes.length,maps},null,2)+'\n');
scene.dispose();
console.log(`Packed ${bytes.length} bytes of Solstice surface data into ${file}`);
