import { compileGLSL } from './compile-glsl.mjs';
import preprocess from '@shaderfrog/glsl-parser/preprocessor/index.js';
import {generate,parse} from '@shaderfrog/glsl-parser/index.js';
import { ShaderChunk } from 'three';

const wgslTypes={float:'f32',int:'i32',vec2:'vec2f',vec3:'vec3f',vec4:'vec4f',mat3:'mat3x3f',mat4:'mat4x4f'};
const builtins={modelMatrix:'mat4',viewMatrix:'mat4',modelViewMatrix:'mat4',projectionMatrix:'mat4',normalMatrix:'mat3',cameraPosition:'vec3',instanceMatrix:'mat4'};
const defaultAttributes={position:'vec3',normal:'vec3',uv:'vec2'};

/** Compile the actual ShaderMaterial stage. The wrapper connects its original
 * entry-point inputs/outputs to Three's native vertex attributes, uniforms and varyings. */
export function materialStage(name,stage,source,defines={}) {
  const vertex=stage==='vert', prefix='dr_'+name+'_'+stage;
  const inputs=[], outputs=[], uniforms=[], textures=[];
  let glsl=source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'')
    .replace(/#include <packing>/g,ShaderChunk.packing)
    .replace(/#include <(?:tonemapping_fragment|colorspace_fragment)>/g,'');
  if(/^\s*#(?:if|define)/m.test(glsl))glsl=preprocess(glsl,{
    defines:Object.fromEntries(Object.entries(defines).map(([key,value])=>[key,String(value)])),
  });
  // A specialized distortion pass returns its displacement before the common
  // colour epilogue. Naga validates unreachable sampler calls too.
  if(/\breturn\s*;/.test(glsl)){
    const ast=parse(glsl,{quiet:true,stage:vertex?'vertex':'fragment'});
    let pruned=false;
    for(const fn of ast.program.filter(node=>node.type==='function')){
      const statements=fn.body.statements;
      const exit=statements.findIndex(node=>node.type==='return_statement');
      if(exit!==-1 && exit+1<statements.length){statements.splice(exit+1);pruned=true;}
    }
    if(pruned)glsl=generate(ast);
  }
  glsl=glsl.replace(/\bconst\s+in\s+/g,'in ');
  if(/\bmodf\(/.test(glsl))glsl='float drSplitFraction(float value, out float whole){whole=trunc(value);return value-whole;}\n'+
    glsl.replace(/\bmodf\(/g,'drSplitFraction(');
  // The caster's depth helpers use GL window coordinates, with the origin at the bottom left.
  if(glsl.includes('gl_FragCoord.xy')){
    glsl='varying vec2 drWindowXY;\n'+glsl.replaceAll('gl_FragCoord.xy','drWindowXY');
  }
  if(glsl.includes('gl_FrontFacing')){
    glsl='varying float drFront;\n'+glsl.replaceAll('gl_FrontFacing','(drFront > 0.5)');
  }
  glsl=glsl.replace(/\b(uniform|varying|attribute)\s+(\w+)\s+([^;]+);/g,(_,kind,type,list)=>{
    const dest=kind==='uniform' ? (type==='sampler2D'?textures:uniforms) : (kind==='varying' && vertex ? outputs : inputs);
    for(const item of list.split(',')){
      const match=/^(\w+)(?:\[(\d+)\])?$/.exec(item.trim());
      if(!match||(!wgslTypes[type] && type!=='sampler2D'))throw Error(`${prefix}: unsupported ${kind} ${type} ${item}`);
      dest.push({name:match[1],type,...(match[2]?{count:+match[2]}:{})});
    }
    return '';
  });
  for(const [name,type] of Object.entries(builtins))if(new RegExp(`\\b${name}\\b`).test(glsl))uniforms.push({name,type});
  if(vertex)for(const [name,type] of Object.entries(defaultAttributes)){
    if(new RegExp(`\\b${name}\\b`).test(glsl) && !inputs.some(input=>input.name===name))inputs.push({name,type});
  }
  const field=f=>`${f.type} ${f.name}${f.count?`[${f.count}]`:''};`;
  const handles=textures.flatMap((_,i)=>[`drTex${i}`,`drSampler${i}`]);
  const handleDecl=handles.map((name,i)=>name+': '+(i%2?'sampler':'texture_2d<f32>'));
  // GLSL ES allows a combined sampler as a function parameter. Split its
  // texture/sampler pair for Vulkan GLSL (the input language of Naga).
  glsl=glsl.replace(/(\w+\s+\w+\s*\()sampler2D\s+(\w+)(\s*,)/g,(_,head,arg,comma)=>
    `${head}texture2D ${arg}Texture, sampler ${arg}Sampler${comma}`);
  glsl=glsl.replace(/texture2D\(\s*sceneDepth\s*,/g,'texture2D(sampler2D(sceneDepthTexture,sceneDepthSampler),');
  for(const [i,t] of textures.entries()){
    glsl=glsl.replace(new RegExp(`\\bsoftFade\\(\\s*${t.name}\\s*,`,'g'),`softFade(drTex${i},drSampler${i},`);
  }
  const declarations=[
    '#version 450',...Object.entries(defines).map(([k,v])=>`#define ${k} ${v}`),
    ...inputs.map((f,i)=>`layout(location=${i}) in ${field(f)}`),
    ...outputs.map((f,i)=>`layout(location=${i}) out ${field(f)}`),
    !vertex && 'layout(location=0) out vec4 drColor;',
    uniforms.length && `layout(std140,set=0,binding=0) uniform DrInputs { ${uniforms.map(field).join(' ')} };`,
    ...textures.flatMap((f,i)=>[`layout(set=0,binding=${1+2*i}) uniform texture2D drTex${i};`,
      `layout(set=0,binding=${2+2*i}) uniform sampler drSampler${i};`,`#define ${f.name} sampler2D(drTex${i},drSampler${i})`]),
    glsl.replaceAll('gl_FragColor','drColor').replace(/\btexture2D\s*\(/g,'texture('),
  ].filter(Boolean);
  let wgsl=compileGLSL(prefix,stage,declarations.join('\n'));
  // Keep Naga's function bodies and location mapping, including early returns and discard.
  // Resources are supplied by the native renderer, so no standalone GPU bindings remain.
  const ioType=vertex?'VertexOutput':'FragmentOutput';
  const struct=wgsl.match(new RegExp(`struct ${ioType} \\{([^}]*)\\}`))?.[1];
  const entry=wgsl.match(/@(vertex|fragment)\s+fn main\((.*?)\)\s*->/s);
  if(!struct||!entry)throw Error(`Unexpected interface for ${prefix}`);
  const locations=[...entry[2].matchAll(/@location\((\d+)\)/g)].map(m=>Number(m[1]));
  if(/@builtin/.test(entry[2])||locations.length!==inputs.length)throw Error(`Unexpected built-in input for ${prefix}`);
  const outputField=(attr,index)=>struct.match(new RegExp(`@${attr}\\(${index}\\)\\s+(\\w+)`))?.[1];
  const result=vertex?outputField('builtin','position'):outputField('location','0');
  if(!result)throw Error(`Missing output in ${prefix}`);
  for(const [i,handle] of handles.entries()){
    const binding=new RegExp(`@group\\(0\\) @binding\\(${i+1}\\)\\s*var (\\w+): [^;]+;`);
    const match=binding.exec(wgsl);
    if(!match)throw Error(`Missing ${handle} in ${prefix}`);
    wgsl=wgsl.replace(binding,'').replace(new RegExp(`\\b${match[1]}\\b`,'g'),handle);
  }
  wgsl=wgsl.replace(/@(vertex|fragment)\s+fn main\(/,'fn main(')
    .replace(/@(?:location|builtin|interpolate)\([^)]*\)\s*/g,'')
    .replace(/@group\(0\) @binding\(0\)\s*var<uniform>/,'var<private>');
  if(wgsl.includes('@group'))throw Error(`Unmapped binding in ${prefix}`);
  const functions=[...wgsl.matchAll(/^fn (\w+)\(/gm)].map(m=>m[1]);
  if(handles.length)for(const fn of functions){
    wgsl=wgsl.replace(new RegExp(`(fn )?\\b${fn}\\((\\))?`,'g'),(_,decl,closed)=>
      `${decl??''}${fn}(${(decl?handleDecl:handles).join(', ')}${closed??', '}`);
  }
  const uniformArgs=[], values=[];
  for(const u of uniforms){
    const type=wgslTypes[u.type];
    if(!u.count){uniformArgs.push(`arg_${u.name}: ${type}`);values.push('arg_'+u.name);continue;}
    const items=Array.from({length:u.count},(_,i)=>`arg_${u.name}_${i}`);
    uniformArgs.push(...items.map(s=>`${s}: ${type}`));
    values.push(`array<${type},${u.count}>(${items.join(', ')})`);
  }
  const args=[...uniformArgs,...handleDecl,...inputs.map(f=>`in_${f.name}: ${wgslTypes[f.type]}`)];
  const returnValue=vertex?prefix+'Result':'drResult';
  const wrapper=[`fn ${prefix}(${args.join(', ')}) -> vec4f {`,
    uniforms.length && `global = DrInputs(${values.join(', ')});`,
    `${vertex?'':'let '}${returnValue} = main(${[...handles,...locations.map(i=>'in_'+inputs[i].name)].join(', ')});`,
    `return ${returnValue}.${result};\n}`,
    vertex && `var<private> ${returnValue}: ${ioType};`].filter(Boolean).join('\n');
  // Each stage may coexist with other TSL functions in a pipeline (e.g. bloom).
  const globals=[...wgsl.matchAll(/^(?:struct|const|var(?:<private>)?) (\w+)/gm)].map(m=>m[1]);
  const names=new RegExp(`\\b(?:${[...globals,...functions].join('|')})\\b`,'g');
  const qualify=text=>text.replace(names,s=>prefix+'_'+s);
  return {uniforms,textures,inputs,outputs:outputs.map((f,i)=>({...f,read:qualify(`${returnValue}.${outputField('location',i)}`)})),
    wgsl:qualify(wrapper+'\n'+wgsl)};
}
