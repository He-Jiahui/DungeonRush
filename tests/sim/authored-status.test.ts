import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resetContent,arena,dummy,member,run,ability,status} from './helpers';
import {checkStatusAssets,constantMagnitude,type StatusAsset} from '../../src/objects/statusAsset';
import {installStatusAssets,readStatusAsset,storeStatusAsset} from '../../src/objects/statusLibrary';
import {getStatus} from '../../src/core/registry';

test('divide, override and expiration restore earlier continuous modifiers in order',()=>{
  resetContent();const {world}=arena(),e=dummy(world,10,10);
  const base=e.baseStats.moveSpeed;
  status({id:'test.slow',duration:2,authoredModifiers:[
    {mode:'continuous',operation:'divide',stat:'moveSpeed',amount:constantMagnitude(2)}]});
  status({id:'test.root',duration:1,authoredModifiers:[
    {mode:'continuous',operation:'override',stat:'moveSpeed',amount:constantMagnitude(0)}]});
  world.applyStatus(e,'test.slow');assert.equal(e.stats.moveSpeed,base/2);
  world.applyStatus(e,'test.root');assert.equal(e.stats.moveSpeed,0);
  run(world,1.05);assert.equal(e.stats.moveSpeed,base/2);
  run(world,1);assert.equal(e.stats.moveSpeed,base);
});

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
test('overlapping allied auras add independently and leaving each radius removes only its modifiers',()=>{
  resetContent();const {world}=arena(),a=member(world,'tank',[],5,5),b=member(world,'healer',[],7,5),target=member(world,'dps',[],6,5),enemy=dummy(world,6,6);
  const before=target.stats.poise,hostile=enemy.stats.poise;
  status({id:'test.aura',kind:'buff',aura:true,auraRadius:3,mods:[{stat:'poise',add:7}]});
  world.applyStatus(a,'test.aura');world.applyStatus(b,'test.aura');assert.equal(target.stats.poise,before+14);assert.equal(enemy.stats.poise,hostile);
  world.teleport(a,{x:20,z:20},0);run(world,.1);assert.equal(target.stats.poise,before+7);
  world.removeStatus(b,'test.aura');assert.equal(target.stats.poise,before);
});
test('refreshing a periodic timer can restart its clock independently of stack count and remaining duration',()=>{
  resetContent();const {world}=arena(),e=dummy(world,10,10);const hp=e.hp;
  status({id:'test.clock',kind:'debuff',duration:3,refresh:'keep',maxStacks:1,tickRefresh:true,authoredModifiers:[{mode:'periodic',interval:1,action:'damage',target:'holder',radius:0,amount:constantMagnitude(3)}]});
  world.applyStatus(e,'test.clock');run(world,.75);world.applyStatus(e,'test.clock');run(world,.5);assert.equal(e.hp,hp);run(world,.5);assert.equal(e.hp,hp-3);assert.equal(world.getStatus(e,'test.clock')?.stacks,1);
});
