import assert from 'node:assert/strict';
import test from 'node:test';
import { qualityProfile } from '../../src/view/quality';
import { isMobileDevice } from '../../src/view/frameBudget';
import { contactGain, contactSize } from '../../src/view/webgpu/contactLighting';
import type { ShaftFrame } from '../../src/view/lighting-t840u/shaftBudget';

test('a high recommendation is not sufficient to enable desktop passes on phones and tablets', () => {
  assert.equal(isMobileDevice('Android',5),true);
  assert.equal(isMobileDevice('iPhone',5),true);
  assert.equal(isMobileDevice('Macintosh',5),true);
  assert.equal(isMobileDevice('Macintosh',0),false);
});

test('contact lighting respects the current warning before attention catches up', () => {
  const calm: ShaftFrame = {quality:'high',postEffects:false,reduceFlash:false,attention:'calm',warningActive:false};
  // The shaft flag means explicit On; contact lighting is also available on Auto.
  assert.equal(contactGain(calm),1);
  assert.equal(contactGain({...calm,warningActive:true}),0);
  assert.equal(contactGain({...calm,reduceFlash:true}),0);
  assert.equal(contactGain({...calm,attention:'hush'}),0);
  assert.equal(contactGain({...calm,attention:'engaged'}),.45);
  for (const quality of ['low','medium'] as const) {
    assert.equal(qualityProfile(quality).contactPixels,0);
    assert.equal(contactGain({...calm,quality,postEffects:true}),0);
  }
});

test('surface gather scales below 1080p, caps larger displays and supports odd viewports', () => {
  const budget = qualityProfile('high').contactPixels;
  assert.deepEqual(contactSize(1280,720,budget),[640,360]);
  assert.deepEqual(contactSize(2560,1440,budget),[960,540]);
  for (const [w,h] of [[1,1],[441,801],[3441,1440],[2160,3840]]) {
    const [x,y] = contactSize(w,h,budget);
    assert.ok(x*y <= budget && x >= 1 && y >= 1);
    assert.ok(Math.abs(x*h-y*w) <= Math.max(w,h));
  }
});
