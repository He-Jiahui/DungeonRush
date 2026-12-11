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
