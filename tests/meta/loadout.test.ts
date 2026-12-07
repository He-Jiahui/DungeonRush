import {test} from 'node:test';
import assert from 'node:assert/strict';
import { getClass } from '../../src/core/registry';
import { registerClassContent } from '../../src/data';
import { specsFor, validateLoadout } from '../../src/core/specs';
registerClassContent();
test('loadout checks the class union, uniqueness and the two current skills independently of order',()=>{
  const cls=getClass('paladin'), base=specsFor(cls)[0];
  const example={...cls,specs:[{...base,pool:['a','b','c','d','e'],defaultLoadout:['a','b','c','d']},{...base,index:1 as const,pool:['f','g','h','i','j']}]};
  for(const [ids,reason] of [ [['a','b','c'],'count'],[['a','a','c','d'],'duplicate'],[['a','b','c','z'],'unknown'],[['g','h','a','i'],'minCurrent'] ] as const) assert.deepEqual(validateLoadout(example,0,ids),{ok:false,reason});
  for(const ids of [['d','c','b','a'],['g','a','h','b']]) assert.deepEqual(validateLoadout(example,0,ids),{ok:true});
});
