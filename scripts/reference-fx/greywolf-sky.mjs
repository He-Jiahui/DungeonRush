// Compile the donor's sky, including its cloud noise and moon variant, at asset-build time.
import { WASI } from 'node:wasi';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { relative, resolve } from 'node:path';

const wasm = createRequire(import.meta.url).resolve('naga-wasi-cli/wasi/naga.wasm');
const compiler = new WebAssembly.Module(readFileSync(wasm));
const directory = '.cache/greywolf-wgsl';
const source = readFileSync('assets/greywolf/library.js','utf8');
const code = name => {
  const start = `const ${name} = \``;
  if (source.split(start).length !== 2) throw Error(`Expected one ${name} in the donor`);
  return source.split(start)[1].split('`;')[0];
};
mkdirSync(directory,{recursive:true});

function compileSky(moon) {
  const prefix = moon ? 'gwMoon' : 'gwSky';
  let shader = code('SKY_FRAG').replace('${GLSL_NOISE}',code('GLSL_NOISE')).replace('${GLSL_HORIZON}',code('GLSL_HORIZON'));
  shader = shader.replace(/#ifdef GW_MOON([\s\S]*?)#endif/g,(_,body)=>moon ? body : '');
  const uniforms = {};
  shader = shader.replace(/uniform\s+(float|vec[234])\s+([^;]+);/g,(_,type,names)=>{
    for(const name of names.split(','))uniforms[name.trim()]=type;
    return '';
  });
  shader = shader.replace('uniform sampler2D tNoise;','')
    .replaceAll('textureLod(tNoise,','textureLod(sampler2D(noiseTex,noiseSampler),')
    .replace('varying vec3 vDir;','layout(location=0) in vec3 vDir;').replaceAll('gl_FragColor','skyColor');
  const fields=Object.entries(uniforms);
  const glsl=`#version 450
layout(location=0) out vec4 skyColor;
layout(set=0,binding=0) uniform Sky { ${fields.map(([name,type])=>`${type} ${name};`).join('\n')} };
layout(set=0,binding=1) uniform texture2D noiseTex;
layout(set=0,binding=2) uniform sampler noiseSampler;
${shader}`;
  const input=`${prefix}.frag`, output=`${prefix}.wgsl`;
  writeFileSync(`${directory}/${input}`,glsl);
  const wasi = new WASI({version:'preview1',returnOnExit:true,preopens:{'.':resolve(directory)},
    args:['naga','--input-kind','glsl','--shader-stage','frag',input,output]});
  const status=wasi.start(new WebAssembly.Instance(compiler,wasi.getImportObject()));
  if(status)throw Error(`Naga failed compiling ${prefix} (${status})`);
  let wgsl=readFileSync(`${directory}/${output}`,'utf8').replaceAll('\r\n','\n');
  // TSL supplies bindings in its existing frame and material bind groups.
  // Keep the compiler's arithmetic, passing the two texture handles through its helper calls.
  const entry=wgsl.indexOf('@fragment');
  if(entry<0 || !wgsl.slice(entry).includes('vDir_1 = vDir;')) throw Error('Unexpected Naga sky entry point');
  wgsl=wgsl.slice(0,entry).replace(/struct FragmentOutput \{[^}]*\}/,'')
    .replace(/@group\(0\) @binding\(0\)\s*var<uniform> global: Sky;/,'var<private> global: Sky;')
    .replace(/@group\(0\) @binding\([12]\)\s*var (noiseTex|noiseSampler): [^;]+;/g,'');
  if(wgsl.includes('@group'))throw Error('Unmapped sky resource');
  const functions=[...wgsl.matchAll(/\bfn (\w+)\(/g)].map(m=>m[1]);
  const handles='noiseTex: texture_2d<f32>, noiseSampler: sampler';
  for(const name of functions){
    wgsl=wgsl.replace(new RegExp(`(fn )?\\b${name}\\((\\))?`,'g'),(_,declaration,closed)=>
      `${declaration??''}${prefix}_${name}(${declaration?handles:'noiseTex, noiseSampler'}${closed??', '}`);
  }
  for(const global of ['Sky','global','skyColor','vDir_1'])
    wgsl=wgsl.replace(new RegExp(`\\b${global}\\b`,'g'),`${prefix}_${global}`);
  const types={float:'f32',vec3:'vec3f',vec4:'vec4f'};
  const args=fields.map(([name,type])=>`${name}: ${types[type]}`).join(', ');
  const wrapper=`fn ${prefix}Shade(dir:vec3f, ${handles}, ${args}) -> vec4f {
  ${prefix}_global = ${prefix}_Sky(${fields.map(([name])=>name).join(', ')});
  ${prefix}_vDir_1 = dir;
  ${prefix}_main_1(noiseTex,noiseSampler);
  return ${prefix}_skyColor;
}\n`;
  return {uniforms, wgsl:wrapper+wgsl};
}

const output=resolve('src/view/webgpu/generated/greywolf-sky.json');
mkdirSync(resolve(output,'..'),{recursive:true});
writeFileSync(output,JSON.stringify({sun:compileSky(false),moon:compileSky(true)})+'\n');
console.log(relative(process.cwd(),output));
