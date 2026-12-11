import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resetContent,arena,dummy,member,run,ability,status} from './helpers';
import {checkStatusAssets,constantMagnitude,type StatusAsset} from '../../src/objects/statusAsset';
import {installStatusAssets,readStatusAsset,storeStatusAsset} from '../../src/objects/statusLibrary';
import {getStatus} from '../../src/core/registry';

test('continuous modifiers use base attributes, layers, time and the holder level curve and expire cleanly',()=>{
  resetContent();const {world}=arena(),e=dummy(world,10,10);e.level=11;
  const base=e.baseStats.poise;
  status({id:'test.continuous',duration:2,maxStacks:3,refresh:'keep',authoredModifiers:[{mode:'continuous',operation:'add',stat:'poise',amount:{...constantMagnitude(2),stat:'poise',coefficient:.5,perStack:3,perSecond:1,levelCurve:[{x:1,y:1},{x:11,y:2}]}}]});
  world.applyStatus(e,'test.continuous');assert.equal(e.stats.poise,base+(4+base*.5)*2);
  run(world,1);world.applyStatus(e,'test.continuous');assert.ok(Math.abs(e.stats.poise-(base+(6+base*.5)*2))<1e-5);
  run(world,1);assert.equal(e.stats.poise,base);assert.equal(world.hasStatus(e,'test.continuous'),false);
});
test('independent periodic timers deliver damage and a contagion skill only to nearby allies of its holder',()=>{
  resetContent();const {world}=arena(),p=member(world,'dps',[],6,5),e=dummy(world,10,5),near=dummy(world,11,5),far=dummy(world,22,5);
  status({id:'test.mark'});ability('test.spread',{effects:[{type:'status',shape:{kind:'target'},affects:'enemies',status:'test.mark'}]});
  status({id:'test.pulse',duration:1.5,authoredModifiers:[{mode:'periodic',interval:.5,action:'damage',target:'holder',radius:0,amount:constantMagnitude(4)}, {mode:'periodic',interval:1,action:'skill',skill:'test.spread',target:'allies',radius:2,amount:constantMagnitude(1)}]});
  world.applyStatus(e,'test.pulse',{srcId:p.id});const hp=e.hp;run(world,.5);assert.equal(e.hp,hp-4);assert.ok(!world.hasStatus(near,'test.mark'));
  run(world,.5);assert.equal(e.hp,hp-8);assert.ok(world.hasStatus(near,'test.mark'));assert.ok(!world.hasStatus(far,'test.mark'));assert.ok(!world.hasStatus(p,'test.mark'));
  run(world,1);assert.equal(e.hp,hp-12);
});
test('native templates keep gameplay hooks across JSON round trips and reject broken pulse references',()=>{
  resetContent();status({id:'test.native',duration:Infinity,invulnerable:true});installStatusAssets();
  const copy:StatusAsset={...readStatusAsset('test.native'),id:'test.copy',name:'Copy'};
  storeStatusAsset(JSON.parse(JSON.stringify(copy)));assert.equal(getStatus(copy.id).duration,Infinity);assert.equal(getStatus(copy.id).invulnerable,true);
  copy.authoredModifiers=[{mode:'periodic',action:'skill',skill:'missing',interval:1,target:'holder',radius:2,amount:constantMagnitude(1)}];
  assert.throws(()=>checkStatusAssets([copy],()=>true,()=>false));
});
