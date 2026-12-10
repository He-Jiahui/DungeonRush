import {readFile,writeFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import * as THREE from '../../public/scenes/solstice-r160.mjs';
import {materialStage} from '../reference-fx/material-stage.mjs';

const path='assets/stonehenge/scene.js';
const sceneCode=(await readFile(path,'utf8')).replaceAll('\r\n','\n');
function exposeScene(source){
  return source.replace('function patch(mat, o = {}) {','function patch(mat, o = {}) { mat.userData.surface=o;')
    .replace('return {scene,camera,hemi,sunLight,','return {sky,groundMat,stoneMat,grassNear,grassFar,U,scene,camera,hemi,sunLight,');
}
const captured=exposeScene(sceneCode).replace(/(function label\([^)]*\)\s*\{)/,'$1 return;');
const manifest=JSON.parse(await readFile('assets/stonehenge/surfaces.json','utf8'));
const buffer=gunzipSync(await readFile('public/scenes/'+manifest.file));
const pixels=Object.fromEntries(Object.entries(manifest.maps).map(([key,m])=>[key,key==='height'
  ?new Uint16Array(buffer.buffer,buffer.byteOffset+m.offset,m.length/2):buffer.subarray(m.offset,m.offset+m.length)]));
const {buildMonument}=await import('data:text/javascript;base64,'+Buffer.from(captured).toString('base64'));
const model=buildMonument(THREE,{capabilities:{getMaxAnisotropy:()=>8},shadowMap:{}},pixels);
const stages={};
for(const [name,mat] of [['ground',model.groundMat],['stone',model.stoneMat]]){
  const p=mat.userData.surface;
  // The triplanar helpers always use these two specific textures. Bind them by
  // name so Naga receives regular texture/sampler handles in the generated WGSL.
  const pars=p.fpars.replace('tri(sampler2D t,','tri(').replace('triN(sampler2D t,','triN(')
    .replace(/texture2D\(t, ([^)]+)\)\.xyz/g,'texture2D(uNoiseN, $1).xyz').replaceAll('texture2D(t,','texture2D(uNoise,');
  const color=p.fmap.replaceAll('tri(uNoise,','tri(');
  const normal=p.fnormal.replaceAll('triN(uNoiseN,','triN(');
  const header=`${pars}\nvarying vec3 vWPos;varying vec3 vWNrm;uniform vec3 uSunDir;\n`;
  const body=`vec4 diffuseColor=vec4(1.);float roughnessFactor=1.;${color}\n${p.frough}`;
  stages[name+'Color']=materialStage(name+'Albedo','frag',header+`void main(){${body}\ngl_FragColor=vec4(diffuseColor.rgb,roughnessFactor);}`,{},true);
  stages[name+'Normal']=materialStage(name+'Normal','frag',header+`void main(){${body}\nvec3 drNormal=vec3(0.);${normal.replace(/\bnormal\b/g,'drNormal')}\ngl_FragColor=vec4(drNormal,${p.specK});}`,{},true);
}
const sky=model.sky.material;
stages.skyVertex=materialStage('solsticeSky','vert',sky.vertexShader);
stages.skyFragment=materialStage('solsticeSky','frag',sky.fragmentShader);
const grass=model.grassNear.mesh.material.userData.surface;
// Native Lambert lighting supplies the final MVP. Return the original animated
// local vertex and publish the blade colour varying from this same invocation.
stages.blade=materialStage('solsticeBlade','vert',grass.vpars+`\nvoid main(){ vec3 transformed=position;${grass.vmain}
gl_Position=vec4(transformed,1.);}`.replaceAll('texture2D(','textureLod(').replace(/textureLod\((u\w+), ([^;]+)\)\.([rgbaxyzw]+);/g,'textureLod($1, $2, 0.0).$3;').replace(/textureLod\((u\w+), ([^;]+)\);/g,'textureLod($1, $2, 0.0);'));
await writeFile('src/view/webgpu/generated/solstice-shaders.json',JSON.stringify(stages)+'\n');
model.dispose();

export const nativeSolsticePlugin={name:'native-solstice',setup(api){
  api.onLoad({filter:/assets[/\\]stonehenge[/\\]scene\.js$/},()=>({
    contents:exposeScene(sceneCode)
      .replace(/const GLSL_SHADOW = [\s\S]*?(?=let patchId)/,'')
      .replace(/let patchId[\s\S]*?(?=\/\/ [^\n]+ sky [^\n]+\n)/,'function patch(mat,o={}){mat.userData.surface=o;return mat;}\n')
      .replace('if(o.geometry)geometries.add(o.geometry);','if(o.geometry && !o.isSprite)geometries.add(o.geometry);'),
    loader:'js'
  }));
}};
