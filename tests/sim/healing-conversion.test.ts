import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,dummy,member,resetContent,status} from './helpers';
test('a healing link repeats effective healing on other allies only and expires with its status',()=>{
  resetContent();status({id:'test.lamp',kind:'buff',convert:{event:'heal',pct:.3}});
  const {world}=arena(),src=member(world,'healer',[],5,5),lamp=member(world,'tank',[],7,5),ally=member(world,'dps',[],10,5);
  world.applyStatus(lamp,'test.lamp',{srcId:src.id});lamp.hp=ally.hp=1;
  const actual=world.heal(src.id,ally,100);assert.equal(lamp.hp,1+Math.round(actual*.3));
  const hp=lamp.hp;world.removeStatus(lamp,'test.lamp');world.heal(src.id,ally,100);assert.equal(lamp.hp,hp);
});
