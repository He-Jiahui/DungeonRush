// Rasterize the donor capsule's reachable surface onto DungeonRush's one-metre grid.
import * as THREE from 'three';
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { createLibrary } from '../../assets/greywolf/library.js';
import { maps, buildMap } from '../../assets/greywolf/maps.js';

function navigation(lib, level, route) {
  const origin = [0, 2].map(axis => Math.floor(level.bounds.min[axis]) - 1);
  const [cols, rows] = [0, 2].map((axis, i) => Math.ceil(level.bounds.max[axis]) - origin[i] + 1);
  const phys = lib.createPhysics({heightAt:level.heightAt, bounds:level.bounds, colliders:level.navColliders || level.colliders});
  const entry = route?.entry || level.playerStart;
  const heights = new Int16Array(cols * rows).fill(-32768);
  const queue = [];
  const x = i => origin[0] + i % cols + .5;
  const z = i => origin[1] + Math.floor(i / cols) + .5;
  let samples;
  if(level.caveSize) {
    const nav=phys.buildNav({...level.navOptions,cell:.4});
    samples=new Map();
    nav.forEachNode((px,py,pz,component)=>{
      if(component!==nav.mainComponent)return;
      const i=Math.floor(pz-origin[1])*cols+Math.floor(px-origin[0]);
      const list=samples.get(i) || [];
      if(!list.some(y=>Math.abs(y-py)<.05))list.push(py);
      samples.set(i,list);
    });
  }
  function visit(i, prev) {
    if (heights[i] !== -32768 || i % cols < 1 || i % cols >= cols-1 || i < cols || i >= heights.length-cols) return;
    const y = samples ? samples.get(i)?.reduce((a,b)=>Math.abs(a-prev)<Math.abs(b-prev)?a:b) : phys.groundAt(x(i), z(i), prev + .48).y;
    if (y===undefined || Math.abs(y-prev) > .5 || (!samples && !phys.capsuleFree({x:x(i),z:z(i),y}, .37, 1.7, .38))) return;
    heights[i] = Math.round(y * 100);
    queue.push(i);
  }
  const start = Math.floor(entry.z-origin[1])*cols + Math.floor(entry.x-origin[0]);
  visit(start,entry.y ?? level.heightAt(entry.x,entry.z));
  for (let j=0;j<queue.length;j++) {
    const i=queue[j];
    for (const n of [i-cols,i+cols,i-1,i+1]) visit(n, heights[i]/100);
  }
  // The simulation has one floor per cell. Separate stacked galleries at their cliff edge.
  for (const i of queue) for (const n of [i+1,i+cols]) {
    if (heights[i]!==-32768 && heights[n]!==-32768 && Math.abs(heights[i]-heights[n])>50) {
      heights[heights[i]>heights[n]?i:n]=-32768;
    }
  }
  const reached = new Set([start]), ordered=[start];
  for(let j=0;j<ordered.length;j++) for(const n of [ordered[j]-1,ordered[j]+1,ordered[j]-cols,ordered[j]+cols]) {
    if(n>=0 && n<heights.length && !reached.has(n) && heights[n]!==-32768){reached.add(n);ordered.push(n);}
  }
  for(const i of queue) if(!reached.has(i)) heights[i]=-32768;
  const clear = ordered.filter(i=>[-1,0,1].every(d=>[-1,0,1].every(e=>reached.has(i+d+e*cols))));
  if(clear.length<Math.min(160,cols*rows/15)) return null;
  function nearest(p, exclude=[]) {
    let best,score=Infinity;
    for(const i of clear){
      if(exclude.some(q=>Math.hypot(x(i)-origin[0]-q.x,z(i)-origin[1]-q.z)<5))continue;
      const d=(x(i)-p.x)**2+(z(i)-p.z)**2+4*((p.y??heights[i]/100)-heights[i]/100)**2;
      if(d<score){score=d;best=i;}
    }
    if(best===undefined)throw Error('No encounter site in '+level.name);
    return {x:x(best)-origin[0],z:z(best)-origin[1]};
  }
  const spawn=nearest(entry);
  const goal = nearest(route?.relic || level.dummySpots.at(-1), [spawn]);
  const exit = nearest(route?.extract || level.dummySpots.at(-2), [spawn,goal]);
  return {origin,cols,rows,spawn,goal,exit,yaw:Math.PI-(entry.yaw || 0),env:level.env,
    names:[entry.name||'演武道',route?.relic.name||'木桩场',route?.extract.name||'剑术考核'],
    floor:deflateSync(new Uint8Array(heights.buffer)).toString('base64')};
}
const nav={};
for (const map of maps) {
  const lib=createLibrary(map.theme);
  // World builders author colliders independently of the GPU material library.
  const neutral=new THREE.MeshStandardMaterial(), group=()=>new THREE.Group();
  const gfx={scene:new THREE.Scene(),mats:{get:()=>neutral,make:()=>neutral,define(){}},createGround:group,createGrass:group,createFlame:group};
  const level=buildMap(lib,gfx,map);
  const starts=new Set();
  for (const route of level.routes?.length ? level.routes : [undefined]) {
    const key=JSON.stringify(route?.entry);
    if(starts.has(key)) continue;
    starts.add(key);
    const projection=navigation(lib,level,route);
    if (projection) {nav[map.id]=projection;break;}
  }
  if(!nav[map.id])throw Error(`No viable entry for ${map.id}`);
  console.log(map.id,nav[map.id].cols,nav[map.id].rows,nav[map.id].spawn,nav[map.id].goal,nav[map.id].exit);
  level.dispose();
  neutral.dispose();
}
writeFileSync('assets/greywolf/navigation.json',JSON.stringify(nav)+'\n');
