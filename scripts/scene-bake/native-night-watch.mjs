import {build} from 'esbuild';
import {createRequire} from 'node:module';
import {dirname,resolve} from 'node:path';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {materialStage} from '../reference-fx/material-stage.mjs';

const root=resolve('references/SoldierThirdPersonThreeJS/src');
const file=resolve('.cache/native-wgsl/night-watch-source.cjs');
await mkdir(dirname(file),{recursive:true});
await build({stdin:{resolveDir:root,contents:`
  import {Sky} from './world/Sky.js';
  import {Moon} from './world/Moon.js';
  import {Atmosphere} from './world/Atmosphere.js';
  import {Ground} from './world/Ground.js';
  import {Terrain} from './world/Terrain.js';
  import {GroundFog} from './world/GroundFog.js';
  import {LeafLitter} from './world/LeafLitter.js';
  import {LeafDrift} from './world/LeafDrift.js';
  import {createLeafLook} from './world/leafMaterial.js';
  const terrain=new Terrain(),atmosphere=new Atmosphere();
  const environment={renderer:{gl:{extensions:{has:()=>true},getRenderTarget:()=>null,setRenderTarget(){},render(){}}},
    excludeFromKeyLights(){},registerShadowCasterWithPatch(m,fn){m.onBeforeCompile=fn;}};
  const ground=new Ground(environment,{terrain});
  const common={look:createLeafLook(),textures:{},terrain,cache:ground.cache,environment};
  const patch=m=>{
    const shader={uniforms:{},vertexShader:'#include <common>\\nvoid main(){\\n#include <uv_vertex>\\n#include <beginnormal_vertex>\\n#include <begin_vertex>\\n}',
      fragmentShader:'#include <common>\\nvoid main(){vec4 diffuseColor=vec4(drBase,1.);float roughnessFactor=drRough;\\n#include <map_fragment>\\n#include <roughnessmap_fragment>\\ngl_FragColor=vec4(diffuseColor.rgb,roughnessFactor);}'};
    m.onBeforeCompile(shader);return shader;
  };
  export const patched={ground:patch(ground.material),litter:patch(new LeafLitter(common).material),drift:patch(new LeafDrift(common).material)};
  export const raw={sky:new Sky(atmosphere).material,moon:new Moon().material,cache:ground.cache.material,
    fog:new GroundFog({terrain,cache:ground.cache,atmosphere}).material};
  export const haze=Atmosphere.glsl;
`},platform:'node',format:'cjs',bundle:true,outfile:file});
const {patched,raw,haze}=createRequire(import.meta.url)(file);
const stages={};
// All readers sample the same nearest height/normal window, including vertex
// shaders on devices that do not support filtering a float32 texture.
function adapt(source){
  return source.replace('uniform sampler2D uTerrainCache;',`uniform sampler2D uTerrainCache;
vec4 readTerrain(vec2 p){ivec2 s=textureSize(uTerrainCache,0);return texelFetch(uTerrainCache,clamp(ivec2(p*vec2(s)),ivec2(0),s-1),0);}`)
    .replace(/texture2D\(\s*uTerrainCache\s*,/g,'readTerrain(');
}
for(const [name,m] of Object.entries(raw)){
  let vertex=adapt(m.vertexShader),fragment=m.fragmentShader;
  if(name==='cache')vertex=vertex.replace('vUv = uv;', 'vUv = vec2(uv.x,1.0-uv.y);');
  if(name==='moon'){
    vertex=vertex.replace(/texture2D\(uHeightMap,\s*(p\.\w+)\)/g,'textureLod(uHeightMap,$1,0.0)');
    const tri=fragment.match(/vec3 triplanar\(sampler2D tex,[\s\S]*?\n\s*}/)?.[0];
    if(!tri)throw Error('Unknown moon surface lookup');
    const maps=[...new Set([...fragment.matchAll(/triplanar\((u\w+),/g)].map(m=>m[1]))];
    fragment=fragment.replace(tri,maps.map(map=>tri.replace('triplanar(sampler2D tex,',`read_${map}(`).replace(/\btex\b/g,map)).join('\n'))
      .replace(/triplanar\((u\w+),/g,'read_$1(');
  }
  stages[name]={vertex:materialStage('watch'+name,'vert',vertex,{},true),fragment:materialStage('watch'+name,'frag',fragment,{},true)};
}
const strip=s=>s.replace(/#include <\w+>/g,'');
const floor='uniform vec3 drBase;uniform float drRough;\n'+strip(patched.ground.fragmentShader);
stages.floor=materialStage('watchFloor','frag',floor,{USE_MAP:1},true);
stages.bareFloor=materialStage('watchBareFloor','frag',floor,{},true);
stages.haze=materialStage('watchHaze','frag',haze+'\nvarying vec3 vRadiance;varying vec3 vSurface;void main(){gl_FragColor=vec4(applyAtmosphere(vRadiance,vSurface),1.);}',{},true);
for(const name of ['litter','drift']){
  // Preserve both authored placements. All four maps use the same UV rectangle.
  const src=patched[name].vertexShader.replace('#include <uv_vertex>','vec2 vMapUv=uv;')
    .replace('varying float vLeafCut;', 'varying vec2 drAtlas; varying float vLeafCut;')
    .replace('vLeafWorld = transformed;','vLeafWorld=transformed;drAtlas=vMapUv;gl_Position=vec4(transformed,1.);');
  stages[name]=materialStage('watch'+name,'vert',adapt(strip(src)),{USE_MAP:1},true);
}
await writeFile('src/view/webgpu/generated/watch-shaders.json',JSON.stringify(stages)+'\n');

export const nativeWatchPlugin={name:'native-night-watch',setup(api){
  api.onLoad({filter:/SoldierThirdPersonThreeJS[/\\]src[/\\]world[/\\](Environment|Ground|TerrainCache|leafMaterial)\.js$/},async({path})=>{
    let contents=await readFile(path,'utf8');
    if(path.endsWith('Environment.js'))contents=contents.replace(/,\s*PMREMGenerator\s*\n}/,'\n}')
      .replace("from 'three';","from 'three';\nimport {PMREMGenerator} from 'three/webgpu';")
      .replace('this._pmrem.compileEquirectangularShader();','await this._pmrem.compileEquirectangularShader();')
      .replace('this._envMap = target.texture;', 'this._envTarget=target;this._envMap=target.texture;')
      .replace('this._envMap?.dispose();','this._envTarget?.dispose();');
    if(path.endsWith('TerrainCache.js'))contents=contents.replace(/renderer\.gl\.extensions\.has\('EXT_color_buffer_float'\)\s*\?\s*FloatType\s*:\s*HalfFloatType/,'FloatType')
      .replace('this.scene.add(this.quad);','this.scene.add(this.quad);this.quad.material=renderer.convertCache(this.material);')
      .replace('this.target?.dispose();\n    //','this.target?.dispose();\n    //');
    contents=contents.replaceAll('gl.capabilities.getMaxAnisotropy?.()', 'gl.getMaxAnisotropy()');
    return {contents,loader:'js'};
  });
}};
