import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import { registerClassContent } from '../../src/data';
import { allClasses, getClass } from '../../src/core/registry';
import { addFootContacts, contactStamp, fitSoles } from '../../src/view/footContact';
import { HB, RigLibrary } from '../../src/view/rig';

test('a landing shadow follows a turned boot up a ramp and recedes on lift, without crossing a ledge', () => {
  const pose = new T.Matrix4().makeRotationY(.84);
  const mat = new T.Matrix4(), foot = new T.Vector3(1, .23, -2);
  const ramp = (x: number, z: number) => .15*x - .04*z;
  assert.ok(contactStamp(mat, foot, pose, .3, .6, 2, .23, ramp));
  for (const x of [-.5,.5]) for (const z of [-.5,.5]) {
    const p = new T.Vector3(x,0,z).applyMatrix4(mat);
    assert.ok(Math.abs(p.y - ramp(p.x,p.z) - .013) < 1e-6);
  }
  const size = mat.determinant();
  foot.y += .13;
  assert.ok(contactStamp(mat, foot, pose, .3, .6, 2, .23, ramp));
  assert.ok(mat.determinant() > 0 && mat.determinant() < size);
  foot.y += .2;
  assert.ok(!contactStamp(mat, foot, pose, .3, .6, 2, .23, ramp));
  foot.y = .23;
  assert.ok(!contactStamp(mat, foot, pose, .3, .6, 2, .23, x => x < .99 ? -2 : .23));
});

test('all class rigs fit two soles per cached template and use the visible ankles on a replacement body', () => {
  registerClassContent();
  const lib = new RigLibrary();
  for (const cls of allClasses()) {
    const rig = lib.get(cls.visual, '', cls.key), contacts = fitSoles(rig);
    assert.equal(contacts.length, 2, cls.key);
    assert.equal(contacts, fitSoles(rig));
    for (const sole of contacts) {
      const p = sole.local.clone().applyMatrix4(rig.inverses[sole.bone].clone().invert());
      assert.ok(Math.abs(p.y) < rig.height * .025, cls.key);
      assert.ok(sole.bone === HB.knR ? p.x < 0 : p.x > 0, cls.key);
    }
  }
  const rig = lib.get(getClass('tank').visual,'','tank');
  const blobs = new T.InstancedMesh(new T.PlaneGeometry(), new T.MeshBasicMaterial(), 2);
  blobs.count = 0;
  const footL = new T.Group(), footR = new T.Group();
  footL.position.set(2,.09,3);
  footR.position.set(4,.60,3);
  addFootContacts(blobs, rig, [], {footL, footR}, 1, 0, () => 0);
  assert.equal(blobs.count, 1);
  const stamp = new T.Matrix4();
  blobs.getMatrixAt(0, stamp);
  assert.equal(stamp.elements[12], 2);
  assert.equal(stamp.elements[14], 3);
  blobs.dispose();
  blobs.geometry.dispose();
  blobs.material.dispose();
  lib.dispose();
});
