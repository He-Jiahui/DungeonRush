import { changePier } from '../run/standingStones';
import type {
  ISessionView,
  WorldView,
  ReplicatedEntity,
  Projectile,
  Zone,
  Intent,
  RunOptions,
  RunState,
  SimEvent,
  RestoredCast,
  Vec2,
} from '../core/types';
import { Grid } from '../sim/geometry';
import type { WireLayout } from './protocol';
import type { Snapshot, Rows } from './replicate';
import { TallyMirror } from './tallyMirror';
export const idleIntent = (): Intent => ({ move: { x: 0, z: 0 }, aimYaw: 0, aimPoint: null, targetId: null, use: [] });
function update<T extends { id: number }>(map: Map<number, T>, rows: Rows<T>) {
  let membershipChanged = false;
  for (const id of rows.remove) membershipChanged = map.delete(id) || membershipChanged;
  for (const patch of rows.set) {
    const obj = map.get(patch.id);
    if (obj) Object.assign(obj, patch);
    else { map.set(patch.id, patch as T); membershipChanged = true; }
  }
  return membershipChanged;
}
export class ReplicaWorld extends Grid implements WorldView {
  restoredCasts?: readonly RestoredCast[];
  tick = 0;
  time = 0;
  private retired = new Map<number, { entity: ReplicatedEntity; tick: number }>();
  private ids = new Map<number, ReplicatedEntity>();
  private shots = new Map<number, Projectile>();
  private fields = new Map<number, Zone>();
  entities: ReplicatedEntity[] = [];
  projectiles: Projectile[] = [];
  zones: Zone[] = [];
  private frames: { at: number; positions: Map<number, Vec2 & { yaw: number }> }[] = [];
  constructor(
    layout: WireLayout,
    private own: number,
  ) {
    super({
      ...layout,
      elevation: layout.elevation && Float32Array.from(layout.elevation),
      solid: Uint8Array.from(layout.solid),
      tiles: Uint8Array.from(layout.tiles),
    });
  }
  getEntity(id: number) {
    return this.ids.get(id) ?? this.retired.get(id)?.entity;
  }
  party(downed = false) {
    return this.entities.filter((e) => e.team === 'party' && e.kind!=='enemy' && (downed || e.alive));
  }
  hostiles() {
    return this.entities.filter((e) => e.team === 'hostile' && e.alive);
  }
  renderPosition(id: number, now = performance.now()): (Vec2 & { yaw: number }) | undefined {
    if (id === this.own) {
      const e = this.getEntity(id);
      return e && { ...e.pos, yaw: e.yaw };
    }
    const target = now - 2000 / 30;
    let a = this.frames[0],
      b = a;
    for (const f of this.frames) {
      b = f;
      if (f.at >= target) break;
      a = f;
    }
    const p = a?.positions.get(id),
      q = b?.positions.get(id);
    if (!p || !q) return q ?? p;
    const t =
      b.at === a.at || Math.hypot(p.x - q.x, p.z - q.z) > 3
        ? 1
        : Math.max(0, Math.min(1, (target - a.at) / (b.at - a.at)));
    return {
      x: p.x + (q.x - p.x) * t,
      z: p.z + (q.z - p.z) * t,
      yaw: p.yaw + Math.atan2(Math.sin(q.yaw - p.yaw), Math.cos(q.yaw - p.yaw)) * t,
    };
  }
  apply(s: Snapshot, at: number) {
    if (s.full) {
      this.restoredCasts = s.restoredCasts ?? [];
      this.ids.clear();
      this.fields.clear();
      this.shots.clear();
      this.frames = [];
    }
    for (const [id, r] of this.retired) if (r.tick < s.tick - 120) this.retired.delete(id);
    for (const id of s.entities.remove) {
      const entity = this.ids.get(id);
      if (entity) this.retired.set(id, { entity, tick: s.tick });
    }
    for (const entity of s.retired) this.retired.set(entity.id, { entity, tick: s.tick });
    if (update(this.ids, s.entities) || s.full) this.entities = [...this.ids.values()];
    if (update(this.shots, s.projectiles) || s.full) this.projectiles = [...this.shots.values()];
    if (update(this.fields, s.zones) || s.full) this.zones = [...this.fields.values()];
    for (const [id, clocks] of s.clocks) {
      const e = this.ids.get(id)!;
      clocks.forEach(([cooldownLeft, charges, lockout], i) =>
        Object.assign(e.abilities[i], { cooldownLeft, charges, lockout }),
      );
    }
    this.tick = s.tick;
    this.time = s.time;
    this.layout.doors.forEach((d, i) => {
      if (d.open !== s.doors[i]) {
        d.open = s.doors[i];
        for (const c of d.cells) this.layout.solid[c] = d.open ? 0 : 1;
      }
    });
    this.frames.push({ at, positions: new Map(this.entities.map((e) => [e.id, { ...e.pos, yaw: e.yaw }])) });
    if (this.frames.length > 5) this.frames.shift();
  }
}
export class NetSession implements ISessionView {
  tally?: TallyMirror;
  readonly networked = true as const;
  readonly world: ReplicaWorld;
  run = {} as RunState;
  private intent = idleIntent();
  private queue: { tick: number; events: SimEvent[] }[] = [];
  constructor(
    readonly options: RunOptions,
    readonly playerId: number,
    layout: WireLayout,
  ) {
    this.world = new ReplicaWorld(layout, playerId);
  }
  get player() {
    const e = this.world.getEntity(this.playerId);
    if (!e) throw Error('Own seat missing from snapshot');
    return Object.assign(e, { intent: this.intent });
  }
  apply(s: Snapshot, at = performance.now()) {
    if (s.tally && (s.tally.full || this.tally)) (this.tally ??= new TallyMirror()).apply(s.tally,at);
    this.world.apply(s, at);
    if(s.run.fallenWorks){for(const i of this.run.fallenWorks??[])if(!s.run.fallenWorks.includes(i))changePier(this.world.layout,i,false);for(const i of s.run.fallenWorks)changePier(this.world.layout,i,true)}
    if(s.run.fallenPiers){
      for(const i of this.run.fallenPiers??[]) if(!s.run.fallenPiers.includes(i)) changePier(this.world.layout,i,false);
      for(const i of s.run.fallenPiers) changePier(this.world.layout,i,true);
    }
    Object.assign(this.run, s.run);
    this.queue.push({ tick: s.tick, events: s.events });
    while (this.queue.length > 1 && this.queue[0].tick < s.tick - 120) {
      const old = this.queue.shift()!;
      for (const e of old.events)
        if (e.type === 'runPhase' || e.type === 'bossPhase' || e.type === 'wipe' || e.type === 'runComplete')
          this.important.push(e);
    }
  }
  private important = [] as SimEvent[];
  drain() {
    const e = [...this.important.values(), ...this.queue.flatMap((f) => f.events)];
    this.important.length = 0;
    this.queue = [];
    return e;
  }
}
