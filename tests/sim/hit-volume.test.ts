import assert from 'node:assert/strict';
import {test} from 'node:test';
import {insideVolume,volumeLayer} from '../../src/core/hitVolume';
import type {HitVolumeEffect} from '../../src/core/types';
import {arena,dummy,member,resetContent,run,status} from './helpers';

test('volume primitives distinguish height, local orientation, and holes regardless of layer order',()=>{
 const sphere=volumeLayer('sphere'),cyl=volumeLayer('cylinder');assert.equal(insideVolume([sphere],0,2,0),true);assert.equal(insideVolume([cyl],0,2,0),false);
 const sector=volumeLayer('sector');assert.ok(insideVolume([sector],0,0,2));assert.ok(!insideVolume([sector],2,0,0));sector.yaw=90;assert.ok(insideVolume([sector],2,0,0));
 const box={...volumeLayer('box'),x:4,width:2,length:6};assert.ok(insideVolume([box],4,0,2));assert.ok(!insideVolume([box],2,0,2));
 const hole=volumeLayer('cylinder','subtract');assert.ok(!insideVolume([hole,cyl],0,0,0));assert.ok(insideVolume([cyl,hole],2,0,0));
});
test('each window hits entrants once, splits its batch, preserves its safe core, and rearms on the next clip',()=>{
 resetContent();status({id:'test.contact'});const {world}=arena(),p=member(world,'dps',[],10,10),a=dummy(world,10,12),b=dummy(world,12,10),safe=dummy(world,10,10),late=dummy(world,17,10);
 const hp=a.hp,vol:HitVolumeEffect={type:'hitVolume',duration:1,anchor:'caster',affects:'enemies',follow:false,splitDamage:true,layers:[volumeLayer(),volumeLayer('cylinder','subtract')],onHit:[{type:'damage',shape:{kind:'target'},amount:{base:12},canCrit:false},{type:'status',shape:{kind:'target'},status:'test.contact'}]};
 world.applyEffects(p,[vol]);assert.equal(a.hp,hp-6);assert.equal(b.hp,hp-6);assert.equal(safe.hp,hp);assert.ok(world.hasStatus(a,'test.contact'));assert.ok(!world.hasStatus(safe,'test.contact'));
 world.teleport(late,{x:8,z:10},0);run(world,.3);assert.equal(late.hp,hp-12);assert.equal(a.hp,hp-6);
 world.teleport(a,{x:18,z:10},0);run(world,.1);world.teleport(a,{x:10,z:12},0);run(world,.8);assert.equal(a.hp,hp-6);
 world.applyEffects(p,[{...vol,duration:0,splitDamage:false}]);assert.equal(a.hp,hp-18);assert.equal(safe.hp,hp);
});
test('an instantaneous friendly healing sphere heals each living ally in range without damaging enemies',()=>{
 resetContent();const {world}=arena(),caster=member(world,'healer',[],10,10),ally=member(world,'tank',[],11,10),enemy=dummy(world,11,10);ally.hp-=35;enemy.hp-=35;const hp=enemy.hp;
 world.applyEffects(caster,[{type:'hitVolume',duration:0,anchor:'caster',affects:'allies',follow:false,splitDamage:false,layers:[volumeLayer('sphere')],onHit:[{type:'heal',shape:{kind:'target'},amount:{base:10},canCrit:false}]}]);
 assert.ok(ally.hp>ally.stats.maxHp-35);assert.equal(enemy.hp,hp);
});
