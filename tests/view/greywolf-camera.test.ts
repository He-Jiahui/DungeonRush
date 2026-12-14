import assert from 'node:assert/strict';
import test from 'node:test';
import {PerspectiveCamera, Vector3, REVISION} from 'three';
import {createLibrary,type SourceGfx} from '../../assets/greywolf/library';
import {dungeonCameraPhysics,GreyWolfCamera} from '../../src/view/scenes/greywolf-camera';
import {CameraRig} from '../../src/view/camera';
import {TUNING} from '../../src/core/tuning';
import type {DungeonLayout,Settings} from '../../src/core/types';

test('outpost camera keeps the shared orbit and a level horizon through source obstacle sweeps',()=>{
  assert.equal(REVISION,'180');
  const lib=createLibrary('classic');
  const makeGfx=()=>({camera:new PerspectiveCamera(60,16/9,.08,600),post:{}} as SourceGfx);
  const original=makeGfx(), game=makeGfx();
  const physics=lib.createPhysics({
    bounds:{min:[-20,-2,-20],max:[20,9,20]},heightAt:()=>0,
    colliders:[{c:[0,2.5,1],h:[3,2.5,.1]}],
  });
  const origin=new Vector3(-10,0,-10);
  const player={pos:new Vector3(),speed:0,grounded:true,stepPhase:0};
  const cfg={...lib.CFG,camera:{...lib.CFG.camera,dist:TUNING.camera.distance,side:0,height:TUNING.camera.height}};
  const expected=lib.createCameraRig({cfg,phys:physics,gfx:original,player,settings:{fov:TUNING.camera.fov}});
  const migrated=new GreyWolfCamera(lib,game,physics,origin);
  const settings={fov:TUNING.camera.fov,mouseSensitivity:1,invertY:false} as Settings;
  const rig=new CameraRig(settings);
  rig.yaw=Math.PI;
  expected.pitch=-rig.pitch;
  expected.snap();

  for(let i=0;i<30;i++){
    const dt=i?1/60:0;
    player.pos.x=i/6;
    expected.update(dt);
    const position={x:player.pos.x-origin.x,z:-origin.z};
    migrated.update(dt,position,0,rig,settings);
    assert.ok(game.camera.position.distanceTo(original.camera.position)<1e-9);
    assert.equal(game.camera.rotation.z,0);
    assert.equal(game.camera.rotation.x,-rig.pitch);
    assert.deepEqual(game.camera.projectionMatrix.elements,original.camera.projectionMatrix.elements);
    assert.ok(rig.camera.position.clone().add(origin).distanceTo(original.camera.position)<1e-9);
    if(i===0)assert.ok(game.camera.position.z<1,'the original wall stops the boom');
  }
  rig.look(100,0,0);
  assert.ok(Math.abs(rig.yaw - (Math.PI - 20*Math.PI/180)) < 1e-6);
  assert.ok(Math.abs(Math.sin(migrated.aim({x:15,z:10},rig).yaw-rig.yaw))<.001);
});

test('changing a legacy dungeon gate updates source camera collision on the same session',()=>{
  const gate={cells:[4],open:false};
  const layout={origin:{x:0,z:0},cell:1,cols:3,rows:3,doors:[gate],theme:{wallHeight:4},
    tiles:new Uint8Array(9).fill(1),solid:Uint8Array.of(0,0,0,0,1,0,0,0,0)} as DungeonLayout;
  const {physics,sync}=dungeonCameraPhysics(createLibrary('classic'),layout);
  const pos=new Vector3(.5,1.5,1.5),dir=new Vector3(1,0,0);
  assert.equal(physics.raycast(pos,dir,1.5)?.t,.5);
  gate.open=true;sync();
  assert.equal(physics.raycast(pos,dir,1.5),null);
  gate.open=false;sync();
  assert.equal(physics.raycast(pos,dir,1.5)?.t,.5);
});

test('a close source camera frames a tall boss and returns to the chosen zoom after the encounter',()=>{
  const lib=createLibrary('classic');
  const gfx={camera:new PerspectiveCamera(55,16/9,.08,600),post:{}} as SourceGfx;
  const physics=lib.createPhysics({bounds:{min:[-30,-3,-30],max:[30,30,30]},heightAt:()=>0,colliders:[]});
  const camera=new GreyWolfCamera(lib,gfx,physics,new Vector3());
  const settings={fov:TUNING.camera.fov,mouseSensitivity:1,invertY:false} as Settings;
  const rig=new CameraRig(settings),at={x:0,z:0},boss={x:0,z:4,topY:()=>6.5};
  rig.setSize(832,468);rig.setPose(0,.28,6.6);
  const step=(active:boolean)=>camera.update(1/60,at,0,rig,settings,active?boss:undefined);
  step(false);const original=rig.finalPos.clone();
  for(let i=0;i<80;i++)step(true);
  assert.ok(rig.project(boss,boss.topY())!.y>36);
  assert.ok(rig.project(at,0)!.y<468);
  for(let i=0;i<240;i++)step(false);
  assert.ok(original.distanceTo(rig.finalPos)<.03);
});
