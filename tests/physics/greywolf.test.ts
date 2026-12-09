import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,MeshStandardMaterial,Scene,Vector3} from 'three';
import {buildMap,maps} from '../../assets/greywolf/maps.js';
import {sharedLibrary} from '../../assets/greywolf/library';
import {buildLayout} from '../../src/run/layout';
import {wireLayout} from '../../src/net/replicate';
import {ReplicaWorld} from '../../src/net/netSession';
import {Grid} from '../../src/sim/geometry';
import {GridNav} from '../../src/ai/nav';

test('outpost host and joining clients use exact source capsule, projectile and sight geometry',()=>{
  const lib=sharedLibrary('classic'),mat=new MeshStandardMaterial();
  const gfx={scene:new Scene(),mats:{get:()=>mat,make:()=>mat,define(){}},
    createGround:()=>new Group(),createGrass:()=>new Group(),createFlame:()=>new Group()};
  const level=buildMap(lib,gfx,maps.find(m=>m.id==='outpost')!);
  const raw=lib.createPhysics({bounds:level.bounds,heightAt:level.heightAt,colliders:level.colliders});
  const layout=buildLayout('gw.outpost',42);
  const grid=new Grid(layout),replica=new ReplicaWorld(wireLayout(layout),1);
  const [ox,oz]=[0,2].map(i=>Math.floor(level.bounds.min[i])-1);
  const party=grid.nearestWalkable(layout.spawn,.36),remote={...party};
  assert.ok(Number.isFinite(party.y));
  const feet=new Vector3(party.x+ox,party.y!,party.z+oz);
  const dir=new Vector3(),eye=new Vector3(),dt=1/60;
  let blockedRays=0;
  for(let t=0;t<180;t++){
    const yaw=t/50;
    dir.set(Math.sin(yaw),0,Math.cos(yaw));
    eye.copy(feet);eye.y+=1.35;
    const distance=raw.raycast(eye,dir,60)?.t??60;
    if(distance<59.99)blockedRays++;
    assert.ok(Math.abs(distance-grid.raycast(party,yaw,60))<1e-7);
    assert.equal(grid.raycast(party,yaw,60),replica.raycast(remote,yaw,60));
    const toward={x:party.x+dir.x*8,y:party.y,z:party.z+dir.z*8};
    assert.equal(grid.lineOfSight(party,toward),raw.lineClear(eye,new Vector3(toward.x+ox,eye.y,toward.z+oz),true));
    assert.equal(grid.lineOfSight(party,toward),replica.lineOfSight(remote,toward));
    const dx=dt*4*dir.x,dz=dt*4*dir.z;
    raw.moveCapsule(feet,dir.set(dx/dt,-22*dt,dz/dt),dt,{radius:.36,height:1.7,stepHeight:.38});
    grid.moveCircle(party,dx,dz,.36,dt);replica.moveCircle(remote,dx,dz,.36,dt);
    assert.deepEqual(party,remote);
    assert.ok(Math.hypot(party.x+ox-feet.x,party.y!-feet.y,party.z+oz-feet.z)<1e-7);
  }
  assert.ok(blockedRays>0);
  const nav=new GridNav(layout);
  const site=layout.rooms[1].entry;
  const route=nav.findPath(layout.spawn,site);
  assert.ok(route?.length);
  assert.ok(route.every(point=>Number.isFinite(point.y)));
  assert.ok(nav.reachable(layout.spawn,site));
  level.dispose();mat.dispose();
});
