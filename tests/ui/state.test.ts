import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newItemCount, type HubState } from '../../src/ui/screens/state';
import type { UiCtx } from '../../src/ui/context';

const ctxWith = (uids: string[]): UiCtx => ({ app: { profile: { inventory: uids.map((uid) => ({ uid })) } } } as unknown as UiCtx);
const stateWith = (uids: string[]): HubState => ({
  tab: 'play', classKey: 'dps', dungeonId: null, depth: 1, partyMode: 'party', gearFilter: 'all', gearSort: 'rarity', gearSelected: null, talentFocus: null,
  newItems: new Set(uids),
});

test('new-item badge counts only fresh loot still in the bag', () => {
  assert.equal(newItemCount(ctxWith(['a', 'b', 'c']), stateWith([])), 0);
  assert.equal(newItemCount(ctxWith(['a', 'b', 'c']), stateWith(['a', 'c'])), 2);
  // equipped or salvaged items leave the inventory and stop counting
  assert.equal(newItemCount(ctxWith(['b']), stateWith(['a', 'c'])), 0);
});
