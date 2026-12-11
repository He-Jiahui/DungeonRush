import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { materialStage } from './material-stage.mjs';
import { shaderKey } from '../../src/view/webgpu/shader-key.js';
import { worldShaders } from './world-shaders.mjs';

// Construct the same materials as the view, including composed GLSL chunks, defines and array sizes.
const file=resolve('.cache/native-wgsl/combat-materials.cjs');
await build({stdin:{resolveDir:process.cwd(),contents:`
import {CanvasTexture,Group,Vector3} from 'three';
import {DecalPool} from './src/view/decals';
export {valeBladePose} from './src/view/scenes/vale-meadow';
export {lanternAtlasSample} from './src/view/scenes/lantern';
import {GlyphLayer,HealthBars} from './src/view/billboards';
import {ContactLayer} from './src/view/vfx/contactLayer';
import {createWardBarrierMaterial} from './src/view/vfx/upstream/linear-extended/materials/WardBarrierMaterial.js';
import {BurstSystem} from './src/view/vfx/upstream/linear-extended/effects/BurstSphere.js';
import {DecalSystem} from './src/view/vfx/upstream/linear-extended/effects/GroundDecals.js';
import {ScreenOverlay} from './src/view/screen';
import {emitterPoints} from './src/objects/render';
import {objectiveMaterial} from './src/view/vfx/objectiveMaterial';
import {signatureVertex,signatureFragment} from './src/view/vfx/signatureMaterial';
import {makeGlowMaterial} from './src/view/parts';
import {buildGlare,buildCones,buildShafts,buildSpill} from './src/view/lampfx';
import {Disposer} from './src/view/util';
import {QuarksLayer} from './src/view/quarksLayer';
import {vegetationShaders} from './src/view/vegetation';
import {SkyView} from './src/view/sky';
export {FOG_PARS_VERTEX,FOG_VERTEX,FOG_PARS_FRAGMENT,FOG_FRAGMENT} from './src/view/atmosphere';
import {arcPool,beamPool,shellPool,pillarPool,ringPool,boltPool} from './src/view/fxpools';
import {chargePool,impactPool} from './src/view/vfx/vendor/combat';
const parent=new Group(),time={value:0},disposer=new Disposer();
const lamp=[{x:0,y:1,z:0,size:1,radius:1,height:1,color:0xffffff,strength:1,flicker:true,
  dx:1,dy:0,dz:0,width:1,length:1,ux:1,uy:0,uz:0,vx:0,vy:0,vz:1,a0:1,a1:1}];
function representative(pool){
  const release=pool.prewarm();
  try {return pool.group.children[0].material;} finally { release(); }
}
const [maskedDecal,unmaskedDecal]=new DecalPool(parent,1,time).shaderSamples();
export const materials={
  ...vegetationShaders,
  ...Object.fromEntries(new SkyView({theme:{},origin:{x:0,z:0},rows:8,cols:8,cell:1},time,new Vector3(1,1,0),0)
    .root.children.filter(mesh=>mesh.material?.isShaderMaterial).map((mesh,i)=>['cloudSky'+i,mesh.material])),
  quarks:new QuarksLayer(parent,1).batch.children[0].material,
  station:objectiveMaterial(),signature:{vertexShader:signatureVertex,fragmentShader:signatureFragment},
  glow:makeGlowMaterial(time),glare:buildGlare(lamp,time,disposer).material,
  lanternGlare:buildGlare(lamp,time,disposer,true).material,coneLight:buildCones(lamp,disposer).material,
  shaftLight:buildShafts(lamp,time,disposer).material,spill:buildSpill(lamp,disposer).material,
  emitter:emitterPoints(1).material,
  decal:maskedDecal.material, decalUnmasked:unmaskedDecal.material,
  health:new HealthBars(1).mesh.material,overlay:new ScreenOverlay().mesh.material,
  glyph:new GlyphLayer(1,new CanvasTexture()).mesh.material,contact:new ContactLayer(parent).mesh.material,
  ward:createWardBarrierMaterial(),burst:representative(new BurstSystem(parent)),residue:representative(new DecalSystem(parent)),
  ...Object.fromEntries(Object.entries({arc:arcPool,beam:beamPool,shell:shellPool,pillar:pillarPool,ring:ringPool,bolt:boltPool})
    .map(([name,pool])=>[name,pool(parent,1,time).meshes[0].material])),
  charge:chargePool(parent,time).meshes[0].material, impact:impactPool(parent,time).meshes[0].material,
};`},platform:'node',format:'cjs',bundle:true,outfile:file});
const {materials,valeBladePose,lanternAtlasSample,FOG_PARS_VERTEX,FOG_VERTEX,FOG_PARS_FRAGMENT,FOG_FRAGMENT}=createRequire(import.meta.url)(file);
const programs={};
for (const [name,material] of Object.entries({...materials,...worldShaders()})) {
  for(const instanced of material.vertexShader.includes('USE_INSTANCING')?[false,true]:[false]){
    const key=shaderKey(material,{isInstancedMesh:instanced});
    if(programs[key])continue;
    const defines={...material.defines,...(instanced?{USE_INSTANCING:1}:{})};
    let vertex=(material.vertexColors && name!=='quarks'?'attribute vec3 color;\n':'')+material.vertexShader;
    // Uniform storage uses a scalar for the donor's boolean flame switch.
    let fragment=material.fragmentShader.replace('uniform bool uAmberBody;', 'uniform float uAmberBody;')
      .replace(/if\s*\(\s*uAmberBody\s*\)/g,'if(uAmberBody>0.5)');
    const foliage=vertex.includes('vegLight(');
    const groundDepth=foliage && fragment.includes('void vegFlatDepth()');
    if(foliage){
      defines.USE_FOG=defines.FOG_EXP2=1;
      const chunks={common:'',fog_pars_vertex:FOG_PARS_VERTEX,fog_vertex:FOG_VERTEX,
        fog_pars_fragment:FOG_PARS_FRAGMENT,fog_fragment:FOG_FRAGMENT};
      const expand=code=>code.replace(/#include <(\w+)>/g,(all,key)=>chunks[key]??all)
        .replaceAll('RECIPROCAL_PI','0.31830988618');
      vertex=expand(vertex);
      fragment=expand(fragment);
      if(groundDepth)fragment=fragment.replace('uniform mat4 projectionMatrix;','')
        .replace(/void vegFlatDepth\(\)[\s\S]*?\n  }\n/,'').replace('vegFlatDepth();','');
      if(name==='conifer'){
        defines.USE_INSTANCING_COLOR=1;
        vertex='attribute vec3 instanceColor;\n'+vertex;
      }
    }
    if(name==='quarks'){
      // The combat burst uses untextured RGBA billboards without clipping or soft depth.
      vertex='attribute vec4 color; varying vec4 vColor;\n'+vertex.replace(/#include <\w+>/g,'');
      fragment='varying vec4 vColor;\n'+fragment.replace(/#include <\w+>/g,'');
    }
    const heightMap=name==='gwRAIN'||name==='gwSPLASH';
    if(heightMap)vertex=vertex.replace('textureLod(tHeight, uv, 0.0).r',
      'texelFetch(tHeight,clamp(ivec2(vec2(uv.x,1.-uv.y)*vec2(textureSize(tHeight,0))),ivec2(0),textureSize(tHeight,0)-1),0).r');
    const vs=materialStage(name,'vert',vertex,defines);
    if(heightMap){
      if(vs.textures.length!==1 || !vs.textures[0].loadOnly)throw Error('Unexpected weather height binding');
      vs.textures[0].depth=true;
      vs.wgsl=vs.wgsl.replaceAll('texture_2d<f32>','texture_depth_2d')
        .replace(/(= )(textureLoad\([^\n;]+\));/g,'$1vec4f($2);');
    }
    programs[key]={name,vertex:vs,...(groundDepth && {groundDepth:true}),
      fragment:materialStage(name,'frag',fragment,defines,foliage)};
  }
}
const directory='src/view/webgpu/generated';
mkdirSync(directory,{recursive:true});
const valeBlade=materialStage('valeBlade','vert',`
  attribute vec3 rootPosition; uniform float uTime; varying vec3 bladePigment;
  void main(){vec3 transformed=position;${valeBladePose}
    gl_Position=vec4(rootPosition+transformed,1.);}`);
writeFileSync(`${directory}/vale-blade.json`,JSON.stringify(valeBlade)+'\n');
const lanternAtlas=materialStage('lanternAtlas','frag',`
  uniform sampler2D map; varying vec2 vMapUv; varying float vLayer;
  void main(){${lanternAtlasSample}
    gl_FragColor=townTexel;}`);
writeFileSync(`${directory}/lantern-atlas.json`,JSON.stringify(lanternAtlas)+'\n');
writeFileSync(`${directory}/combat-programs.json`,JSON.stringify(programs)+'\n');
console.log(`Compiled ${Object.keys(programs).length} native combat programs`);
