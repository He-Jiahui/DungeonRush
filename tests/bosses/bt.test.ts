/** Lifecycle tests for the boss behavior-tree runtime (ai-behavior-trees-utility-ai skill contract). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Action, Condition, ReactiveSelector, ReactiveSequence, Sequence, guard, type BtStatus } from '../../src/bosses/bt';

class Probe {
  ticks = 0;
  resets = 0;
  constructor(private readonly after: number, private readonly end: BtStatus = 'success') {}
  readonly node = new Action(
    () => (++this.ticks >= this.after ? this.end : 'running'),
    () => { this.ticks = 0; this.resets++; },
  );
}

test('a lost guard aborts its running action instead of resuming it', () => {
  let sees = true;
  const chase = new Probe(3);
  const seq = new ReactiveSequence([new Condition(() => sees), chase.node]);
  assert.equal(seq.tick(0.1), 'running');
  sees = false;
  assert.equal(seq.tick(0.1), 'failure');
  assert.equal(chase.ticks, 0, 'aborted action was reset');
  assert.ok(chase.resets >= 1);
});

test('a reactive selector pre-empts a running lower branch and resets it', () => {
  let alarm = false;
  const high = new Probe(100);
  const low = new Probe(100);
  const root = new ReactiveSelector([guard(() => alarm, high.node), low.node]);
  root.tick(0.1);
  root.tick(0.1);
  assert.equal(low.ticks, 2);
  alarm = true;
  assert.equal(root.tick(0.1), 'running');
  assert.equal(high.ticks, 1);
  assert.equal(low.ticks, 0, 'low branch reset when abandoned');
  alarm = false;
  root.tick(0.1);
  assert.equal(high.ticks, 0, 'high branch reset when its guard fails');
  assert.equal(low.ticks, 1, 'low branch restarts from scratch');
});

test('a timed action re-entered after success takes its full time again', () => {
  const wait = new Probe(3);
  const seq = new Sequence([wait.node]);
  assert.equal(seq.tick(0.1), 'running');
  assert.equal(seq.tick(0.1), 'running');
  assert.equal(seq.tick(0.1), 'success');
  assert.equal(seq.tick(0.1), 'running', 'second run does not finish instantly');
});

test('memory sequence resumes at the running child; selector falls through failures', () => {
  let first = 0;
  const second = new Probe(2);
  const seq = new Sequence([new Action(() => { first++; return 'success'; }), second.node]);
  seq.tick(0.1);
  seq.tick(0.1);
  assert.equal(first, 1, 'completed child is not re-run while the next one runs');
  const sel = new ReactiveSelector([new Condition(() => false), new Action(() => 'success')]);
  assert.equal(sel.tick(0.1), 'success');
  assert.equal(new ReactiveSelector([new Condition(() => false)]).tick(0.1), 'failure');
});
