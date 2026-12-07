import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {getAbility,getClass} from '../../src/core/registry';
import {specsFor,validateLoadout} from '../../src/core/specs';
import {meta,newProfile} from '../../src/meta';
import {createWorld} from '../../src/sim';
import {makeTestLayout} from '../../src/sim/testing';
installContent();
for(const key of ['dps','healer'] as const)test(`${key} provides three legal four-skill builds with five new choices in each pool`,()=>{
 const cls=getClass(key),specs=specsFor(cls);assert.equal(specs.length,3);
 for(const spec of specs){assert.ok(spec.pool.length>=(spec.index===0?8:5));assert.ok(validateLoadout(cls,spec.index,spec.defaultLoadout).ok);for(const id of spec.pool)assert.equal(getAbility(id).id,id);}
});
test('Prism Shell heals its bearer once on depletion and grants no movement immunity',()=>{
 const kit=meta.buildMemberSpec(newProfile(),'healer',{isPlayer:true,spec:2});const world=createWorld({layout:makeTestLayout(20,20),seed:1});const player=world.spawnPartyMember(kit,{x:6,z:6},0);player.hp=100;
 assert.ok(world.tryUseAbility(player,'heal.pw.shell'));assert.ok(player.shield>0);assert.equal(player.invulnerable,false);const hp=player.hp;world.dealDamage(null,player,player.shield+1,{raw:true,ignoreArmor:true});assert.equal(player.shield,0);assert.ok(player.hp>hp);
});
