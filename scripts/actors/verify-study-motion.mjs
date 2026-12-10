// Compare production entry bundles with the same combat inputs and seed.
// DR_BEFORE_MAIN points to an unminified esbuild bundle of src/main.ts from before the change.
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {once} from 'node:events';

const out=resolve(process.env.DR_MOTION_OUT??'playtest-out/weapon-motion');
await mkdir(out,{recursive:true});
const port=Number(process.env.DR_MOTION_PORT??4379);
const server=spawn(process.execPath,['scripts/serve.mjs','dist'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit'],windowsHide:true});
let browser;
try {
  await once(server.stdout,'data');
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const classes=(process.env.DR_MOTION_CLASSES??'tank,dps,healer,paladin,rogue,mage,priest,ashbinder,snarewright,galecarver,hollowmask,hawkreeve').split(',');
  const modes=process.env.DR_MOTION_MODES?.split(',')??(process.env.DR_BEFORE_MAIN?['before','after']:['after']);
  for(const mode of modes){
    const code=mode==='before'?await readFile(process.env.DR_BEFORE_MAIN,'utf8'):
      (await build({entryPoints:['src/main.ts'],bundle:true,format:'esm',write:false})).outputFiles[0].text;
    if(!code.includes('app.boot();'))throw Error('Expected an unminified local game bundle');
    const page=await browser.newPage({viewport:{width:640,height:384}});
    const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,420));});
    const instrumented='const DUNGEONRUSH_PAGES=false, DUNGEONRUSH_REFERENCE_GALLERY=false;\n'+code.replace('app.boot();','window.motionApp=app; app.boot();');
    await page.route('**/build/main.js',route=>route.fulfill({contentType:'text/javascript',body:instrumented}));
    await page.goto(`http://127.0.0.1:${port}/`,{timeout:180000});
    await page.waitForFunction(()=>!!window.__omGame||document.querySelector('#boot')?.textContent!=='DungeonRush',null,{timeout:90000});
    if(!await page.evaluate(()=>!!window.__omGame))throw Error(await page.locator('body').innerText());
    await page.evaluate(()=>{
      const app=window.motionApp;
      app.frame=()=>{}; // advance the same session & renderer at a repeatable pace for capture
      app.profile.settings.quality='low';app.view.applySettings(app.profile.settings);
    });
    for(const key of classes){
      const dir=`${out}/${mode}-${key}`;
      await mkdir(dir,{recursive:true});
      const stage=await page.evaluate(key=>{
        const hook=window.__omGame,app=window.motionApp;
        if(app.session)hook.sendAction('hub');
        if(!hook.sendAction('startRun',{classKey:key,dungeonId:'dg.emberfall',partyMode:'solo',depth:1,seed:242,spec:0}))throw Error('Entry refused: '+key);
        const s=app.session,w=s.world,p=s.player;
        const mob=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:p.pos.x+2*Math.sin(p.yaw),z:p.pos.z+2*Math.cos(p.yaw)},.7));
        mob.brain=null;mob.hp=mob.stats.maxHp=100000;
        const undo=w.onEvent(ev=>{
          if(ev.id===p.id&&ev.type==='abilityRelease')log.releases.push({tick:w.tick,id:ev.abilityId});
          if(ev.srcId===p.id&&ev.type==='damage')log.hits.push({tick:w.tick,id:ev.abilityId});
        });
        const log={key,basic:p.loadout.basic,skill:p.loadout.heavy,releases:[],hits:[],poses:[],moved:0,flinch:0};
        let first=null,heavy=false;
        window.motionCapture=()=>{
          for(let i=0;i<5;i++){
            const tick=w.tick;
            const at={...mob.pos};
            p.intent.targetId=mob.id;p.intent.aimPoint=at;
            p.intent.aimYaw=Math.atan2(at.x-p.pos.x,at.z-p.pos.z);
            if(tick<75)p.intent.use.push(p.loadout.basic);
            if(tick>=95&&!heavy){
              p.resource=p.stats.maxResource;
              heavy=w.tryUseAbility(p,p.loadout.heavy,{targetId:mob.id,point:at,yaw:p.intent.aimYaw});
            }
            if(tick===178)w.dealDamage(mob.id,p,4,{raw:true});
            p.intent.move={x:tick>=173?.65:0,z:0};
            const events=s.step();app.view.handleEvents(events);app.hitStop.onEvents(events,s);
            app.audio.handleEvents(events,s);
          }
          app.view.render(5/60,5/60,1);
          const actor=app.view.actors.get(p.id), motion=actor.motion;
          if(!first)first={...p.pos};
          log.moved=Math.max(log.moved,Math.hypot(first.x-p.pos.x,first.z-p.pos.z));
          log.flinch=Math.max(log.flinch,actor.flinch);
          if(motion&&!log.poses.includes(motion.action))log.poses.push(motion.action);
          return document.querySelector('#game').toDataURL('image/jpeg',.89).split(',')[1];
        };
        window.motionResult=()=>{undo();return log;};
        app.view.debugPose(p.yaw+.53,.27,4.1);
        return {key,spec:p.specId};
      },key);
      for(let i=0;i<44;i++){
        const frame=await page.evaluate(()=>window.motionCapture());
        await writeFile(`${dir}/${String(i).padStart(2,'0')}.jpg`,Buffer.from(frame,'base64'));
      }
      const result=await page.evaluate(()=>window.motionResult());
      await writeFile(`${dir}/proof.json`,JSON.stringify({...stage,...result,errors},null,2));
      console.log(mode,key,result.releases.map(r=>r.id).join(','),result.flinch,result.moved,errors);
      if(!result.releases.some(r=>r.id===result.skill)||!result.moved||!result.flinch||errors.length)throw Error(`Incomplete ${mode} replay for ${key}`);
    }
    await page.close();
  }
}finally{await browser?.close();server.kill();}
