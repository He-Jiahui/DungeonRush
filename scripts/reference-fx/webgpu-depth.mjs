// Read the HDR target of the production WebGPU frame before and after an opaque occluder.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { resolve, sep } from 'node:path';

const code=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';
import {installContent} from './src/content';
import {ReferenceCasts} from './src/view/vfx/referenceCasts';
import {loadSourceSpell} from './src/view/vfx/sourceSpellRuntime';
import {ClarityGovernor} from './src/view/clarity';
import {defaultSettings} from './src/meta/profile';
installContent();
const {openNativeFrame}=await import('/hd/fx-native/frame.mjs');
const frame=await openNativeFrame(document.querySelector('canvas'));
frame.renderer.setSize(256,160);
frame.bind(.12);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(46,1.6,.1,120);
scene.background=new T.Color(0);
camera.position.set(12,8,18);camera.lookAt(0,1,3);camera.updateMatrixWorld();
const parent=new T.Group();scene.add(parent);
const layer=new ReferenceCasts(parent,()=>0,new ClarityGovernor(),camera);
const world={getEntity:id=>({id,pos:{x:0,z:0}})},settings=defaultSettings();
const wall=new T.Mesh(new T.BoxGeometry(50,42,.4),new T.MeshBasicMaterial({color:0}));
wall.quaternion.copy(camera.quaternion);wall.position.copy(camera.position).multiplyScalar(.75);
scene.add(wall);
async function pixels(blocked){
  wall.visible=blocked;
  frame.draw(scene,camera,()=>layer.drawNative(frame,camera));
  const data=await frame.renderer.readRenderTargetPixelsAsync(frame.world,0,0,256,160);
  let count=0;
  for(let i=0;i<data.length;i+=4)if(data[i]||data[i+1]||data[i+2])count++;
  return count;
}
window.check=async(id,family,key)=>{
  layer.reset();
  await layer.prepareLoadout([id],undefined,frame);
  await loadSourceSpell(family,key);
  layer.handle({type:'abilityRelease',id:1,castId:17,abilityId:id,pos:{x:0,z:0},aimPoint:{x:0,z:0},yaw:0,feel:'large'},world,1,settings);
  await new Promise(done=>setTimeout(done,0));
  let visible=0;
  for(let i=0;i<18;i++){layer.update(1/60,world,settings);if(i%3===2 && (visible=await pixels(false))>12)break;}
  const blocked=await pixels(true);
  return {id,visible,blocked};
};`},external:['/hd/*'],bundle:true,format:'esm',write:false})).outputFiles[0].contents;

const root=resolve('public');
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<link rel="icon" href="data:,"><canvas></canvas><script type="module" src="/probe.js"></script>');
  if(path==='/probe.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(code);
  const file=resolve(root,'.'+path);
  if(!file.startsWith(root+sep))return res.writeHead(403).end();
  try {
    const body=await readFile(file);
    res.writeHead(200,{'content-type':file.endsWith('.mjs')?'text/javascript':'application/octet-stream'}).end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist']});
  const page=await browser.newPage(), errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500));}});
  await page.addInitScript(()=>{
    window.graphics=[];
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type!=='2d')window.graphics.push(type);
      return original.call(this,type,...args);
    };
  });
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  await page.waitForFunction(()=>window.check);
  for(const test of [['tank.br.mill','shots','djinn'],['mage.ss.well','shots2','horizon']]){
    const result=await page.evaluate(args=>window.check(...args),test);
    console.log(result);
    assert.ok(result.visible>0);
    assert.equal(result.blocked,0);
  }
  assert.deepEqual(await page.evaluate(()=>window.graphics),['webgpu']);
  assert.deepEqual(errors,[]);
} finally {await browser?.close();server.closeAllConnections();server.close();}
