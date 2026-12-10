// Recover the original page's terrain, survey, shaders, sunlight and grass animation.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const page=readFileSync('references/stonehenge-solstice/index.html');
const hash=createHash('sha256').update(page).digest('hex');
if(hash!=='a3d108753935a6fad03c9845d038a9d9f75ab5cd9405c06056132ba954ff31cf') throw Error(`Unrecognized Stonehenge source ${hash}`);
const module=page.toString('utf8').replaceAll('\r\n','\n').split('<script type="module">')[1].split('</script>')[0];
const between=(a,b)=>{
  const first=module.indexOf(a), last=module.indexOf(b,first);
  if(first<0 || last<=first) throw Error(`Missing source boundaries ${a}, ${b}`);
  return module.slice(first,last);
};
const out='assets/stonehenge';
mkdirSync(out,{recursive:true});
const provenance=`// Generated from stonehenge-solstice/index.html sha256 ${hash}.\n`;
const terrain=between('const DEG =','// ───────────────────────────── renderer');
const scene=between('renderer.outputColorSpace','// ───────────────────────────── custom orbit');
const adapted=scene.replace("document.querySelectorAll('[data-state]').forEach(b => b.classList.toggle('on', b.dataset.state === state));",'')
  .replace(/  els\('az'\)\.value = sun\.az;[\s\S]*?(?=\n}\nfunction setSunAz)/,'')
  .replace('renderer.setPixelRatio(pixelRatio);','')
  .replace('let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);','')
  .replace(/function bakeNoise\(\) \{([\s\S]*?)(  const mk = data => \{[^\n]+\n)/,
    (_,body,mk)=>`function bakeNoise() {\n${mk.replace('data, N, N,','data, 512, 512,')}  if (baked) return [mk(baked.noise), mk(baked.normal)];${body}`)
  .replace('const d = new Uint16Array(HT_N * HT_N);','const d = baked?.height ?? new Uint16Array(HT_N * HT_N);')
  .replace('for (let j = 0; j < HT_N;','if (!baked) for (let j = 0; j < HT_N;')
  .replace('bakeSplat(footprints[state]);',`if (baked && state === 'today') { splatData.set(baked.splat); splatTex.needsUpdate = true; }
  else bakeSplat(footprints[state]);`);
writeFileSync(`${out}/scene.js`,provenance+`export function buildMonument(THREE,renderer,baked) {\n${terrain}\n${adapted}
setMonument('today'); sun.az=90; setSunEl(.8);
return {scene,camera,hemi,sunLight,setSunAz,setSunEl,draw(dt){
  U.uTime.value+=Math.min(.1,dt); sky.position.copy(camera.position);
  if(crowd.visible){ updateWalkers(dt); shadowDirty=true; }
  updateGrass();
  if(shadowDirty){ renderer.shadowMap.needsUpdate=true; shadowDirty=false; }
  renderer.render(scene,camera);
},dispose(){
  const geometries=new Set(),materials=new Set(),textures=new Set();
  for(const entry of Object.values(U)) if(entry.value?.isTexture)textures.add(entry.value);
  scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);
    for(const mat of Array.isArray(o.material)?o.material:[o.material,o.customDepthMaterial]) if(mat)materials.add(mat);});
  for(const mat of materials)for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);
  for(const group of [textures,materials,geometries])for(const item of group)item.dispose();
  sunLight.shadow.dispose();scene.clear();
}};}\n`);
const terrainURL='data:text/javascript;base64,'+Buffer.from(terrain+'\nexport {terrainH,fromAxis};').toString('base64');
const {terrainH,fromAxis}=await import(terrainURL);
const survey=JSON.parse(readFileSync('src/run/dungeons/solstice-survey.json','utf8'));
const cols=210,rows=210,origin=[-105,-105];
const floor=new Int16Array(cols*rows).fill(-32768);
for(let i=0;i<floor.length;i++){
  const x=i%cols+.5+origin[0],z=Math.floor(i/cols)+.5+origin[1];
  if(Math.hypot(x,z)>101)continue;
  if(survey.feet.some(([sx,sz,yaw,hx,hz])=>{
    const cos=Math.cos(yaw),sin=Math.sin(yaw),dx=x-sx,dz=z-sz;
    return Math.abs(cos*dx-sin*dz)<=hx+.4 && Math.abs(sin*dx+cos*dz)<=hz+.4;
  })) continue;
  floor[i]=Math.round(terrainH(x,z)*100);
}
function site(u,v) {
  const [x,z]=fromAxis(u,v);
  return {x:Math.floor(x-origin[0])+.5,z:Math.floor(z-origin[1])+.5};
}
const spawn=site(92,0),goal=site(73,-3),exit=site(0,5);
const steep=new Set();
for(let i=0;i<floor.length;i++) for(const n of [i+1,i+cols]) {
  if(n>=floor.length || floor[i]===-32768 || floor[n]===-32768) continue;
  if(Math.abs(floor[i]-floor[n])>50) steep.add(floor[i]>floor[n]?i:n);
}
for(const i of steep)floor[i]=-32768;
const reached=new Uint8Array(cols*rows),queue=[Math.floor(spawn.z)*cols+Math.floor(spawn.x)];
reached[queue[0]]=1;
for(let i=0;i<queue.length;i++)for(const n of [queue[i]-cols,queue[i]+cols,queue[i]-1,queue[i]+1]) {
  if(n<0 || n>=floor.length || floor[n]===-32768 || reached[n]) continue;
  reached[n]=1;queue.push(n);
}
for(let i=0;i<floor.length;i++)if(!reached[i])floor[i]=-32768;
for(const site of [goal,exit]){
  let score=Infinity, best;
  for(const i of queue){
    const x=i%cols+.5,z=Math.floor(i/cols)+.5,dist=(x-site.x)**2+(z-site.z)**2;
    if(dist>=score)continue;
    let clear=true;
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if(!reached[i+a+b*cols])clear=false;
    if(clear){score=dist;best={x,z};}
  }
  if(!best)throw Error('No clear approach to the surveyed landmark');
  Object.assign(site,best);
}
const nav={origin,cols,rows,spawn,goal,exit,yaw:-49.9*Math.PI/180,env:'stonehenge',names:['巨石大道','踵石','石圈祭坛'],
  floor:deflateSync(new Uint8Array(floor.buffer)).toString('base64')};
writeFileSync(`${out}/navigation.json`,JSON.stringify(nav)+'\n');
