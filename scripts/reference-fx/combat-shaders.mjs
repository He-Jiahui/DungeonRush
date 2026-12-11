import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { materialStage } from './material-stage.mjs';
import { shaderKey } from '../../src/view/webgpu/shader-key.js';

// Construct the same materials as the view, including composed GLSL chunks, defines and array sizes.
const file=resolve('.cache/native-wgsl/combat-materials.cjs');
await build({stdin:{resolveDir:process.cwd(),contents:`
import {CanvasTexture,Group} from 'three';
import {DecalPool} from './src/view/decals';
import {GlyphLayer,HealthBars} from './src/view/billboards';
import {ContactLayer} from './src/view/vfx/contactLayer';
import {createWardBarrierMaterial} from './src/view/vfx/upstream/linear-extended/materials/WardBarrierMaterial.js';
import {BurstSystem} from './src/view/vfx/upstream/linear-extended/effects/BurstSphere.js';
import {DecalSystem} from './src/view/vfx/upstream/linear-extended/effects/GroundDecals.js';
import {ScreenOverlay} from './src/view/screen';
import {emitterPoints} from './src/objects/render';
import {arcPool,beamPool,shellPool,pillarPool,ringPool,boltPool} from './src/view/fxpools';
import {chargePool,impactPool} from './src/view/vfx/vendor/combat';
const parent=new Group(),time={value:0};
function representative(pool){
  const release=pool.prewarm();
  try {return pool.group.children[0].material;} finally { release(); }
}
export const materials={
  emitter:emitterPoints(1).material,
  decal:new DecalPool(parent,1,time).shaderSample.material,
  health:new HealthBars(1).mesh.material,overlay:new ScreenOverlay().mesh.material,
  glyph:new GlyphLayer(1,new CanvasTexture()).mesh.material,contact:new ContactLayer(parent).mesh.material,
  ward:createWardBarrierMaterial(),burst:representative(new BurstSystem(parent)),residue:representative(new DecalSystem(parent)),
  ...Object.fromEntries(Object.entries({arc:arcPool,beam:beamPool,shell:shellPool,pillar:pillarPool,ring:ringPool,bolt:boltPool})
    .map(([name,pool])=>[name,pool(parent,1,time).meshes[0].material])),
  charge:chargePool(parent,time).meshes[0].material, impact:impactPool(parent,time).meshes[0].material,
};`},platform:'node',format:'cjs',bundle:true,outfile:file});
const {materials}=createRequire(import.meta.url)(file);
const programs={};
for (const [name,material] of Object.entries(materials)) {
  const key=shaderKey(material);
  if(programs[key])throw Error(`Duplicate combat shader key for ${name}`);
  programs[key]={name,vertex:materialStage(name,'vert',material.vertexShader,material.defines),
    fragment:materialStage(name,'frag',material.fragmentShader,material.defines)};
}
const directory='src/view/webgpu/generated';
mkdirSync(directory,{recursive:true});
writeFileSync(`${directory}/combat-programs.json`,JSON.stringify(programs)+'\n');
console.log(`Compiled ${Object.keys(programs).length} native combat programs`);
