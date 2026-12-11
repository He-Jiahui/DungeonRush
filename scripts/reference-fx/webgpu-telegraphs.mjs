// Compare the original and native HDR footprints using the same DecalPool slot and resolved shapes.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const probe=(await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three';
import {DecalPool,DS} from './src/view/decals';
import {lanternAtlasMaterial} from './src/view/scenes/lantern';
import {GlyphLayer} from './src/view/billboards';
import {ContactLayer} from './src/view/vfx/contactLayer';
import {objectiveMaterial} from './src/view/vfx/objectiveMaterial';
import {SignatureLayer,playerSignature} from './src/view/signatureLayer';
import {signatureGeometry} from './src/view/signatureAtlas';
import {installContent} from './src/content';
import {BurstSystem} from './src/view/vfx/upstream/linear-extended/effects/BurstSphere.js';
import {DecalSystem} from './src/view/vfx/upstream/linear-extended/effects/GroundDecals.js';
import {frame as clock} from './src/view/vfx/upstream/linear-extended/core/FrameUniforms.js';
const native=location.search==='?native',width=160,height=128;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,width/height,.1,60);
camera.position.set(0,8,6);camera.lookAt(0,0,0);camera.updateMatrixWorld();
scene.background=new T.Color(0);
const canvas=document.querySelector('canvas');
const frame=native?await (await import('/hd/fx-native/frame.mjs')).openNativeFrame(canvas):null;
const renderer=frame?.renderer??new T.WebGLRenderer({canvas,antialias:false});
renderer.setSize(width,height);frame?.bind(0);
const target=frame?.world??new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,samples:0});
const time={value:.42},pool=new DecalPool(scene,1,time);
const center={x:.35,z:-.6};
const shapes={
  circle:{kind:'circle',pos:center,yaw:.37,radius:2.5},
  ring:{kind:'ring',pos:center,yaw:.37,inner:1.1,outer:2.6},
  cone:{kind:'cone',pos:center,yaw:.47,range:3.8,arcDeg:72},
  line:{kind:'line',pos:center,yaw:-.73,length:3.6,width:1.4},
};
const wall=new T.Mesh(new T.BoxGeometry(20,.35,20),new T.MeshBasicMaterial({color:0}));
wall.position.y=.55;scene.add(wall);
pool.setMasks([{shape:shapes.circle,priority:0}]);
await frame?.prepare(scene,camera,pool.shaderSamples());
window.warmPipelines=window.decalPipelines;
const extra=new T.Group(),glyph=new GlyphLayer(1),contact=new ContactLayer(extra);
installContent();
const station=new T.Mesh(new T.CircleGeometry(2,48),objectiveMaterial());
station.rotation.x=-Math.PI/2;
const ribbon=new SignatureLayer(extra,time,pool.maskUniforms).shaderSample;
ribbon.geometry=signatureGeometry(playerSignature('tank.br.mill'),true,'whole');
ribbon.material.uniforms.uBody.value.setRGB(.4,.6,.7);
ribbon.material.uniforms.uTint.value.setRGB(.9,.6,.3);
ribbon.material.uniforms.uTrim.value.setRGB(.5,.8,.6);
extra.add(station);
extra.add(glyph.mesh);
const bursts=new BurstSystem(extra),residue=new DecalSystem(extra);
scene.add(extra);extra.visible=false;
camera.layers.enable(1);
const depth=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);depth.needsUpdate=true;
clock.uSceneDepth.value=depth;clock.uResolution.value.set(width,height);clock.uCameraNear.value=camera.near;clock.uCameraFar.value=camera.far;
clock.uTime.value=.42;
const atlas=await new T.TextureLoader().loadAsync('/scenes/contact-accents.webp');
atlas.colorSpace=T.SRGBColorSpace;atlas.generateMipmaps=false;atlas.minFilter=T.LinearFilter;
contact.mesh.material.uniforms.atlas.value=atlas;
window.accent=async kind=>{
  pool.begin();pool.end();wall.visible=false;extra.visible=true;
  glyph.begin();contact.reset();bursts.clear();residue.clear();
  station.visible=kind==='station';ribbon.visible=kind==='signature';
  const at=new T.Vector3();Math.random=()=>.327;
  if(kind==='glyph')glyph.add(0,0,0,2.4,3,new T.Color(.3,.68,.9),.91,.23);
  if(kind==='contact'){contact.spawn('spark',0,0,0,6,.45,1,1);contact.update(.03);contact.update(.01);}
  if(kind==='burst'){bursts.spawn(4,at,{radius:1.5,endRadius:2.2,life:1});bursts.update(.25);}
  if(kind==='residue'){residue.spawn(7,at,{radius:2.4,life:1});residue.update(.3);}
  glyph.end();
  return read();
};
window.capture=async({kind,progress,blocked,style,masked=true,additive=false})=>{
  extra.visible=false;
  wall.visible=blocked;pool.begin();
  pool.setMasks(masked?[{shape:shapes.circle,priority:0}]:[]);
  pool.next().look(DS[style],new T.Color(.61,.13,.04),new T.Color(1.,.85,.47),progress,.95,
    {verb:'avoid',urgent:true,fill:1,additive}).resolved(shapes[kind]);
  pool.end();
  return read();
};
const atlasBytes=new Uint8Array(8*8*4);
for(let i=0;i<64;i++)atlasBytes.set([16+(i%8)*30,16+Math.floor(i/8)*30,160,255],4*i);
const townMap=new T.DataTexture(atlasBytes,8,8);
townMap.needsUpdate=true;
const townMat=lanternAtlasMaterial(townMap),townGeo=new T.PlaneGeometry(2,2);
const vertexCount=townGeo.attributes.position.count;
townGeo.setAttribute('aLayer',new T.Float32BufferAttribute(new Float32Array(vertexCount),1));
townGeo.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:vertexCount},()=>[1,.5,1,.5]).flat(),4));
for(let i=0;i<vertexCount;i++)townGeo.attributes.uv.setXY(i,2.5,-1.5);
const townScene=new T.Scene(),townCamera=new T.OrthographicCamera(-1,1,1,-1,.1,10);
townCamera.position.z=2;townCamera.updateMatrixWorld();townScene.background=new T.Color(0);
townScene.add(new T.Mesh(townGeo,townMat));
window.townSample=async(layer,tint)=>{
  townGeo.attributes.aLayer.array.fill(layer);townGeo.attributes.aLayer.needsUpdate=true;
  townMat.color.setScalar(tint);townMat.transparent=true;
  const pixels=atob(await read(townScene,townCamera));
  const middle=(Math.floor(height/2)*width+Math.floor(width/2))*3;
  return [...pixels.slice(middle,middle+3)].map(c=>c.charCodeAt(0));
};
async function read(drawScene=scene,lens=camera){
  let pixels;
  if(frame){
    frame.draw(drawScene,lens,()=>{});
    pixels=await renderer.readRenderTargetPixelsAsync(target,0,0,width,height);
  }else{
    renderer.setRenderTarget(target);renderer.render(drawScene,lens);
    pixels=new Uint16Array(width*height*4);
    renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
  }
  const rgb=new Uint8Array(width*height*3);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)for(let c=0;c<3;c++){
    const raw=pixels[((native?y:height-1-y)*width+x)*4+c];
    rgb[(y*width+x)*3+c]=Math.min(255,Math.round(255*T.DataUtils.fromHalfFloat(raw)));
  }
  return btoa(String.fromCharCode(...rgb));
}`},external:['/hd/*'],bundle:true,format:'esm',write:false})).outputFiles[0].contents;
const root=resolve('public');
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end('<link rel="icon" href="data:,"><canvas></canvas><script type=module src="/probe.js"></script>');
  if(path==='/probe.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(probe);
  const file=resolve(root,'.'+path);
  if(!file.startsWith(root+sep))return res.writeHead(403).end();
  try {
    const body=await readFile(file);
    res.writeHead(200,{'content-type':file.endsWith('.webp')?'image/webp':'text/javascript'}).end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
let browser;
try {
  browser=await chromium.launch({channel:'msedge',args:['--ignore-gpu-blocklist']});
  const pages=[],errors=[];
  for (const backend of ['gl','native']){
    const page=await browser.newPage();
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,500));}});
    await page.addInitScript(()=>{
      window.contexts=[];
      window.decalPipelines=0;
      for(const method of ['createRenderPipeline','createRenderPipelineAsync']){
        const create=GPUDevice.prototype[method];
        GPUDevice.prototype[method]=function(descriptor){
          if(descriptor.label?.includes('Dungeon decal'))window.decalPipelines++;
          return create.call(this,descriptor);
        };
      }
      const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(name,...args){
        if(name!=='2d')window.contexts.push(name);
        return get.call(this,name,...args);
      };
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/?${backend}`);
    await page.waitForFunction(()=>window.capture);
    pages.push(page);
  }
  for(const kind of ['circle','ring','cone','line']){
    let previous;
    for(const [progress,blocked,style] of [[.2,false,'teleHostile'],[.8,false,'teleHostile'],[.8,false,'placement'],[.8,true,'teleHostile']]){
      const samples=[];
      for(const page of pages)samples.push(Buffer.from(await page.evaluate(args=>window.capture(args),{kind,progress,blocked,style}),'base64'));
      const [old,current]=samples;
      let union=0,intersection=0,difference=0,changed=0,inkMin=0,inkMax=0;
      for(let i=0;i<old.length;i+=3){
        const oldInk=Math.max(old[i],old[i+1],old[i+2]),newInk=Math.max(current[i],current[i+1],current[i+2]);
        const a=oldInk>2,b=newInk>2;
        if(a||b)union++;
        if(a&&b)intersection++;
        inkMin+=Math.min(oldInk,newInk);
        inkMax+=Math.max(oldInk,newInk);
        for(let c=0;c<3;c++)difference+=Math.abs(old[i+c]-current[i+c]);
        if(previous && Math.abs(previous[i]-current[i])>3)changed++;
      }
      const overlap=union?intersection/union:1;
      const mean=union?difference/(3*union):0;
      const inkOverlap=inkMax?inkMin/inkMax:1;
      console.log({kind,progress,blocked,style,union,overlap,inkOverlap,mean});
      if(blocked)assert.equal(union,0);
      else {
        // Masked placement ink reaches the quantization floor; compare its
        // visible intensity as well as the binary footprint of hostile warnings.
        assert.ok(union>10 && inkOverlap>.97 && mean<3);
        if(style==='teleHostile')assert.ok(overlap>.97);
      }
      if(progress===.8 && style==='teleHostile' && !blocked)assert.ok(changed>10);
      previous=current;
    }
  }
  assert.deepEqual(await pages[1].evaluate(()=>window.contexts),['webgpu']);
  for(const [layer,tint] of [[0,1],[27,1],[49,.31],[63,1]]){
    const expected=[(16+layer%8*30)*.5,(16+Math.floor(layer/8)*30)*.25,80].map(v=>v*tint);
    const samples=await Promise.all(pages.map(page=>page.evaluate(([l,t])=>window.townSample(l,t),[layer,tint])));
    for(const rgb of samples)assert.ok(rgb.every((v,i)=>Math.abs(v-expected[i])<2),
      'Town atlas '+JSON.stringify({layer,tint,expected,rgb}));
  }
  for (const masked of [false,true]) for (const additive of [false,true]) {
    await pages[1].evaluate(args=>window.capture(args),
      {kind:'circle',progress:.8,blocked:false,style:'placement',masked,additive});
  }
  const pipelines=await pages[1].evaluate(()=>({warm:window.warmPipelines,final:window.decalPipelines}));
  console.log({pipelines});
  assert.ok(pipelines.warm>=4 && pipelines.warm===pipelines.final);
  for(const kind of ['glyph','contact','burst','residue','station','signature']){
    const [a,b]=await Promise.all(pages.map(async page=>Buffer.from(await page.evaluate(k=>window.accent(k),kind),'base64')));
    let energy=0,delta=0;
    for(let i=0;i<a.length;i++){energy+=a[i];delta+=Math.abs(a[i]-b[i]);}
    console.log({kind,energy,relativeError:delta/energy});
    assert.ok(energy>100 && delta/energy<.04,kind);
  }
  assert.deepEqual(errors,[]);
} finally {await browser?.close();server.closeAllConnections();server.close();}
