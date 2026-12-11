// Bake navigation and the pinned, self-contained upstream WebGPU player. No Vite/compiler needed at runtime.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';
import { build } from 'esbuild';
import { createWorld } from '../../references/golden-line/src/world/world.js';
import { START_Z } from '../../references/golden-line/src/world/config.js';

const { track, terrain } = createWorld();
const rows = 116, cols = 66;
const origin = [Math.floor(track.X(START_Z)) - 60, START_Z - 78];
const floor = Buffer.alloc(rows * cols * 2);
for (let z = 0; z < rows; z++) for (let x = 0; x < cols; x++) {
  const sx = x + .5 + origin[0], sz = z + .5 + origin[1];
  const h = terrain.height(sx, sz);
  // Keep the encounters on the lakeside field, off the moving railway and out of the lake.
  const water = terrain.waterLevelAt(sx, sz);
  const walkable = x >= 2 && z >= 2 && x < cols-2 && z < rows-2 && sx < track.X(sz)-5 &&
    (water == null || h >= water+.3);
  floor.writeInt16LE(walkable ? Math.round(h*100) : -32768, 2*(z*cols+x));
}
const point = (side,z) => ({x: Math.floor(track.X(z+origin[1])-side-origin[0])+.5,z:z+.5});
const nav = { origin,cols,rows,spawn:point(18,33),goal:point(30,62),exit:point(21,96),
  yaw:.46, env:'golden-line',names:['麦田道口','轨旁信号牌','金线终站'],floor:deflateSync(floor).toString('base64') };
for (const p of [nav.spawn,nav.goal,nav.exit]) for(let dz=-2;dz<=2;dz++) for(let dx=-2;dx<=2;dx++) {
  if(floor.readInt16LE(2*((Math.floor(p.z)+dz)*cols+Math.floor(p.x)+dx))===-32768) throw Error('Blocked Golden Line landmark');
}

const html=(await readFile('references/golden-line/index.html','utf8')).replace(/\r\n/g,'\n');
const digest=createHash('sha256').update(html).digest('hex');
if(digest!=='c6ec52bc16a0e5623cc99c630932d6f585ecdabd490bfd7df226af60deb50e2b')
  throw Error('Unexpected Golden Line source; compare the new revision before shipping it');
const dir='public/hd/golden-line';
await mkdir(dir,{recursive:true});
const script=html.match(/<script type="module"[^>]*>([\s\S]*?)<\/script>/)[1];
function slice(text, from, to) {
  const i=text.indexOf(from),j=text.indexOf(to,i+from.length);
  if(i<0 || j<0) throw Error(`Missing upstream boundary: ${from} / ${to}`);
  return text.slice(i,j);
}
let library=script.slice(0,script.indexOf('var iq=new URLSearchParams(location.search)'));
// Keep the published worker programs byte-for-byte, replacing only Vite's blob/data worker factories.
for(const [source,blob,ctor,next,file] of [
  ['hU','gU','_U','var vU=','audio-bank-worker.js'], ['gK','_K','vK','var yK=','terrain-worker.js'],
]) {
  const block=slice(library,`var ${source}=`,next);
  const code=JSON.parse(slice(block,`var ${source}=`,`,${blob}=`).slice(`var ${source}=`.length));
  await writeFile(`${dir}/${file}`,code);
  library=library.replace(block,`function ${ctor}(options){const worker=new Worker(new URL('./${file}',import.meta.url),{name:options?.name});workers.add(worker);return worker;}`);
}
const bootConstants=slice(script,'var iq=new URLSearchParams(location.search)',',uq=tq()');
// Compile only the display filter. Its nodes must use the Three registry that
// built the pinned player's scene pass, including when hosted inside an iframe.
if(!library.includes('nw=Object.freeze({__proto__:null,BRDF_EON:'))throw Error('Missing pinned TSL registry');
const outputFilter=await build({
  entryPoints:['src/view/webgpu/scene-output.js'],bundle:true,write:false,format:'iife',
  globalName:'DungeonDisplay',minify:true,target:'es2022',
  plugins:[{name:'golden-player-three',setup(api){
    api.onResolve({filter:/^three\/(?:tsl|webgpu)$/},({path})=>({path,namespace:'player-three'}));
    api.onLoad({filter:/.*/,namespace:'player-three'},({path})=>({
      contents:path==='three/tsl'?'module.exports=goldenTsl;':'export const TempNode=goldenTempNode, Vector2=goldenVector2;',
      loader:'js',
    }));
  }}],
});
let boot=slice(script,'async function hq(){','let j={on:!1,samples:[]');
function substitute(from,to) {
  if(!boot.includes(from))throw Error(`Missing upstream hook: ${from}`);
  boot=boot.replace(from,to);
}
substitute('document.body.appendChild(r)','container.appendChild(r);cleanup.push(()=>{t.setAnimationLoop(null);t.dispose();r.remove()})');
substitute('t.setPixelRatio(lG(innerWidth,innerHeight))','t.setPixelRatio(hostPixelRatio ?? lG(innerWidth,innerHeight))');
substitute('addEventListener(`resize`,()=>{o(),l.cameraChanged()})',
  'const observer=new ResizeObserver(()=>{o();l.cameraChanged()});observer.observe(container);cleanup.push(()=>observer.disconnect())');
boot=boot.replaceAll('innerWidth','Math.max(1,container.clientWidth)').replaceAll('innerHeight','Math.max(1,container.clientHeight)');
substitute('g.onChunk(_)','g.onChunk(_);cleanup.push(()=>{g.dispose();u.dispose?.();i.traverse(obj=>{obj.geometry?.dispose();const mats=Array.isArray(obj.material)?obj.material:[obj.material];for(const mat of mats)mat?.dispose()});i.clear()})');
substitute(',[`audio`,ZW]',''); // DungeonRush owns audio and input on this route.
substitute('for(;!g.isReady(e,t,n);){','for(;!g.isReady(e,t,n);){signal.throwIfAborted();');
const moduleText=`// Baked from StarKnightt/golden-line 956bb2fe3ecd (MIT). Source SHA-256 ${digest}.
export async function mountGoldenLine(container, signal) {
const workers=new Set(),cleanup=[];
let hostPixelRatio;
function dispose(){for(const f of cleanup.splice(0).reverse())f();for(const w of workers)w.terminate();workers.clear();}
${library}
${bootConstants};
const uq={stage:async()=>signal.throwIfAborted()};
${boot}
// The upstream film recorder also pins TSL time to the simulation. In a hosted game the
// page may have been open for minutes before the train, or may reconnect mid-run.
const nodeFrame=t._nodes.nodeFrame;
nodeFrame.update=function(){this.frameId++;};
const goldenTsl=nw,goldenTempNode=Object.getPrototypeOf(u.bloom.constructor),goldenVector2=u.scenePass.renderTarget.texture.repeat.constructor;
${outputFilter.outputFiles[0].text}
const graphics={},display=DungeonDisplay.sceneOutput(u.pipeline,u.scenePass.getTextureNode('output'),graphics);
cleanup.push(()=>display.dispose());
return {renderer:t,scene:i,camera:a,world:f,cameraman:S,streamer:g,lighting:l,tod:d,
 setGraphics(options,pixelRatio){
   Object.assign(graphics,options);t.shadowMap.enabled=options.shadows;
   if(hostPixelRatio!==pixelRatio){hostPixelRatio=pixelRatio;o();l.cameraChanged();}
 },
 dungeon:{state:C,frame:T,step:D,render:()=>{nodeFrame.time=C.time;nodeFrame.deltaTime=T.dt;display.update();O();},stop:()=>t.setAnimationLoop(null),resetShot:()=>S.compose(w(),'drone',cq)}};
}
try {const ride=await hq();signal.throwIfAborted();signal.addEventListener('abort',dispose,{once:true});return ride;}
catch(error){dispose();throw error;}
}\n`;
await writeFile(`${dir}/player.mjs`,moduleText);
await writeFile(`${dir}/frame.mjs`, `import {mountGoldenLine} from './player.mjs';\nconst controller=new AbortController();\naddEventListener('pagehide',()=>controller.abort(),{once:true});\nwindow.goldenReady=mountGoldenLine(document.body,controller.signal);\nwindow.goldenReady.catch(()=>{});\n`);
await writeFile(`${dir}/index.html`,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Golden Line</title><link rel="icon" href="data:,"><style>html,body,canvas{margin:0;width:100%;height:100%;display:block;overflow:hidden}</style><script type="module" src="./frame.mjs"></script></head><body></body></html>\n');
await mkdir('assets/golden-line',{recursive:true});
await writeFile('assets/golden-line/navigation.json',JSON.stringify(nav)+'\n');
console.log(`Baked ${dir}, source ${digest}`);

