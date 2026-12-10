import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { casts, projects } from './catalogue.mjs';

const code=(await build({entryPoints:['scripts/reference-fx/compare-stage.mjs'],external:['/lib/*'],bundle:true,
  alias:{three:resolve('node_modules/three')},
  write:false,format:'esm',target:'es2022',logLevel:'silent'})).outputFiles[0].contents;
const out=process.env.CAST_COMPARE_OUT || 'playtest-out/native-casts/comparisons', root='scripts/reference-fx/node_modules/three';
const mime={'.mjs':'text/javascript','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.json':'application/json'};
const imports={three:'/lib/build/three.module.js','three/tsl':'/lib/build/three.tsl.js','three/webgpu':'/lib/build/three.webgpu.js',
  'three/addons/':'/lib/examples/jsm/','three/src/':'/lib/src/'};
const serve=createServer(async(req,res)=>{
  try {
    const path=new URL(req.url,'http://localhost').pathname;
    if(path==='/driver.mjs'){res.setHeader('content-type','text/javascript');return res.end(code);}
    const parts=path.split('/').filter(Boolean);
    const family=parts[0];
    if(!family||parts.some(s=>s==='..'||s.includes('\\')))throw Error();
    if(projects[family]&&parts.length===1){
      res.setHeader('content-type','text/html');
      return res.end(`<link rel=icon href=data:,><script type=importmap>${JSON.stringify({imports})}</script><script type=module>import{capture}from'/driver.mjs';window.capture=capture</script>`);
    }
    const base=family==='lib'?root:parts[1]==='hd'?'public':`references/${projects[family]}/${parts[1]==='upstream'?'src':'public'}`;
    let file=resolve(base,...parts.slice(family==='lib'||parts[1]!=='upstream'?1:2));
    if(!file.startsWith(resolve(base)+sep))throw Error();
    const data=await readFile(file);res.setHeader('content-type',mime[extname(file)]||'application/octet-stream');res.end(data);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(done=>serve.listen(0,'127.0.0.1',done));
const executablePath=process.env.PLAYTEST_BROWSER||['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(existsSync);
const browser=await chromium.launch({executablePath,args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog']});
const data=JSON.parse(await readFile('playtest-out/native-casts/check.json','utf8'));
const only=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const fps=Number(process.env.CAST_CAPTURE_FPS||8);
const failures=[];
try {
  await mkdir(out,{recursive:true});
  for(const [family,entries] of Object.entries(casts))for(const [key,id,placement] of entries){
    if(only.length&&!only.includes(id)&&!only.includes(family))continue;
    const dir=join(out,id);
    if(process.argv.includes('--resume') && existsSync(join(dir,'comparison.json')))continue;
    const errors=[];
    const args={family,key,id,placement,seconds:data.results.find(r=>r.id===id)?.lifetime||8,framesPerSecond:fps,
      inspect:process.argv.includes('--inspect'),
      warmPrograms:process.argv.includes('--warm-programs')};
    try {
      const measurements={};
      const previous=process.argv.includes('--reuse-original') && existsSync(join(dir,'comparison.json'))
        ? JSON.parse(await readFile(join(dir,'comparison.json'),'utf8')) : undefined;
      for(const side of ['original','repeat','game']){
        if(side!=='game' && previous?.seconds===args.seconds && previous.framesPerSecond===fps &&
          previous.measurements[side]?.frames===Math.ceil(args.seconds*fps) &&
          existsSync(join(dir,side,String(previous.measurements[side].frames-1).padStart(4,'0')+'.png'))) {
          measurements[side]=previous.measurements[side];
          continue;
        }
        const page=await browser.newPage();
        try{
          await page.addInitScript(()=>{
            let seed=14821;
            Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          });
          page.on('pageerror',error=>errors.push(error.stack));
          page.on('response',r=>{if(r.status()>=400)errors.push(`HTTP ${r.status()} ${r.url()}`);});
          await page.goto(`http://127.0.0.1:${serve.address().port}/${family}/`);
          await page.waitForFunction(()=>window.capture,undefined,{timeout:90000});
          const result=await page.evaluate(a=>window.capture(a),{...args,side:side==='repeat'?'original':side});
          if(errors.length)throw Error(errors.join('\n'));
          await mkdir(join(dir,side),{recursive:true});
          for(let i=0;i<result.frames.length;i++)
            await writeFile(join(dir,side,String(i).padStart(4,'0')+'.png'),Buffer.from(result.frames[i],'base64'));
          measurements[side]={gpu:result.gpu,frames:result.frames.length,diagnostic:result.diagnostic};
        } finally {await page.close();}
      }
      const report=spawnSync('python',['scripts/reference-fx/compare-captures.py',dir,String(fps)],{encoding:'utf8'});
      if(report.status!==0)throw Error(report.stderr||report.stdout);
      const metrics=JSON.parse(report.stdout);
      await writeFile(join(dir,'comparison.json'),JSON.stringify({...args,measurements,...metrics},null,2));
      console.log(id,metrics);
      if(!metrics.withinRepeatability) failures.push({id,error:'Frame difference exceeds original replay variation',mae:metrics.mae});
    }catch(e){const error=[String(e),...errors].join('\n');failures.push({id,error});console.error(id,error.slice(0,1600));}
  }
  const rows=[];
  for(const e of (await readdir(out,{withFileTypes:true})).filter(e=>e.isDirectory())){
    try{rows.push(JSON.parse(await readFile(join(out,e.name,'comparison.json'),'utf8')));}catch{}
  }
  await writeFile(join(out,'index.html'),`<!doctype html><html lang=zh-CN><meta charset=utf-8><title>原作技能与正式施放逐帧对照</title><style>body{background:#111;color:white;font:16px system-ui;max-width:1050px;margin:auto}img{width:min(100%,720px);height:auto}a{color:#afd6fc}details{padding:.7em;border-bottom:1px solid #333}</style><h1>原作技能与正式施放逐帧对照</h1><p>从左至右为原作程序、DungeonRush 正式施法事件和三倍增益像素差分。每招使用相同镜位、种子、1/60 秒步长和同一浏览器。点击技能展开完整动画。</p>${rows.map(r=>`<details><summary>${r.id} · ${r.family}/${r.key} · RGB 平均绝对误差 ${r.mae.toFixed(3)} / 255</summary><img loading=lazy src="./${r.id}/compare.webp"><p><a href="./${r.id}/keyframe.png">关键帧</a> · <a href="./${r.id}/comparison.json">逐招指标</a></p></details>`).join('')}`);
  if(failures.length)throw Error(JSON.stringify(failures).slice(0,2600));
} finally {await browser.close();serve.close();}
