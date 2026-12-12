import assert from 'node:assert/strict';
import test from 'node:test';
import { Quaternion } from 'three';
import type { ActionState } from '../../src/core/types';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { ActorView } from '../../src/view/actors';
import { fitSoles } from '../../src/view/footContact';
import { LookCache } from '../../src/view/looks';
import { HB, RigLibrary } from '../../src/view/rig';
import { StrideGraph } from '../../src/view/strideGraph';

function fixture(classKey:'dps'|'rogue'='dps'){
  const session=createSession({classKey,role:'dps',dungeonId:'dg.steppe',seed:7,depth:1,partyMode:'solo'},newProfile());
  const e=session.player,lib=new RigLibrary(),looks=new LookCache();
  const actor=new ActorView(e,lib.get(e.visual,e.defId,e.classKey),false);
  const flat=()=>0;
  const step=(n=1,dt=1/60,ground:(x:number,z:number)=>number=flat,yaw?:number)=>{
    for(let i=0;i<n;i++)actor.update(e,looks,1,dt,dt,false,false,'dg.steppe',false,ground,yaw);
  };
  return {actor,e,looks,step,close(){actor.dispose();lib.dispose();}};
}

test('party locomotion carries velocity into a reversal, while keeping the lower mask independent',()=>{
  for(const hz of [30,60,120]){
    const g=new StrideGraph(),dt=1/hz;
    const arm=new Quaternion(),leg=new Quaternion(),target=new Quaternion(.62,0,0,.78).normalize();
    g.advance(dt,'run','ready',undefined,0,.45,5,0,0);
    g.resolve(4,arm,target,dt,.4,31);
    const prev=arm.clone();
    g.advance(dt,'run','windup',1,.35,.52,5,0,0);
    assert.deepEqual(g.markers,['left']);
    g.resolve(4,arm,target.clone().invert(),dt,.4,31);
    const t=dt/.11;
    const stationary=prev.slerp(target.clone().invert(),t*t*(3-2*t));
    assert.ok(arm.x>stationary.x+.0005,'outgoing velocity survives a cast interrupt');
    g.resolve(10,leg,target,dt,.4,31);
    assert.ok(leg.angleTo(target)<arm.angleTo(target));
    for(let i=0;i<hz;i++){
      const before=arm.clone();
      g.advance(dt,'run',i%3?'windup':'ready',i,.24,.55,5,0,0);
      g.resolve(4,arm,i%3?target:target.clone().invert(),dt,.4,31);
      assert.ok(Math.abs(arm.lengthSq()-1)<1e-6 && before.angleTo(arm)<=31*dt+.00001);
    }
    g.advance(dt,'land','ready',undefined,0,.55,0,0,0);
    assert.deepEqual(g.markers,['land']);
    g.advance(dt,'land','ready',undefined,0,.55,0,0,0);
    assert.deepEqual(g.markers,[]);
  }
});

test('starts, braking, pivot, gaze and held poses do not steer the root',()=>{
  const {actor,e,step,close}=fixture();
  try{
    step(20);
    const g=actor.motion!.graph!,at=actor.group.position.clone();
    const head=actor.bones[HB.head].quaternion.clone();
    step(10,1/60,undefined,actor.yaw+.9);
    assert.ok(head.angleTo(actor.bones[HB.head].quaternion)>.21);
    e.vel.z=5;step(6);assert.equal(g.stance,'start');
    step(21);assert.equal(g.stance,'stride');
    e.vel.z=0;step(6);assert.equal(g.stance,'brake');
    const frozen=actor.bones[HB.spine].quaternion.clone();
    step(5,0);assert.ok(frozen.angleTo(actor.bones[HB.spine].quaternion)<1e-6);
    step(20);assert.equal(g.stance,'rest');
    actor.currYaw+=1;step(3);assert.equal(g.stance,'pivot');
    assert.deepEqual(actor.group.position,at);
    actor.update(e,new LookCache(),1,1/60,1/60,false);
    assert.equal(actor.motion!.graph,undefined);
  }finally{close();}
});

test('delayed releases emit a single contact and preserve the sampled strike before recovery',()=>{
  const sample=(t:number)=>{
    const {actor,e,looks,step,close}=fixture();
    try{
      step(18);
      const g=actor.motion!.graph!;
      e.action={phase:'recovery',abilityId:'dps.cut1',duration:.2,t,yaw:e.yaw,castId:27} as ActionState;
      actor.onRelease(looks.ability('dps.cut1'));
      step(1,5/60);assert.deepEqual(g.markers,['contact']);
      const arm=actor.bones[HB.shR].quaternion.clone();
      step();assert.ok(!g.markers.includes('contact'));
      return arm;
    }finally{close();}
  };
  assert.ok(sample(0).angleTo(sample(4/60))<1e-6);
});

test('the loose hair mask lags a run, respects pause and clears on reduced motion',()=>{
  const {actor,e,looks,step,close}=fixture('rogue');
  try{
    const hair=actor.mat.userData.paintedActor.hair;
    e.vel.z=5;step(18);
    assert.ok(Math.hypot(hair.x,hair.z)>.012);
    const before=hair.clone();step(3,0);assert.deepEqual(hair,before);
    actor.update(e,looks,1,1/60,1/60,false);
    assert.equal(Math.hypot(hair.x,hair.y,hair.z),0);
  }finally{close();}
});

test('uphill boot flexes, downhill pelvis settles, no progressive sink on pause or solving across a drop',()=>{
  const run=(slope:number)=>{
    const {actor,step,close}=fixture();
    try{
      const floor=(x:number)=>slope*(x-actor.x);
      step(48,1/60,floor);
      const soles=()=>fitSoles(actor.tpl).map(s=>s.local.clone().applyMatrix4(actor.bones[s.bone].matrixWorld));
      const before=soles();step(6,0,floor);
      soles().forEach((point,i)=>assert.ok(before[i].distanceTo(point)<.00001));
      return before.sort((a,b)=>a.x-b.x).map(p=>p.y);
    }finally{close();}
  };
  const flat=run(0),ramp=run(.36),ledge=run(200);
  assert.ok(ramp[0]<flat[0]-.005&&ramp[1]>flat[1]+.005,JSON.stringify({flat,ramp}));
  assert.deepEqual(ledge,flat);
});
