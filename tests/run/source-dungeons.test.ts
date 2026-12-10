import assert from 'node:assert/strict';
import test from 'node:test';
import { greyWolfDungeons } from '../../src/run/dungeons/greywolf';
import { clearAt, floodFrom, reached } from '../../src/run/validate';
import { makeRun, moveParty } from './helpers';
import { installContent } from '../../src/content';
import { keystones } from '../../src/run/keystones';
import { getBlueprint } from '../../src/run/dungeons';

installContent();
test('all goblin cave sizes are retired from the playable catalog', () => {
  for (const suffix of ['', '_3x3','_4x4','_5x5']) assert.throws(()=>getBlueprint('gw.goblin_caves'+suffix),/unknown dungeon/);
});

for (const bp of greyWolfDungeons) for (const partyMode of ['solo', 'party'] as const) {
  test(`${bp.info.id} ${partyMode}: complete the landmark objective, choose a flank and summon the guardian`, () => {
    const f = makeRun(bp.info.id, { seed: 7, partyMode });
    const { world, director } = f, run = director.state;
    const [,relic,muster,exit] = world.layout.rooms;
    const flood=floodFrom(world.layout,world.layout.spawn,'open');
    for (const site of [relic,muster,exit]) {
      assert.ok(reached(world.layout,flood,site.entry));
      assert.ok(clearAt(world.layout,site.entry,.9,'open'));
    }
    f.tick();
    moveParty(f,exit.entry);
    f.tick();
    assert.equal(run.roomIndex,0);
    assert.ok(!world.hostiles().some(e=>e.defId===bp.bosses[0].enemyId));
    moveParty(f,relic.center);
    f.tick();
    assert.equal(run.beat?.type,'recover');
    assert.ok(run.forcesRequired>0);
    const rule=keystones[bp.info.id];
    if(rule.task==='priority')world.kill(world.hostiles().find(e=>!e.custom.optional && e.defId===rule.lead)!);
    for(let i=0;i<420 && run.beat!.actors.some(a=>!a.done);i++) {
      const station=run.beat!.actors.find(a=>!a.done)!;
      moveParty(f,station);
      f.player.intent.interact=true;
      f.tick();
    }
    assert.ok(run.beat!.actors.every(a=>a.done));
    for(let i=0;i<600 && !run.beat?.grade;i++) {
      for(const enemy of world.hostiles().filter(e=>e.custom.room==='relic' && !e.custom.optional)) world.kill(enemy);
      f.tick();
    }
    assert.equal(run.beats[0]?.grade,'full');
    assert.equal(run.threadTokens,1);
    assert.ok(world.layout.doors[0].open);
    assert.equal(world.layout.doors[1].open,false);
    if(partyMode==='party') {
      f.player.hp=Math.floor(f.player.stats.maxHp/2);
      f.player.intent.interact=true;
      f.tick();
      assert.equal(run.threadTokens,0);
      assert.equal(run.beats[0].aidSpent,true);
    }
    moveParty(f,muster.entry);
    f.tick();
    assert.equal(run.beat!.type,'counterattack');
    const signal=run.beat!.actors[0];
    for(let i=0;i<900 && !run.beat!.grade;i++) {
      const waves=world.hostiles().filter(e=>e.tags.includes('run:wave'));
      if(partyMode==='party' && !signal.used) {
        if(signal.usable)f.player.intent.interact=true;
      } else for(const e of waves)world.kill(e);
      f.tick();
    }
    assert.equal(run.beat!.grade,partyMode==='party'?'full':'partial');
    assert.equal(run.rooms[2].wave,3);
    assert.equal(world.layout.doors[1].open,false);
    const flank=world.hostiles().find(e=>e.custom.optional && e.tier==='elite')!;
    for(const enemy of world.hostiles().filter(e=>e.packId===flank.packId)) world.kill(enemy);
    f.tick();
    assert.ok(run.forces>=run.forcesRequired);
    assert.ok(world.layout.doors[1].open);
    assert.equal(world.hostiles().filter(e=>e.defId===bp.bosses[0].enemyId).length,1);
    moveParty(f,exit.entry);
    f.tick();
    assert.equal(run.beat!.type,'boss');
    assert.equal(run.beat!.actors.length,1);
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
