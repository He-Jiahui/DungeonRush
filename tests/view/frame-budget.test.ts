import assert from 'node:assert/strict';
import test from 'node:test';
import { FrameBudget, recommendGraphics } from '../../src/view/frameBudget';

test('recommendations use adapter and device constraints, with a conservative unknown-device tier', () => {
  assert.deepEqual(recommendGraphics('NVIDIA GeForce RTX 4070','Windows',16,8),{
    device:'NVIDIA GeForce RTX 4070',quality:'high',fps:90,
  });
  const phone=recommendGraphics('Adreno 530','Android 9; Pixel XL Build/PQ3A)',8,4);
  assert.equal(phone.fps,30);
  assert.match(phone.device,/Pixel XL/);
  assert.equal(recommendGraphics('','Windows',8).quality,'medium');
  assert.equal(recommendGraphics('SwiftShader','Linux',16,8).quality,'low');
});

test('presentation targets keep fractional display refresh intervals without accumulating drift', () => {
  for (const [hz,target] of [[60,30],[144,60],[120,90],[60,0]]) {
    const budget=new FrameBudget();
    budget.reset(target);
    let presented=0;
    for(let i=0;i<hz*10;i++) if(budget.due(1000+i*1000/hz,target,false)) presented++;
    assert.ok(Math.abs(presented-(target||hz)*10)<=1,`${hz} Hz, target ${target}, drew ${presented}`);
  }
});

test('redacted Android and desktop-UA iPads use the available model and input hints',()=>{
  const ua='Mozilla/5.0 (Linux; Android 10; K) Mobile';
  assert.deepEqual(recommendGraphics('',ua,8,8,'SM-S918B'),{device:'SM-S918B',quality:'high',fps:60});
  assert.equal(recommendGraphics('',ua,8,8,'SM-A035F').fps,30);
  assert.equal(recommendGraphics('SwiftShader',ua,8,8,'SM-S918B').quality,'low');
  assert.deepEqual(recommendGraphics('Apple M2','Macintosh',8,undefined,'',5),{device:'iPad · Apple M2',quality:'high',fps:60});
});

test('idle refresh limits adaptive FPS without shrinking resolution on a 60 Hz display',()=>{
  for(const [hz,expected] of [[60,60],[120,90]]){
    const budget=new FrameBudget();
    budget.reset(90);
    let now=1;
    for(let i=0;i<90;i++)budget.due(now+=1000/hz,90,false,true);
    budget.reset(90);
    for(let i=0;i<hz*10;i++)budget.due(now+=1000/hz,90,true);
    assert.equal(budget.fps,expected);
    assert.equal(budget.scale,1);
    budget.reset(90);
    budget.due(now+16,90,false);
    assert.equal(budget.fps,90);
  }
});

test('only desktop lighting responds to small sustained misses and never cuts cadence for those misses',()=>{
  for(const sensitive of [true,false]){
    const budget=new FrameBudget();
    let now=1;
    for(let i=0;i<800;i++)budget.due(now+=18,60,true,false,sensitive);
    assert.equal(budget.scale,sensitive ? .8 : 1);
    assert.equal(budget.fps,60);
    for(let i=0;i<1250;i++)budget.due(now+=16.67,60,true,false,sensitive);
    assert.equal(budget.scale,1);
  }
});

test('desktop lighting accepts callback jitter without exceeding its presentation cap',()=>{
  for(const hz of [60,90,120,144]){
    const budget=new FrameBudget();budget.reset(60);
    let draws=0;
    for(let i=0;i<hz*10;i++)if(budget.due(1000+1000*i/hz+(i%2?0:2),60,true,false,true))draws++;
    assert.ok(Math.abs(draws-600)<=1,`${hz}: ${draws}`);
  }
});

test('a burst near 50 Hz does not force a desktop lighting scene into the 30 Hz recovery window',()=>{
  for(const lighting of [true,false]){
    const b=new FrameBudget();
    b.reset(60);
    let now=1;
    const step=(dt:number)=>b.due(now+=dt,60,true,false,lighting);
    for(let i=0;i<240;i++)step(26);
    assert.equal(b.scale,.7);
    assert.equal(b.fps,60);
    let drawn=0;
    for(let i=0;i<600;i++)if(step(i%300===0?42:i%2?19.5:20.5))drawn++;
    assert.equal(b.fps,lighting?60:30);
    if(lighting)assert.equal(drawn,600);
    for(let i=0;i<200;i++)step(25);
    assert.equal(b.fps,30);
    // The non-lighting path has already spent eight seconds with headroom at 30.
    assert.equal(b.scale,lighting?.7:.8);
  }
});

test('adaptive rendering reduces resolution under sustained load, recovers with headroom and ignores a suspended tab', () => {
  const budget=new FrameBudget();
  budget.reset(60);
  let now=1;
  const step=(n:number,dt:number)=>{for(let i=0;i<n;i++)budget.due(now+=dt,60,true);};
  step(270,35);
  assert.equal(budget.scale,.7);
  assert.equal(budget.fps,30);
  step(1,2000);
  step(550,16.67);
  assert.equal(budget.fps,60);
  step(1600,16.67);
  assert.equal(budget.scale,1);
});
