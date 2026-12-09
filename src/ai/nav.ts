/**
 * Grid navigation over DungeonLayout.solid: 8-direction A* (octile heuristic, no corner cutting, wall-hugging
 * penalty for clearance), line-of-sight string pulling with an agent-radius corridor check, and a per-entity
 * path cache for steering. One instance per world (WeakMap); door changes invalidate regions and cached paths.
 * See .claude/skills/game-ai (pathfinding, stuck guards).
 */
import { isFiniteVec } from '../core/math';
import type { DungeonLayout, Entity, INav, IWorld, Vec2 } from '../core/types';
import {greyWolfPhysics,type GreyWolfPhysics} from '../physics/greywolf';

export const NAV_TUNING = {
  /** replan when the goal moved further than this since the last plan (m) */
  replanGoalMove: 1.5,
  /** never replan one agent more often than this (s) */
  replanInterval: 0.4,
  /** walk straight when the goal is visible and closer than this (m) */
  directMax: 36,
  /** corridor half-width used by line-of-sight smoothing and direct-walk checks (m) */
  clearance: 0.35,
  /** extra step cost (fraction of a cell) for cells touching a wall — keeps paths off the walls */
  wallPenalty: 0.7,
  /** progress window for the stuck guard */
  stuckWindow: 0.7,
  stuckDist: 0.2,
};

const SQRT2 = Math.SQRT2;
const DC = [1, -1, 0, 0, 1, 1, -1, -1];
const DR = [0, 0, 1, -1, 1, -1, 1, -1];

/** binary min-heap of cell indices with decrease-key (no duplicates, no per-search allocation) */
class IndexHeap {
  private heap: Int32Array;
  private pos: Int32Array;
  private key: Float64Array;
  size = 0;
  constructor(n: number) {
    this.heap = new Int32Array(n);
    this.pos = new Int32Array(n).fill(-1);
    this.key = new Float64Array(n);
  }
  clear(): void {
    for (let i = 0; i < this.size; i++) this.pos[this.heap[i]] = -1;
    this.size = 0;
  }
  push(i: number, k: number): void {
    let p = this.pos[i];
    if (p === -1) {
      p = this.size++;
      this.heap[p] = i;
      this.pos[i] = p;
      this.key[i] = k;
      this.up(p);
    } else if (k < this.key[i]) {
      this.key[i] = k;
      this.up(p);
    }
  }
  pop(): number {
    const top = this.heap[0];
    this.pos[top] = -1;
    this.size--;
    if (this.size > 0) {
      const last = this.heap[this.size];
      this.heap[0] = last;
      this.pos[last] = 0;
      this.down(0);
    }
    return top;
  }
  private up(p: number): void {
    const h = this.heap;
    const node = h[p];
    const k = this.key[node];
    while (p > 0) {
      const parent = (p - 1) >> 1;
      const pn = h[parent];
      if (this.key[pn] <= k) break;
      h[p] = pn;
      this.pos[pn] = p;
      p = parent;
    }
    h[p] = node;
    this.pos[node] = p;
  }
  private down(p: number): void {
    const h = this.heap;
    const node = h[p];
    const k = this.key[node];
    const n = this.size;
    for (;;) {
      let c = 2 * p + 1;
      if (c >= n) break;
      if (c + 1 < n && this.key[h[c + 1]] < this.key[h[c]]) c++;
      if (this.key[h[c]] >= k) break;
      h[p] = h[c];
      this.pos[h[c]] = p;
      p = c;
    }
    h[p] = node;
    this.pos[node] = p;
  }
}

interface AgentNav {
  path: Vec2[] | null;
  idx: number;
  goal: Vec2;
  planT: number;
  version: number;
  directOk: boolean;
  directT: number;
  directGoal: Vec2;
  progressPos: Vec2;
  progressT: number;
  blocked: boolean;
  nudgeUntil: number;
  nudgeSign: number;
  lastSeen: number;
  /**
   * the previous call asked to walk: brains clear their intent at the start of every tick, so the stuck guard
   * must remember what was asked instead of reading the intent back
   */
  pushing: boolean;
}

export class GridNav implements INav {
  private readonly source:GreyWolfPhysics|null;
  readonly layout: DungeonLayout;
  private readonly cols: number;
  private readonly rows: number;
  private readonly cell: number;
  private readonly ox: number;
  private readonly oz: number;
  private readonly nearWall: Uint8Array;
  private readonly region: Int32Array;
  private readonly gScore: Float64Array;
  private readonly parent: Int32Array;
  private readonly seen: Uint32Array;
  private readonly closed: Uint32Array;
  private readonly heap: IndexHeap;
  private readonly queue: Int32Array;
  private searchId = 0;
  private doorState: boolean[] = [];
  private dirty = true;
  /** bumps whenever walkability changes; cached paths from older versions are replanned */
  version = 0;
  private readonly agents = new Map<number, AgentNav>();
  private lastPrune = 0;

  constructor(layout: DungeonLayout) {
    this.layout = layout;
    this.source=greyWolfPhysics(layout);
    this.cols = layout.cols;
    this.rows = layout.rows;
    this.cell = layout.cell > 0 ? layout.cell : 1;
    this.ox = layout.origin.x;
    this.oz = layout.origin.z;
    const n = this.cols * this.rows;
    this.nearWall = new Uint8Array(n);
    this.region = new Int32Array(n);
    this.gScore = new Float64Array(n);
    this.parent = new Int32Array(n);
    this.seen = new Uint32Array(n);
    this.closed = new Uint32Array(n);
    this.heap = new IndexHeap(n);
    this.queue = new Int32Array(n);
    this.refresh();
  }

  /** mark walkability as changed (door opened/closed) */
  invalidate(): void {
    this.dirty = true;
  }

  // ───────────── grid helpers ─────────────

  cellIndexAt(p: Vec2): number {
    const c = Math.floor((p.x - this.ox) / this.cell);
    const r = Math.floor((p.z - this.oz) / this.cell);
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return -1;
    return r * this.cols + c;
  }
  cellCenter(i: number): Vec2 {
    const c = i % this.cols;
    const r = (i - c) / this.cols;
    return { x: this.ox + (c + 0.5) * this.cell, z: this.oz + (r + 0.5) * this.cell };
  }
  private blockedCR(c: number, r: number): boolean {
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return true;
    return this.layout.solid[r * this.cols + c] !== 0;
  }
  /** true when a circle of radius r at (x, z) overlaps no solid cell */
  circleClear(x: number, z: number, r: number): boolean {
    if(this.source)return this.source.walkable({x,z},r);
    const cell = this.cell;
    const c0 = Math.floor((x - r - this.ox) / cell);
    const c1 = Math.floor((x + r - this.ox) / cell);
    const r0 = Math.floor((z - r - this.oz) / cell);
    const r1 = Math.floor((z + r - this.oz) / cell);
    const r2 = r * r;
    for (let rr = r0; rr <= r1; rr++) {
      for (let cc = c0; cc <= c1; cc++) {
        if (!this.blockedCR(cc, rr)) continue;
        if (r <= 0) return false;
        const minX = this.ox + cc * cell;
        const minZ = this.oz + rr * cell;
        const nx = x < minX ? minX : x > minX + cell ? minX + cell : x;
        const nz = z < minZ ? minZ : z > minZ + cell ? minZ + cell : z;
        const dx = x - nx;
        const dz = z - nz;
        if (dx * dx + dz * dz < r2) return false;
      }
    }
    return true;
  }
  /** true when a corridor of half-width r along a→b crosses no solid cell */
  segmentClear(a: Vec2, b: Vec2, r: number = NAV_TUNING.clearance): boolean {
    if(this.source)return this.source.segment(a,b,r);
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const len = Math.hypot(dx, dz);
    if (!Number.isFinite(len)) return false;
    const step = Math.max(0.05, Math.min(this.cell * 0.25, r > 0 ? r : this.cell * 0.25));
    const n = Math.ceil(len / step);
    for (let i = 0; i <= n; i++) {
      const t = n === 0 ? 0 : i / n;
      if (!this.circleClear(a.x + dx * t, a.z + dz * t, r)) return false;
    }
    return true;
  }
  /** nearest open cell to a position (spiral search), or -1 */
  private snapCell(p: Vec2, maxRing = 6): number {
    const c0 = Math.floor((p.x - this.ox) / this.cell);
    const r0 = Math.floor((p.z - this.oz) / this.cell);
    if (!this.blockedCR(c0, r0)) return r0 * this.cols + c0;
    let best = -1;
    let bestD = Infinity;
    for (let ring = 1; ring <= maxRing; ring++) {
      for (let dr = -ring; dr <= ring; dr++) {
        for (let dc = -ring; dc <= ring; dc++) {
          if (Math.max(Math.abs(dc), Math.abs(dr)) !== ring) continue;
          const c = c0 + dc;
          const r = r0 + dr;
          if (this.blockedCR(c, r)) continue;
          const cx = this.ox + (c + 0.5) * this.cell - p.x;
          const cz = this.oz + (r + 0.5) * this.cell - p.z;
          const d = cx * cx + cz * cz;
          if (d < bestD) {
            bestD = d;
            best = r * this.cols + c;
          }
        }
      }
      if (best !== -1) return best;
    }
    return -1;
  }

  // ───────────── walkability bookkeeping ─────────────

  private doorsChanged(): boolean {
    const doors = this.layout.doors;
    if (doors.length !== this.doorState.length) return true;
    for (let i = 0; i < doors.length; i++) if (doors[i].open !== this.doorState[i]) return true;
    return false;
  }

  private refresh(): void {
    if (!this.dirty && !this.doorsChanged()) return;
    this.dirty = false;
    this.doorState = this.layout.doors.map((d) => d.open);
    this.version++;
    if(this.source)return;
    const { cols, rows } = this;
    const solid = this.layout.solid;
    // An open cell touches a wall if any of its eight neighbours is solid (or outside the grid).
    for (let r = 0; r < rows; r++) {
      for (let c = 0, i = r * cols; c < cols; c++, i++) {
        if (solid[i]) continue;
        const border = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
        this.nearWall[i] = border ? 1 : (
          solid[i - cols - 1] | solid[i - cols] | solid[i - cols + 1] |
          solid[i - 1]        |                   solid[i + 1]        |
          solid[i + cols - 1] | solid[i + cols] | solid[i + cols + 1]
        );
      }
    }
    // Flood horizontal floor spans. On open ground a whole row of neighbours shares one queue entry.
    const region = this.region, queue = this.queue;
    region.fill(-1);
    let label = 0, tail = 0;
    function enqueueSpan(i: number): void {
      const row = i - i % cols;
      let left = i, end = i + 1;
      while (left > row && !solid[left - 1]) left--;
      while (end < row + cols && !solid[end]) end++;
      region.fill(label, left, end);
      queue[tail++] = left;
    }
    for (let s = 0; s < solid.length; s++) {
      if (solid[s] || region[s] !== -1) continue;
      tail = 0;
      enqueueSpan(s);
      for (let head = 0; head < tail; head++) {
        const left = queue[head];
        const rowEnd = left - left % cols + cols;
        for (let i = left; i < rowEnd && !solid[i]; i++) {
          const above = i - cols, below = i + cols;
          if (above >= 0 && !solid[above] && region[above] === -1) enqueueSpan(above);
          if (below < solid.length && !solid[below] && region[below] === -1) enqueueSpan(below);
        }
      }
      label++;
    }
  }

  // ───────────── INav ─────────────

  reachable(from: Vec2, to: Vec2): boolean {
    if (!isFiniteVec(from) || !isFiniteVec(to)) return false;
    if(this.source)return this.source.reachable(from,to);
    this.refresh();
    const s = this.snapCell(from);
    const g = this.snapCell(to);
    return s !== -1 && g !== -1 && this.region[s] === this.region[g];
  }

  findPath(from: Vec2, to: Vec2, radius?:number): Vec2[] | null {
    if (!isFiniteVec(from) || !isFiniteVec(to)) return null;
    if(this.source)return this.source.path(from,to,radius);
    this.refresh();
    const s = this.snapCell(from);
    const g = this.snapCell(to);
    if (s === -1 || g === -1 || this.region[s] !== this.region[g]) return null;
    const goalPoint = this.cellIndexAt(to) === g && this.circleClear(to.x, to.z, 0) ? { x: to.x, z: to.z } : this.cellCenter(g);
    if (s === g) return [goalPoint];
    const cells = this.search(s, g);
    if (!cells) return null;
    const pts: Vec2[] = [];
    for (let i = 1; i < cells.length - 1; i++) pts.push(this.cellCenter(cells[i]));
    pts.push(goalPoint);
    // a start inside a wall (snapped) must first reach its snapped cell
    const startOpen = this.cellIndexAt(from) === s;
    if (!startOpen) pts.unshift(this.cellCenter(s));
    return this.smooth(startOpen ? from : this.cellCenter(s), pts, startOpen ? 0 : 1);
  }

  private search(s: number, g: number): number[] | null {
    this.searchId++;
    if (this.searchId >= 0xfffffff0) {
      this.seen.fill(0);
      this.closed.fill(0);
      this.searchId = 1;
    }
    const sid = this.searchId;
    const { cols } = this;
    const gc = g % cols;
    const gr = (g - gc) / cols;
    const heur = (i: number): number => {
      const c = i % cols;
      const dx = Math.abs(c - gc);
      const dz = Math.abs((i - c) / cols - gr);
      return dx > dz ? dx + (SQRT2 - 1) * dz : dz + (SQRT2 - 1) * dx;
    };
    const heap = this.heap;
    heap.clear();
    this.gScore[s] = 0;
    this.parent[s] = -1;
    this.seen[s] = sid;
    heap.push(s, heur(s));
    const penalty = NAV_TUNING.wallPenalty;
    let found = false;
    while (heap.size > 0) {
      const cur = heap.pop();
      if (cur === g) {
        found = true;
        break;
      }
      this.closed[cur] = sid;
      const c = cur % cols;
      const r = (cur - c) / cols;
      const gcur = this.gScore[cur];
      for (let k = 0; k < 8; k++) {
        const nc = c + DC[k];
        const nr = r + DR[k];
        if (this.blockedCR(nc, nr)) continue;
        const diag = k >= 4;
        if (diag && (this.blockedCR(c + DC[k], r) || this.blockedCR(c, r + DR[k]))) continue;
        const ni = nr * cols + nc;
        if (this.closed[ni] === sid) continue;
        const ng = gcur + (diag ? SQRT2 : 1) * (1 + (this.nearWall[ni] ? penalty : 0));
        if (this.seen[ni] !== sid || ng < this.gScore[ni]) {
          this.seen[ni] = sid;
          this.gScore[ni] = ng;
          this.parent[ni] = cur;
          heap.push(ni, ng + heur(ni));
        }
      }
    }
    if (!found) return null;
    const out: number[] = [];
    for (let i = g; i !== -1; i = this.parent[i]) out.push(i);
    out.reverse();
    return out;
  }

  /** greedy string pulling: from each anchor jump to the furthest waypoint reachable in a straight clear corridor */
  private smooth(start: Vec2, pts: Vec2[], keepFirst: number): Vec2[] {
    const out: Vec2[] = [];
    let anchor = start;
    let i = 0;
    if (keepFirst > 0 && pts.length > 0) {
      out.push(pts[0]);
      anchor = pts[0];
      i = 1;
    }
    const r = NAV_TUNING.clearance;
    while (i < pts.length) {
      let j = i;
      while (j + 1 < pts.length && this.segmentClear(anchor, pts[j + 1], r)) j++;
      out.push(pts[j]);
      anchor = pts[j];
      i = j + 1;
    }
    return out;
  }

  // ───────────── steering ─────────────

  moveToward(self: Entity, world: IWorld, goal: Vec2, opts?: { stopDist?: number; speed?: number }): boolean {
    const stop = Math.max(0.05, opts?.stopDist ?? 0.5);
    const speedRaw = opts?.speed ?? 1;
    const speed = Number.isFinite(speedRaw) ? Math.min(1, Math.max(0, speedRaw)) : 1;
    const pos = self.pos;
    if (!isFiniteVec(goal) || !isFiniteVec(pos)) {
      setMove(self, 0, 0);
      return false;
    }
    const dist = Math.hypot(goal.x - pos.x, goal.z - pos.z);
    if (dist <= stop) {
      setMove(self, 0, 0);
      const arrived = this.agents.get(self.id);
      if (arrived) arrived.pushing = false;
      return true;
    }
    this.refresh();
    const now = world.time;
    const st = this.agentState(self, now);
    const clearance = this.source ? self.radius : Math.min(NAV_TUNING.clearance, self.radius);
    this.trackProgress(self, st, now);

    // direct walk when the goal is visible (re-checked a few times per second, or when the goal jumps)
    if (now - st.directT >= 0.15 || Math.hypot(goal.x - st.directGoal.x, goal.z - st.directGoal.z) > 0.75 || st.blocked) {
      st.directT = now;
      st.directGoal = { x: goal.x, z: goal.z };
      st.directOk = dist <= NAV_TUNING.directMax && this.segmentClear(pos, goal, clearance);
    }
    let tx = goal.x;
    let tz = goal.z;
    if (!st.directOk) {
      const goalMoved = Math.hypot(goal.x - st.goal.x, goal.z - st.goal.z);
      const sincePlan = now - st.planT;
      const stale = st.version !== this.version;
      const wanted = stale || st.path === null || st.idx >= st.path.length || goalMoved > NAV_TUNING.replanGoalMove || st.blocked;
      // unreachable goals (null path) are retried on the same throttle as moving goals
      if (wanted && (stale || sincePlan >= NAV_TUNING.replanInterval)) {
        st.path = this.findPath(pos, goal, this.source ? self.radius : undefined);
        st.idx = 0;
        st.planT = now;
        st.goal = { x: goal.x, z: goal.z };
        st.version = this.version;
        st.blocked = false;
      }
      const path = st.path;
      if (path && st.idx < path.length) {
        const reach = Math.max(this.source ? 0.10 : 0.35, self.stats.moveSpeed * (1 / 60) * 2);
        while (st.idx < path.length - 1 && Math.hypot(path[st.idx].x - pos.x, path[st.idx].z - pos.z) <= reach) st.idx++;
        if (st.idx + 1 < path.length && this.segmentClear(pos, path[st.idx + 1], clearance)) st.idx++;
        const wp = path[Math.min(st.idx, path.length - 1)];
        tx = wp.x;
        tz = wp.z;
      }
    }
    let dx = tx - pos.x;
    let dz = tz - pos.z;
    const len = Math.hypot(dx, dz);
    if (len < 1e-6) {
      setMove(self, 0, 0);
      st.pushing = false;
      return false;
    }
    dx /= len;
    dz /= len;
    if (!st.directOk && !st.path) {
      // unreachable or unplannable: steer straight but slide along walls instead of pushing into them
      const ahead = Math.min(1.2, len);
      if (!this.segmentClear(pos, { x: pos.x + dx * ahead, z: pos.z + dz * ahead }, Math.min(0.25, self.radius))) {
        const slid = this.slide(pos, dx, dz, ahead, self.radius);
        dx = slid.x;
        dz = slid.z;
      }
    }
    if (now < st.nudgeUntil) {
      // brief sidestep when wedged (rotate 70°)
      const a = 1.22 * st.nudgeSign;
      const cs = Math.cos(a);
      const sn = Math.sin(a);
      const nx = dx * cs - dz * sn;
      const nz = dx * sn + dz * cs;
      dx = nx;
      dz = nz;
    }
    setMove(self, dx * speed, dz * speed);
    st.pushing = speed > 0.3;
    return false;
  }

  /** forget the cached path of an entity (e.g. after a teleport) */
  forget(id: number): void {
    this.agents.delete(id);
  }

  private slide(pos: Vec2, dx: number, dz: number, ahead: number, radius: number): Vec2 {
    let bestX = dx;
    let bestZ = dz;
    let bestScore = -Infinity;
    for (const a of [0.7854, -0.7854, 1.5708, -1.5708, 2.356, -2.356]) {
      const cs = Math.cos(a);
      const sn = Math.sin(a);
      const nx = dx * cs - dz * sn;
      const nz = dx * sn + dz * cs;
      if (!this.segmentClear(pos, { x: pos.x + nx * ahead, z: pos.z + nz * ahead }, Math.min(0.25, radius))) continue;
      const score = nx * dx + nz * dz;
      if (score > bestScore) {
        bestScore = score;
        bestX = nx;
        bestZ = nz;
      }
    }
    return { x: bestX, z: bestZ };
  }

  private agentState(self: Entity, now: number): AgentNav {
    let st = this.agents.get(self.id);
    if (!st) {
      st = {
        path: null,
        idx: 0,
        goal: { x: Infinity, z: Infinity },
        planT: -Infinity,
        version: -1,
        directOk: false,
        directT: -Infinity,
        directGoal: { x: Infinity, z: Infinity },
        progressPos: { x: self.pos.x, z: self.pos.z },
        progressT: now,
        blocked: false,
        nudgeUntil: -Infinity,
        nudgeSign: 1,
        lastSeen: now,
        pushing: false,
      };
      this.agents.set(self.id, st);
    }
    st.lastSeen = now;
    if (now - this.lastPrune > 5) {
      this.lastPrune = now;
      for (const [id, a] of this.agents) if (now - a.lastSeen > 5) this.agents.delete(id);
    }
    return st;
  }

  private trackProgress(self: Entity, st: AgentNav, now: number): void {
    if (now - st.progressT < NAV_TUNING.stuckWindow) return;
    const moved = Math.hypot(self.pos.x - st.progressPos.x, self.pos.z - st.progressPos.z);
    // an action that lets its caster walk (party casts, moveMult > 0) still counts: a caster chaining casts while
    // walking into a corner must get the sidestep too
    const act = self.action;
    const walking = act === null || (self.abilities.find((a) => a.def.id === act.abilityId)?.def.moveMult ?? (self.team === 'party' ? 1 : 0)) > 0;
    const wasTrying = st.pushing && !self.rooted && !self.stunned && walking;
    if (wasTrying && moved < NAV_TUNING.stuckDist) {
      st.blocked = true;
      st.nudgeSign = -st.nudgeSign;
      st.nudgeUntil = now + 0.35;
    }
    st.progressPos = { x: self.pos.x, z: self.pos.z };
    st.progressT = now;
  }
}

function setMove(self: Entity, x: number, z: number): void {
  self.intent.move = Number.isFinite(x) && Number.isFinite(z) ? { x, z } : { x: 0, z: 0 };
}

const navs = new WeakMap<IWorld, GridNav>();

/** Navigation service for a world (created on first use, invalidated by 'door' events). */
export function getNav(world: IWorld): GridNav {
  let nav = navs.get(world);
  if (!nav || nav.layout !== world.layout) {
    const created = new GridNav(world.layout);
    world.onEvent((ev) => {
      if (ev.type === 'door') created.invalidate();
    });
    navs.set(world, created);
    nav = created;
  }
  return nav;
}
