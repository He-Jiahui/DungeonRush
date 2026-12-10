import {build} from 'esbuild';
import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {materialStage} from '../reference-fx/material-stage.mjs';
import {useBakedImpostors} from './vale-forest.mjs';
import {shadowSampling} from './vale-shadows.mjs';

const project=resolve('references/unsung-vale/src');
const stages={
  'engine/pipeline':['SKY_DRAW','TONEMAP'],'engine/sky':['ATMO_BAKE','NOISE_GEN','CLOUD_BAKE','CLOUD_FILTER','RESOLVE'],
  'engine/post':['BLOOM_DOWN','BLOOM_UP','AO_PASS','FOG_PASS','TAA_PASS'],
  'engine/volumetrics':['VOL'],
  'world/terrain':['TERRAIN_VERT','TERRAIN_FRAG','NORMAL_BAKE','AO_BAKE','SHADOW_BAKE','NOISE_BAKE','PATH_BAKE'],
  'world/arch/archMaterial':['ARCH_VERT','ARCH_FRAG'],
  'world/water':['WAVE_BAKE','WATER_VERT','WATER_FRAG'],
  'world/waterfalls':['FALL_VERT','FALL_FRAG','MIST_VERT','MIST_FRAG'],
  'world/arch/floorGloss':['VERT','FRAG'],
  'world/flora/forest':['WOOD_VERT','WOOD_FRAG','LEAF_VERT','LEAF_FRAG','IMP_VERT','IMP_FRAG',
    'WOOD_DEPTH_VERT','LEAF_DEPTH_VERT','LEAF_DEPTH_FRAG','IMP_DEPTH_VERT','IMP_DEPTH_FRAG'],
  'world/flora/grass':['GRASS_VERT','GRASS_FRAG','FLOWER_VERT','FLOWER_FRAG'],
  'world/rocks':['ROCK_VERT','ROCK_FRAG'],
  'world/dressing':['BANNER_VERT','BANNER_FRAG','PETAL_VERT','PETAL_FRAG','MOTE_VERT','MOTE_FRAG','FLY_VERT','FLY_FRAG','BIRD_VERT','BIRD_FRAG'],
};
// Specialize the two calls by texture. GLSL permits a combined sampler argument,
// whereas the translated function receives separate WGSL texture and sampler handles.
function specializeClouds(source){
  // SKY_SAMPLE also declares the environment itself for surface shaders. The sky
  // resolve writes that texture, and may not bind it as a sampled input.
  if((source.match(/\bsampleEnv\s*\(/g)??[]).length===1){
    source=source.replace('uniform sampler2D uSkyEnv;','').replace(/vec3 sampleEnv\([^\n]+/,'');
  }
  const cubic=source.match(/vec4 cubicTap\(sampler2D tex, vec2 uv\) \{[\s\S]*?\n\}/)?.[0];
  if(!cubic)return source;
  return source.replace(cubic,['uCloudA','uCloudB'].map(t=>cubic.replace('cubicTap(sampler2D tex, vec2 uv)',`sample_${t}(vec2 uv)`)
    .replace(/\btex\b/g,t)).join('\n')).replace(/cubicTap\((uCloud[AB]), /g,'sample_$1(');
}
const cache=resolve('.cache/native-wgsl/vale-source.cjs');
await mkdir(resolve('.cache/native-wgsl'),{recursive:true});
await build({stdin:{resolveDir:project,contents:Object.entries(stages).map(([file,names])=>
  `export {${names.map(n=>file.endsWith('floorGloss')?`${n} as GLOSS_${n}`:n).join(',')}} from './${file}.js';`).join('\n')},bundle:true,platform:'node',format:'cjs',outfile:cache,
  plugins:[{name:'vale-stage-sources',setup(api){
    api.onLoad({filter:/unsung-vale[/\\]src[/\\].*\.js$/},async({path})=>{
      const names=stages[path.slice(project.length+1,-3).replaceAll('\\','/')];
      if(!names)return;
      return {contents:(await readFile(path,'utf8')).replace(new RegExp(`^const (${names.join('|')}) = `,'gm'),'export const $1 = ')};
    });
  }}]});
const original=createRequire(import.meta.url)(cache);
const compiled={};
const stageNames=new Map();
const variants={LEAF_ROSE:{LEAF_TILED:1,LEAF_ROSE:1},LEAF_VINE:{LEAF_TILED:1,FIXED_ALPHA:1}};
const sources={...original};
sources.SOLID_DEPTH_VERT='void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
sources.ROCK_DEPTH_VERT='void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.0);}';
for(const name of ['SOLID','ROCK','WOOD'])sources[name+'_DEPTH_FRAG']='void main(){}';
for(const variant of Object.keys(variants))for(const stage of ['VERT','FRAG'])sources[variant+'_'+stage]=original['LEAF_'+stage];
for(const [name,fragment] of Object.entries(sources)){
  const vertex=name.endsWith('_VERT'),surface=vertex||name.endsWith('_FRAG');
  let source=shadowSampling(specializeClouds(fragment)).replace(/\bprecision\s+(?:lowp|mediump|highp)\s+\w+\s*;/g,'');
  if(name.endsWith('_DEPTH_VERT'))source='varying float drCasterDepth;\n'+source.replace('void main()', 'void valeCaster()')+
    '\nvoid main(){valeCaster();drCasterDepth=gl_Position.z/gl_Position.w;}';
  if(name.endsWith('_DEPTH_FRAG'))source='varying float drCasterDepth;\n'+source.trimEnd().replace(/}$/, 'gl_FragColor=vec4(drCasterDepth); }');
  source=source.replaceAll('gl_FragCoord.yx','gl_FragCoord.xy.yx');
  for(const depth of ['uLinDepth','uDepth']){
    if(!source.includes(`uniform sampler2D ${depth};`))continue;
    // Both snapshots use nearest R32F texels, including on devices without float32 filtering.
    const fn='read_'+depth;
    source=source.replace(new RegExp(`texture(Lod)?\\(\\s*${depth}\\s*,`,'g'),(_,lod)=>fn+(lod?'Lod(':'('))
      .replace(`uniform sampler2D ${depth};`,`uniform sampler2D ${depth};
vec4 ${fn}(vec2 uv){ivec2 s=textureSize(${depth},0);return texelFetch(${depth},clamp(ivec2(uv*vec2(s)),ivec2(0),s-1),0);}
vec4 ${fn}Lod(vec2 uv,float lod){return ${fn}(uv);}`);
  }
  // Native clip-space Z already matches the stored depth; the panorama and
  // post targets use the original bottom-left screen UV convention.
  source=source.replace('d * 2.0 - 1.0, 1.0); return v.xyz / v.w;', 'd, 1.0); return v.xyz / v.w;');
  if(name==='TAA_PASS')source=source.replace('  // Reproject with camera motion only.',
    '  if(uReset>0.5){outColor=vec4(max(expand(fromYCoCg(cur)),0.0),1.0);return;}\n  // Reproject with camera motion only.');
  if(surface){
    source=source.replace(/\b(in|out) (float|vec[234]) (\w+);/g,(_,io,t,n)=>`${vertex&&io==='in'?'attribute':'varying'} ${t} ${n};`);
  }else source='varying vec2 vUv;\n'+source.replace(/\boutColor\b/g,'gl_FragColor');
  const stage=vertex?'vert':'frag';
  const defines=['ARCH_FRAG','TERRAIN_FRAG'].includes(name)?{SOFT_SHADOWS:1}:vertex?{}:variants[name.slice(0,-5)]??{};
  const key=stage+JSON.stringify(defines)+'\n'+source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'').trim();
  if(stageNames.has(key)){compiled[name]=stageNames.get(key);continue;}
  stageNames.set(key,name);
  compiled[name]=materialStage('vale'+name,stage,source,defines,surface||name.endsWith('_PASS')||name==='VOL'||name.endsWith('_BAKE')&&name!=='ATMO_BAKE'&&name!=='CLOUD_BAKE');
}
await writeFile('src/view/webgpu/generated/vale-passes.json',JSON.stringify(compiled)+'\n');

// Keep the original tiling, cloud interpolation, spherical harmonics and bloom pyramid.
export const nativeValePlugin={name:'native-vale',setup(api){
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]engine[/\\]shadows\.js$/},async({path})=>{
    let source=(await readFile(path,'utf8')).replaceAll('\r\n','\n');
    const start=source.indexOf('    const depthTarget ='),end=source.indexOf('    this.soft =',start);
    if(start<0||end<=start)throw Error('Unknown Vale shadow resources');
    source=source.slice(0,start)+`    const depthTarget=pipe.shadowTarget;
    this.csm=depthTarget(this.size*2,this.size);\n`+source.slice(end);
    source=source.replace('value: this.csmRaw.depthTexture','value: this.csm.texture')
      .replace(/^\s*r\.copyTextureToTexture\(this\.csm\.depthTexture[^\n]+/m,'')
      .replaceAll('r.clear(true, true, false);','this.pipe.clearShadow();')
      .replaceAll('r.clear(false, true, false);','this.pipe.clearShadow();')
      // Preserve the matrices expected by the original shadowTap and softShadow.
      .replace('cam.projectionMatrix, cam.matrixWorldInverse);','cam.projectionMatrix, cam.matrixWorldInverse).premultiply(_clipToGL);')
      .replace('this.uniforms.uCsmMat.value[i].multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);',
        'this.uniforms.uCsmMat.value[i].multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).premultiply(_clipToGL);');
    return {contents:source+'\nconst _clipToGL=new THREE.Matrix4().set(1,0,0,0,0,1,0,0,0,0,2,-1,0,0,0,1);'};
  });
  api.onResolve({filter:/^vale-build-sites$/},()=>({path:project+'/main.js',namespace:'vale-build-sites'}));
  api.onLoad({filter:/.*/,namespace:'vale-build-sites'},async({path})=>{
    const main=await readFile(path,'utf8'),start=main.indexOf('const routes ='),end=main.indexOf('// What stands on the polished floors');
    const grow=main.indexOf('const forest = new Forest'),finish=main.indexOf('await stage(0.82',grow);
    if(start<0||end<=start||grow<end||finish<=grow)throw Error('Unknown Vale site setup');
    return {resolveDir:project,contents:`
      import {Architecture} from './world/arch/sites.js';
      import {buildMesas,POOLS} from './world/layout.js';
      import {Lattice} from './world/landmarks.js';
      import {Boats} from './world/boats.js';
      import {Forest} from './world/flora/forest.js';
      import {GroundCover} from './world/flora/grass.js';
      import {CliffVines} from './world/flora/cliffVines.js';
      import {Rocks} from './world/rocks.js';
      import {Dressing} from './world/dressing.js';
      import {FILM} from './engine/quality.js';
      export function buildSites(pipe,terrain){
        ${main.slice(start,end).replace(/^await stage\(.+\);|^window\.__arch = arch;/gm,'')}
        const lattice=new Lattice(pipe,arch.material),boats=new Boats(pipe,terrain,arch.material);
        pipe.scene.add(lattice.group,boats.group);
        ${main.slice(grow,finish).replace(/^window\.__\w+ = .+;/gm,'')}
        return {arch,sites,lattice,forest,cover,rocks,dressing};
      }`};
  });
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]world[/\\](flora[/\\](forest|grass)|rocks|dressing)\.js$/},async({path})=>{
    let contents=await readFile(path,'utf8');
    if(path.endsWith('forest.js'))contents=useBakedImpostors(contents,true)
      .replace('bakeLeafAtlas(r, FILM ? 1024 : 512)','pipe.baked.sets.foliage')
      .replace(/new TextureForge\(r\)\.bake\(\[\{ name: 'bark'.*?\], 512\)/,'pipe.baked.sets.bark');
    return {contents:contents.replace(/vertexShader: (\w+)_VERT,\s*fragmentShader: \1_FRAG/g,
      (text,name)=>`name:'${name}',${text}`)
      .replace('vertexShader: WOOD_DEPTH_VERT,',`name:'WOOD_DEPTH',vertexShader: WOOD_DEPTH_VERT,`)};
  });
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]world[/\\]terrain\.js$/},async({path})=>{
    let contents=(await readFile(path,'utf8'))
      .replace('async function loadHeights(url, meta)', 'async function loadHeights(url, meta, signal)')
      .replace('await fetch(url)', 'await fetch(url,{signal})')
      .replace('static async load(pipe, onProgress = () => {})','static async loadData(signal, onProgress = () => {})')
      .replace("fetch('/world/world.json')","fetch('/world/world.json',{signal})")
      .replace('meta.core),','meta.core,signal),').replace('meta.region),','meta.region,signal),')
      .replace('return new Terrain(pipe, core, region, meta);','return {core,region,meta};')
      .replace(/'\/world\/([^']+)'/g,(_,file)=>`new URL('scenes/vale-${file}',document.baseURI).href`)
      .replace('new TextureForge(r).bake(TERRAIN_MATERIALS, 1024)','pipe.baked.sets.terrain')
      .replace('this.mesh = new THREE.Mesh(geo, this.material);',`this.material=this.pipe.surface('TERRAIN',this.material);
        this.mesh = new THREE.Mesh(geo, this.material);`);
    for(const name of stages['world/terrain'].filter(n=>n.endsWith('_BAKE')))contents=contents.replaceAll('fragment: '+name+',',`fragment:'${name}',`)
      .replaceAll('fragment: '+name+' }',`fragment:'${name}' }`);
    return {contents};
  });
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]world[/\\]arch[/\\]archMaterial\.js$/},async({path})=>({
    contents:(await readFile(path,'utf8')).replace('new TextureForge(pipe.renderer).bake(ARCH_MATERIALS, 1024)','pipe.baked.sets.architecture')
      .replace('return mat;',`return pipe.surface('ARCH',mat);`)
  }));
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]world[/\\]water\.js$/},async({path})=>({
    contents:(await readFile(path,'utf8')).replace('fragment: WAVE_BAKE',`fragment:'WAVE_BAKE'`)
      .replace('this.group = new THREE.Group();',`this.material=pipe.surface('WATER',this.material);this.group = new THREE.Group();`)
  }));
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]world[/\\]waterfalls\.js$/},async({path})=>({
    contents:(await readFile(path,'utf8')).replace('this.group = new THREE.Group();',`
      this.fallMat=pipe.surface('FALL',this.fallMat);this.mistMat=pipe.surface('MIST',this.mistMat);
      this.group = new THREE.Group();`)
  }));
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]world[/\\]arch[/\\]floorGloss\.js$/},async({path})=>({
    contents:(await readFile(path,'utf8')).replace('const mat = new THREE.ShaderMaterial','const source = new THREE.ShaderMaterial')
      .replace('for (const f of floors)',`const mat=pipe.surface('GLOSS',source);for (const f of floors)`)
  }));
  api.onResolve({filter:/fullscreen\.js$/},({importer})=>/unsung-vale[/\\]src/.test(importer)
    ?{path:resolve('src/view/webgpu/vale-pass.js')}:undefined);
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]engine[/\\](sky|post|volumetrics)\.js$/},async({path})=>{
    let contents=(await readFile(path,'utf8')).replaceAll('\r\n','\n');
    const names=stages['engine/'+path.match(/(\w+)\.js$/)[1]];
    for(const name of names)contents=contents.replaceAll('fragment: '+name+',',`fragment:'${name}',`);
    if(path.endsWith('post.js'))contents=contents.replace('u.uVol.value = vol;', 'u.uVol.value = vol ?? this.noVolume;');
    if(path.endsWith('sky.js')){
      contents=contents.replace('new THREE.WebGL3DRenderTarget','new THREE.RenderTarget3D')
        .replace('  bakeFull() {','  async bakeFull(signal) {')
        .replace('const gl = this.renderer.getContext();','signal?.throwIfAborted();')
        .replace('while (!this._bakeCloudTiles(64)) gl.flush();',`
          // The initial panorama is required in full. Submit larger rectangles while loading.
          // Keep the source's small tiles and interpolation during gameplay.
          for(let y=0;y<this.cloudH;y+=32){
            for(let x=0;x<this.cloudW;x+=512)
              this.cloudBake.renderRegion(this.renderer,this._bakeTarget,x,y,Math.min(512,this.cloudW-x),Math.min(32,this.cloudH-y));
            if((y+32)%128===0){await this.renderer.settled();signal?.throwIfAborted();}
          }`)
        .replace('this._computeSH();','await this._computeSH();')
        .replace('  _computeSH() {','  async _computeSH() {')
        .replace('this.renderer.readRenderTargetPixels(this.tiny, 0, 0, w, h, buf);','await this.renderer.readRenderTargetPixelsAsync(this.tiny, 0, 0, w, h, buf);')
        .replace('if (!this.ready) this.bakeFull();',`if (!this.ready) throw Error('Vale sky bake pending');`);
    }
    return {contents};
  });
}};
