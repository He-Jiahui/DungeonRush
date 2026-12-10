import { itemLabel, meterLabel } from './guidance';
import { nearestUse } from './interact';
import { vdist, yawTo } from '../../core/math';
import { PARTY_SEATS, type Entity, type IWorld, type RunState, type Vec2 } from '../../core/types';
import type { Actor, BeatBlueprint, BeatGrade, LiveBeat } from './types';
export interface Encounter {
  groups: number;
  expected: number;
  entry: Vec2;
  centre: Vec2;
  enemies: (group?: number) => Entity[];
  spawned: (group: number) => boolean;
  stream: (group: number, at?: Vec2, lead?: string, posted?: boolean, exact?: string[]) => boolean;
  rout: (group?: number) => void;
  cancel: (group: number) => void;
  moveCrew: (group: number) => void;
  debt: () => Entity[];
  hasDebt: () => boolean;
  recall: (group: number) => void;
  pressure: (budget: number, at: Vec2, exact?: string[]) => Entity[];
  remaining: (group?: number) => boolean;
  quota: () => number;
  boss: () => Entity | undefined;
  finish: (grade: BeatGrade) => void;
}
export const near = (a: Vec2, b: Vec2, r = 2.2) => vdist(a, b) <= r;
export function travel(a: Vec2, to: Vec2, step: number) {
  const d = vdist(a, to);
  if (d <= step) {
    Object.assign(a, { x: to.x, z: to.z });
    return true;
  }
  a.x += ((to.x - a.x) * step) / d;
  a.z += ((to.z - a.z) * step) / d;
  return false;
}
/** MB-242 support/task adapters. Human interaction is never synthesized for a companion. */
export const companionSkill = (_depth: number) => 0.6;
export function freeForTask(w: IWorld, e: Entity) {
  return (
    !e.stunned &&
    !e.statuses.some((s) => s.id.includes('taunt')) &&
    !(
      Number(e.custom.beatHeldUntil) > w.time &&
      w.party().some((p) => p.id === e.custom.beatHitBy && near(p.pos, e.pos, 6))
    )
  );
}
export function task(w: IWorld, e: Entity, role: string, to: Vec2) {
  e.custom.objTask = role;
  e.custom.objGoal = to;
  return freeForTask(w, e) && near(e.pos, to, 2.5);
}
export class Parts {
  readonly live: LiveBeat;
  readonly band: number;
  readonly solo: boolean;
  dt = 0;
  time = 0;
  empty = 0;
  lapsing = false;
  finished = false;
  counter = 0;
  errors = 0;
  stage = 0;
  clock = 0;
  counted = 0;
  score = 0;
  first = -1;
  elapsedBy = new Map<string, number>();
  private workerAssigned = false;
  private offered = new Map<number, number>();
  private trail: Vec2[] = [];
  presses = new Map<number, Entity>();
  humans: Entity[] = [];
  helpers: Entity[] = [];
  touched = new Set<number>();
  constructor(
    readonly w: IWorld,
    readonly s: RunState,
    readonly spec: BeatBlueprint,
    readonly host: Encounter,
  ) {
    this.solo = s.options.partyMode === 'solo';
    this.band = s.options.depth >= 10 ? 3 : s.options.depth >= 6 ? 2 : s.options.depth >= 3 ? 1 : 0;
    this.live = {
      ...(spec.keystone ? {keystone:spec.keystone} : {}),
      id: spec.id,
      type: spec.type,
      room: spec.room,
      title: spec.title,
      instruction: spec.instruction,
      tokens: s.threadTokens,
      actors: spec.params.points.map((p) => ({
        ...p,
        kind: 'station',
        progress: 0,
        done: false,
        meter: 100,
        cooldown: 0,
        used: false,
      })),
      meter: { value: 0, max: spec.type === 'pledge' ? 1 : 0, label: meterLabel(spec) },
    };
  }
  get a() {
    return this.live.actors;
  }
  get h() {
    return this.host;
  }
  get room() {
    return this.spec.room;
  }
  get hard() {
    return this.band >= 2;
  }
  banded(a: number, b: number, c: number, d: number) {
    return [a, b, c, d][this.band];
  }
  beginTick(dt: number) {
    this.dt = dt;
    this.time += dt;
    this.workerAssigned = false;
    this.presses.clear();
    const party = this.w.party();
    // When the last LAN player leaves, RunHost gives companions the navigator brain.
    const allBots = !!this.s.options.lanSeats && this.w.party(true).every(p => p.kind === 'companion');
    this.humans = party
      .filter((p) => allBots || p.kind === 'player')
      .sort((a, b) => PARTY_SEATS.indexOf(a.partySeat!) - PARTY_SEATS.indexOf(b.partySeat!));
    this.helpers = allBots ? [] : party.filter((p) => p.kind !== 'player');
    for (const p of party) {
      p.custom.beatChain = ['hunt', 'quell', 'rescue'].includes(this.spec.type);
      delete p.custom.objFocus;
      delete p.custom.beatGoal;
    }
    for (const a of this.a) {
      a.cooldown = Math.max(0, a.cooldown - dt);
      if (a.carrier !== undefined) {
        const p = this.w.getEntity(a.carrier);
        if (p) {
          const room = this.w.layout.rooms.find((r) => r.id === this.room)!;
          if (p.pos.x < room.minX || p.pos.x >= room.maxX || p.pos.z < room.minZ || p.pos.z >= room.maxZ) {
            delete a.carrier;
            delete p.custom.beatCarry;
            this.errors++;
          } else {
            Object.assign(a, this.w.nearestWalkable(p.pos, 0.35));
            if (!p.alive || p.stunned) this.drop(a, p, true);
          }
        } else delete a.carrier;
      }
    }
    for (const p of this.humans) {
      if (!p.intent.interact) continue;
      p.intent.interact = false;
      if (this.lapsing || !p.alive || p.downed || p.stunned || p.action?.phase === 'windup') continue;
      const k = nearestUse(this.a, p, this.room,this.w);
      if (
        k === undefined &&
        this.spec.type === 'slip' &&
        this.s.pockets.includes('dark-lantern') &&
        this.s.lanternUntil === undefined
      ) {
        this.s.lanternUntil = this.w.time + 20;
        this.s.lanternBearer = p.id;
      }
      if (k !== undefined && !this.presses.has(k)) {
        this.presses.set(k, p);
        this.w.emit({ type: 'stationUse', id: this.spec.id, actor: k, hero: p.id });
      }
    }
  }
  drop(a: Actor, p: Entity, forced = false) {
    delete a.carrier;
    delete p.custom.beatCarry;
    Object.assign(a, this.w.nearestWalkable(p.pos, 0.35));
    if (forced) {
      this.errors++;
      this.w.announce({ key: 'beat.feedback.dropped', params: { item: { label: itemLabel(this.room) } } });
    }
  }
  items() {
    for (const [i, p] of this.presses) {
      const a = this.a[i];
      if (a.kind !== 'item') continue;
      if (a.carrier === p.id) {
        this.drop(a, p);
        this.w.announce({ key: 'beat.feedback.setDown', params: { item: { label: itemLabel(this.room) } } });
      }
      else if (a.carrier === undefined && !p.custom.beatCarry) {
        a.carrier = p.id;
        p.custom.beatCarry = true;
        this.w.announce({ key: 'beat.feedback.pickedUp', params: { item: { label: itemLabel(this.room) } } });
      }
    }
  }
  stand(i: number, seconds: number, eligible = this.humans, tend = false) {
    const a = this.a[i];
    if (!a || a.done || a.cooldown > 0) return false;
    a.work = seconds * (this.solo ? 0.5 : 1);
    const human = eligible.some((p) => !p.stunned && near(p.pos, a));
    if (human && !this.touched.has(i)) {
      this.touched.add(i);
      this.offered.set(i, this.time);
      this.w.emit({ type: 'beatCue', pos: a, note: 0 });
    }
    let helping = false;
    if (
      tend &&
      !this.workerAssigned &&
      !human &&
      this.touched.has(i) &&
      this.time - (this.offered.get(i) ?? this.time) > 1.2 - 0.9 * companionSkill(this.s.options.depth)
    ) {
      const h = this.helpers.find((p) => p.role !== 'tank' && !p.custom.beatGoal);
      if (h) {
        this.workerAssigned = true;
        h.custom.beatGoal = a;
        helping = !h.stunned && near(h.pos, a);
      }
    }
    a.progress = Math.max(
      0,
      Math.min(1, a.progress + ((human || helping ? 1 : -0.5) * this.dt) / (seconds * (this.solo ? 0.5 : 1))),
    );
    if (a.progress < 1 - 1e-8) return false;
    a.progress = 0;
    a.used = true;
    this.w.emit({ type: 'beatCue', pos: a, note: 3 });
    return true;
  }
  count(value: number, max: number) {
    this.live.meter.value = value;
    this.live.meter.max = max;
  }
  due(key: string, period: number, first = period) {
    const next = this.elapsedBy.get(key) ?? first;
    if (this.time + 1e-8 < next) return false;
    this.elapsedBy.set(key, this.time + period);
    return true;
  }
  streamTimed(interval: number) {
    for (let i = 0; i < this.h.groups; i++)
      if (!this.h.spawned(i) && this.time >= interval * i) {
        this.h.stream(i);
        break;
      }
  }
  grade(full: boolean) {
    this.finish(full ? 'full' : 'partial');
  }
  finish(g: BeatGrade) {
    if (this.finished) return;
    this.finished = true;
    this.live.grade = g;
    this.h.finish(g);
    this.release();
  }
  release() {
    for (const z of this.w.zones.slice()) if (z.abilityId?.startsWith('beat.')) this.w.removeZone(z.id);
    for (const p of this.w.party(true)) {
      delete p.custom.beatSlow;
      delete p.custom.beatChain;
      delete p.custom.beatGoal;
      delete p.custom.objFocus;
      delete p.custom.beatCarry;
    }
    for (const a of this.a) delete a.carrier;
  }
  hazard(id: string, at: Vec2, length: number, width: number, yaw: number, warn: number, damage: number, duration = 0) {
    return this.w.spawnZone({
      ownerId: 0,
      team: 'hostile',
      pos: { x: at.x, z: at.z },
      yaw,
      abilityId: 'beat.' + id,
      def: {
        type: 'zone',
        at: 'self',
        shape: { kind: 'line', length, width },
        delay: warn,
        duration,
        interval: 1,
        neutralDamage: damage,
        visual: 'quake',
        onTick: [],
      },
    });
  }
  guide(fallback?: Vec2): Vec2 | undefined {
    const p = this.humans[0] ?? this.w.party()[0];
    return (
      p &&
      (this.a
        .filter((a) => !a.done && !a.cooldown && a.kind !== 'watch' && a.carrier === undefined)
        .sort((a, b) => vdist(p.pos, a) - vdist(p.pos, b))[0] ??
        fallback)
    );
  }
  support() {
    const p = this.humans[0];
    if (!p) return;
    const foes = this.h.enemies();
    this.live.tasks = foes
      .filter((e) => e.custom.objTask && e.custom.objGoal)
      .map((e) => ({
        from: { ...e.pos },
        to: { x: (e.custom.objGoal as Vec2).x, z: (e.custom.objGoal as Vec2).z },
        role: String(e.custom.objTask),
      }));
    const target = foes.filter((e) => e.custom.objTask).sort((a, b) => vdist(a.pos, p.pos) - vdist(b.pos, p.pos))[0];
    for (const h of this.helpers) {
      if (this.spec.type === 'lure') {
        const i = this.a.findIndex((x) => near(x, p.pos));
        if (i >= 0 && this.room === 'crucible') {
          const lever = this.a[i],
            dx = i === 0 ? -1 : i === 1 ? 1 : 0,
            dz = i === 2 ? 1 : 0;
          // Hold the gang in the arm while signalling the pour. Step clear during the work, before the lethal warning.
          if (lever.progress > 0.15) {
            const along = (h.pos.x - lever.x) * dx + (h.pos.z - lever.z) * dz,
              side = Math.abs((h.pos.x - lever.x) * dz - (h.pos.z - lever.z) * dx);
            if (along >= -2 && along <= 15 && side < 5) h.custom.beatGoal = this.h.centre;
          } else if (h.role === 'tank' && !lever.cooldown)
            h.custom.beatGoal = { x: lever.x + dx * 4, z: lever.z + dz * 4 };
        } else if (h.role === 'tank' && this.room === 'ford' && i >= 6) h.custom.beatGoal = { x: 189, z: 54 };
      }
      if (target) h.custom.objFocus = target.id;
      if (h.role === 'healer') {
        const carrier = this.w.party().find((e) => e.custom.beatCarry);
        if (carrier && !near(h.pos, carrier.pos, 8)) h.custom.beatGoal = carrier.pos;
      }
      if (['slip', 'gauntlet'].includes(this.spec.type) && !near(h.pos, p.pos, 3)) {
        if (!this.trail.length || !near(this.trail[this.trail.length - 1], p.pos, 1.5)) this.trail.push({ ...p.pos });
        if (this.trail.length > 32) this.trail.shift();
        const idx = this.trail.reduce((k, q, i) => (vdist(q, h.pos) < vdist(this.trail[k], h.pos) ? i : k), 0);
        h.custom.beatGoal = this.trail[Math.min(this.trail.length - 1, idx + 1)];
      }
    }
  }
}
