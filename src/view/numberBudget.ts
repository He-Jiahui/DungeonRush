import type { Settings } from '../core/types';
export interface NumberHit {
  mode?: Settings['numberMode'];
  src: number | null;
  target: number;
  amount: number;
  style: string;
  mine: boolean;
  received: boolean;
  large: boolean;
  crit: boolean;
  det?: boolean;
  killed?: boolean;
  heal?: boolean;
  tick?: boolean;
  gear?: boolean;
  area: string;
  center: number;
  x: number;
  y: number;
  z: number;
}
export interface NumberEntry extends NumberHit {
  id: number;
  n: number;
  first: number;
  expires: number;
  window: number;
  priority: number;
  alpha: number;
}
const priority = (h: NumberHit) =>
  h.received && h.large && !h.heal
    ? 0
    : h.mine && h.det
      ? 1
      : h.mine && h.crit
        ? 2
        : h.received && h.large && h.heal
          ? 3
          : h.mine && !h.gear
            ? h.heal
              ? 5
              : 4
            : h.gear
              ? 6
              : 7;
export class NumberBudget {
  entries: NumberEntry[] = [];
  private queue: NumberHit[] = [];
  private serial = 0;
  private starts: number[] = [];
  get recent() {
    return this.starts.length;
  }
  submit(h: NumberHit, mode: Settings['numberMode']) {
    if (mode === 'off' || (mode !== 'all' && !h.mine && !h.received && mode !== 'key')) return;
    this.queue.push({ ...h, mode });
  }
  detonation(src: number, target: number) {
    const h =
      this.queue
        .slice()
        .reverse()
        .find((h) => h.src === src && h.target === target) ??
      this.entries
        .slice()
        .reverse()
        .find((h) => h.src === src && h.target === target);
    if (h) {
      h.det = true;
      h.large = true;
    }
  }
  clear() {
    this.entries = [];
    this.queue = [];
    this.starts = [];
  }
  flush(now: number) {
    let live = 0;
    for (const e of this.entries) if (e.expires > now) this.entries[live++] = e;
    this.entries.length = live;
    while (this.starts.length && now - this.starts[0] >= 0.25 - 1e-8) this.starts.shift();
    if (!this.queue.length) return;
    const groups = new Map<string, NumberHit[]>();
    for (const h of this.queue) {
      if (h.mode === 'key' && !h.crit && !h.det && !h.killed && !(h.large && (h.heal || h.received))) continue;
      const group = groups.get(h.area);
      if (group) group.push(h);
      else groups.set(h.area, [h]);
    }
    this.queue = [];
    const hits: NumberHit[] = [];
    for (const group of groups.values()) {
      group.sort((a, b) => a.center - b.center);
      const targets = new Set<number>();
      const rest: NumberHit[] = [];
      for (const h of group) {
        if (targets.has(h.target) || targets.size < 4) {
          targets.add(h.target);
          hits.push(h);
        } else rest.push(h);
      }
      if (rest.length) {
        const sum = { ...rest[0], target: -1, x: 0, y: 0, z: 0, amount: 0 };
        for (const h of rest) {
          sum.x += h.x / rest.length;
          sum.y += h.y / rest.length;
          sum.z += h.z / rest.length;
          sum.amount += h.amount;
        }
        hits.push(sum);
      }
    }
    for (const h of hits.sort((a, b) => priority(a) - priority(b))) {
      const window = h.tick ? 1 : 0.25;
      const prev = this.entries.find(
        (e) =>
          e.src === h.src &&
          e.target === h.target &&
          e.style === h.style &&
          e.window === window &&
          now - e.first < window,
      );
      const life = h.large ? 1.1 : 0.7;
      if (prev) {
        prev.amount += h.amount;
        prev.n++;
        prev.expires = Math.max(prev.expires, now + life);
        continue;
      }
      if (this.starts.length >= 6) continue;
      const onTarget = this.entries.filter((e) => e.target === h.target);
      const pool = onTarget.length >= 3 ? onTarget : this.entries.length >= 14 ? this.entries : null;
      if (pool) {
        const worst = pool.reduce((a, b) => (a.priority > b.priority ? a : b));
        if (worst.priority <= priority(h)) continue;
        this.entries.splice(this.entries.indexOf(worst), 1);
      }
      this.starts.push(now);
      this.entries.push({
        ...h,
        id: ++this.serial,
        n: 1,
        window,
        first: now,
        expires: now + Math.max(life, h.tick ? 1 : 0),
        priority: priority(h),
        alpha: h.mine || h.received ? 1 : 0.6,
      });
    }
  }
}
