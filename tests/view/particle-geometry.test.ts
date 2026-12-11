import assert from 'node:assert/strict';
import test from 'node:test';
import { InstancedBufferAttribute, InstancedBufferGeometry, InterleavedBufferAttribute } from 'three';
import { particleGeometry } from '../../src/view/webgpu/particle-geometry.js';

test('particle uploads combine overlapping rows, keep disjoint spans and catch up after missed flushes', () => {
  const source=new InstancedBufferGeometry();
  const lanes=Array.from({length:9},(_,i)=>{
    const lane=new InstancedBufferAttribute(new Float32Array(8),1);
    source.setAttribute(`lane${i}`,lane);
    return lane;
  });
  const geometry=particleGeometry(source);
  const a=geometry.getAttribute('lane0') as InterleavedBufferAttribute;
  const b=geometry.getAttribute('lane1') as InterleavedBufferAttribute;
  assert.equal(a.data,b.data);
  assert.deepEqual(a.data.updateRanges,[{start:0,count:72}]);
  a.data.clearUpdateRanges();
  function change(lane:InstancedBufferAttribute,index:number,value:number) {
    lane.setX(index,value);
    lane.clearUpdateRanges();
    lane.addUpdateRange(index,1);
    lane.needsUpdate=true;
  }
  change(lanes[0],1,12);
  change(lanes[1],1,18);
  change(lanes[2],6,24);
  particleGeometry(source);
  // Another simulation step before the native backend consumes these spans.
  change(lanes[3],2,36);
  particleGeometry(source);
  assert.deepEqual(a.data.updateRanges,[{start:9,count:18},{start:54,count:9}]);
  assert.equal(a.getX(1),12);
  assert.equal(b.getX(1),18);
  a.data.clearUpdateRanges();
  change(lanes[0],4,72);
  change(lanes[0],5,84);
  particleGeometry(source);
  assert.equal(a.getX(4),72);
  assert.equal(a.getX(5),84);
  assert.deepEqual(a.data.updateRanges,[{start:0,count:72}]);
  source.dispose();
});
