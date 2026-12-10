import {build} from 'esbuild';
import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {materialStage} from '../reference-fx/material-stage.mjs';

const project=resolve('references/unsung-vale/src');
const stages={pipeline:['SKY_DRAW','TONEMAP'],sky:['ATMO_BAKE','NOISE_GEN','CLOUD_BAKE','CLOUD_FILTER','RESOLVE'],post:['BLOOM_DOWN','BLOOM_UP']};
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
  `export {${names.join(',')}} from './engine/${file}.js';`).join('\n')},bundle:true,platform:'node',format:'cjs',outfile:cache,
  plugins:[{name:'vale-stage-sources',setup(api){
    api.onLoad({filter:/[/\\]engine[/\\](sky|pipeline|post)\.js$/},async({path})=>{
      const names=stages[path.match(/(\w+)\.js$/)[1]];
      return {contents:(await readFile(path,'utf8')).replace(new RegExp(`^const (${names.join('|')}) = `,'gm'),'export const $1 = ')};
    });
  }}]});
const original=createRequire(import.meta.url)(cache);
const compiled={};
for(const [name,fragment] of Object.entries(original)){
  compiled[name]=materialStage('vale'+name,'frag','varying vec2 vUv;\n'+specializeClouds(fragment).replace(/\boutColor\b/g,'gl_FragColor'));
}
await writeFile('src/view/webgpu/generated/vale-passes.json',JSON.stringify(compiled)+'\n');

// Keep the original tiling, cloud interpolation, spherical harmonics and bloom pyramid.
export const nativeValePlugin={name:'native-vale',setup(api){
  api.onResolve({filter:/^\.\/fullscreen\.js$/},({importer})=>/unsung-vale[/\\]src[/\\]engine/.test(importer)
    ?{path:resolve('src/view/webgpu/vale-pass.js')}:undefined);
  api.onLoad({filter:/unsung-vale[/\\]src[/\\]engine[/\\](sky|post)\.js$/},async({path})=>{
    let contents=(await readFile(path,'utf8')).replaceAll('\r\n','\n');
    const names=stages[path.match(/(\w+)\.js$/)[1]];
    for(const name of names)contents=contents.replaceAll('fragment: '+name+',',`fragment:'${name}',`);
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
