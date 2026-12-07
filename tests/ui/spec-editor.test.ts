import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newProfile} from '../../src/meta';
import {getClass} from '../../src/core/registry';
import {registerClassContent} from '../../src/data';
import {chooseKit} from '../../src/meta/specPick';
registerClassContent();
test('editing a specialization validates before changing the selection and remembers each setup',()=>{
 const cls=getClass('paladin'),initial=cls.specs!,p=newProfile();const base=initial[0];
 const pool=[...base.pool,'w','z'];const ids=pool.slice(0,4);
 try{cls.specs=[{...base,pool,defaultLoadout:ids},{...base,index:1,id:'test.heal',role:'healer',pool,defaultLoadout:ids}];
 assert.ok(!chooseKit(p,cls,1,['bogus']).ok);assert.equal(p.roles.paladin.spec,0);
 assert.ok(chooseKit(p,cls,1,[...ids].reverse()).ok);assert.equal(p.lastRole,'healer');
 assert.ok(chooseKit(p,cls,0).ok);assert.ok(chooseKit(p,cls,1).ok);assert.deepEqual(p.roles.paladin.specs?.[1]?.loadout,[...ids].reverse());
 assert.ok(chooseKit(p,cls,1,base.defaultLoadout).ok===false);assert.ok(chooseKit(p,cls,1,ids).ok);
 }finally{cls.specs=initial;}
});
