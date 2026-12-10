import {build} from 'esbuild';
import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {materialStage} from '../reference-fx/material-stage.mjs';

const projects={bending:'AvatarCastingAbilitiesThreeJS',rune:'HandCastAbilityThreeJS'};
const stages=[],keys=new Map(),courts={};
function stage(name,kind,source,defines={}){
  const compiled=materialStage(name,kind,source,defines,true);
  const code=JSON.stringify(compiled);
  if(!keys.has(code)){keys.set(code,stages.length);stages.push(compiled);}
  return keys.get(code);
}
await mkdir('.cache/native-wgsl',{recursive:true});
for(const [id,project] of Object.entries(projects)){
  const file=resolve(`.cache/native-wgsl/${id}-court.cjs`);
  await build({stdin:{resolveDir:resolve('references',project,'src'),contents:`
    import {Ground} from './world/Ground.js';
    import {DustMotes} from './world/DustMotes.js';
    const shader={uniforms:{},vertexShader:'',fragmentShader:[
      '#include <common>', 'uniform vec3 drFloorColor;', 'uniform float drRoughness;',
      'void main(){vec4 diffuseColor=vec4(drFloorColor,1.);float roughnessFactor=drRoughness;',
      '#include <map_fragment>','#include <roughnessmap_fragment>','gl_FragColor=vec4(diffuseColor.rgb,roughnessFactor);}'
    ].join('\\n')};
    const floor=new Ground({registerShadowCasterWithPatch:(_m,patch)=>patch(shader)});
    const dust=new DustMotes();
    export const ground=shader.fragmentShader.replace(/#include <\\w+>/g,'');
    export const vertex=dust.material.vertexShader,fragment=dust.material.fragmentShader;
    floor.dispose();dust.dispose();
  `},platform:'node',bundle:true,format:'cjs',outfile:file});
  const {ground,vertex,fragment}=createRequire(import.meta.url)(file);
  courts[id]={floor:stage('courtFloor','frag',ground),dustVertex:stage('courtDust','vert',vertex),dustFragment:stage('courtDust','frag',fragment)};
  if(id==='rune')courts[id].mappedFloor=stage('courtFloor','frag',ground,{USE_MAP:1});
}
await writeFile('src/view/webgpu/generated/court-materials.json',JSON.stringify({courts,stages})+'\n');

export const nativeCourtsPlugin={name:'native-casting-courts',setup(api){
  const namespace='casting-source';
  // The view and sampled spells have independent settings and frame uniform banks.
  api.onResolve({filter:/^casting-source\//},({path})=>{
    const [,id,...rest]=path.split('/');
    return {path:resolve('references',projects[id],'src',...rest),namespace};
  });
  api.onResolve({filter:/^\./,namespace},({path,importer})=>({path:resolve(dirname(importer),path),namespace}));
  api.onLoad({filter:/.*/,namespace},async({path})=>{
    let contents=await readFile(path,'utf8');
    if(path.endsWith('Ground.js'))contents=contents.replace('this.environment.renderer?.gl.capabilities.getMaxAnisotropy?.()', 'this.environment.renderer.gl.getMaxAnisotropy()');
    if(path.endsWith('Environment.js'))contents=contents.replace(/,\s*PMREMGenerator\s*\n}/,'\n}')
        .replace("from 'three';","from 'three';\nimport {PMREMGenerator} from 'three/webgpu';")
        .replace('this._pmrem.compileEquirectangularShader();','await this._pmrem.compileEquirectangularShader();')
        .replace('this._envMap = target.texture;', 'this._envTarget=target;this._envMap=target.texture;')
        .replace('this._envMap?.dispose();','this._envTarget?.dispose();');
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
