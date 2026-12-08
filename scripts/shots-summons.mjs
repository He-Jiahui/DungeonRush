import { serveViewArt } from './view-art-files.mjs';
// Real class casts and replicated Leash HUD in the view gallery, Emberfall Foundry at Seal 1.
import {build} from 'esbuild';
import {chromium} from 'playwright-core';
import {createServer} from 'node:http';
import {mkdir,writeFile} from 'node:fs/promises';
import {once} from 'node:events';
export async function summonShots(out){
 await mkdir(out,{recursive:true});
 const {outputFiles}=await build({stdin:{contents:`import './src/view/dev/harness'; import {PlayerHud} from './src/ui/hud/frames';import {CSS_TEXT} from './src/ui/styles';import {getAbility} from './src/core/registry';import {meta} from './src/meta'; import {Input} from './src/input'; import {PlayerControl} from './src/game/playerControl';window.input=new Input();window.playerControls=new PlayerControl();
 const style=document.createElement('style');style.textContent=CSS_TEXT;document.head.append(style);const root=document.createElement('div');root.className='dr';document.body.append(root);const hud=new PlayerHud({app:{meta,input:window.input}});const bottom=document.createElement('div');bottom.className='dr-hud-bottom';root.append(bottom);bottom.append(hud.el);window.shotAbility=getAbility;window.showFrame=session=>{hud.bind(session);hud.update(0,session)};`,resolveDir:process.cwd()},write:false,bundle:true,format:'esm',target:'es2022'});
 const server=createServer((req,res)=>{if(serveViewArt(req,res))return;if(req.url==='/app.js'){res.setHeader('Content-Type','text/javascript');res.end(outputFiles[0].contents);}else if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><meta charset=utf-8><link rel=icon href=data:,><body><script type=module src=app.js></script>');}else{res.statusCode=404;res.end();}}); server.listen(0,'127.0.0.1');await once(server,'listening');
 const browser=await chromium.launch({channel:'chrome',args:['--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
 try{const page=await browser.newPage({viewport:{width:1100,height:700}});const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.error(e)});page.on('console',m=>{if(m.type()==='error')console.error(m.text())});await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.showFrame);
 const records={};for(const shot of ['H1-unbound','V1-hound-heel','hound-moving','V2-hound-prey','V3-gnawling','V4-hop','V5-sic-emberling','feed-emberling','V6-swarm','V7-warden','V8-repost','V9-hawk-glove','V9-hawk-stoop','H2-fed','H3-ending','H4-mews']){
  records[shot]=await page.evaluate(shot=>{
   const h=window.__viewHarness,hawk=/hawk|mews/.test(shot),cl=hawk?'hawkreeve':'ashbinder',enemy='mob.ember.crusher';
   const idle=/unbound|heel|moving|glove|ending|feed-emberling|warden/.test(shot),ids=h.gallery({classes:[cl],enemies:idle?[]:shot==='V4-hop'?[enemy,'mob.ember.thrall']:[enemy],enemyDist:4,dungeonId:'dg.emberfall',depth:1,quality:'medium'});
   const p=h.entity(ids[cl]),s=h.session,w=s.world,y=p.yaw,foe=ids[enemy];const equip=(slot,id)=>{p.loadout[slot]=id;if(!p.abilities.some(a=>a.def.id===id))p.abilities.push({def:window.shotAbility(id),charges:1,cooldownLeft:0,lockout:0})};
   const cast=(id,targetId=foe,seconds=.7)=>{if(!h.fire(p.id,id,{targetId,seconds}))throw Error('refused '+id+' for '+shot)};
   if(shot.includes('hound')||shot==='H2-fed'){cast('ash.fl.hound');if(shot==='hound-moving'){p.intent.move={x:Math.sin(y),z:Math.cos(y)};p.intent.aimYaw=y;h.advance(.45)}if(shot==='V2-hound-prey'){equip('a2','ash.fl.sic');cast('ash.fl.sic')}}
   if(shot==='V3-gnawling'||shot==='V4-hop'||shot==='H2-fed')cast('ash.gnawling');
   if(shot==='V4-hop'){const next=h.entity(ids['mob.ember.thrall']);next.inCombat=true;w.kill(h.entity(foe),p.id);h.advance(.4);if(w.zones.find(z=>z.def.bound?.fiend==='gnawling').followId!==next.id)throw Error('no hop')}
   if(shot==='V5-sic-emberling'){equip('a2','ash.fl.sic');cast('ash.fl.sic')}
   if(shot==='H2-fed'||shot==='feed-emberling'){equip('a3','ash.fl.feed');cast('ash.fl.feed')}
   if(shot==='V6-swarm'){equip('a3','ash.fl.swarm');cast('ash.fl.swarm')}
   if(shot==='V7-warden'){equip('a3','ash.fl.warden');cast('ash.fl.warden')}
   if(shot==='V8-repost'){cast('ash.ult',foe,1.1);equip('a2','ash.fl.sic');const e=h.entity(foe);w.teleport(e,w.nearestWalkable({x:e.pos.x+8,z:e.pos.z},e.radius));cast('ash.fl.sic',foe,.25)}
   if(shot==='V9-hawk-stoop')cast('hawk.sl.stoop');if(shot==='H4-mews'){cast('hawk.sl.stoop');cast('hawk.sl.ult')}
   if(shot==='H3-ending'){equip('a3','ash.fl.warden');cast('ash.fl.warden',undefined,5.6)}
   h.camera(y+(idle?2.85:1.12),idle?.32:.48,shot==='V8-repost'?13:idle?5:7.5,24);window.showFrame(s);
   return {depth:s.options.depth,owner:{id:p.id,pos:{...p.pos}},tiles:[...document.querySelectorAll('.dr-fiend')].map(t=>({name:t.getAttribute('aria-label'),style:t.className,count:t.querySelector('sup').textContent})),zones:w.zones.filter(z=>z.def.bound).map(z=>({kind:z.def.bound.fiend,pos:z.shape.pos,host:z.followId,distance:Math.hypot(p.pos.x-z.shape.pos.x,p.pos.z-z.shape.pos.z),time:z.timeLeft,delay:z.delayLeft}))};
  },shot);await page.screenshot({path:`${out}/${shot}.png`});console.log(shot,JSON.stringify(records[shot]));await writeFile(out+'/positions.json',JSON.stringify(records,null,2)+'\n');}
 const keyTarget=await page.evaluate(()=>{
   const h=window.__viewHarness;h.gallery({classes:['ashbinder'],enemies:[],depth:1,dungeonId:'dg.emberfall'});
   const p=h.session.player,w=h.session.world,f=w.spawnEnemy('mob.ember.thrall',{x:p.pos.x,z:p.pos.z+7},{inCombat:true});
   const canvas=document.querySelector('canvas');window.input.attach(canvas);addEventListener('keydown',()=>canvas.requestPointerLock(),{once:true});
   window.stepKeys=n=>{for(let i=0;i<n;i++){const ctl=window.input.consume(),pc=window.playerControls;pc.frame(h.session,ctl,{yaw:0,point:{x:p.pos.x,z:p.pos.z+7}});pc.beforeTick(h.session);h.session.step();pc.afterTick(h.session);}
     return {alive:p.alive,enemyAlive:f.alive,enemyHp:f.hp,bindings:w.zones.filter(z=>z.ownerId===p.id).map(z=>z.def.bound?.fiend)};};return f.id;});
 await page.keyboard.press('Enter');await page.waitForFunction(()=>!!document.pointerLockElement);let result;
 for(let cycle=0;cycle<12;cycle++){for(const key of ['Tab','x','q','e','r','f']){await page.keyboard.press(key);result=await page.evaluate(()=>window.stepKeys(40));if(!result.enemyAlive||!result.alive)break;}if(!result.enemyAlive||!result.alive)break;}
 console.log('F4.5 keyboard-only',keyTarget,result);if(!result.alive||result.enemyAlive)throw Error('Keyboard pull not cleared');
 if(errors.length)throw Error(errors.join('\n'));
 }finally{await browser.close();server.close()}
}
