// Capture casts in an actual game session with the production WebGL renderer.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { platform, arch, cpus } from 'node:os';
import { serveViewArt } from '../view-art-files.mjs';

const output='playtest-out/reference-fx';
await mkdir(output,{recursive:true});
const compiled=await build({stdin:{contents:`
  import './src/view/dev/harness';
  import {loadSourceSpell} from './src/view/vfx/sourceSpellRuntime';
  import {sourceForAbility} from './src/view/vfx/referenceCasts';
  window.prepareProofSpell = id => {const s=sourceForAbility(id);return loadSourceSpell(s.family,s.key);};
`,resolveDir:process.cwd()},bundle:true,format:'esm',write:false,logLevel:'silent'});
const doc='<!doctype html><meta charset=utf-8><link rel=icon href=data:,><script type=module src=/harness.js></script>';
const server=createServer((req,res)=>{
  if(serveViewArt(req,res))return;
  if(req.url==='/harness.js')res.writeHead(200,{'Content-Type':'text/javascript'}).end(compiled.outputFiles[0].contents);
  else if(req.url==='/')res.writeHead(200,{'Content-Type':'text/html'}).end(doc);
  else res.writeHead(404).end();
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const file=process.env.PLAYTEST_BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/chromium'].find(existsSync);
const browser=await chromium.launch({executablePath:file,args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog']});
const page=await browser.newPage({viewport:{width:700,height:400},deviceScaleFactor:1});
page.setDefaultTimeout(180000);
const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
page.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.error(e.text().slice(0,500));}});
try {
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(()=>!!window.__viewHarness);
  for(const [id,spec,times] of [
    ['mage.ss.trailing',0,[.35,.15,.18,.35]], ['mage.ss.well',0,[.25,.65,1.18,1.97]],
    ['mage.hf.ult',2,[.35,.87,1.17,2.03]],
  ]){
    const result=await page.evaluate(async ([id,spec])=>{
      const h=window.__viewHarness;
      h.start({dungeonId:'gw.outpost',classKey:'mage',spec,loadout:spec?undefined:['mage.ss.trailing','mage.ss.well','mage.ss.orrery','mage.ss.mirror'],
        quality:'medium',seed:7,autoplay:false});
      const s=h.session,p=s.player;
      const r=s.world.layout.rooms[0];
      const near={x:p.pos.x,z:p.pos.z};
      h.pose({...near,yaw:0,pitch:.43,distance:9,settle:1});
      await window.prepareProofSpell(id);
      const ok=h.fire(p.id,id,{dist:5,seconds:0});
      if(!ok)throw Error('Actual cast rejected '+id);
      return {dungeon:s.options.dungeonId,room:r.id,player:p.id,source:id,spec};
    },[id,spec]);
    const labels=['charge','release','impact','decay'];
    let observed=false;
    for(let i=0;i<4;i++){
      await page.evaluate(seconds=>{
        const h=window.__viewHarness;h.frozen=false;
        h.frames(Math.max(1,Math.round(seconds*60)),1/60,4);h.frozen=true;
      },times[i]);
      const filename=`${output}/${id}-${labels[i]}.png`;
      await page.screenshot({path:filename});
      observed ||= await page.evaluate(id=>[...window.__viewHarness.view.fx.referenceCasts.casts]
        .some(c=>c.id===id && c.stage?.root.children.length>0),id);
      console.log(filename);
    }
    if(!observed)throw Error('The outpost runtime never drew '+id);
    console.log(JSON.stringify(result));
  }
  // Replay five concurrent release events through the production client event path.
  const performance=await page.evaluate(async()=>{
    const h=window.__viewHarness,s=h.session,fx=h.view.fx.referenceCasts,p=s.player;
    h.view.fx.reset();h.frozen=true;
    const gl=h.canvas.getContext('webgl2'), ext=gl.getExtension('WEBGL_debug_renderer_info');
    const seats=s.world.party().slice(0,5), ids=['mage.ss.trailing','mage.ss.well','mage.hf.ult','mage.ss.well','mage.hf.ult'];
    const cast=()=>h.view.handleEvents(seats.map((e,i)=>({type:'abilityRelease',id:e.id,abilityId:ids[i],yaw:0,
      pos:{x:p.pos.x+i*.35,z:p.pos.z},aimPoint:{x:p.pos.x+i*.5,z:p.pos.z+4+i*.2},feel:'large'})));
    cast();h.view.render(1/60,1/60,1);gl.finish();
    const samples=[];
    for(let i=0;i<32;i++){
      if(i===16){fx.reset();cast();}
      const start=window.performance.now();
      h.view.render(1/60,1/60,1);gl.finish();
      samples.push(window.performance.now()-start);
      await new Promise(done=>setTimeout(done,0));
    }
    samples.sort((a,b)=>a-b);
    return {samples:samples.length,seats:seats.length,medianMs:samples[15],p95Ms:samples[30],gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
      browser:navigator.userAgent,quality:h.settings.quality,viewport:[innerWidth,innerHeight],measurement:'Render plus WebGL finish, fixed 1/60 sim step; five simultaneous replay events, one warm-up.'};
  });
  await writeFile(`${output}/measurements.json`,JSON.stringify({platform:platform()+' '+arch(),cpu:cpus()[0]?.model,performance,errors},null,2)+'\n');
  const references=[
    ['mage.ss.trailing','Nova Beam','LinearAbiltyCastingThreeJS','nova-beam'],
    ['mage.ss.well','Event Horizon','VFXPlayground2Gen2ThreeJS','horizon'],
    ['mage.hf.ult','Cryo Dendrite Nova','VFXPlaygroundGen2ThreeJS','cryo'],
  ];
  const cell=(file,label)=>`<figure><a href="${file}"><img src="${file}" alt="${label}"></a><figcaption>${label}</figcaption></figure>`;
  const sections=references.map(([id,name,project,source])=>`<section><h2>${name} · ${id}</h2><div>${cell(`../../references/${project}/docs/screenshots/${source}.jpg`,'上游样图')}${['charge','release','impact','decay'].map((phase,i)=>cell(`${id}-${phase}.png`,['蓄力','释放','峰值','消散'][i])).join('')}</div></section>`).join('');
  await writeFile(`${output}/comparison.html`,`<!doctype html><html lang=zh-CN><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>DungeonRush 技能实机对照</title><style>body{background:#16191c;color:#edf2f5;font:15px system-ui;margin:2rem}section div{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}section{margin-bottom:34px}h2{font-size:18px}figure{margin:0}img{width:100%;aspect-ratio:7/4;object-fit:contain;background:#0c0e10}figcaption{margin:.4em 0}</style><h1>正式战斗技能演出</h1><p>荒原哨站 · 五人小队 · 中画质 · 固定第三人称镜头。点图查看原尺寸。</p>${sections}</html>`);
  console.log(JSON.stringify(performance));
  if(errors.length)throw Error('Browser reported '+errors.length+' errors.');
} finally {await browser.close();server.close();}
