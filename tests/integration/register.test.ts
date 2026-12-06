import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allAffixes, allEnemies, allStatuses } from '../../src/core/registry';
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
  const counts = [allStatuses().length, allEnemies().length, allAffixes().length];
  assert.doesNotThrow(all);
  assert.deepEqual([allStatuses().length, allEnemies().length, allAffixes().length], counts);
});
