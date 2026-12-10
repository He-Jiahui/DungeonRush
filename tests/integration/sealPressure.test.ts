import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS, SIM_DT, type Grade } from '../../src/core/types';
import { createAutoplayBrain } from '../../src/ai/party';
import { createSession } from '../../src/game/session';
import { getItemBase, gradedItem } from '../../src/data/items';
import type { ItemLine } from '../../src/data/gear/attributes';
import { autoTalents, newProfile } from '../../src/meta';
import { standardMain } from '../../src/meta/gear';
import { targetItemLevel } from '../../src/run/sealPressure';

installContent();

function fixedKit(depth: number, level: number, white: boolean) {
  const profile = newProfile();
  for (const cls of CLASS_KEYS) {
    const role = CLASS_ROLE[cls], member = profile.roles[cls];
    member.level = Math.min(20, depth * 2 - 1);
    member.talents = autoTalents(cls, member.level);
    for (const [i, slot] of GEAR_SLOTS.entries()) {
      const starter = member.gear[slot]!;
      const grade: Grade = white ? 'white' : i % 2 ? 'blue' : 'purple';
      const main = standardMain(cls, slot, role);
      const lines: ItemLine[] = [{ attr: main, q: 1 }];
      if (!white) lines.push({ attr: main === 'resolve' ? 'maxHp' : 'resolve', q: 1 });
      if (grade === 'purple') lines.push({ attr: 'brisk', q: 1 });
      member.gear[slot] = gradedItem(starter.uid, getItemBase(starter.baseId)!, grade, level, lines);
    }
  }
  return profile;
}

function play(dungeonId: string, depth: number, ilvl: number, white: boolean, seed = 7) {
  const s = createSession({ dungeonId, depth, seed, partyMode: 'party', role: 'dps' }, fixedKit(depth, ilvl, white), false);
  s.player.brain = createAutoplayBrain('dps', () => s.run);
  for (let tick = 0; !s.run.result && tick < 1200 / SIM_DT; tick++) s.step();
  assert.ok(s.run.result, `${dungeonId} did not settle at depth ${depth}`);
  return s.run.result;
}

test('a white-geared opening challenge can be won with casualties; the next band punishes white gear', () => {
  const shallow = play('gw.outpost', 3, 10, true);
  assert.ok(shallow.success && shallow.deaths > 0);
  const deep = play('dg.emberfall', 5, 10, true);
  assert.ok(!deep.timed && deep.deaths > 0);
});

test('depth six defeats a level-twenty blue and purple kit on the short and long routes', () => {
  for (const id of ['scene.golden-line','dg.emberfall']) {
    const result = play(id, 6, 20, false);
    assert.equal(result.success, false);
    assert.equal(result.failReason, 'deaths');
  }
});

test('geared seats can earn a clean multi-upgrade and a fast under-level party can still overreach', () => {
  assert.equal(targetItemLevel(6),26);
  assert.equal(targetItemLevel(10),30);
  for (const result of [play('gw.outpost',7,27,false), play('gw.outpost',10,30,false), play('scene.golden-line',6,25,false)]) {
    assert.equal(result.deaths,0);
    assert.ok(result.upgrade>=2);
  }
});
