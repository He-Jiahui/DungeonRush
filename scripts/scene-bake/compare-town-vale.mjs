import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile,mkdir,stat,writeFile} from 'node:fs/promises';
import {join,resolve,extname} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const town=process.argv[2]!=='vale';
const name=town?'lanterntown':'unsung-vale';
const project=resolve(town?'references/LanternTown/web/town':'references/unsung-vale/src');
const output=`playtest-out/source-scenes/${name}/motion`;
const frameCount=Number(process.env.COMPARE_FRAMES||24);
await mkdir(output,{recursive:true});
const baseSource=(await readFile(project+'/main.js','utf8')).replaceAll('\r\n','\n');
const three=resolve(town?'.cache/upstream-lanterntown/node_modules/three':'.cache/upstream-vale/node_modules/three');
const aliases=town?{'three':three+'/build/three.webgpu.js','three/webgpu':three+'/build/three.webgpu.js',
  'three/tsl':three+'/build/three.tsl.js','three/addons':three+'/examples/jsm'}:{three};
const pose=`function setLens(camera,p){camera.position.set(p.x,p.y,p.z);camera.lookAt(p.tx,p.ty,p.tz);
camera.fov=62;camera.aspect=1.5;camera.updateProjectionMatrix();camera.updateMatrixWorld();}`;
let source;
if(town){
  const stop=baseSource.indexOf('// ------------------------------------------------------------------ player');
  assert.ok(stop>0);
  source=baseSource.slice(0,stop).replace("if ( Q.has( 'ssr' ) ) eng.P.ssr.value", "eng.renderer._animation.stop();\nif ( Q.has( 'ssr' ) ) eng.P.ssr.value")+`
    ${pose}
    eng.renderer._animation.stop();let last=0,frameIndex=0;window.draw=async(p,t,settle)=>{setLens(eng.camera,p);
      const frame=eng.renderer._nodes.nodeFrame;frame.frameId=++frameIndex;frame.time=t;frame.deltaTime=Math.max(0,t-last);last=t;eng.renderer.info.frame=frame.frameId;
      if(settle){eng.update(t);town.update(eng.camera,t);eng.render();
      const mode=town.wait;town.wait='all';await Promise.all([town.baseDone,town.sharp,town.detail,town.tcDone,town.gaoDone]);
      await town.settle(eng.camera,t);town.wait=mode;return;}
      eng.update(t);town.update(eng.camera,t);eng.render();};
  }
  main().catch(e=>window.failed=e.stack);`;
}else{
  const stop=baseSource.indexOf('await stage(0.82');
  assert.ok(stop>0);
  const update=baseSource.match(/pipe\.onBeforeScene.push\(.+?\); \}\);/)[0];
  source=baseSource.slice(0,stop).replace(/^import .+?from '\.\/(?:game\/(?:game|story)|ui\/|audio\/|anim\/|cine\/|engine\/governor)[^']*';\n/gm,'')+`
    applySettings(settings,{pipe,game:{rig:{},input:{}},cover,gloss});
    ${update}
    pipe.setSize(480,320);
    ${pose}
    window.draw=(p)=>{setLens(pipe.camera,p);lattice.update(1/24);pipe.render(1/24);};`;
}
const original=(await build({bundle:true,format:'esm',minify:true,target:'es2022',write:false,alias:aliases,
  stdin:{contents:source,resolveDir:project}})).outputFiles[0].contents;
const factory=town?'createLanternTownScene':'createUnsungValeScene';
const game=(await build({bundle:true,format:'esm',minify:true,target:'es2022',write:false,stdin:{resolveDir:process.cwd(),contents:`
import * as THREE from 'three';import {${factory}} from './src/view/scenes/${town?'lantern-town':'unsung-vale'}';
import site from './assets/${name}/navigation.json';
const canvas=document.querySelector('canvas'),renderer=new THREE.WebGLRenderer({canvas,antialias:true}),content=new THREE.Scene();
renderer.setSize(480,320);const stage=${factory}(content,renderer);stage.resize(480,320);
const camera=new THREE.PerspectiveCamera(62,1.5,.08,1500);${pose}
window.draw=async (p,t,settle)=>{setLens(camera,p);camera.position.x-=site.origin[0];camera.position.z-=site.origin[1];camera.updateMatrixWorld();
  stage.draw(camera,${town?'1/24':'1/24'},t);if(settle&&stage.settle)await stage.settle();};
window.isReady=()=>content.parent!==null;
`}})).outputFiles[0].contents;
let html=town?await readFile(project+'/index.html','utf8'):await readFile('references/unsung-vale/index.html','utf8');
html=html.replace(/<script\b[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]+>/gi,'');
const css='<style>*{margin:0}body>*:not(canvas),canvas~*{visibility:hidden}canvas{position:fixed;inset:0;width:480px;height:320px;visibility:visible!important;z-index:999}</style>';
const server=createServer(async(req,res)=>{
  try{
    const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(path==='/r.mjs'||path==='/g.mjs')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(path==='/r.mjs'?original:game);
    if(path==='/ref'||path==='/game')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(
      path==='/ref'?html+css+'<script type=module src=/r.mjs></script>':css+'<canvas></canvas><script type=module src=/g.mjs></script>');
    if(path==='/favicon.ico')return res.writeHead(204).end();
    const root=path.startsWith('/scenes/')?'public':path.startsWith('/out/')?'public/scenes/lantern-town':'references/unsung-vale/public';
    const file=path==='/lite_tc_worker.js'?'public/scenes/lite_tc_worker.js':join(root,path);
    const size=(await stat(file)).size,mime=({'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'}[extname(file)])||'application/octet-stream';
    res.writeHead(200,{'Content-Type':mime,'Content-Length':size});createReadStream(file).pipe(res);
  }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
const shot=i=>town?{x:-11.25+.02*i,y:1.65,z:i*.027,tx:-1,ty:2,tz:0}:{x:-519+i*.08,y:212.05,z:-70+i*.04,tx:-485,ty:214,tz:-70};
try{
  for(const target of process.env.COMPARE_EXISTING?[]:['source','repeat','game']){
    const page=await browser.newPage({viewport:{width:480,height:320},deviceScaleFactor:1});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{let n=12345;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);});
    await page.goto(`http://127.0.0.1:${server.address().port}/${target==='game'?'game':'ref'}?quality=high&shot=1`);
    await page.waitForFunction(()=>{if(window.failed)throw Error(window.failed);return typeof window.draw==='function'&&(!window.isReady||window.isReady());},null,{timeout:240000});
    await page.evaluate(p=>window.draw(p,0,true),shot(0));
    for(let i=0;i<(town?96:36);i++)await page.evaluate(p=>window.draw(p,0,false),shot(0));
    for(let i=0;i<frameCount;i++){
      await page.evaluate(({p,t})=>window.draw(p,t,false),{p:shot(i),t:i/24});
      await page.screenshot({path:`${output}/${target}-${i}.png`,timeout:120000});
    }
    assert.deepEqual(errors,[]);
    await page.close();console.log(name,target,frameCount);
  }
  const python=`from PIL import Image, ImageChops
import json, sys, pathlib
d=pathlib.Path(sys.argv[1]); rows=[]
for i in range(int(sys.argv[2])):
 a,b,c=[Image.open(d/(s+'-'+str(i)+'.png')).convert('RGB') for s in ['source','repeat','game']]
 v=ImageChops.difference(a,b); delta=ImageChops.difference(a,c); excess=ImageChops.subtract(delta,v)
 def count(im):
  r,g,b=im.split();return sum(ImageChops.lighter(ImageChops.lighter(r,g),b).histogram()[1:])
 def avg(im):
  return round(sum((i%256)*n for i,n in enumerate(im.histogram()))/(3*im.width*im.height),5)
 rows.append({'changed':count(delta),'repeat':count(v),'beyondRepeat':count(excess),'meanDelta':avg(delta),'meanRepeat':avg(v)})
 plate=Image.new('RGB',(a.width*3,a.height));plate.paste(a,(0,0));plate.paste(c,(a.width,0));plate.paste(ImageChops.difference(a,c),(a.width*2,0));plate.save(d/('comparison-'+str(i)+'.png'))
(d/'delta.json').write_text(json.dumps(rows,indent=2))
print(rows[0],rows[-1])`;
  execFileSync('python',['-c',python,output,String(frameCount)],{stdio:'inherit'});
  const ffmpeg=process.env.FFMPEG||'ffmpeg',movie=join(output,'comparison.webm');
  execFileSync(ffmpeg,['-loglevel','error','-y','-framerate','24','-i',join(output,'comparison-%d.png'),'-frames:v',String(frameCount),
    '-c:v','libvpx-vp9','-threads','2','-crf','22','-b:v','0',movie]);
  execFileSync(ffmpeg,['-loglevel','error','-xerror','-i',movie,'-f','null','-']);
}finally{await browser.close();server.close();}
