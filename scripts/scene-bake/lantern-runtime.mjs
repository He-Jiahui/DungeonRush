import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { Nav } from '../../references/LanternTown/web/glbtown/nav.js';

// The highest-detail complete GLB and the same walker's town data the original viewer opens.
const base='https://zalo.github.io/LanternTown/';
const output='public/scenes';
const inputs=[
  ['town_best.glb','out/web/_nextglb/town_best.glb','d825f895f732a18aaff1968474f41fa06834fa28fa64e09381e50d4ebd1ce87c'],
  ['town.json','out/town/town.json','4c3f552658b42ae2afd1d6cbbe2eff072211ac19bb685cde1f9b39cd72648618'],
];
const cache='.cache/reference-scene-sources';
await mkdir(cache,{recursive:true});
await mkdir('assets/lanterntown',{recursive:true});
for(const [name,path,hash] of inputs){
  let bytes;
  try{bytes=await readFile(`${cache}/${name}`);}catch(e){if(e.code!=='ENOENT')throw e;}
  if(!bytes){
    const r=await fetch(base+path);
    if(!r.ok)throw Error(`${r.status} ${r.url}`);
    bytes=Buffer.from(await r.arrayBuffer());
  }
  if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error(`Unexpected upstream version of ${name}`);
  await writeFile(`${cache}/${name}`,bytes);
  if(name.endsWith('.glb'))await writeFile(`${output}/lantern-town-best.glb`,bytes);
}
const town=JSON.parse(await readFile(`${cache}/town.json`,'utf8'));
const nav=new Nav(town),origin=[-43,-23],cols=78,rows=64;
const floor=new Int16Array(cols*rows).fill(-32768),queue=[];
const at=i=>({x:i%cols+.5+origin[0],y:-(Math.floor(i/cols)+.5+origin[1])});
const cell=(x,y)=>Math.floor(-y-origin[1])*cols+Math.floor(x-origin[0]);
function visit(i,prev){
  if(i<cols||i>=floor.length-cols||i%cols===0||i%cols===cols-1||floor[i]!==-32768)return;
  const p=at(i),z=nav.groundAt(p.x,p.y,prev);
  if(z===null||Math.abs(z-prev)>.5||nav.resolve(p,z))return;
  floor[i]=Math.round(z*100);queue.push(i);
}
visit(cell(town.spawn.pos[0],town.spawn.pos[1]),0);
for(let j=0;j<queue.length;j++)for(const d of [-cols,cols,-1,1])visit(queue[j]+d,floor[queue[j]]/100);
// Some points border the side of an upper terrace. Keep the flank impassable.
const blocked=new Set();
for(const i of queue)for(const d of [1,cols]){
  const b=i+d;if(floor[b]!==-32768 && Math.abs(floor[i]-floor[b])>50)blocked.add(floor[i]>floor[b]?i:b);
}
for(const i of blocked)floor[i]=-32768;
const reach=new Set([queue[0]]),order=[queue[0]];
for(let n=0;n<order.length;n++)for(const d of [-cols,cols,-1,1]){
  const k=order[n]+d;if(floor[k]!==-32768&&!reach.has(k)){order.push(k);reach.add(k);}
}
for(const i of queue)if(!reach.has(i))floor[i]=-32768;
function site(pos,radius){
  let best,dist=Infinity;
  for(const i of order){
    const p=at(i),d=(p.x-pos[0])**2+(p.y-pos[1])**2;
    if(d>=dist)continue;
    let clear=true;
    for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++)if(!reach.has(i+x+y*cols))clear=false;
    if(clear){best={x:p.x-origin[0],z:-p.y-origin[1]};dist=d;}
  }
  if(!best)throw Error(`No open ground at ${pos}`);
  return best;
}
const shots=Object.fromEntries(town.shots.map(s=>[s.name,s]));
const result={origin,cols,rows,env:'lanterntown',yaw:Math.PI,
  spawn:site(town.spawn.pos,1),goal:site(shots['05_fountain_close'].pos,1),exit:site(shots['08_monument'].pos,2),
  names:['南门灯街','喷泉广场','露台纪念碑'],floor:deflateSync(new Uint8Array(floor.buffer)).toString('base64')};
await writeFile('assets/lanterntown/navigation.json',JSON.stringify(result)+'\n');
