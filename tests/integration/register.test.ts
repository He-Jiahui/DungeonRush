import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allAbilities, allAffixes, allClasses, allEnemies, allStatuses } from '../../src/core/registry';
import { PERKS } from '../../src/data';
import { registerSimContent } from '../../src/sim';
import { registerClassContent } from '../../src/data';
import { registerAi } from '../../src/ai';
import { registerBosses } from '../../src/bosses';
import { registerRunContent } from '../../src/run';

test('every content registrar is safe to call twice and registers nothing new the second time', () => {
  const all = (): void => {
    registerSimContent();
    registerClassContent();
    registerAi();
    registerBosses();
    registerRunContent();
  };
  all();
  const counts = (): number[] => [allStatuses().length, allEnemies().length, allAffixes().length, allClasses().length, allAbilities().length, PERKS.length];
  const first = counts();
  assert.doesNotThrow(all);
  assert.deepEqual(counts(), first);
});
