// Render the reference terrain's four noise channels into the texture sampled by the Veilwater falls.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir, writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';

const at='9f61b0d80b18c6cf661f72372545b3f9214fb455';
function shader(file,name){
  const source=execFileSync('git',['-C','references/unsung-vale','show',`${at}:${file}`],{encoding:'utf8'});
  const declaration=source.indexOf(`const ${name} =`);
  assert.ok(declaration>=0,`${file} must define ${name}`);
  const start=source.indexOf('`',declaration);
  return source.slice(start+1,source.indexOf('`;',start));
}
const library=shader('src/engine/forge.js','FORGE_LIB');
const fragment=shader('src/world/terrain.js','NOISE_BAKE').replace('${FORGE_LIB}',library);
const browser=await chromium.launch({channel:process.env.DR_BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage();
  const image=await page.evaluate(fragment=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const gl=canvas.getContext('webgl2',{premultipliedAlpha:false});
    if(!gl)throw Error('WebGL 2 is required to bake the fall texture');
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,`#version 300 es
      out vec2 vUv;
      void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`],
      [gl.FRAGMENT_SHADER,`#version 300 es\nprecision highp float;\nin vec2 vUv;\nout vec4 outColor;\n${fragment}`]]){
      const stage=gl.createShader(type);gl.shaderSource(stage,source);gl.compileShader(stage);
      if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(stage));
      gl.attachShader(program,stage);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.viewport(0,0,256,256);gl.drawArrays(gl.TRIANGLES,0,3);
    // Read raw non-premultiplied channels: the alpha channel is independent strand noise.
    const bytes=new Uint8Array(256*256*4);gl.readPixels(0,0,256,256,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    let text='';for(let i=0;i<bytes.length;i+=8192)text+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(text);
  },fragment);
  const dir='public/hd/crags-textures';await mkdir(dir,{recursive:true});
  const webp=execFileSync(process.env.PYTHON||'python',['-c',[
    'import io,sys','from PIL import Image',
    "im=Image.frombytes('RGBA',(256,256),sys.stdin.buffer.read()).transpose(Image.Transpose.FLIP_TOP_BOTTOM)",
    "out=io.BytesIO();im.save(out,'WEBP',lossless=True,exact=True);sys.stdout.buffer.write(out.getvalue())",
  ].join('\n')],{input:Buffer.from(image,'base64')});
  await writeFile(`${dir}/vale-fall-noise.webp`,webp);
}finally{await browser.close();}
