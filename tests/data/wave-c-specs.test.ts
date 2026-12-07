import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {getClass,getAbility} from '../../src/core/registry';
import {specsFor,validateLoadout} from '../../src/core/specs';
installContent();
for(const key of ['ashbinder','snarewright','galecarver'] as const)test(`${key} equips its own utility and four distinct skills in each specialization`,()=>{
 const cls=getClass(key),specs=specsFor(cls);assert.equal(specs.length,3);assert.equal(new Set(specs.map(s=>s.kit.dodge)).size,3);
 for(const s of specs){assert.equal(s.pool.length,s.index===0?8:5);assert.deepEqual(validateLoadout(cls,s.index,s.defaultLoadout),{ok:true});for(const id of s.pool)assert.ok(getAbility(id).effects.length||getAbility(id).channelEffects?.length);}
});
