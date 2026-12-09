// Capture accessible poses using the production view and the per-level combat heightfield.
// Studios can use --narrow and --low to repeat at smaller quality settings.
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, writeFile, cp } from 'node:fs/promises';
import { resolve } from 'node:path';
import { stageViewArt } from '../view-art-files.mjs';
import { writeHdIndex } from '../hd-packs.mjs';
import { once } from 'node:events';

const low = process.argv.includes('--low'), narrow = process.argv.includes('--narrow');
const quality = low ? 'low' : 'high', variant = `${quality}${narrow ? '-narrow' : ''}`;
const out = `playtest-out/reference-scenery/${variant}`, dir = `.cache/reference-scenery-${variant}`;
const shots = [
  { id:'golden-line', dungeon:'steppe', ref:'golden-line/media/07-sunset-in-the-fields.webp', poses:[[39,48,1,.13,4],[45,52,1.24,.13,4],[54,58,1.45,.12,4],[65,61,1.62,.13,4]] },
  { id:'stonehenge-solstice', dungeon:'steppe', ref:'stonehenge-solstice/media/avenue-sunrise.jpg', poses:[[130,65,Math.PI,.12,3],[129,52,Math.PI,.12,3],[129,45,Math.PI,.1,3],[129,40,Math.PI,.1,3]] },
  { id:'LanternTown', dungeon:'tallowgate', ref:'LanternTown/docs/img/fountain.jpg', poses:[[100,19,0,.10,4],[100,32,0,.10,4],[100,41,0,.12,4],[100,49,0,.13,4]] },
  { id:'unsung-vale', dungeon:'crags', ref:'unsung-vale/docs/media/film-valley.jpg', poses:[[50,10,3.14,.07,4],[61,79,1.3,.18,6],[132,111,0,.14,5],[132,125,0,.13,4]] },
];
const encoder = process.env.DR_FFMPEG || (!low && !narrow && execFileSync(process.env.PYTHON || 'python',
  ['-c', "import sys;sys.path.append('.cache/reference-scene-sources/encoder');import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"],{encoding:'utf8'}).trim());
await mkdir(dir,{recursive:true}); await mkdir(out,{recursive:true});
await stageViewArt(dir);
for(const id of ['steppe','tallowgate','crags']) await cp(`public/hd/${id}`,`${dir}/hd/${id}`,{recursive:true});
await writeHdIndex(dir);
await build({entryPoints:['src/view/dev/harness.ts'],bundle:true,format:'esm',target:'es2022',outfile:`${dir}/harness.js`});
await writeFile(`${dir}/index.html`,'<!doctype html><meta charset=utf-8><link rel=icon href="data:,"><script type=module src="harness.js"></script>');
const port = 5261+(low?1:0)+(narrow?2:0);
const server = spawn(process.execPath,['scripts/serve.mjs',dir],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});
await once(server.stdout,'data');
let browser;
try {
  const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
  const path = process.env.DR_BROWSER || (existsSync(edge)?edge:undefined);
  browser = await chromium.launch({...(path?{executablePath:path}:{channel:'chrome'}),args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader'],headless:true});
  const page = await browser.newPage({viewport:narrow?{width:440,height:800}:{width:800,height:450}});
  const errors = [];
  const downloads = [];
  page.on('response',r=>{if(r.url().includes('/hd/')) downloads.push({url:new URL(r.url()).pathname,status:r.status()});});
  page.on('pageerror',err=>errors.push(String(err)));
  page.on('console',msg=>{if(msg.type()==='error' || /Scene detail/.test(msg.text())) errors.push(msg.text());});
  await page.goto(`http://127.0.0.1:${port}`);
  await page.waitForFunction(()=>window.__viewHarness);
  const results = [];
  for (const shot of shots) {
    const folder = `${out}/${shot.id}`;
    await mkdir(folder,{recursive:true});
    await cp(`references/${shot.ref}`,`${folder}/upstream.${shot.ref.split('.').at(-1)}`);
    await page.evaluate(([id,q])=>window.__viewHarness.start({dungeonId:`dg.${id}`,seed:7,depth:1,autoplay:false,quality:q}),[shot.dungeon,quality]);
    await page.evaluate(()=>window.__viewHarness.sceneryReady());
    const positions = [];
    for (let i=0; i<shot.poses.length; i++) {
      const [x,z,yaw,pitch,distance] = shot.poses[i];
      positions.push(await page.evaluate(args=>window.__viewHarness.pose(args),{x,z,yaw,pitch,distance,settle:2}));
      await page.screenshot({path:`${folder}/game-${i}.png`,timeout:120000});
    }
    let walk;
    if (!low && !narrow) {
      const starts = {'golden-line':[39,48,1.12], 'stonehenge-solstice':[131,52,Math.PI],
        LanternTown:[100,36,0], 'unsung-vale':[132,112,0]};
      const [x,z,yaw] = starts[shot.id];
      const start = await page.evaluate(([x,z,yaw])=>{
        const h=window.__viewHarness, s=h.session;
        h.pose({x,z,yaw,pitch:.13,distance:4,settle:4});
        h.frozen=false;
        s.player.intent.move={x:Math.sin(yaw),z:Math.cos(yaw)};
        s.player.intent.aimYaw=yaw;
        return {...s.player.pos};
      },[x,z,yaw]);
      const frameDir = `${dir}/frames/${shot.id}`;
      await mkdir(frameDir,{recursive:true});
      let end;
      for(let i=0;i<32;i++){
        end=await page.evaluate(()=>{const h=window.__viewHarness;h.frames(4,1/60,4);return {...h.session.player.pos};});
        await page.screenshot({path:`${frameDir}/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:88});
      }
      execFileSync(encoder,['-hide_banner','-loglevel','error','-y','-framerate','15','-i',`${frameDir}/%03d.jpg`,'-frames:v','32','-c:v','libvpx-vp9','-threads','2','-cpu-used','5','-b:v','1M','-pix_fmt','yuv420p',`${folder}/walk.webm`]);
      // Decode the entire clip. Some headless browser recorders produce a trailer-only WebM.
      execFileSync(encoder,['-v','error','-i',`${folder}/walk.webm`,'-f','null','-']);
      walk={start,end,frames:32,fps:15};
      if(Math.hypot(walk.start.x-walk.end.x,walk.start.z-walk.end.z)<1)throw Error(`No traversal in ${shot.id}`);
    }
    results.push({id:shot.id, upstream:shot.ref, poses:shot.poses, positions,walk});
    console.log(shot.id,quality,'complete');
    execFileSync(process.env.PYTHON || 'python',['scripts/scene-bake/route-plates.py',resolve(folder)]);
  }
  await writeFile(`${out}/capture.json`,JSON.stringify({quality,narrow,results,downloads,errors},null,2));
  if (errors.length) throw Error(errors.join('\n'));
} finally {await browser?.close();server.kill();}
