import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

const stages=[
  ['night-watch','SoldierThirdPersonThreeJS',['月下营地','落叶巡径','月影岗哨']],
  ['rune-court','HandCastAbilityThreeJS',['石庭入口','符文靶列','封印祭台']],
  ['bending-yard','AvatarCastingAbilitiesThreeJS',['试炼起点','元素训练场','驭术终试']],
  ['ritual-circle','VFXPlayground2Gen2ThreeJS',['烛道入口','符阵圆心','祭仪之门']],
];
const three=resolve(process.argv[2]||'.cache/stage-r185/node_modules/three');
if(JSON.parse(await readFile(`${three}/package.json`)).version!=='0.185.1')throw Error('Combat stages require three@0.185.1');
const out='public/scenes', files=new Set(), nav={};
await mkdir('assets/combat-stages',{recursive:true});
for(const [id,project,names] of stages) {
  const src=resolve('references',project,'src'), soldier=id==='night-watch',ritual=id==='ritual-circle',root=`${src}/../public`;
  const assets={};
  async function pack(dir){
    for(const entry of await readdir(`${root}/${dir}`,{withFileTypes:true})){
      const path=`${dir}/${entry.name}`;
      if(entry.isDirectory()){await pack(path);continue;}
      if(!/\.(hdr|png|jpg|webp)$/.test(path))continue;
      const bytes=await readFile(`${root}/${path}`),hash=createHash('sha256').update(bytes).digest('hex');
      const name=`source-${hash.slice(0,16)}${extname(path)}`;
      assets[`./${path}`]=name;
      if(!files.has(name)){await writeFile(`${out}/${name}`,bytes);files.add(name);}
    }
  }
  await pack('hdri');if(id!=='bending-yard')await pack('textures');
  const game=await readFile(`${src}/core/App.js`,'utf8');
  const first=game.indexOf('this.environment = new Environment',ritual?game.indexOf('_buildScene() {'):0);
  const last=game.indexOf(soldier?'this.character = new':'/* ---- shared VFX services',first);
  const section=game.slice(first,last);
  const imports=game.split(/\r?\n/).filter(l=>l.startsWith('import ')&&
    /(?:\/world\/|\/Renderer\.js|\/FrameUniforms\.js|\/AssetLoader\.js|\/PostProcessing\.js|\/ScreenFlash\.js|\/DummyField\.js|\/settings\.js)/.test(l)).map(l=>l.replaceAll("from '../","from './").replace("from './Renderer.js'","from './core/Renderer.js'").replace("from './FrameUniforms.js'","from './core/FrameUniforms.js'")).join('\n');
  const content=`${imports}
import {Group,PerspectiveCamera, Vector3, Color, ShaderChunk} from 'three';
const paths=${JSON.stringify(assets)};
export async function createCombatStage(canvas,hostChunks={}){
  // Shared actors may use Quarks includes registered in the host revision. The native
  // stock chunks remain those of the donor's original renderer.
  for(const [name,chunk] of Object.entries(hostChunks))if(!(name in ShaderChunk))ShaderChunk[name]=chunk;
  const stage={renderer:new Renderer(canvas),camera:new PerspectiveCamera(55,1,.1,2500)};
  await stage.renderer.init?.();
  (function(){${section}}).call(stage);
  const {renderer,camera,environment,ground,scene}=stage;
  const files=new AssetLoader();
  const assets={loadTexture:key=>files.loadTexture(new URL(paths[key],import.meta.url).href)};
  const hdr=await files.loadHDR(new URL(paths['./hdri/spruit_sunrise.hdr'],import.meta.url).href);
  await environment.loadEnvironment(hdr);
  if(frame.uEnvMap)frame.uEnvMap.value=environment.equirect;
  await ground.loadTextures?.(assets);
  ${soldier?'await stage.moon.load(assets);await stage.leaves.load(assets,renderer);':''}
  const layer=new Group(),focus=new Vector3(),still=new Vector3(),flash={color:new Color(1,1,1),strength:0};
  scene.add(layer);
  const post=new PostProcessing(renderer,scene,camera);
  return {layer,camera,occluders:${ritual?'[ground.group,stage.candles.group,stage.dummies.group]':'[]'},resize(w,h){renderer.gl.setSize(w,h,false);post.setSize(w,h,renderer.gl.getPixelRatio());},
    render(dt,time,position){focus.copy(position);frame.uTime.value=time;frame.uDelta.value=dt;
      if(frame.uCameraNear)frame.uCameraNear.value=camera.near;if(frame.uCameraFar)frame.uCameraFar.value=camera.far;
      renderer.syncSettings?.();
      ${soldier?'stage.terrain.update();stage.atmosphere.update();stage.sky.discEnabled=!stage.moon.active;stage.sky.update(time);stage.moon.update();':''}
      environment.setFocus?.(focus.x,focus.z,focus.y);environment.update();ground.update(time,focus.x,focus.z);
      ${soldier?'stage.groundFog.update(time,focus);stage.leaves.update(dt,time,focus,still);':'stage.dust.update(time,focus);'}
      ${ritual?'environment.updateSky(time);stage.runes.update(time);stage.candles.update(time);environment.sun.shadow.needsUpdate=true;stage.reflection.render(scene,camera,[ground.mesh,stage.contactShadows.group]);':''}
      renderer.gl.shadowMap.needsUpdate=true;post.sync(time,${soldier?'settings.post':'flash'});post.render();},
    dispose(){layer.clear();for(const object of [post,stage.groundFog,stage.leaves,stage.moon,stage.sky,stage.contactShadows,stage.dust,ground,environment,files,renderer])object?.dispose?.();}};
}
`;
  const moduleName=`stage-${id}.mjs`;
  await build({stdin:{contents:content,resolveDir:src},bundle:true,format:'esm',target:'es2022',minify:true,
    alias:{three,'three/addons':`${three}/examples/jsm`,'three/tsl':`${three}/build/three.tsl.js`,'three/webgpu':`${three}/build/three.webgpu.js`},
    plugins:[{name:'accept-earlier-object-matrices',setup(b){
      b.onLoad({filter:/three\.(?:module|webgpu|core)\.js$/},async({path})=>({
        loader:'js',contents:(await readFile(path,'utf8')).replaceAll('.matrixWorld.determinantAffine()', '.matrixWorld.determinant()'),
      }));
    }}],outfile:`${out}/${moduleName}`});
  files.add(moduleName);
  let heightAt=()=>0;
  if(soldier){
    const code=(await build({entryPoints:[`${src}/world/Terrain.js`],alias:{three},bundle:true,format:'esm',write:false})).outputFiles[0].contents;
    const {Terrain}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
    const field=new Terrain();field.update();heightAt=(x,z)=>field.heightAt(x,z);
  }
  const cols=82,rows=82, floor=new Int16Array(cols*rows).fill(-32768);
  for(let r=1;r<rows-1;r++)for(let c=1;c<cols-1;c++)floor[r*cols+c]=Math.round(100*heightAt(c-40.5,r-40.5));
  nav[id]={cols,rows,origin:[-41,-41],spawn:{x:41.5,z:64.5},goal:{x:43.5,z:38.5},exit:{x:30.5,z:17.5},env:id,names,yaw:Math.PI,floor:deflateSync(new Uint8Array(floor.buffer)).toString('base64')};
}
await writeFile('assets/combat-stages/files.json',JSON.stringify([...files].sort().map(f=>`scenes/${f}`),null,2)+'\n');
await writeFile('assets/combat-stages/navigation.json',JSON.stringify(nav)+'\n');
