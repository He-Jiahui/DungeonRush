import { WASI } from 'node:wasi';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const directory = resolve('.cache/native-wgsl');
mkdirSync(directory,{recursive:true});
const wasm=createRequire(import.meta.url).resolve('naga-wasi-cli/wasi/naga.wasm');
const compiler=new WebAssembly.Module(readFileSync(wasm));

export function compileGLSL(name,stage,source) {
  const input=`${name}.${stage}`,output=input+'.wgsl';
  writeFileSync(resolve(directory,input),source);
  const wasi=new WASI({version:'preview1',returnOnExit:true,preopens:{'.':directory},
    args:['naga','--input-kind','glsl','--shader-stage',stage,input,output]});
  const status=wasi.start(new WebAssembly.Instance(compiler,wasi.getImportObject()));
  if(status)throw Error(`Naga failed compiling ${input} (${status})`);
  return readFileSync(resolve(directory,output),'utf8').replaceAll('\r\n','\n');
}
