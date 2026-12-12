// Compare fixed 1280x720 poses from shots-lighting.mjs. Never reselect by
// saturation in the candidate: white fabric must count as lost colour.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const { PNG }=createRequire(import.meta.url)('playwright-core/lib/utilsBundle');

// x, y, width, height. Torso interiors located from the projected hips/chest;
// skin uses the face-on tank portrait, not the back of a hood in the party.
const floor=[228,586,304,116];
// The newer release pose brings the arm across the lower centre of the tank.
const battle={floor,purple:[842,446,49,33],blue:[621,429,12,17]};
const stage={floor:[200,570,320,120],purple:[562,401,35,18],blue:[668,443,27,14]};
const boxes={
  'dg.emberfall':{purple:[582,444,56,35],blue:[831,484,26,57],floor,wall:[758,120,54,72],shade:[90,105,200,120]},
  'dg.steppe':{purple:[606,412,31,25],blue:[734,450,42,29],floor:[267,523,258,172]},
  combat:battle,cast:battle,
  'hero-tank':{skin:[564,321,20,6]},
  'scene.bending-yard':stage,'scene.rune-court':stage,'scene.ritual-circle':stage,
  'scene.night-watch':stage,'scene.stonehenge-solstice':stage,'scene.golden-line':stage,
  'scene.lanterntown':{floor:stage.floor,purple:[441,461,16,17],blue:[800,620,20,50]},
  'scene.unsung-vale':{floor:stage.floor,purple:[540,420,20,20],blue:[700,480,20,20]},
};
const round=x=>Math.round(x*100)/100;
const luma=(data,i)=>.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
function colour(r,g,b){
  const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;
  const sector=hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d;
  return {h:d?round((360+60*sector)%360):null,s:hi?round(100*d/hi):0,rgb:[r,g,b].map(round)};
}
function sample(data,[x,y,w,h]){
  let r=0,g=0,b=0,gradient=0,contrast=0;
  for(let j=y;j<y+h;j++)for(let k=x;k<x+w;k++){
    const i=(j*1280+k)*4;
    r+=data[i];g+=data[i+1];b+=data[i+2];
    if(j===y||k===x)continue;
    const v=luma(data,i);
    for(const other of [i-4,i-5120]){
      const u=luma(data,other);
      gradient+=Math.abs(v-u);
      contrast+=Math.abs(v-u)/Math.max(1,v+u);
    }
  }
  const n=w*h,edges=2*(w-1)*(h-1);
  return {...colour(r/n,g/n,b/n),edge:round(gradient/edges),local:round(100*contrast/edges)};
}
function measure(path,name){
  const {width,height,data}=PNG.sync.read(readFileSync(path));
  if(width!==1280 || height!==720)throw Error(`Not a 720p capture: ${path}`);
  const hist=new Uint32Array(256);
  let total=0,black=0,clip=0;
  for(let i=0;i<data.length;i+=4){
    const v=luma(data,i);hist[Math.round(v)]++;total+=v;
    black+=v<5;clip+=v>250;
  }
  const percentile=p=>{
    let remaining=width*height*p;
    return hist.findIndex(count=>(remaining-=count)<=0);
  };
  const p02=percentile(.02),p98=percentile(.98);
  const regions=Object.fromEntries(Object.entries(boxes[name]??{foreground:[200,570,320,120]})
    .map(([key,box])=>[key,sample(data,box)]));
  return {p02,p05:percentile(.05),p98,range:p98-p02,mean:round(total/(width*height)),black,clip,...regions};
}

const [reference,candidate,...poses]=process.argv.slice(2);
if(!candidate)throw Error('measure-lighting.mjs before-dir after-dir [pose ...]');
for(const name of poses.length?poses:Object.keys(boxes).filter(name=>!name.startsWith('scene.'))){
  const [before,after]=[reference,candidate].map(dir=>measure(join(dir,name+'.png'),name));
  const losses=[];
  for(const dye of ['purple','blue','skin'])if(before[dye]){
    if(after[dye].s<before[dye].s)losses.push(dye+' saturation');
    const shift=Math.abs(after[dye].h-before[dye].h);
    if(Math.min(shift,360-shift)>10)losses.push(dye+' hue');
  }
  if(after.p02>before.p02 || after.p05>before.p05)losses.push('black level');
  if(after.range<before.range)losses.push('range');
  if(before.floor && after.floor.local<before.floor.local)losses.push('floor detail');
  console.log(JSON.stringify({name,before,after,losses}));
  if(process.env.CHECK_LIGHTING && losses.length)process.exitCode=1;
}
