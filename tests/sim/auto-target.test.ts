import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { vdist } from '../../src/core/math';
import { SIM_DT, type AbilityDef, type Entity, type IWorld } from '../../src/core/types';
import { registerTestDummy } from '../../src/sim/testing';
import { ability, arena, dummy, member, resetContent } from './helpers';

beforeEach(resetContent);

function request(world: IWorld, player: Entity, spell: AbilityDef) {
  player.loadout = {a1:spell.id};
  player.intent.use = [spell.id];
  world.step(SIM_DT);
  assert.equal(player.action?.abilityId, spell.id);
  return player.action!;
}

test('ordinary enemy spells honor a reachable lock and fall back to the nearest visible enemy', () => {
  const spell = ability('t.strike',{targeting:'enemy', range:12, castTime:.5});
  for (const blocked of [false, true]) {
    const {world} = arena();
    const player = member(world,'dps',[spell],10,10,true);
    const near = dummy(world,10,7);
    const far = dummy(world,18,10);
    player.intent.targetId = far.id;
    if (blocked) world.lineOfSight = (_,to) => to.x < 15;
    assert.equal(request(world,player,spell).targetId, blocked ? near.id : far.id);
  }
});

test('execute and single heal automatically choose the lowest health fraction in reach', () => {
  const execute = ability('t.execute',{targeting:'enemy',range:10,castTime:.5,effects:[
    {type:'branch',subject:'target',condition:{kind:'healthBelow',fraction:.3},then:[]},
  ]});
  const heal = ability('t.heal',{targeting:'ally',range:10,castTime:.5});
  for (const spell of [execute,heal]) {
    const {world} = arena();
    const player = member(world,'dps',[spell],10,10,true);
    const spawn = (x:number) => spell===heal ? member(world,'tank',[],x,10) : dummy(world,x,10);
    const close = spawn(12), low = spawn(17), beyond = spawn(25);
    low.hp *= .2;
    beyond.hp *= .05;
    player.intent.targetId = close.id;
    assert.equal(request(world,player,spell).targetId,low.id);
  }
});

test('an interrupt finds a casting enemy behind the player even with a different target locked', () => {
  const kick = ability('t.stop',{targeting:'direction',range:18,castTime:.1,effects:[
    {type:'interrupt',shape:{kind:'line',length:18,width:2}},
  ]});
  const cast = ability('t.windup',{targeting:'none',castTime:2,interruptible:true});
  registerTestDummy('mob.casting',{abilities:[cast.id]});
  const {world} = arena();
  const player = member(world,'dps',[kick],10,10,true);
  const caster = world.spawnEnemy('mob.casting',{x:10,z:3});
  player.intent.targetId = dummy(world,10,13).id;
  assert.ok(world.tryUseAbility(caster,cast.id));
  assert.equal(request(world,player,kick).targetId,caster.id);
});

test('area healing fits two badly injured allies between their positions over a larger healthy group', () => {
  const heal = ability('t.pool',{targeting:'ground',range:20,castTime:.5,effects:[
    {type:'heal',shape:{kind:'circle',at:'aim',radius:4},amount:{base:100}},
  ]});
  const {world} = arena(40,40);
  const player = member(world,'healer',[heal],10,10,true);
  member(world,'tank',[],9,12);
  member(world,'dps',[],11,12);
  const first = member(world,'dps',[],20,18), second = member(world,'dps',[],27,18);
  first.hp *= .15;
  second.hp *= .35;
  const {aimPoint} = request(world,player,heal);
  assert.ok(vdist(aimPoint,first.pos) <= 4 && vdist(aimPoint,second.pos) <= 4);
});

test('area damage values coverage over a lone locked enemy and respects a manually confirmed cast', () => {
  const blast = ability('t.blast',{targeting:'ground',range:14,castTime:.5,effects:[
    {type:'damage',shape:{kind:'circle',at:'aim',radius:3},amount:{base:100}},
  ]});
  for (const manual of [false,true]) {
    const {world} = arena();
    const player = member(world,'dps',[blast],10,10,true);
    const lone = dummy(world,10,5);
    player.intent.targetId = lone.id;
    player.intent.aimPoint = lone.pos;
    if (manual) player.intent.placements = [{abilityId:blast.id,point:lone.pos}];
    const group = [dummy(world,15,18),dummy(world,20,18),dummy(world,17,20)];
    const {aimPoint} = request(world,player,blast);
    if (manual) assert.deepEqual(aimPoint,lone.pos);
    else assert.ok(group.every(e => vdist(e.pos,aimPoint) <= 3));
  }
});
