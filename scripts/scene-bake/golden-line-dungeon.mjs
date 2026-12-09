// Bake navigation and the pinned, self-contained upstream WebGPU player. No Vite/compiler needed at runtime.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync, deflateSync } from 'node:zlib';
import { createWorld } from '../../references/golden-line/src/world/world.js';
import { START_Z } from '../../references/golden-line/src/world/config.js';

const { track, terrain } = createWorld();
const rows = 116, cols = 66;
const origin = [Math.floor(track.X(START_Z)) - 60, START_Z - 78];
const floor = Buffer.alloc(rows * cols * 2);
for (let z = 0; z < rows; z++) for (let x = 0; x < cols; x++) {
  const sx = x + .5 + origin[0], sz = z + .5 + origin[1];
  const h = terrain.height(sx, sz);
  // Keep the encounters on the lakeside field, off the moving railway and out of the lake.
  const water = terrain.waterLevelAt(sx, sz);
  const walkable = x >= 2 && z >= 2 && x < cols-2 && z < rows-2 && sx < track.X(sz)-5 &&
    (water == null || h >= water+.3);
  floor.writeInt16LE(walkable ? Math.round(h*100) : -32768, 2*(z*cols+x));
}
const point = (side,z) => ({x: Math.floor(track.X(z+origin[1])-side-origin[0])+.5,z:z+.5});
const nav = { origin,cols,rows,spawn:point(18,33),goal:point(30,62),exit:point(21,96),
  yaw:.46, env:'golden-line',names:['麦田道口','轨旁信号牌','金线终站'],floor:deflateSync(floor).toString('base64') };
for (const p of [nav.spawn,nav.goal,nav.exit]) for(let dz=-2;dz<=2;dz++) for(let dx=-2;dx<=2;dx++) {
  if(floor.readInt16LE(2*((Math.floor(p.z)+dz)*cols+Math.floor(p.x)+dx))===-32768) throw Error('Blocked Golden Line landmark');
}

let html = await readFile('references/golden-line/index.html','utf8');
const originalHash=createHash('sha256').update(html).digest('hex');
// The official build already exposes camera, world, train, modules and lighting. Reuse the same
// frame functions passed to its film recorder so world generation and materials stay upstream-owned.
const hook=/window\.__ride\.film=\w+\(\{renderer:(\w+),post:\w+,world:\w+,camera:\w+,cameraman:\w+,streamer:\w+,modules:\w+,audio:\w+\.audio,state:(\w+),frame:(\w+),tod:\w+,step:(\w+),render:(\w+),compose:/;
const found=html.match(hook);
if(!found)throw Error('Upstream film API changed; inspect the pinned build before rebaking');
const [,renderer,state,frame,step,render]=found;
const expose=`window.__ride.dungeon={stop:()=>${renderer}.setAnimationLoop(null),state:${state},frame:${frame},step:${step},render:${render}},`;
html=html.replace(found[0],expose+found[0]);
html=html.replace('</head>','<style>body>*:not(canvas):not(script){display:none!important}body canvas{opacity:1!important}</style></head>');
await mkdir('assets/golden-line',{recursive:true});
await writeFile('assets/golden-line/navigation.json',JSON.stringify(nav)+'\n');
await writeFile('public/scenes/golden-line.html.gz',gzipSync(Buffer.from(html),{level:9}));
console.log({sourceSha256:originalHash,origin,spawn:nav.spawn,goal:nav.goal,exit:nav.exit});
