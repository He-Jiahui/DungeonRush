import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Quaternion, Vector3 } from 'three';
import { ActorView } from '../../src/view/actors';
import { HB, RigLibrary } from '../../src/view/rig';
import { LookCache } from '../../src/view/looks';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { TUNING } from '../../src/core/tuning';
import type { ActionState } from '../../src/core/types';

function make(){
  const session=createSession({role:'dps',dungeonId:'dg.steppe',seed:7,depth:1,partyMode:'solo'},newProfile());
  const e=session.player,lib=new RigLibrary(),v=new ActorView(e,lib.get(e.visual,e.defId,e.classKey),false),looks=new LookCache();
  const step=(frames=1,dt=1/60)=>{for(let i=0;i<frames;i++)v.update(e,looks,1,dt,dt,false);};
  return {e,v,looks,step,close(){v.dispose();lib.dispose();}};
}
test('run keeps stepping under a cast, interruption returns to locomotion, pause holds joints',()=>{
  const {e,v,step,close}=make();try {
    e.vel.z=4;step(30);assert.equal(v.motion!.travel,'run');
    e.action={phase:'windup',abilityId:'dps.cut2',t:.22,duration:.45} as ActionState;
    step(4);const leg=v.bones[HB.thR].quaternion.clone();step(5);assert.ok(leg.angleTo(v.bones[HB.thR].quaternion)>.12);
    assert.equal(v.motion!.gesture,'windup');e.action=null;v.onStart();step();assert.equal(v.motion!.gesture,'ready');
    const held=v.bones[HB.shR].quaternion.clone();step(1,0);assert.ok(held.angleTo(v.bones[HB.shR].quaternion)<1e-6);
  }finally{close();}
});
test('a batched release samples the same strike pose before joining ongoing recovery',()=>{
  const sample=(t:number)=>{
    const {e,v,looks,step,close}=make();
    try {
      step(12);
      e.action={phase:'recovery',abilityId:'dps.cut1',duration:.2,t} as ActionState;
      v.onRelease(looks.ability('dps.cut1'));
      step(1,5/60);
      assert.equal(v.motion!.gesture,'release');
      const contact=v.bones[HB.shR].quaternion.clone();
      step();
      if(t>0)assert.equal(v.motion!.gesture,'recovery');
      return contact;
    } finally { close(); }
  };
  assert.ok(sample(0).angleTo(sample(4/60))<1e-6);
});
test('recoil is directional, flash cannot rapidly retrigger and both can be disabled',()=>{
  const {e,v,step,close}=make();
  try {
    const settings=newProfile().settings;
    const hit={srcId:3,targetId:e.id,amount:10,feel:'large',killed:false,crit:false,incomingYaw:v.yaw+Math.PI/2} as const;
    v.onHit(null,hit,false,settings);
    v.onHit(null,{...hit,feel:'small',incomingYaw:v.yaw-Math.PI/2},false,settings);
    step(1,5/60);
    assert.ok(v.tilt.rotation.z<0 && v.flinch>.9 && v.flash>.7);
    step(10);
    v.onHit(null,{...hit,incomingYaw:v.yaw-Math.PI/2},false,settings);
    step();
    assert.ok(v.tilt.rotation.z>0);
    assert.equal(v.flash,0);
    step(80);
    v.onHit(null,hit,false,{...settings,reduceMotion:true,reduceFlash:true});
    step();
    assert.equal(v.flash,0);
    assert.ok(v.flinch<.01);
  } finally {close();}
});
test('cape pins follow the shoulders while the hem trails a turn, freezes and settles',()=>{
  const {v,step,close}=make();
  try {
    step(120);
    const panel=v.tpl.cloth!.find(panel=>panel.kind==='cape')!;
    const pin=v.bones[panel.bones[0]], hem=v.bones[panel.bones.at(-1)!];
    const settled=hem.position.clone();
    const start=v.yaw;
    for(let i=1;i<=18;i++){
      v.currYaw=start+i*Math.PI/30;
      step();
    }
    assert.ok(hem.position.distanceTo(settled)>.02);
    assert.ok(pin.position.distanceTo(panel.rest[0])<1e-6);
    const held=hem.position.clone();
    step(3,0);
    assert.ok(hem.position.distanceTo(held)<1e-6);
    step(120);
    assert.ok(hem.position.distanceTo(settled)<.045);
  } finally {close();}
});
test('jump and dash transition through takeoff, air and landing; stun and death preempt an attack',()=>{
  const {e,v,looks,step,close}=make();try{
    for(const [fraction,state] of [[.99,'takeoff'],[.5,'airborne'],[0,'land']] as const){e.air=fraction*TUNING.player.jump.airtime;step();assert.equal(v.motion!.travel,state);}
    step(20);assert.equal(v.motion!.travel,'idle');v.motion!.onDash(0,1,.25);e.dashing=true;step(5);assert.equal(v.motion!.travel,'dash');
    e.dashing=false;v.onRelease(looks.ability('dps.cut1'));step();assert.equal(v.motion!.gesture,'release');
    e.stunned=true;step();assert.equal(v.motion!.travel,'stagger');assert.equal(v.motion!.gesture,'ready');
    e.stunned=false;e.alive=false;step(24);assert.equal(v.motion!.travel,'down');assert.ok(v.castPoint(new Vector3()).toArray().every(Number.isFinite));
    for(const b of v.bones)assert.ok(Math.abs(new Quaternion().copy(b.quaternion).length()-1)<1e-5);
  }finally{close();}
});

test('channeling preserves the leg cycle and native rig sockets follow the visible hand',()=>{
  const {e,v,step,close}=make();try{
    e.vel.x=3;e.action={phase:'channel',abilityId:'dps.cut1',duration:2,t:.55} as ActionState;
    step(12);assert.equal(v.motion!.gesture,'channel');
    const nativeHand=new Group();nativeHand.position.set(3,4,5);v.applyNativeMotion({handR:nativeHand},1);
    assert.ok(v.socket('handR',new Vector3()).distanceTo(nativeHand.position)<1e-6);
    v.clearNativeMotion();assert.ok(v.socket('handR',new Vector3()).distanceTo(nativeHand.position)>1);
    e.action=null;v.onStart();step();assert.equal(v.motion!.gesture,'ready');
  }finally{close();}
});

test('instant abilities enter from the current pose and end without a second release',()=>{
  const {e,v,looks,step,close}=make();
  try {
    step(20);const joints=v.bones.slice(1,15),start=joints.map(b=>b.quaternion.clone());
    const look=looks.ability('mage.hush');v.onStart();v.onRelease(look);
    e.action={phase:'recovery',abilityId:look.id,duration:.12,t:.02} as ActionState;
    step();for(const [i,b] of joints.entries())assert.ok(b.quaternion.angleTo(start[i])<.55,b.name);
    e.action=null;step();assert.equal(v.motion!.gesture,'ready');
  }finally{close();}
});

test('a direction reversal follows a bounded arc at different presentation rates',()=>{
  for(const hz of [30,60,120]){
    const {v,step,close}=make();
    try{
      step();const from=v.yaw;v.prevYaw=v.currYaw=from+Math.PI;
      step(1,1/hz);assert.ok(Math.abs(Math.atan2(Math.sin(v.yaw-from),Math.cos(v.yaw-from)))<=18/hz+1e-6);
      step(hz/2,1/hz);assert.ok(Math.cos(v.yaw-from)<-.999);
    }finally{close();}
  }
});
