import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {getAbility,getEnemy,getClass} from '../../src/core/registry';
import {authored,objectKey} from '../../src/objects/catalog';
import {installObject,unitFrom} from '../../src/objects/install';
import {checkObjects} from '../../src/objects/check';
import {npcDefaults} from '../../src/objects/npcBehavior';
import {newProfile} from '../../src/meta/profile';
import {buildMemberSpec} from '../../src/meta/progression';
import {arena,ability,member,run} from './helpers';
installContent();

test('summoned proxy casts from its own body, ignores attack contacts and expires on schedule',()=>{
  const spell=ability('qa.proxy.pulse',{targeting:'enemy',range:12,castTime:0,effects:[{type:'damage',shape:{kind:'target'},amount:{base:17},canCrit:false}]});
  const proxy=unitFrom(getEnemy('mob.ember.crusher'));proxy.id='qa.proxy.unit';proxy.abilities=[spell.id];
  proxy.npc={...npcDefaults(),category:'proxy',canBeHit:false,controller:'tree',showHealthBar:false,tree:{kind:'sequence',children:[{kind:'targetNear',value:8},{kind:'wait',value:.1},{kind:'cast',skill:spell.id}]}};
  checkObjects([proxy]);authored.set(objectKey(proxy),proxy);installObject(proxy);
  const {world,events}=arena(),p=member(world,'dps',[],4,4),enemy=world.spawnEnemy(proxy.base,{x:8,z:4});enemy.brain=null;
  world.applyEffects(p,[{type:'summon',enemyId:proxy.id,count:1,radius:0,at:'self',team:'caster',lifetime:.6}]);
  const actor=world.entities.find(e=>e.defId===proxy.id)!;assert.ok(actor);assert.ok(!world.enemiesOf(enemy).includes(actor));
  assert.equal(world.dealDamage(enemy.id,actor,40,{raw:true}),0);const hp=enemy.hp;run(world,.45);
  assert.ok(enemy.hp<hp);assert.ok(events.some(e=>e.type==='damage'&&e.srcId===actor.id&&e.abilityId===spell.id));run(world,.3);assert.ok(!world.getEntity(actor.id));
});
test('invulnerable selectable NPCs can be queried and ignore damage independently of the hit switch',()=>{
  const obj=unitFrom(getEnemy('mob.ember.crusher'));obj.id='qa.npc.immune';obj.npc={...npcDefaults(),invulnerable:true,controller:'idle'};authored.set(objectKey(obj),obj);installObject(obj);
  const {world}=arena(),p=member(world,'dps',[],3,3),target=world.spawnEnemy(obj.id,{x:5,z:3});assert.ok(world.enemiesOf(p).includes(target));assert.ok(target.invulnerable);assert.equal(world.dealDamage(p.id,target,200,{raw:true}),0);assert.ok(!target.brain);
});
test('class and specialization resources reach the actual member build and spawn pool',()=>{
  const cls=getClass('mage'),original=structuredClone(cls),obj=unitFrom(cls);const spec=cls.specs![1];obj.profession={resource:{start:'empty',cap:82,regen:3},specs:{[spec.index]:{name:'冰核',resource:{start:'full',cap:123,regen:7},kit:{basic:spec.kit.heavy},pool:[...spec.pool]}}};
  try{checkObjects([obj]);authored.set(objectKey(obj),obj);installObject(obj);const profile=newProfile(),build=buildMemberSpec(profile,'mage',{isPlayer:true,spec:spec.index});
    assert.equal(getClass('mage').specs![1].name,'冰核');assert.equal(build.resourceStart,'full');assert.equal(build.loadout.basic,spec.kit.heavy);assert.equal(getClass('mage').specs![1].baseStats.maxResource,123);assert.ok(build.stats.maxResource>=123);assert.ok(build.stats.resourceRegen>=7);const {world}=arena();assert.equal(world.spawnPartyMember(build,{x:4,z:4}).resource,build.stats.maxResource);
  }finally{Object.assign(cls,original);authored.delete(objectKey(obj));}
});

