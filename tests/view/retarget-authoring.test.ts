import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Bone, Group, Quaternion, Vector3 } from 'three';
import { bakeRetarget, poseBaked, type MotionRig } from '../../src/objects/retargetMotion';
import { motionSamples } from '../../src/objects/motionData';

test('retargets named joints with different bind rotations, proportions and root travel', () => {
  const y = new Vector3(0, 1, 0),
    z = new Vector3(0, 0, 1);
  function rig(names: string[], length: number, angle: number): MotionRig {
    const root = new Group(),
      hip = new Bone(),
      hand = new Bone();
    hip.name = names[0];
    hand.name = names[1];
    root.add(hip);
    hip.add(hand);
    hand.position.y = length;
    hand.quaternion.setFromAxisAngle(y, angle);
    return {
      root,
      bones: [hip, hand],
      dispose: () => root.clear(),
      sample: (_id, phase) => {
        hip.position.x = phase;
        hand.quaternion
          .setFromAxisAngle(z, phase * 0.8)
          .multiply(new Quaternion().setFromAxisAngle(y, angle));
      },
    };
  }
  const source = rig(['pelvis', 'wrist'], 1, 0),
    target = rig(['Hips', 'RightHand'], 2, 0.5);
  const baked = bakeRetarget(
    source,
    target,
    'source-motion',
    'target',
    'Mapped',
    new Map([
      ['Hips', 'pelvis'],
      ['RightHand', 'wrist'],
    ]),
    1,
  );
  const saved = JSON.parse(JSON.stringify(baked));
  assert.equal(motionSamples(saved).length, 31 * 2 * 7);
  const actor = rig(['Hips', 'RightHand'], 2, 0.5);
  poseBaked(saved, actor.bones, 0.5);
  assert.ok(Math.abs(actor.bones[0].position.x - 1) < 1e-5);
  const expected = new Quaternion()
    .setFromAxisAngle(z, 0.4)
    .multiply(new Quaternion().setFromAxisAngle(y, 0.5));
  assert.ok(actor.bones[1].quaternion.angleTo(expected) < 0.001);
  assert.equal(actor.bones[1].position.y, 2);
  assert.throws(() => bakeRetarget(source, target, 's', 't', 'bad', new Map(), 1), /至少匹配/);
});
