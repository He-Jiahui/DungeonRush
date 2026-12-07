import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arena,dummy,member,resetContent,status} from './helpers';

test('a health threshold triggers once on crossing and is consumed before secondary healing',()=>{
  resetContent();status({id:'test.vigil',kind:'buff',threshold:{below:.2,effects:[{type:'heal',shape:{kind:'target'},amount:{base:160}}]}});
  const {world}=arena(),p=member(world,'dps',[],4,4),foe=dummy(world,8,4);
  p.hp=Math.ceil(.2*p.stats.maxHp)+10;world.applyStatus(p,'test.vigil',{srcId:p.id});
  const before=p.hp;world.dealDamage(foe.id,p,30,{raw:true,ignoreArmor:true});
  assert.equal(p.hp,before-30+160);assert.ok(!world.hasStatus(p,'test.vigil'));
});
