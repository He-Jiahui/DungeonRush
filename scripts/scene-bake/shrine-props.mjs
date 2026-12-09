import {writeFileSync} from 'node:fs';import {deflateSync} from 'node:zlib';import * as THREE from 'three';import {referenceModules} from './reference-modules.mjs';
const [world,parts]=referenceModules(['__m142_world_geo_js','__m234_youming_parts_js']);
const models={};
for(const [name,draw] of Object.entries({lantern:b=>parts.ymStoneLantern(b,0,0,0,2.2,{}),censer:b=>parts.ymCenser(b,0,0,0,1.8,{}),stele:b=>parts.ymStele(b,0,0,0,.66,1.8,.22,{})})){
  const b=world.createBuilder({}); draw(b);
  const group=b.build({mats:{get(name){const m=new THREE.MeshStandardMaterial();m.name=name;return m}}});
  const pieces=group.children.map(m=>({mat:m.material.name,p:Array.from(m.geometry.attributes.position.array,x=>Math.round(x*4096)),n:Array.from(m.geometry.attributes.normal.array,x=>Math.round(x*127))}));
  models[name]=deflateSync(JSON.stringify(pieces)).toString('base64');
}
writeFileSync('src/art/shrine-props.json',JSON.stringify(models)+'\n');
