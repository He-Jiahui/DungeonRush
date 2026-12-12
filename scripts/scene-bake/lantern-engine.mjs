import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {build} from 'esbuild';
import {townTextureSizes,townTextureUrls} from './lantern-tiers.mjs';

const project=resolve('references/LanternTown/web');
const three=resolve('.cache/upstream-lanterntown/node_modules/three');
if(JSON.parse(await readFile(three+'/package.json')).version!=='0.186.1')throw Error('Need original three@0.186.1');
const aliases={'three':three+'/build/three.webgpu.js','three/webgpu':three+'/build/three.webgpu.js',
  'three/tsl':three+'/build/three.tsl.js','three/addons':three+'/examples/jsm'};
const main=(await readFile(project+'/town/main.js','utf8')).replaceAll('\r\n','\n');
const setup=main.slice(main.indexOf('const LOOK ='),main.indexOf('const town = window.town'));
if(!setup.includes("eng.setRig( 'night', LOOK )"))throw Error('Unknown town initialization');
const contents=`
import {createLiteEngine,BakedTown,loadBake} from './engine/lite.js';
import {THREE,haloCore,lampFalloff,sourceRadius} from './engine/engine.js';
import {TIERS} from './engine/town.js';
import {sceneOutput} from 'dungeon-scene-output';
export async function createTown(canvas,width,height,quality='high',options){
 const base=new URL('./lantern-town/',import.meta.url).href.replace(/\\/$/,'');
 const Q=new URLSearchParams(location.search),T=TIERS[quality];
 const bake=await loadBake(base,quality,'town',{stale:false});
 if(!bake)throw Error('LanternTown bake '+loadBake.note);
 const eng=await createLiteEngine({canvas,base,width,height,pixelRatio:1,fov:62,forceWebGL:Q.get('webgl')==='1',bake});
 // DungeonRush owns animation frames. Three otherwise increments the temporal sample index
 // between game ticks, even without an animation callback.
 eng.renderer._animation.stop();
 ${setup}
 const graphics={...options};
 const output=sceneOutput(eng.pipeline,eng.colorTex,graphics);
 const town=new BakedTown(eng,bake,{wait:Q.has('shot')?'all':'near'});
 await town.load(base+'/out/town/town.json',()=>{});
 if(town.data.frame&&Number.isFinite(town.data.frame.water_z))eng.lib.u.tideY.value=town.data.frame.water_z;
 let disposed=false,lastTime=0,frameIndex=0;
 return {
  setGraphics(next){Object.assign(graphics,next);},
  canvas,camera:eng.camera,async settle(t){
   const mode=town.wait;town.wait='all';
   try{await Promise.all([town.baseDone,town.sharp,town.detail,town.tcDone,town.gaoDone]);await town.settle(eng.camera,t);}
   finally{town.wait=mode;}
  },
  resize:(w,h)=>eng.setSize(w,h,1),
  render(t){
   const frame=eng.renderer._nodes.nodeFrame;frame.frameId=++frameIndex;frame.deltaTime=Math.max(0,t-lastTime);lastTime=t;frame.time=t;eng.renderer.info.frame=frame.frameId;
   eng.update(t);town.update(eng.camera,t);output.update();eng.render();
  },
  dispose(){
   if(disposed)return;disposed=true;
   output.dispose();
   const resources=new Set();
   eng.scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)resources.add(m);});
   for(const value of Object.values(eng))if(value?.isRenderTarget)resources.add(value);
   for(const r of resources)r.dispose();eng.renderer.dispose();
  }
 };
}`;
const common={bundle:true,format:'esm',minify:true,target:'es2022',alias:{
  ...aliases,'dungeon-scene-output':resolve('src/view/webgpu/scene-output.js'),
},plugins:[{name:'dungeon-town-bake',setup(api){
  api.onLoad({filter:/[/\\]engine[/\\]lite_tc\.js$/},async({path})=>({
    contents:townTextureUrls(await readFile(path,'utf8')),loader:'js',
  }));
  api.onLoad({filter:/[/\\]engine[/\\]lite\.js$/},async({path})=>({
    contents:townTextureSizes(await readFile(path,'utf8')).replace(/const lean = BAKED_TIERS[^;]+;/,'const lean = false;')
      .replace('lite: true, renderer, scene, camera, pipeline','lite: true, colorTex, renderer, scene, camera, pipeline'),
    loader:'js',
  }));
}}]};
await build({...common,stdin:{contents,resolveDir:project},outfile:'public/scenes/lantern-town.mjs'});
await build({...common,entryPoints:[project+'/engine/lite_tc_worker.js'],outfile:'public/scenes/lite_tc_worker.js'});
