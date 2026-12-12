// Rebuild the shipped source spell modules. Run npm ci --prefix scripts/reference-fx first.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import { basename, relative, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { casts, projects } from './catalogue.mjs';
import { flatGeometryPlugin } from './flat-geometry.mjs';
import { nativeTownPlugin } from '../scene-bake/native-town.mjs';
import { nativeGoldenPlugin } from '../scene-bake/native-golden.mjs';
import { nativeValePlugin } from '../scene-bake/native-vale.mjs';
import { nativeRitualPlugin } from '../scene-bake/native-ritual.mjs';
import { nativeCourtsPlugin } from '../scene-bake/native-courts.mjs';
import { nativeSolsticePlugin } from '../scene-bake/native-solstice.mjs';
import { nativeWatchPlugin } from '../scene-bake/native-night-watch.mjs';
import './greywolf-sky.mjs';
import '../scene-bake/crags-ground.mjs';
import '../scene-bake/steppe-ground.mjs';
import './combat-shaders.mjs';

const directory = 'public/hd/fx-native';
const require = createRequire(import.meta.url);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const source = {};
const entries = {};
const inputs = {};
const models = {
  hand: ['drone', 'monowheelArmyBot', 'phoenix_bird'],
  extended: ['snake'],
  shots: ['aurora/whale', 'djinn/djinn', 'banshee/wraith', 'prism/cathedral'],
};
await mkdir(directory, { recursive: true });
for (const [family, project] of Object.entries(projects)) {
  const root = `references/${project}`;
  const dir = `${root}/src`;
  const revision = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  source[family] = { project, revision, three: '0.185.1', casts: casts[family], assets: {} };
  let entry = '';
  for (const [name, file] of Object.entries({
    AbilityManager: 'abilities/AbilityManager', ParticleEngine: 'particles/ParticleEngine',
    LightPool: 'effects/LightPool', BurstSystem: 'effects/BurstSphere', DecalSystem: 'effects/GroundDecals',
    frame: 'core/FrameUniforms', settings: 'config/settings',
    ...(existsSync(`${dir}/effects/GroundFissures.js`) ? {FissureSystem: 'effects/GroundFissures'} : {}),
    ...(family === 'hand' ? {buildDroneRig:'assets/DroneRig', buildMonowheelRig:'assets/MonowheelRig',
      buildPhoenixRig:'assets/PhoenixRig'} : {}),
    ...(family === 'extended' ? {buildSerpentGeometry:'assets/SerpentGeometry'} : {}),
    ...(family === 'shots' ? {preloadModels:'loaders/ModelCache'} : {}),
  })) entry += `export {${name}} from './${dir}/${file}.js';\n`;
  inputs[family] = entry;
  entries[family] = `source:${family}`;
  for (const model of models[family] ?? []) {
    const path = `public/models/${model}.glb`;
    const file = basename(path).toLowerCase();
    const bytes = await readFile(`${root}/${path}`);
    await writeFile(`${directory}/${file}`, bytes);
    source[family].assets[path] = {file, sha256:sha(bytes)};
  }
}
const hdr = await readFile(`references/${projects.hand}/public/hdri/spruit_sunrise.hdr`);
await writeFile(`${directory}/sunrise.bin`, hdr);
for (const kind of ['color','normal','roughness','ao']) {
  const path = `public/textures/cathedral/${kind}.jpg`;
  const bytes = await readFile(`references/${projects.extended}/${path}`);
  const file = `stone-${kind}.jpg`;
  await writeFile(`${directory}/${file}`,bytes);
  source.extended.assets[path] = {file,sha256:sha(bytes)};
}
inputs.engine = `
  export { Scene, Group, Matrix4, Vector3, Vector2, CatmullRomCurve3, DataTexture, HemisphereLight, WebGLRenderer,
    DirectionalLight, EquirectangularReflectionMapping, LinearSRGBColorSpace, NoToneMapping } from 'three';
  export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
  export { HDRLoader } from 'three/addons/loaders/HDRLoader.js';`;
entries.engine = 'source:engine';
entries.nodes = 'source:nodes';
inputs.nodes = `export { WebGPURenderer } from 'three/webgpu';`;
entries.frame = 'src/view/webgpu/frame.ts';
entries.lanterntown = 'src/view/webgpu/lantern-town.js';
entries.goldenline = 'src/view/webgpu/golden-line.js';
entries.unsungvale = 'src/view/webgpu/unsung-vale.js';
entries.ritualcircle = 'src/view/webgpu/ritual-circle.js';
entries.castingcourts = 'src/view/webgpu/casting-courts.js';
entries.solstice = 'src/view/webgpu/solstice.js';
entries.nightwatch = 'src/view/webgpu/night-watch.js';
const result = await build({
  entryPoints:entries, outdir:directory, bundle:true, splitting:true, format:'esm', target:'es2022',
  chunkNames:'shared-[hash]', outExtension:{'.js':'.mjs'}, write:false, minify:true, metafile:true,
  legalComments:'inline',
  plugins:[flatGeometryPlugin,nativeTownPlugin,nativeGoldenPlugin,nativeValePlugin,nativeRitualPlugin,nativeCourtsPlugin,nativeSolsticePlugin,nativeWatchPlugin,{name:'source-modules', setup(api) {
    api.onLoad({filter:/[/\\]src[/\\]particles[/\\]ParticleSystem\.js$/},async({path})=>{
      // The seven donor engines keep a fixed-capacity ring. Only slots emitted
      // since the last reset can contribute; keep their original draw order.
      let contents=await readFile(path,'utf8');
      for(const [from,to] of [
        ['geometry.instanceCount = capacity;', 'geometry.instanceCount = 0;'],
        ['_markDirty(index) {', '_markDirty(index) {\n    this.geometry.instanceCount = Math.max(this.geometry.instanceCount, index + 1);'],
        ['reset() {', 'reset() {\n    this.geometry.instanceCount = 0;'],
      ]){
        if(contents.split(from).length!==2)throw Error(`Unexpected particle ring in ${path}: ${from}`);
        contents=contents.replace(from,to);
      }
      return {loader:'js',contents};
    });
    api.onResolve({filter:/^source:/}, ({path})=>({path:path.slice(7),namespace:'source'}));
    api.onLoad({filter:/.*/,namespace:'source'}, ({path})=>({contents:inputs[path],resolveDir:resolve('.')}));
    api.onResolve({filter:/^three(?:\/|$)/}, ({path,importer})=> {
      // Use ESM exports even when resolving with Node's CommonJS resolver.
      if(path==='three' && /LanternTown[/\\]web/.test(importer))path='three/webgpu';
      return {path:require.resolve(path).replace(/three\.cjs$/, 'three.module.js')};
    });
    api.onLoad({filter:/[/\\]tsl[/\\]display[/\\]BloomNode\.js$/},async({path})=>{
      // A preview can temporarily be smaller than the five-level bloom pyramid.
      // Clamp every downsample, including the first, before allocating the target.
      const source=await readFile(path,'utf8');
      const floor=/Math\.floor\( (?:width|height) \* this\._resolutionScale \)|Math\.floor\( res[xy] \/ 2 \)/g;
      if(source.match(floor)?.length!==4)throw Error('Unexpected pinned bloom target sizes');
      return {loader:'js',contents:source.replace(floor,match=>`Math.max( 1, ${match} )`)};
    });
    api.onLoad({filter:/[/\\]three[/\\]build[/\\]three\.webgpu\.js$/},async({path})=>{
      const source=await readFile(path,'utf8');
      // r185's superclass already allocates a unique per-builder uniform name.
      // Its process-wide ID makes otherwise identical bone-buffer WGSL differ between casts.
      const from="uniformNode.name = name ? name : 'NodeBuffer_' + uniformNode.id;";
      if(source.split(from).length!==2)throw Error('Unexpected WebGPU buffer declaration in the pinned Three build');
      const emptyRange='if ( count < 0 || count === Infinity ) return null;';
      if(source.split(emptyRange).length!==2)throw Error('Unexpected pinned draw range check');
      return {loader:'js',contents:source
        .replace(from,"uniformNode.name = name ? name : 'NodeBuffer_' + uniformNode.name;")
        .replace(emptyRange,'if ( count <= 0 || count === Infinity ) return null;')};
    });
    api.onLoad({filter:/ModelCache\.js$/}, async ({path})=>{
      const original = await readFile(path,'utf8');
      return {contents:original.replace('`./models/${key}.glb`',
        "new URL(`./${key.split('/').pop()}.glb`,import.meta.url).href"),loader:'js'};
    });
    api.onLoad({filter:/StoneTextures\.js$/}, async ({path})=>({
      contents:(await readFile(path,'utf8')).replace(/'\.\/textures\/cathedral\/(\w+)\.jpg'/g,
        (_,kind)=>`new URL('./stone-${kind}.jpg',import.meta.url).href`),loader:'js',
    }));
  }}],
});
const outputHashes = {};
const previousModules = existsSync(`${directory}/sources.json`)
  ? Object.keys(JSON.parse(await readFile(`${directory}/sources.json`,'utf8')).modules) : [];
for (const out of result.outputFiles) {
  const file = basename(out.path).toLowerCase();
  const code = out.text.replace(/\.\/shared-[A-Z0-9]+\.mjs/g, link=>link.toLowerCase());
  await writeFile(`${directory}/${file}`,code);
  outputHashes[file] = sha(code);
}
for (const file of previousModules) {
  if (/^shared-[a-z0-9]+\.mjs$/.test(file) && !outputHashes[file]) await unlink(`${directory}/${file}`);
}
const sources = {};
const sourceFiles=Object.keys(result.metafile.inputs).map(file=>/^(?:ritual|casting)-source:/.test(file)
  ?relative('.',file.slice(file.indexOf(':')+1)).replaceAll('\\','/'):file);
for (const file of [...new Set(sourceFiles.filter(file=>file.startsWith('references/')))].sort()) {
  sources[file] = sha(await readFile(file));
}
await writeFile(`${directory}/sources.json`,JSON.stringify({
  families:source, inputs:sources, modules:outputHashes, environment:{file:'sunrise.bin',sha256:sha(hdr)},
},null,2)+'\n');
const lookup = Object.fromEntries(Object.entries(casts).flatMap(([family, list])=>
  list.map(([key, id, placement])=>[id,{family,key,placement}])));
await writeFile('src/view/vfx/sourceBindings.json', JSON.stringify(lookup,null,2)+'\n');
console.log(`${Object.keys(sources).length} source modules, ${Object.keys(lookup).length} spells, ${result.outputFiles.length} ES modules.`);
