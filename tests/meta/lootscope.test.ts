/**
 * Founding-class loot does not change when more classes join a seat: the same seed rolls the same items before and
 * after a second class is registered in every seat. (Its own file, so the "before" roll sees no stand-in class.)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Item, RunResult } from '../../src/core/types';
import { CLASS_ROLE, ROLES } from '../../src/core/types';
import { makeRng } from '../../src/core/math';
import { getItemBase, getPerk, registerClassContent } from '../../src/data';
import { meta, newProfile } from '../../src/meta';
import { secondClass } from './standin';

registerClassContent();

const result = (over: Partial<RunResult>): RunResult => ({
  dungeonId: 'dg.emberfall', depth: 7, affixes: [], partyMode: 'party', role: 'dps', success: true, timed: true, upgrade: 3,
  elapsed: 400, timeLimit: 500, finalTime: 410, deaths: 0, deathLimit: 8, beats: [], tokens: 0, forcesPct: 100, members: [], score: 1000, ...over,
});

function rollMany(): Item[][] {
  const out: Item[][] = [];
  for (const role of ROLES) {
    for (let seed = 1; seed <= 40; seed++) out.push(meta.applyRunResult(newProfile(), result({ role }), makeRng(seed)).items);
  }
  return out;
}

test('founding-class loot rolls the same items before and after other classes join each seat', () => {
  const before = rollMany();
  for (const seat of ROLES) secondClass(seat);
  const after = rollMany();
  // off-seat items may now carry a perk of the seat's other class (same draw, larger pool); everything else is identical
  const strip = (runs: Item[][]): unknown[] => JSON.parse(JSON.stringify(runs), (k, v) => (k === 'perk' ? undefined : v));
  assert.deepEqual(strip(after), strip(before));
  let samePerks = 0;
  let total = 0;
  after.forEach((items, i) => items.forEach((it, j) => {
    const prev = before[i][j];
    if (!it.perk) return assert.equal(prev.perk, undefined);
    total++;
    const role = ROLES[Math.floor(i / 40)];
    const seat = getItemBase(it.baseId)!.role;
    if (seat === undefined || seat === role) {
      assert.equal(it.perk.id, prev.perk?.id, 'played-seat and shared-base perks are unchanged');
      samePerks++;
    } else {
      const cls = getPerk(it.perk.id)!.cls;
      assert.ok(cls === undefined || CLASS_ROLE[cls] === seat, it.perk.id + ' on a ' + seat + ' base belongs to that seat');
    }
  }));
  assert.ok(total > 20 && samePerks > 10, 'enough perks rolled to mean something (' + samePerks + ' / ' + total + ')');
});
