/**
 * Small behavior-tree runtime (reactive composites, decorators, leaves).
 *
 * Lifecycle contract (see .claude/skills/ai-behavior-trees-utility-ai): every node returns SUCCESS, FAILURE or
 * RUNNING. A parent resets a child as soon as it returns a terminal status and whenever it abandons a RUNNING
 * branch; BehaviorTree resets a terminal root. reset() is idempotent and only clears execution-local state
 * (timers, reservations) — never persistent state such as a cooldown deadline.
 *
 * Trees are built once per agent; tick() allocates nothing.
 */

export const SUCCESS = 0;
export const FAILURE = 1;
export const RUNNING = 2;
export type Status = typeof SUCCESS | typeof FAILURE | typeof RUNNING;

/** Agent working memory. Concrete agents extend it with typed fields (no string-keyed maps on the hot path). */
export class Blackboard {
  /** decision clock in seconds, advanced by BehaviorTree.tick */
  time = 0;
}

export abstract class BtNode<B extends Blackboard> {
  abstract tick(bb: B, dt: number): Status;
  reset(): void {}
}

export abstract class Composite<B extends Blackboard> extends BtNode<B> {
  protected readonly children: BtNode<B>[];
  constructor(children: BtNode<B>[]) {
    super();
    this.children = children;
  }
  override reset(): void {
    for (let i = 0; i < this.children.length; i++) this.children[i].reset();
  }
}

export abstract class Decorator<B extends Blackboard> extends BtNode<B> {
  protected readonly child: BtNode<B>;
  constructor(child: BtNode<B>) {
    super();
    this.child = child;
  }
  override reset(): void {
    this.child.reset();
  }
}

// ───────────── composites ─────────────

/** AND with memory: resumes at the running child. */
export class Sequence<B extends Blackboard> extends Composite<B> {
  private current = 0;
  tick(bb: B, dt: number): Status {
    for (; this.current < this.children.length; this.current++) {
      const child = this.children[this.current];
      const s = child.tick(bb, dt);
      if (s === RUNNING) return RUNNING;
      child.reset();
      if (s === FAILURE) {
        this.current = 0;
        return FAILURE;
      }
    }
    this.current = 0;
    return SUCCESS;
  }
  override reset(): void {
    super.reset();
    this.current = 0;
  }
}

/** OR with memory: resumes at the running child (cannot be preempted by earlier children). */
export class Selector<B extends Blackboard> extends Composite<B> {
  private current = 0;
  tick(bb: B, dt: number): Status {
    for (; this.current < this.children.length; this.current++) {
      const child = this.children[this.current];
      const s = child.tick(bb, dt);
      if (s === RUNNING) return RUNNING;
      child.reset();
      if (s === SUCCESS) {
        this.current = 0;
        return SUCCESS;
      }
    }
    this.current = 0;
    return FAILURE;
  }
  override reset(): void {
    super.reset();
    this.current = 0;
  }
}

/** Priority OR re-evaluated from the first child every tick; a higher child that succeeds or runs aborts the lower running branch. */
export class ReactiveSelector<B extends Blackboard> extends Composite<B> {
  private running = -1;
  tick(bb: B, dt: number): Status {
    for (let i = 0; i < this.children.length; i++) {
      const s = this.children[i].tick(bb, dt);
      if (s !== RUNNING) this.children[i].reset();
      if (s === FAILURE) continue;
      if (this.running !== -1 && this.running !== i) this.children[this.running].reset();
      this.running = s === RUNNING ? i : -1;
      return s;
    }
    if (this.running !== -1) this.children[this.running].reset();
    this.running = -1;
    return FAILURE;
  }
  override reset(): void {
    super.reset();
    this.running = -1;
  }
}

/** AND re-checked from the first child every tick: a guard that stops succeeding aborts the running child behind it. */
export class ReactiveSequence<B extends Blackboard> extends Composite<B> {
  private running = -1;
  tick(bb: B, dt: number): Status {
    for (let i = 0; i < this.children.length; i++) {
      const s = this.children[i].tick(bb, dt);
      if (s !== RUNNING) this.children[i].reset();
      if (s === SUCCESS) continue;
      if (this.running > i) this.children[this.running].reset();
      this.running = s === RUNNING ? i : -1;
      return s;
    }
    this.running = -1;
    return SUCCESS;
  }
  override reset(): void {
    super.reset();
    this.running = -1;
  }
}

export type ParallelPolicy = 'one' | 'all';

/** Ticks every unfinished child each step; remembers finished children so they are not restarted. */
export class Parallel<B extends Blackboard> extends Composite<B> {
  private readonly results: Status[];
  constructor(
    children: BtNode<B>[],
    private readonly successPolicy: ParallelPolicy = 'all',
    private readonly failurePolicy: ParallelPolicy = 'one',
  ) {
    super(children);
    this.results = children.map(() => RUNNING);
  }
  tick(bb: B, dt: number): Status {
    const n = this.children.length;
    let successes = 0;
    let failures = 0;
    for (let i = 0; i < n; i++) {
      if (this.results[i] === RUNNING) {
        const s = this.children[i].tick(bb, dt);
        this.results[i] = s;
        if (s !== RUNNING) this.children[i].reset();
      }
      if (this.results[i] === SUCCESS) successes++;
      else if (this.results[i] === FAILURE) failures++;
    }
    let outcome: Status = RUNNING;
    if ((this.failurePolicy === 'one' && failures > 0) || (this.failurePolicy === 'all' && failures === n)) outcome = FAILURE;
    else if ((this.successPolicy === 'one' && successes > 0) || (this.successPolicy === 'all' && successes === n)) outcome = SUCCESS;
    else if (successes + failures === n) outcome = FAILURE;
    if (outcome !== RUNNING) this.reset();
    return outcome;
  }
  override reset(): void {
    super.reset();
    for (let i = 0; i < this.results.length; i++) this.results[i] = RUNNING;
  }
}

// ───────────── decorators ─────────────

/** NOT: swaps SUCCESS and FAILURE; RUNNING passes through. */
export class Inverter<B extends Blackboard> extends Decorator<B> {
  tick(bb: B, dt: number): Status {
    const s = this.child.tick(bb, dt);
    if (s === RUNNING) return RUNNING;
    this.child.reset();
    return s === SUCCESS ? FAILURE : SUCCESS;
  }
}

/** Turns FAILURE into SUCCESS (optional steps, or "hold the branch while a cooldown blocks"). */
export class ForceSuccess<B extends Blackboard> extends Decorator<B> {
  tick(bb: B, dt: number): Status {
    const s = this.child.tick(bb, dt);
    if (s === RUNNING) return RUNNING;
    this.child.reset();
    return SUCCESS;
  }
}

/** Runs the child while a predicate holds; fails (and aborts the child) as soon as it does not. */
export class Guard<B extends Blackboard> extends Decorator<B> {
  constructor(private readonly predicate: (bb: B) => boolean, child: BtNode<B>) {
    super(child);
  }
  tick(bb: B, dt: number): Status {
    if (!this.predicate(bb)) {
      this.child.reset();
      return FAILURE;
    }
    const s = this.child.tick(bb, dt);
    if (s !== RUNNING) this.child.reset();
    return s;
  }
}

/**
 * Rate-limits the child: after it succeeds, it cannot run again for `seconds` of blackboard time.
 * reset() deliberately keeps the deadline so flickering between branches cannot bypass the cooldown.
 */
export class Cooldown<B extends Blackboard> extends Decorator<B> {
  private readyAt = -Infinity;
  constructor(private readonly seconds: number | ((bb: B) => number), child: BtNode<B>) {
    super(child);
  }
  tick(bb: B, dt: number): Status {
    if (bb.time < this.readyAt) return FAILURE;
    const s = this.child.tick(bb, dt);
    if (s !== RUNNING) this.child.reset();
    if (s === SUCCESS) {
      const cd = typeof this.seconds === 'number' ? this.seconds : this.seconds(bb);
      this.readyAt = bb.time + (Number.isFinite(cd) ? Math.max(0, cd) : 0);
    }
    return s;
  }
  /** seconds until the child may run again (0 when ready) */
  remaining(bb: B): number {
    return Math.max(0, this.readyAt - bb.time);
  }
}

/** Fails the child if it is still RUNNING after `seconds`. */
export class TimeLimit<B extends Blackboard> extends Decorator<B> {
  private elapsed = 0;
  constructor(private readonly seconds: number, child: BtNode<B>) {
    super(child);
  }
  tick(bb: B, dt: number): Status {
    this.elapsed += dt;
    if (this.elapsed > this.seconds) {
      this.child.reset();
      this.elapsed = 0;
      return FAILURE;
    }
    const s = this.child.tick(bb, dt);
    if (s !== RUNNING) {
      this.child.reset();
      this.elapsed = 0;
    }
    return s;
  }
  override reset(): void {
    super.reset();
    this.elapsed = 0;
  }
}

/** Runs the child `count` times (count <= 0 = forever), restarting it after each SUCCESS; a FAILURE fails the repeat. */
export class Repeat<B extends Blackboard> extends Decorator<B> {
  private done = 0;
  constructor(private readonly count: number, child: BtNode<B>) {
    super(child);
  }
  tick(bb: B, dt: number): Status {
    const s = this.child.tick(bb, dt);
    if (s === RUNNING) return RUNNING;
    this.child.reset();
    if (s === FAILURE) {
      this.done = 0;
      return FAILURE;
    }
    this.done++;
    if (this.count > 0 && this.done >= this.count) {
      this.done = 0;
      return SUCCESS;
    }
    return RUNNING;
  }
  override reset(): void {
    super.reset();
    this.done = 0;
  }
}

// ───────────── leaves ─────────────

/** Instant predicate: SUCCESS when it holds, never RUNNING, no side effects. */
export class Condition<B extends Blackboard> extends BtNode<B> {
  constructor(private readonly predicate: (bb: B) => boolean) {
    super();
  }
  tick(bb: B): Status {
    return this.predicate(bb) ? SUCCESS : FAILURE;
  }
}

/** Game-specific work. `run` may return RUNNING across ticks; `onReset` clears its execution-local state. */
export class Action<B extends Blackboard> extends BtNode<B> {
  constructor(
    private readonly run: (bb: B, dt: number) => Status,
    private readonly onReset?: () => void,
  ) {
    super();
  }
  tick(bb: B, dt: number): Status {
    return this.run(bb, dt);
  }
  override reset(): void {
    if (this.onReset) this.onReset();
  }
}

/** RUNNING for `seconds` (a number or a function sampled on entry), then SUCCESS. */
export class Wait<B extends Blackboard> extends BtNode<B> {
  private elapsed = 0;
  private target = -1;
  constructor(private readonly seconds: number | ((bb: B) => number)) {
    super();
  }
  tick(bb: B, dt: number): Status {
    if (this.target < 0) {
      const s = typeof this.seconds === 'number' ? this.seconds : this.seconds(bb);
      this.target = Number.isFinite(s) ? Math.max(0, s) : 0;
    }
    this.elapsed += dt;
    return this.elapsed >= this.target ? SUCCESS : RUNNING;
  }
  override reset(): void {
    this.elapsed = 0;
    this.target = -1;
  }
}

/** Owns the root and the blackboard clock. */
export class BehaviorTree<B extends Blackboard> {
  constructor(readonly root: BtNode<B>, readonly bb: B) {}
  tick(dt: number): Status {
    if (Number.isFinite(dt) && dt > 0) this.bb.time += dt;
    const s = this.root.tick(this.bb, dt);
    if (s !== RUNNING) this.root.reset();
    return s;
  }
  reset(): void {
    this.root.reset();
  }
}
