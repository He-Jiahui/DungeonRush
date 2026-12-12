import assert from 'node:assert/strict';
import test from 'node:test';
import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { qualityProfile } from '../../src/view/quality';
import { isMobileDevice } from '../../src/view/frameBudget';
import { ContactHistory, contactGain, contactSize } from '../../src/view/webgpu/contactLighting';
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

test('borrowed color and depth respect both the standalone sample cap and the device budget',()=>{
  const budget=qualityProfile('high').contactPixels;
  assert.deepEqual(contactSize(2560,1440,budget,false),[640,360]);
  assert.deepEqual(contactSize(960,540,budget,false),[480,270]);
  assert.deepEqual(contactSize(2560,1440,320*180,false),[320,180]);
});

test('reprojection retains the preceding lens and maps a stationary point through a camera turn', () => {
  const history = new ContactHistory(), lens = new Float32Array(32);
  const camera = new PerspectiveCamera(65,16/9,.1,100);
  camera.position.set(131,10,43);
  camera.setViewOffset(1280,720,1,-.5,1280,720);
  camera.updateMatrixWorld();
  const point = new Vector3(130,9,39);
  const expected = point.clone().project(camera);
  history.update(camera,1,lens);
  assert.equal(lens[11],0);
  camera.clearViewOffset();
  camera.position.x += .25;
  camera.rotateY(.1);
  camera.updateMatrixWorld();
  history.update(camera,1,lens);
  assert.ok(lens[11] > 0);
  const old = point.applyMatrix4(camera.matrixWorldInverse).applyMatrix4(new Matrix4().fromArray(lens,16));
  assert.ok(Math.abs((old.x/-old.z-lens[14])/lens[12]-expected.x) < 1e-6);
  assert.ok(Math.abs((old.y/-old.z-lens[15])/lens[13]-expected.y) < 1e-6);
});

test('camera cuts and breaks in the lighting budget reject stale history', () => {
  const history = new ContactHistory(), lens = new Float32Array(32);
  const camera = new PerspectiveCamera();
  const accepted = (gain=1) => {
    camera.updateMatrixWorld();
    history.update(camera,gain,lens);
    return lens[11] > 0;
  };
  assert.equal(accepted(),false);
  assert.equal(accepted(),true);
  camera.position.x += 10;
  assert.equal(accepted(),false);
  camera.rotateY(Math.PI);
  assert.equal(accepted(),false);
  assert.equal(accepted(.45),false);
  assert.equal(accepted(.45),true);
  history.reset();
  assert.equal(accepted(.45),false);
  history.update(camera.clone(),.45,lens);
  assert.equal(lens[11],0);
});
