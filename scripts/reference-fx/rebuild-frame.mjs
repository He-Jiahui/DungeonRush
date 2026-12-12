// Re-link the frame against the shipped r185 split bundle without needing the
// original scene projects. Refuse a different ABI after a full pack rebuild.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { s as tsl, y as three } from '../../public/hd/fx-native/shared-xart4m67.mjs';

const dir='public/hd/fx-native';
const manifest=JSON.parse(await readFile(`${dir}/sources.json`,'utf8'));
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const imports=new Map([
  ['three/addons/tsl/display/BloomNode.js','export {a as bloom} from "./shared-edpikr7c.mjs"'],
  ['three/addons/tsl/display/FXAANode.js','export {a as fxaa} from "./shared-3xwhebul.mjs"'],
  ['./combat-materials','export {b as loadSourcePrograms, c as authoredBindings, d as combatMaterial, f as syncPipelineState} from "./shared-2ie47ag3.mjs"'],
]);
if(three.REVISION!=='185' || !tsl.mrt)throw Error('Expected the r185 native frame ABI');
for(const [name,lib,key] of [['three',three,'y'],['three/webgpu',three,'y'],['three/tsl',tsl,'s']]){
  imports.set(name,`import {${key} as lib} from './shared-xart4m67.mjs';\n`+
    Object.keys(lib).map(id=>`export const ${id}=/* @__PURE__ */ (()=>lib.${id})();`).join('\n'));
}
const result=await build({entryPoints:['src/view/webgpu/frame.ts'],bundle:true,format:'esm',target:'es2022',
  write:false,minify:true,metafile:true,legalComments:'inline',plugins:[{name:'native-abi',setup(api){
    api.onResolve({filter:/^\.\/shared-.*\.mjs$/},({path})=>({path,external:true}));
    api.onResolve({filter:/.*/},({path})=>imports.has(path)?{path,namespace:'abi'}:undefined);
    api.onLoad({filter:/.*/,namespace:'abi'},({path})=>({contents:imports.get(path)}));
  }}]});
for(const item of Object.values(result.metafile.outputs)[0].imports){
  const name=item.path.slice(2);
  if(!item.external || !name.startsWith('shared-') || sha(await readFile(`${dir}/${name}`))!==manifest.modules[name])
    throw Error(`Unverified native dependency ${item.path}`);
}
if(Object.keys(result.metafile.inputs).some(path=>/node_modules\/|src\/data\//.test(path)))throw Error('Unexpected duplicate runtime');
const bytes=result.outputFiles[0].contents;
manifest.modules['frame.mjs']=sha(bytes);
await writeFile(`${dir}/frame.mjs`,bytes);
await writeFile(`${dir}/sources.json`,JSON.stringify(manifest,null,2)+'\n');
console.log('frame.mjs',bytes.length,manifest.modules['frame.mjs']);
