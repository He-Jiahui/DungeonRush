/**
 * Compact behavior-tree runtime for boss brains.
 *
 * Lifecycle contract (ai-behavior-trees-utility-ai skill): every node returns 'success' | 'failure' | 'running';
 * a parent resets a child as soon as it returns a terminal status and whenever it abandons a running child.
 * reset() is idempotent and clears only execution-local state. Trees are built once per boss at spawn and
 * tick without allocating; the blackboard is the boss runtime object the leaf closures were built over.
 */

export type BtStatus = 'success' | 'failure' | 'running';

export interface BtNode {
  tick(dt: number): BtStatus;
  reset(): void;
}

/** instantaneous predicate: success / failure, never running */
export class Condition implements BtNode {
  constructor(private readonly test: () => boolean) {}
  tick(): BtStatus {
    return this.test() ? 'success' : 'failure';
  }
  reset(): void {}
}

/** leaf that does work; onReset clears whatever the action holds while running */
export class Action implements BtNode {
  constructor(
    private readonly run: (dt: number) => BtStatus,
    private readonly onReset?: () => void,
  ) {}
  tick(dt: number): BtStatus {
    return this.run(dt);
  }
  reset(): void {
    this.onReset?.();
  }
}

abstract class Composite implements BtNode {
  protected running = -1;
  protected readonly children: BtNode[];
  constructor(children: BtNode[]) {
    this.children = children;
  }
  abstract tick(dt: number): BtStatus;
  reset(): void {
    this.running = -1;
    for (const c of this.children) c.reset();
  }
  /** abandon the previously running child when a different one takes over */
  protected switchTo(index: number): void {
    if (this.running !== -1 && this.running !== index) this.children[this.running].reset();
    this.running = index;
  }
}

/**
 * Priority fallback that re-evaluates from the first child every tick, so a higher-priority branch
 * pre-empts a running lower one (which is reset).
 */
export class ReactiveSelector extends Composite {
  tick(dt: number): BtStatus {
    for (let i = 0; i < this.children.length; i++) {
      const s = this.children[i].tick(dt);
      if (s === 'failure') {
        if (this.running === i) this.running = -1;
        this.children[i].reset();
        continue;
      }
      this.switchTo(i);
      if (s === 'running') return 'running';
      this.children[i].reset();
      this.running = -1;
      return 'success';
    }
    this.switchTo(-1);
    return 'failure';
  }
}

/**
 * AND that re-checks every child from the start each tick: a guard condition in front of a running
 * action keeps being evaluated and aborts (resets) the action the moment it fails.
 */
export class ReactiveSequence extends Composite {
  tick(dt: number): BtStatus {
    for (let i = 0; i < this.children.length; i++) {
      const s = this.children[i].tick(dt);
      if (s === 'success') {
        this.children[i].reset();
        continue;
      }
      if (s === 'failure') {
        this.children[i].reset();
        this.switchTo(-1);
        return 'failure';
      }
      this.switchTo(i);
      return 'running';
    }
    this.switchTo(-1);
    return 'success';
  }
}

/** memory AND: resumes at the running child instead of re-checking earlier ones */
export class Sequence extends Composite {
  tick(dt: number): BtStatus {
    let i = this.running === -1 ? 0 : this.running;
    for (; i < this.children.length; i++) {
      const s = this.children[i].tick(dt);
      if (s === 'running') {
        this.running = i;
        return 'running';
      }
      this.children[i].reset();
      if (s === 'failure') {
        this.running = -1;
        return 'failure';
      }
    }
    this.running = -1;
    return 'success';
  }
}

/** shorthand: run action only while cond holds (a ReactiveSequence of the two) */
export const guard = (cond: () => boolean, action: BtNode): BtNode => new ReactiveSequence([new Condition(cond), action]);
