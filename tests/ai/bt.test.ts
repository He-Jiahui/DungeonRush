import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  Action,
  BehaviorTree,
  Blackboard,
  BtNode,
  Condition,
  Cooldown,
  FAILURE,
  ForceSuccess,
  Inverter,
  Parallel,
  ReactiveSelector,
  ReactiveSequence,
  Repeat,
  RUNNING,
  Selector,
  Sequence,
  type Status,
  SUCCESS,
  TimeLimit,
  Wait,
} from '../../src/ai/bt';

class BB extends Blackboard {
  sees = false;
  flag = false;
}

/** counts ticks and resets so lifecycle bugs show up as numbers */
class Probe extends BtNode<BB> {
  ticks = 0;
  resets = 0;
  constructor(private readonly after: number, private readonly end: Status = SUCCESS) {
    super();
  }
  tick(): Status {
    return ++this.ticks >= this.after ? this.end : RUNNING;
  }
  override reset(): void {
    this.ticks = 0;
    this.resets++;
  }
}

test('reactive sequence aborts the running action when its guard fails', () => {
  const bb = new BB();
  const chase = new Probe(3);
  const seq = new ReactiveSequence<BB>([new Condition((b) => b.sees), chase]);
  bb.sees = true;
  assert.equal(seq.tick(bb, 0.1), RUNNING);
  assert.equal(chase.ticks, 1);
  bb.sees = false;
  assert.equal(seq.tick(bb, 0.1), FAILURE);
  assert.equal(chase.ticks, 0, 'aborted action was reset');
  assert.ok(chase.resets >= 1);
});

test('reactive selector preempts a lower running branch and resets it', () => {
  const bb = new BB();
  const attack = new Probe(5);
  const patrol = new Probe(100);
  const root = new ReactiveSelector<BB>([new ReactiveSequence<BB>([new Condition((b) => b.sees), attack]), patrol]);
  assert.equal(root.tick(bb, 0.1), RUNNING);
  assert.equal(root.tick(bb, 0.1), RUNNING);
  assert.equal(patrol.ticks, 2);
  bb.sees = true;
  assert.equal(root.tick(bb, 0.1), RUNNING);
  assert.equal(attack.ticks, 1);
  assert.equal(patrol.ticks, 0, 'patrol was aborted cleanly');
  bb.sees = false;
  assert.equal(root.tick(bb, 0.1), RUNNING);
  assert.equal(attack.ticks, 0, 'attack aborted when the guard dropped');
  assert.equal(patrol.ticks, 1, 'patrol restarted from scratch');
});

test('memory sequence resumes at the running child and does not re-check earlier children', () => {
  const bb = new BB();
  let guardTicks = 0;
  const work = new Probe(3);
  const seq = new Sequence<BB>([new Condition(() => (guardTicks++, true)), work]);
  assert.equal(seq.tick(bb, 0.1), RUNNING);
  assert.equal(seq.tick(bb, 0.1), RUNNING);
  assert.equal(seq.tick(bb, 0.1), SUCCESS);
  assert.equal(guardTicks, 1);
});

test('selector falls through failures and returns the first non-failure', () => {
  const bb = new BB();
  const sel = new Selector<BB>([new Condition(() => false), new Probe(2), new Probe(1)]);
  assert.equal(sel.tick(bb, 0.1), RUNNING);
  assert.equal(sel.tick(bb, 0.1), SUCCESS);
});

test('wait takes its full duration every run (accumulator reset on completion)', () => {
  const bb = new BB();
  const tree = new BehaviorTree<BB>(new Wait<BB>(0.3), bb);
  let n = 0;
  while (tree.tick(0.1) === RUNNING) n++;
  assert.equal(n, 2);
  n = 0;
  while (tree.tick(0.1) === RUNNING) n++;
  assert.equal(n, 2, 'second run also waits');
});

test('cooldown blocks re-entry and survives branch aborts', () => {
  const bb = new BB();
  let fired = 0;
  const attack = new Cooldown<BB>(1, new Action<BB>(() => (fired++, SUCCESS)));
  const tree = new BehaviorTree<BB>(new ReactiveSelector<BB>([new ReactiveSequence<BB>([new Condition((b) => b.flag), attack]), new Probe(1000)]), bb);
  bb.flag = true;
  tree.tick(0.1);
  assert.equal(fired, 1);
  tree.tick(0.1);
  assert.equal(fired, 1, 'still cooling down');
  // flicker out of and back into the branch: the deadline must hold
  bb.flag = false;
  tree.tick(0.1);
  bb.flag = true;
  tree.tick(0.1);
  assert.equal(fired, 1);
  for (let i = 0; i < 10; i++) tree.tick(0.1);
  assert.equal(fired, 2, 'fires again after the cooldown');
  assert.ok(attack.remaining(bb) > 0);
});

test('force success holds a branch while its child fails', () => {
  const bb = new BB();
  assert.equal(new ForceSuccess<BB>(new Condition(() => false)).tick(bb, 0.1), SUCCESS);
  assert.equal(new ForceSuccess<BB>(new Probe(2)).tick(bb, 0.1), RUNNING);
});

test('inverter swaps terminal statuses and passes running through', () => {
  const bb = new BB();
  assert.equal(new Inverter<BB>(new Condition(() => true)).tick(bb, 0.1), FAILURE);
  assert.equal(new Inverter<BB>(new Condition(() => false)).tick(bb, 0.1), SUCCESS);
  assert.equal(new Inverter<BB>(new Probe(3)).tick(bb, 0.1), RUNNING);
});

test('time limit fails a child that runs too long and resets it', () => {
  const bb = new BB();
  const slow = new Probe(100);
  const lim = new TimeLimit<BB>(0.25, slow);
  assert.equal(lim.tick(bb, 0.1), RUNNING);
  assert.equal(lim.tick(bb, 0.1), RUNNING);
  assert.equal(lim.tick(bb, 0.1), FAILURE);
  assert.equal(slow.ticks, 0);
  assert.equal(lim.tick(bb, 0.1), RUNNING, 'starts a fresh budget');
});

test('repeat runs its child n times and resets it between runs', () => {
  const bb = new BB();
  const child = new Probe(2);
  const rep = new Repeat<BB>(3, child);
  const seen: Status[] = [];
  for (let i = 0; i < 6; i++) seen.push(rep.tick(bb, 0.1));
  assert.deepEqual(seen, [RUNNING, RUNNING, RUNNING, RUNNING, RUNNING, SUCCESS]);
  assert.equal(child.resets, 3);
  const failing = new Repeat<BB>(0, new Condition(() => false));
  assert.equal(failing.tick(bb, 0.1), FAILURE);
});

test('parallel does not restart finished children', () => {
  const bb = new BB();
  const quick = new Probe(1);
  const slow = new Probe(3);
  const par = new Parallel<BB>([quick, slow], 'all', 'one');
  assert.equal(par.tick(bb, 0.1), RUNNING);
  assert.equal(par.tick(bb, 0.1), RUNNING);
  assert.equal(par.tick(bb, 0.1), SUCCESS);
  assert.equal(quick.resets, 2, 'reset once when it finished and once when the parallel completed');
});

test('behavior tree advances the blackboard clock and resets a terminal root', () => {
  const bb = new BB();
  const probe = new Probe(2);
  const tree = new BehaviorTree<BB>(probe, bb);
  tree.tick(0.5);
  assert.equal(bb.time, 0.5);
  assert.equal(tree.tick(0.5), SUCCESS);
  assert.equal(probe.ticks, 0);
  tree.tick(Number.NaN);
  assert.equal(bb.time, 1, 'non-finite dt does not poison the clock');
});
