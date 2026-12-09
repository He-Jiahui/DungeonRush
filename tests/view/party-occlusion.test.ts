import {test} from 'node:test';
import assert from 'node:assert/strict';
import {partySightOpacity} from '../../src/view/partyOcclusion';

test('only a torso between the third-person lens and the hero obscures the aim line',()=>{
  const cam={x:0,y:2,z:-6}, hero={x:0,y:1.4,z:0};
  assert.equal(partySightOpacity(cam,hero,0,1.7,-3,.8),.24);
  assert.equal(partySightOpacity(cam,hero,1,1.7,-3,.8),1);
  assert.equal(partySightOpacity(cam,hero,0,1.4,1,.8),1);
  assert.equal(partySightOpacity(cam,hero,0,2,-7,.8),1);
  assert.equal(partySightOpacity(hero,hero,0,1.4,0,.8),1);
  const edge=partySightOpacity(cam,hero,.5,1.7,-3,.8);
  assert.ok(edge>.24 && edge<1);
});
