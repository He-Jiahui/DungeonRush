// Record the checked-out source scenes at the landmarks used in DungeonRush, before its geometry adapters.
import { createServer } from 'node:http';
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';

const out = 'playtest-out/reference-scenery/upstream';
const baked = '.cache/reference-scene-sources';
const valeModules = resolve('.cache/upstream-vale/node_modules');
const types = {'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.wasm':'application/wasm'};
const sources = {
  'stonehenge-solstice': {
    entry:'/index.html', ready:()=>!!window.__started,
    begin:()=>{window.__sh.setView('avenue',true);},
  },
  'golden-line': {
    entry:'/index.html', ready:()=>!!window.__ride?.compose,
    begin:()=>window.__ride.compose({shot:'drone',base:1675,time:0.24,keepRunning:true}),
  },
  LanternTown: {
    entry:'/web/glbtown/index.html?file=town_lo.glb', ready:()=>!!window.__view,
    begin:()=>{Object.assign(window.__view.P,{x:-1,y:-17,yaw:0,pitch:0});window.__view.shot();}, walk:true,
  },
  'unsung-vale': {
    entry:'/index.html?scale=0.6&manual=1', ready:()=>!!window.__dbg?.step,
    begin:()=>{window.__dbg.ui(false);window.__dbg.pos(-505,236,-40);window.__dbg.look(.2,-.1,62);window.__dbg.step();},
  },
};

async function valeBundle() {
  const dir = `${baked}/vale`;
  await mkdir(dir,{recursive:true});
  await build({entryPoints:['references/unsung-vale/src/main.js'],bundle:true,
    nodePaths:[valeModules],target:'es2022',format:'esm',outfile:dir+'/main.js',
    define:{'import.meta.env.BASE_URL':'"/"','import.meta.env.DEV':'false'},loader:{'.woff2':'dataurl','.md':'text'}});
}

async function capture(browser, id, spec) {
  const root = resolve('references', id);
  if (id === 'unsung-vale') await valeBundle();
  const dir = join(out,id);
  await mkdir(dir,{recursive:true});
  const server = createServer(async(req,res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = resolve(root, '.'+pathname);
    if (!file.startsWith(root+sep)) return res.writeHead(404).end();
    if (id === 'LanternTown') {
      if (pathname.startsWith('/web/node_modules/')) file=resolve('node_modules',pathname.slice('/web/node_modules/'.length));
      if (pathname.endsWith('/town_lo.glb')) file=resolve(baked,'town_lo.glb');
      if (pathname.endsWith('/town.json')) file=resolve(baked,'town.json');
    }
    if (id === 'unsung-vale') {
      if (pathname === '/src/main.js' || pathname === '/src/main.css') file=join(baked,'vale',pathname.slice(5));
      else if (!existsSync(file)) file=resolve(root,'public','.'+pathname);
    }
    try {
      let data=await readFile(file);
      if (id==='unsung-vale' && pathname==='/index.html')
        data=Buffer.from(data.toString().replace('</head>','<link rel="stylesheet" href="/src/main.css"></head>'));
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':data.length}).end(data);
    } catch {res.writeHead(404).end();}
  });
  server.listen(0,'127.0.0.1'); await once(server,'listening');
  const page=await browser.newPage({viewport:{width:800,height:450}});
  const problems=[];
  page.on('pageerror', e=>problems.push(e.message));
  page.on('console',m=>{if(m.type()==='error')console.error(id,m.text().slice(0,160));});
  page.on('response',r=>{if(r.status()>=400) console.error(id,r.status(),r.url());});
  try {
    await page.goto(`http://127.0.0.1:${server.address().port}${spec.entry}`,{waitUntil:'domcontentloaded',timeout:90000});
    await page.waitForFunction(spec.ready,null,{timeout:id==='unsung-vale'?360000:90000});
    await page.evaluate(spec.begin);
    if(id==='golden-line')await page.waitForTimeout(1500);
    if(id==='stonehenge-solstice'){
      await page.addStyleTag({content:'#panel,#compassWrap,#hud,#loading,#compassRose{visibility:hidden!important}'});
      for(const [view,suffix] of [['centre','-centre'],['avenue','']]){
        await page.evaluate(view=>{window.__sh.setView(view,true);},view);
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
        const pose=await page.evaluate(()=>{
        const c=window.__sh.camera; c.updateMatrixWorld(true);
        return {position:c.position.toArray(),direction:c.getWorldDirection(c.position.clone()).toArray(),
          up:c.up.toArray(),fov:c.fov,aspect:c.aspect,zoom:c.zoom};
        });
        await writeFile(join(dir,`camera${suffix}.json`),JSON.stringify(pose,null,2));
        await page.locator('canvas').first().screenshot({path:join(dir,`camera${suffix}.png`)});
      }
      if(process.argv.includes('--pose-only'))return;
    }
    const frames=join(baked,'frames',id);
    await mkdir(frames,{recursive:true});
    const hashes=new Set();
    for(let i=0;i<24;i++){
      const t=i/23;
      if(id==='stonehenge-solstice')await page.evaluate(t=>{const s=window.__sh; s.ctl.cur.dist=s.ctl.des.dist=93-23*t;},t);
      if(id==='LanternTown')await page.evaluate(t=>{const v=window.__view;v.P.y=-17+t*8;v.P.x=-1+t*.5;v.shot();},t);
      if(id==='unsung-vale')await page.evaluate(t=>{window.__dbg.pos(-505+t*12,236-t*2,-40-t*18);window.__dbg.step(1);},t);
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const frame=await page.locator('canvas').first().screenshot({type:'jpeg',quality:88,path:join(frames,`${String(i).padStart(3,'0')}.jpg`)});
      hashes.add(createHash('sha256').update(frame).digest('hex'));
    }
    if(hashes.size<12)throw Error(`Only ${hashes.size}/24 different route frames`);
    const encoder=process.env.DR_FFMPEG||execFileSync(process.env.PYTHON||'python',['-c',"import sys;sys.path.append('.cache/reference-scene-sources/encoder');import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"],{encoding:'utf8'}).trim();
    execFileSync(encoder,['-hide_banner','-loglevel','error','-y','-framerate','8','-i',join(frames,'%03d.jpg'),'-frames:v','24','-c:v','libvpx-vp9','-threads','2','-cpu-used','6','-pix_fmt','yuv420p',join(dir,'route.webm')]);
    const bytes=await readFile(join(dir,'route.webm'));
    await copyFile(join(frames,'000.jpg'),join(dir,'opening.jpg'));
    await copyFile(join(frames,'023.jpg'),join(dir,'end.jpg'));
    console.log(id,bytes.length,'bytes');
    return {id,bytes:bytes.length,frames:24,distinctFrames:hashes.size,fps:8,problems};
  } catch(e) {throw Error(`${id}: ${e.message}. ${problems.join(' / ')}. ${(await page.locator('body').innerText({timeout:4000}).catch(()=>'')).slice(0,200)}`);}
  finally {await page.close();server.close();}
}

await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.DR_BROWSER||'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-webgpu','--enable-unsafe-swiftshader']});
try {
  const requested=process.argv.slice(2).filter(arg=>!arg.startsWith('--'));
  for (const id of (requested.length?requested:Object.keys(sources))) {
    try {const result=await capture(browser,id,sources[id]);if(result)await writeFile(join(out,id,'result.json'),JSON.stringify(result,null,2));}
    catch(e) {console.error(e.message);process.exitCode=1;}
  }
} finally { await browser.close(); }
