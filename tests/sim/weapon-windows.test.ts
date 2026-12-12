import assert from 'node:assert/strict';
import test from 'node:test';
import { installContent } from '../../src/content';
import {axes} from '../../src/timeline/axis';
import { KITS } from '../../src/data';
import { getAbility } from '../../src/core/registry';
import { effectPayloads } from '../../src/core/effectPayloads';
import { specsFor } from '../../src/core/specs';
import { SIM_DT } from '../../src/core/types';
import { createSession } from '../../src/game/session';
import { HitStop, frameTimes } from '../../src/game/feel';
import { newProfile } from '../../src/meta/profile';
import { checkUse } from '../../src/sim/abilities';
import study from '../../src/art/study-motion.json';
import native from '../../src/art/combat-motion.json';

installContent();
test('each basic chain saves the stronger contact for its final direct or projectile hit', () => {
  for (const kit of KITS) for (const spec of specsFor(kit.def)) {
    const opener = getAbility(spec.kit.basic);
    const back = getAbility(opener.comboNext!);
    const finish = getAbility(back.comboNext!);
    for (const action of [opener, back, finish]) {
      const axis = axes.get(action.id)!;
      const hit = effectPayloads(action.effects).find(e => e.type === 'damage');
      assert.ok(hit, action.id);
      assert.equal(hit.feel ?? 'small', action === finish ? 'medium' : 'small', action.id);
      assert.equal(axis.primaryHitOnly, true, action.id);
      if (!action.tags?.includes('melee')) continue;
      const swing = axis.clips.find(c => c.key === 'swing')!;
      const edgeAtContact = swing.trim / swing.duration;
      assert.equal(swing.trigger, 'release');
      assert.ok(edgeAtContact > .5 && edgeAtContact < .8, action.id);
      assert.ok(Math.abs(edgeAtContact + swing.speed - 1) < .0001, action.id);
      assert.ok(swing.duration <= axis.recovery, action.id);
      if (action === finish) {
        const approach = axis.clips.find(c => c.key === 'approach')!;
        assert.equal(approach.trigger, 'start');
        const gap = axis.windup - approach.at - approach.duration;
        assert.ok(gap >= -1e-12 && gap < .00001, action.id);
        assert.ok(Math.abs(approach.speed - edgeAtContact) < .0001, action.id);
      }
    }
  }
});

test('each playable action binds a real pose and ordered frame windows without changing its effects or cost',()=>{
  for(const kit of KITS)for(const authored of kit.abilities){
    const a=getAbility(authored.id), m=a.motion;
    assert.ok(m,a.id);
    assert.ok(m.clip in study || m.clip in native,a.id);
    assert.ok(m.contact>=0&&m.contact<1,a.id);
    assert.equal(a.castTime,m.windup/60);
    assert.equal(a.recovery,m.recover/60);
    assert.ok(m.dodge>=0&&m.dodge<=m.recover&&m.link>=0&&m.link<=m.recover);
    const axis=axes.get(a.id)!;
    assert.deepEqual(a.effects,axis.events.filter(k=>k.phase==='release'&&k.at===0).map(k=>k.effect));
    assert.deepEqual(a.channelEffects??[],axis.events.filter(k=>k.phase==='pulse').map(k=>k.effect));
    assert.deepEqual([a.cost,a.cooldown],[authored.cost,authored.cooldown]);
  }
});
test('melee release and damage share a tick; dodge and chain open on their individual frames',()=>{
  const s=createSession({classKey:'dps',role:'dps',dungeonId:'dg.emberfall',depth:1,seed:242,partyMode:'solo'},newProfile());
  const w=s.world,p=s.player;
  const target=w.spawnEnemy('mob.ember.crusher',w.nearestWalkable({x:p.pos.x,z:p.pos.z+1.5},.5));
  target.brain=null;
  const basic=p.loadout.basic!, m=getAbility(basic).motion!;
  const ticks:Record<string,number>={};
  w.onEvent(ev=>{
    if(ev.type==='abilityRelease'&&ev.id===p.id&&ev.abilityId===basic)ticks.release=w.tick;
    if(ev.type==='damage'&&ev.targetId===target.id&&ev.abilityId===basic)ticks.damage=w.tick;
  });
  assert.ok(w.tryUseAbility(p,basic,{targetId:target.id,point:target.pos}));
  while(w.tick<90&&p.action?.phase==='windup')s.step();
  assert.equal(p.action?.phase,'recovery');
  assert.ok(ticks.release>0);
  assert.equal(ticks.damage,ticks.release);
  const action=p.action!;
  const world=w as Parameters<typeof checkUse>[0];
  for(const [id,frame] of [[basic,m.link],[p.loadout.dodge!,m.dodge]] as const){
    action.t=(frame-1)*action.duration/m.recover;
    assert.equal(checkUse(world,p,id,undefined).check,'busy');
    action.t=frame*action.duration/m.recover;
    assert.equal(checkUse(world,p,id,undefined).check,'ok');
  }
});
test('short light impacts survive a slow frame and never slow the LAN authority',()=>{
  const stop=new HitStop();
  stop.trigger(.027);
  const scaled=stop.update(2*SIM_DT);
  assert.ok(scaled>0&&scaled<1);
  assert.equal(stop.remaining,0);
  assert.equal(stop.update(SIM_DT),1);
  assert.equal(frameTimes(SIM_DT,scaled,true).simulation,0);
});
