import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { once } from 'node:events';
import { basename, extname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { PerspectiveCamera } from 'three';

const stages={'night-watch':'SoldierThirdPersonThreeJS','bending-yard':'AvatarCastingAbilitiesThreeJS','rune-court':'HandCastAbilityThreeJS','ritual-circle':'VFXPlayground2Gen2ThreeJS'};
const selected=process.argv.slice(2);
const base=resolve('.cache/stage-r185/node_modules'),three=base+'/three';
for(const [id,project] of Object.entries(stages)){
  if(selected.length&&!selected.includes(id))continue;
  const original=resolve('references',project),out=`playtest-out/source-scenes/comparison/${id}`;
  await mkdir(out,{recursive:true});
  const alias={three,'three/addons':three+'/examples/jsm','three/webgpu':three+'/build/three.webgpu.js','three/tsl':three+'/build/three.tsl.js','lil-gui':base+'/lil-gui'};
  const main=(await readFile(original+'/src/main.js','utf8'))
    .replace('const app = new App(canvas);','const app = new App(canvas); app.start=()=>app.time.reset();')
    .replace('window.app = app;', 'window.app = app; window.__stageFullyBooted = true;');
  const donor=(await build({stdin:{contents:main,resolveDir:original+'/src'},bundle:true,format:'esm',write:false,alias,minify:true,
    external:['@mediapipe/tasks-vision']})).outputFiles[0].contents;
  const actual=(await build({stdin:{contents:`
    import * as T from 'three';import {combatStage} from './src/view/scenes/combat-stage';
    const host=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas:host,antialias:true});r.setSize(innerWidth,innerHeight,false);
    const content=new T.Scene(),stage=combatStage('${id}',content,r), lens=new T.PerspectiveCamera(55,innerWidth/innerHeight,.1,2500);
    window.ready=()=>!!content.parent;
    window.shot=pose=>{lens.position.set(pose.x+41,pose.y,pose.z+41);lens.quaternion.fromArray(pose.q);stage.draw(lens,1/30,pose.t,{x:41,y:0,z:41});};`,resolveDir:process.cwd()},bundle:true,format:'esm',write:false,minify:true})).outputFiles[0].contents;
  const html=(await readFile(original+'/index.html','utf8')).replace('./src/main.js','/baseline.js');
  const server=createServer(async(req,res)=>{
    const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(p==='/')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8'}).end(html);
    if(p==='/game')return res.writeHead(200,{'Content-Type':'text/html'}).end('<link rel=icon href=data:,><style>*{margin:0}canvas{display:block}</style><canvas></canvas><script type=module src=/game.js></script>');
    if(p==='/baseline.js'||p==='/game.js')return res.writeHead(200,{'Content-Type':'text/javascript'}).end(p==='/game.js'?actual:donor);
    const path=p.startsWith('/scenes/')?resolve('public','.'+p):p.startsWith('/src/')?resolve(original,'.'+p):resolve(original+'/public','.'+p);
    if(!path.startsWith(original+'/'.replaceAll('/','\\'))&&!path.startsWith(resolve('public/scenes'))&&!path.startsWith(original+'/'))return res.writeHead(404).end();
    try{const info=await stat(path);res.writeHead(200,{'Content-Type':({'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary'})[extname(path)]||'application/octet-stream','Content-Length':info.size});createReadStream(path).pipe(res);}
    catch{return res.writeHead(404).end();}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog']});
  try{
    const url=`http://127.0.0.1:${server.address().port}`;
    for(const role of ['original','repeat','dungeon']){
      const isOriginal=role!=='dungeon';
      const ctx=await browser.newContext({viewport:{width:480,height:300},deviceScaleFactor:1});
      try{
        const p=await ctx.newPage();
        const errors=[];p.on('pageerror',e=>{console.log(role,e.message);errors.push(e.message);});
        p.on('console',m=>{if(m.type()==='error')console.log(role,m.text().slice(0,180));});
        await p.addInitScript(()=>{
          let r=120053;Math.random=()=>{r=(Math.imul(1664525,r)+1013904223)>>>0;return r/4294967296;};
          // WebGPU's NodeFrame also reads performance.now during each internal render pass.
          // The parent page and the native iframe use the same render timestamp, including warm-up.
          window.__captureTimeMs=1000;
          Object.defineProperty(performance,'now',{value:()=>window.__captureTimeMs,configurable:true});
        });
        await p.goto(url+(isOriginal?'/?hud=0':'/game'),{waitUntil:'domcontentloaded'});
        if(isOriginal){
          await p.waitForFunction(()=>window.__stageFullyBooted===true,null,{timeout:240000});
          await p.evaluate(id=>{
            const a=window.app;a.stop();a.rig.update=()=>{};a.time.tick=()=>1/30;
            a.setShowcase?.(false,{silent:true,skipLazyLoad:true});
            a.abilities?.clear?.();a.bursts?.clear?.();a.particles?.reset?.();a.lights?.reset?.();a.flash?.reset?.();
            const objects=[a.sky?.mesh,a.moon?.mesh,a.ground?.mesh,a.ground?.group,a.dust?.points,a.groundFog?.mesh,a.leaves?.group,a.contactShadows?.group,a.candles?.group];
            if(id==='ritual-circle')objects.push(a.dummies?.group,a.npcs?.group);
            const drawn=new Set(objects.filter(Boolean));
            for(const o of a.scene.children)if(!drawn.has(o)&&!o.isLight&&o.isMesh)o.visible=false;
            for(const item of [a.character?.root,a.enemies?.group,a.aim?.object3D,...(id==='ritual-circle'?[]:[a.npcs?.group,a.dummies?.group])])if(item)item.visible=false;
            const c=a.renderer.gl.domElement;document.body.append(c);
            const style=document.createElement('style');style.textContent='body > :not(canvas),body::after,body::before {display:none!important}';document.head.append(style);
            c.style.cssText='position:fixed;inset:0;display:block;visibility:visible;width:100%;height:100%;z-index:1';
            window.shot=v=>{a.camera.position.set(v.x,v.y,v.z);a.camera.quaternion.fromArray(v.q);a.camera.fov=55;a.camera.aspect=innerWidth/innerHeight;a.camera.updateProjectionMatrix();a.elapsed=v.t-1/30;a.frame();};
          },id);
        }else await p.waitForFunction(()=>window.ready?.(),null,{timeout:180000});
        // Keep the original camera and pixel resolution identical on both sides.
        // Wall-clock pauses to read PNGs must not make the upstream adaptive-resolution
        // governor change size in the middle of a fixed-simulation-time trajectory.
        if(id==='ritual-circle')await p.evaluate(()=>{
          const app=window.app??document.querySelector('iframe[data-dungeon-stage]')?.contentWindow.app;
          app._updateAdaptiveResolution=()=>{};
          app.renderer.setRenderScale(1);
        });
        for(let frame=0;frame<12;frame++){
          const a=frame/11,pose={t:(frame+1)/30,x:(Math.sin(a*1.05)*6+41)-41,y:2.5+a*.55,z:(8-a*2.4+41)-41};
          const lens=new PerspectiveCamera();
          lens.position.set(pose.x,pose.y,pose.z);lens.lookAt(0,.7,-2);
          await p.evaluate(async pose=>{
            window.__captureTimeMs=1000+pose.t*1000;
            const child=document.querySelector('iframe[data-dungeon-stage]')?.contentWindow;
            if(child)child.__captureTimeMs=window.__captureTimeMs;
            window.shot(pose);
            const app=window.app??document.querySelector('iframe[data-dungeon-stage]')?.contentWindow.app;
            const gpu=app.renderer.gl;
            if(gpu.backend?.device)await gpu.backend.device.queue.onSubmittedWorkDone();
            else gpu.getContext?.().finish();
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          },{...pose,q:lens.quaternion.toArray()});
          await p.screenshot({path:`${out}/${role}-${String(frame).padStart(2,'0')}.png`,timeout:120000});
        }
        await writeFile(`${out}/${role}.json`,JSON.stringify({project,id,errors},null,2));
      }finally{await ctx.close();}
    }
    execFileSync('python',['scripts/scene-bake/stage-film.py',out],{stdio:'inherit'});
  }finally{await browser.close();server.close();}
}
