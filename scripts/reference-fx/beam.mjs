// Export the original six-pass beam shader, buffers and resolved uniforms once, offline.
import { writeFile, mkdir } from 'node:fs/promises';
import { Vector3 } from 'three';
import { createBeamMaterial } from '../../references/LinearAbiltyCastingThreeJS/src/materials/BeamMaterial.js';
import { createBeamTubeGeometry, createBeamRingGeometry, createBoltRibbonGeometry } from '../../references/LinearAbiltyCastingThreeJS/src/assets/ProceduralGeometry.js';
import { settings } from '../../references/LinearAbiltyCastingThreeJS/src/config/settings.js';
const cfg=settings.beam;
const state={origin:new Vector3(),target:new Vector3(0,0,26),side:new Vector3(1,0,0),seed:7,progress:1,fade:1,widthFade:1,charge:1,coils:cfg.coils,rings:cfg.rings};
const passes=Array.from({length:6},(_,i)=>createBeamMaterial(i));
for(const m of passes)m.userData.sync(state);
function geometry(g){
  return {indices:Array.from(g.index.array),attributes:Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>
    [k,{size:a.itemSize,instanced:!!a.isInstancedBufferAttribute,values:Array.from(a.array,n=>+n.toFixed(5))}]))};
}
function uniforms(u){
  return Object.fromEntries(Object.entries(u).map(([k,{value:v}])=>[k,
    v?.isColor?{color:v.toArray()}:v?.toArray?v.toArray():v]));
}
const asset={vertex:passes[0].vertexShader,fragment:passes[0].fragmentShader,uniforms:passes.map(m=>uniforms(m.uniforms)),
  geometry:[createBeamTubeGeometry(48,16),createBoltRibbonGeometry(64,cfg.coils),createBeamRingGeometry(cfg.rings,32)].map(geometry),
  coils:cfg.coils,rings:cfg.rings};
await mkdir('public/hd/fx-mage',{recursive:true});
await writeFile('public/hd/fx-mage/nova.shader.json',JSON.stringify(asset)+'\n');
