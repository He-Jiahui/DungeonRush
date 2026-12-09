import assert from 'node:assert/strict';
import test from 'node:test';
import { greyWolfDungeons } from '../../src/run/dungeons/greywolf';
import { clearAt, floodFrom, reached } from '../../src/run/validate';
import { makeRun, moveParty } from './helpers';
import { greyWolfPhysics } from '../../src/physics/greywolf';

test('cave steering rejects a shortcut that crosses the deep pit between two walkable ledges', () => {
  const f=makeRun('gw.goblin_caves_4x4',{partyMode:'solo'});
  const physics=greyWolfPhysics(f.world.layout)!;
  assert.equal(physics.segment({x:27.86,y:0,z:14.94},{x:25.7,y:-.1,z:22.2},.45),false);
});

for (const bp of greyWolfDungeons) for (const partyMode of ['solo', 'party'] as const) {
  test(`${bp.info.id} ${partyMode}: secure the relic and summon the guardian at the source exit`, () => {
    const f = makeRun(bp.info.id, { seed: 7, partyMode });
    const { world, director } = f, run = director.state;
    const [,relic,exit] = world.layout.rooms;
    const flood=floodFrom(world.layout,world.layout.spawn,'open');
    for (const site of [relic,exit]) {
      assert.ok(reached(world.layout,flood,site.entry));
      assert.ok(clearAt(world.layout,site.entry,.9,'open'));
    }
    f.tick();
    moveParty(f,exit.center);
    f.tick();
    assert.equal(run.roomIndex,0);
    assert.ok(!world.hostiles().some(e=>e.defId===bp.bosses[0].enemyId));
    moveParty(f,relic.center);
    f.tick();
    assert.equal(run.beat?.type,'recover');
    assert.ok(run.forcesRequired>0);
    f.player.intent.interact=true;
    f.tick();
    assert.ok(run.beat!.actors[0].done);
    for(let i=0;i<600 && !world.layout.doors[0].open;i++) {
      for(const enemy of world.hostiles().filter(e=>e.custom.room==='relic')) world.kill(enemy);
      f.tick();
    }
    assert.equal(run.beats[0]?.grade,'full');
    assert.equal(run.threadTokens,1);
    assert.ok(run.forces>=run.forcesRequired);
    assert.ok(world.layout.doors[0].open);
    assert.equal(world.hostiles().filter(e=>e.defId===bp.bosses[0].enemyId).length,1);
    if(partyMode==='party') {
      f.player.hp=Math.floor(f.player.stats.maxHp/2);
      f.player.intent.interact=true;
      f.tick();
      assert.equal(run.threadTokens,0);
      assert.equal(run.beats[0].aidSpent,true);
    }
    moveParty(f,exit.center);
    f.tick();
    assert.equal(run.beat!.type,'boss');
    assert.equal(run.beat!.actors.length,partyMode==='solo'?1:0);
    const boss=world.hostiles().find(e=>e.defId===bp.bosses[0].enemyId)!;
    if(partyMode==='solo') {
      f.player.intent.interact=true;
      f.tick();
      assert.ok(boss.statuses.some(s=>s.id==='st.staggered'));
    }
    world.kill(boss);
    f.tick();
    assert.equal(run.result?.success,true);
  });
}
