import assert from 'node:assert/strict';
import test from 'node:test';
import { ContactHold, contactSeconds, frameTimes, PresentationBatch, reactionWeight, type ContactFeedback } from '../../src/game/feel';

test('capped frames present one ordered batch without replaying old-session contacts', () => {
  const frames = new PresentationBatch();
  const a = { type: 'wipe' } as const;
  const b = { type: 'abilityEnd', id: 1, abilityId: 'tank.slam' } as const;
  assert.equal(frames.take([a], false), undefined);
  assert.equal(frames.take([], false), undefined);
  assert.deepEqual(frames.take([b], true), [a, b]);
  assert.deepEqual(frames.take([], true), []);
  frames.take([b], false);
  frames.clear();
  assert.deepEqual(frames.take([], true), []);
});

const hit: ContactFeedback = { srcId: 1, targetId: 2, amount: 10, crit: false, killed: false,
  feel: 'large', incomingYaw: .4, simTime: 2, simTick: 120, primary: true };

test('recoil distinguishes weight, resistance and finishers but ignores recurring damage',()=>{
  for (const patch of [{amount:0},{dot:true},{pulseIndex:0}]) assert.equal(reactionWeight({...hit,...patch},false),0);
  const weights = [reactionWeight(hit,true),reactionWeight({...hit,feel:'small'},false),
    reactionWeight({...hit,feel:'medium'},false),reactionWeight(hit,false),
    reactionWeight({...hit,crit:true},false),reactionWeight({...hit,killed:true},false)];
  assert.ok(weights.every((v,i)=>v>(weights[i-1]??0)));
});

test('contact holds only primary, settled, local damage with a bounded weight ladder', () => {
  for (const override of [{amount:0}, {primary:false,killed:true}, {pulseIndex:0}, {dot:true}, {srcId:3}])
    assert.equal(contactSeconds({...hit,...override},1),0);
  assert.ok(contactSeconds(hit,2)>0);
  const ladder = [contactSeconds({...hit,feel:'small'},1), contactSeconds({...hit,feel:'medium'},1),
    contactSeconds(hit,1), contactSeconds({...hit,crit:true},1), contactSeconds({...hit,killed:true},1)];
  assert.ok(ladder.every((s,i)=>s<=.09 && s>(ladder[i-1]??0)));
});

test('evaluate contact once, hold four subsequent 60Hz poses and ignore rapid retriggers', () => {
  const hold = new ContactHold();
  hold.hit(hit,1);
  assert.equal(hold.holdFrame(.05,false,false),false);
  for (let i=1;i<=6;i++) {
    hold.hit(hit,1);
    assert.equal(hold.holdFrame(1/60,false,false),i<=4);
  }
  assert.equal(hold.remaining,0);
  hold.holdFrame(.2,false,false);
  hold.hit(hit,1);
  assert.ok(hold.remaining>0);
});

test('a highlighted light strike holds four draws but never stalls a pulse',()=>{
  const hold=new ContactHold();
  hold.hit({...hit,pulseIndex:1},1,true);
  assert.equal(hold.remaining,0);
  hold.hit({...hit,feel:'small'},1,true);
  assert.equal(hold.holdFrame(1/60,false,false),false);
  for(let i=0;i<5;i++)assert.equal(hold.holdFrame(1/60,false,false),i<4);
});

test('dash, new windup, preview reset and a slow frame can all end a hold', () => {
  for (const [dt,windup,dash] of [[.1,false,false],[.01,true,false],[.01,false,true]] as const) {
    const hold = new ContactHold();
    hold.hit(hit,1);
    hold.holdFrame(0,false,false);
    assert.equal(hold.holdFrame(dt,windup,dash),false);
    assert.equal(hold.remaining,0);
    hold.pause(2);
    assert.equal(hold.remaining,.35);
    hold.clear();
    assert.equal(hold.remaining,0);
  }
});

test('impact never stretches solo ticks, network playback or unrelated presentation', () => {
  for (const scale of [0,.06,.5,1]) {
    assert.deepEqual(frameTimes(.02,scale,false),{simulation:.02,presentation:.02});
    assert.deepEqual(frameTimes(.02,scale,true),{simulation:0,presentation:.02});
  }
});
