import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {allClasses} from '../../src/core/registry';
import {specsFor,validateLoadout} from '../../src/core/specs';
import {parseProfile,newProfile} from '../../src/meta';
installContent();
for(const [key,roles] of [['hollowmask',['tank','healer','dps']],['hawkreeve',['dps','dps','dps']]] as const) test(`${key} migrates into an existing save with three complete kits`,()=>{
 const raw=JSON.parse(JSON.stringify(newProfile()));delete raw.roles[key];const profile=parseProfile(JSON.stringify(raw));assert.ok(profile.ok&&profile.profile.roles[key as keyof typeof profile.profile.roles]);
 const cls=allClasses().find(c=>c.key.toString()===key);assert.ok(cls);const specs=specsFor(cls);assert.deepEqual(specs.map(s=>s.role),roles);assert.equal(cls.talents.length,12);
 for(const spec of specs){assert.equal(spec.pool.length,5);assert.deepEqual(validateLoadout(cls,spec.index,spec.defaultLoadout),{ok:true});}
});
