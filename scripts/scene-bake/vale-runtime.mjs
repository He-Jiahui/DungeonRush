import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { deflateSync } from 'node:zlib';
import { build } from 'esbuild';

const project=resolve('references/unsung-vale'),three=resolve(process.argv[2]||'.cache/upstream-vale/node_modules/three');
const main=await readFile(`${project}/src/main.js`);
if(createHash('sha256').update(main).digest('hex')!=='a0a3f2063e676b3c12aba86710c3a675e1da48ce3f914e561ea50bde5c9a970c') throw Error('Unrecognized Unsung Vale revision');
if(JSON.parse(await readFile(`${three}/package.json`)).version!=='0.187.0')throw Error('Unsung Vale requires three@0.187.0');
const page=main.toString('utf8').replaceAll('\r\n','\n');
const source=page.slice(page.indexOf('const pipe = new Pipeline'),page.indexOf('await stage(0.82'))
  .replace(/^window\.__\w+ = .+;\n/gm,'').replace(/^await stage\(.+\);\n/gm,'');
const imports=page.split('\n').filter(l=>l.startsWith('import ') && !/\/(?:game\/(?:game|story)|ui\/|audio\/|anim\/|cine\/)|Governor/.test(l)).join('\n');
const markers=page.match(/pipe.onBeforeScene.push\(.+?\); \}\);/)[0];
const contents=`${imports}
export async function createVale(canvas,combatChunks={}){
for(const [key,text] of Object.entries(combatChunks))if(!(key in THREE.ShaderChunk))THREE.ShaderChunk[key]=text;
const params=new URLSearchParams();${source}
applySettings(settings,{pipe,game:{rig:{},input:{}},cover,gloss});
${markers}
const layer=new THREE.Group();pipe.scene.add(layer);
const sun=new THREE.DirectionalLight(0xffddab,2.4);sun.position.set(70,100,60);pipe.scene.add(sun,new THREE.HemisphereLight(0xe4edff,0x686743,1.4));
return {layer, camera:pipe.camera, resize(w,h){pipe.setSize(w,h)},render(dt){lattice.update(dt);pipe.render(dt);},
dispose(){layer.clear();const resources=new Set();
for(const s of [pipe.scene,pipe.sceneT])s.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){resources.add(m);for(const u of Object.values(m.uniforms??{}))if(u.value?.isTexture)resources.add(u.value)}});
for(const k of Object.values(pipe))if(k?.isWebGLRenderTarget)resources.add(k);
for(const r of resources)r.dispose();pipe.renderer.dispose();}};}
`;
await build({stdin:{contents,resolveDir:`${project}/src`},bundle:true,format:'esm',minify:true,target:'es2022',
  alias:{three},outfile:'public/scenes/unsung-vale.mjs',
  plugins:[{name:'local-vale-height-data',setup(b){
    // Combat batches and billboards retain their r180 object layout when the Vale r187 renderer visits them.
    b.onLoad({filter:/[/\\]build[/\\]three\.module\.js$/},async({path})=>({loader:'js',contents:(await readFile(path,'utf8'))
      .replaceAll('object.matrixWorld.determinantAffine()', '(object.matrixWorld.determinantAffine?.() ?? object.matrixWorld.determinant())')
      .replace(/object\.intersectsFrustum\( (_?frustum) \)/g,'(object.intersectsFrustum ? object.intersectsFrustum($1) : object.isSprite ? $1.intersectsSprite(object) : $1.intersectsObject(object))')}));
    b.onLoad({filter:/[/\\]world[/\\]terrain\.js$/},async({path})=>({loader:'js',contents:(await readFile(path,'utf8'))
      .replace(/'\/world\/([^']+)'/g,(_,file)=>`new URL('vale-${file}',import.meta.url).href`)}));
  }}]});
for(const f of ['world.json','region_h.bin','core_h.bin'])await cp(`${project}/public/world/${f}`,`public/scenes/vale-${f}`);
// Walk the original Dawn Terrace at its as-authored elevation, including the overlook and arcade openings.
const origin=[-529,-95],cols=40,rows=50, floor=new Int16Array(cols*rows).fill(-32768);
const benchZ=[-89.2,-50.8], piersZ=[-87.5,-52.5];
for(let i=0;i<floor.length;i++){
  const x=origin[0]+i%cols+.5,z=origin[1]+Math.floor(i/cols)+.5;
  const onDeck=x>=-524&&x<=-499.9&&Math.abs(z+70)<20.25;
  const onLookout=x>=-501&&Math.hypot(x+499,z+70)<6.8;
  if(!onDeck&&!onLookout)continue;
  if(piersZ.some(pz=>[-523,-518,-513,-508,-503].some(px=>Math.hypot(x-px,z-pz)<.8)))continue;
  if(benchZ.some(pz=>[-520.5,-515.5,-510.5,-505.5].some(px=>Math.abs(x-px)<1.4&&Math.abs(z-pz)<.8)))continue;
  if([-82.6,-57.4].some(pz=>Math.hypot(x+504.6,z-pz)<1.6))continue;
  floor[i]=21040;
}
const point=(x,z)=>({x:x-origin[0]+.5,z:z-origin[1]+.5});
const spawn=point(-519,-70), queue=[Math.floor(spawn.z)*cols+Math.floor(spawn.x)], seen=new Uint8Array(cols*rows);
seen[queue[0]]=1;
for(let i=0;i<queue.length;i++)for(const n of [queue[i]-1,queue[i]+1,queue[i]-cols,queue[i]+cols]){
  if(n<0||n>=floor.length||seen[n]||floor[n]===-32768)continue;
  seen[n]=1;queue.push(n);
}
for(let i=0;i<floor.length;i++)if(!seen[i])floor[i]=-32768;
const navigation={origin,cols,rows,spawn:point(-519,-70),goal:point(-516,-81),exit:point(-498,-70),yaw:Math.PI/2,env:'unsung-vale',
  names:['黎明露台','南侧拱廊','山谷观景台'],floor:deflateSync(new Uint8Array(floor.buffer)).toString('base64')};
await mkdir('assets/unsung-vale',{recursive:true});
await writeFile('assets/unsung-vale/navigation.json',JSON.stringify(navigation)+'\n');
