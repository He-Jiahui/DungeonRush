import { BODY_CAP, chainPack, cue, engaged } from '../sim/gathering';
import { validatePatrol } from './patrol';
import { wildernessRuntime } from './wilderness';
import type { Msg } from '../i18n/types';
/**
 * The run director: owns every hostile of a run and drives the timed dungeon — phases, rooms and doors, idle packs,
 * wave arenas, bosses, enemy forces, deaths / respawns / wipes, depth + party + adaptive scaling, affixes, results.
 * All state the HUD needs lives in the plain RunState object; progress is announced through world.emit.
 */
import { BOSS_INFO } from '../bosses';
import { vdistSq, yawTo } from '../core/math';
import { getEnemy, hasEnemy } from '../core/registry';
import { TUNING } from '../core/tuning';
import type {
  DoorDef, Entity, IRunDirector, IWorld, Rng, RoomDef, RoomRuntime, RunOptions, RunState, SimEvent, SpawnOpts, Vec2,
} from '../core/types';
import { createAffixRuntime, affixesFor, type AffixRuntime } from './affixes';
import { doorRooms, type ArenaSpec, type Blueprint, type BossSpec, type PackSpec, type RoomSpec, type SpawnTable, type WaveSpec } from './blueprint';
import { getBlueprint } from './dungeons';
import { formation, minRolledForces, rollComposition } from './encounters';
import { buildResult } from './result';
import { AdaptiveDirector, baseScaling, bossHpMult, deathLimitFor } from './scaling';
import { createSoloRuntime, type SoloRuntime } from './solo';
import { cellIndex } from './validate';

/** seconds after the player enters an arena before its doors lock (companions get in) */
const ARENA_GRACE = 1.5;
/** portal warning between a wave's announcement and its spawn */
const WAVE_WARN = 1.0;
/** pause after a wave dies before the next one is announced */
const WAVE_BREATHER = 1.5;
/** the next wave starts early when this few of the current one are left … */
const WAVE_LOW_COUNT = 2;
/** … for this long */
const WAVE_LOW_TIME = 6;
/** an arena re-arms this long after a wipe reset it */
const ARENA_REARM = 3;
const WIPE_DELAY = 2;
/** respawn delay cap while nobody is fighting */
const CALM_RESPAWN = 3;
const RESPAWN_HP = 0.4;
/** share of the dungeon's trash forces the final boss door needs */
const FORCES_SHARE = 0.85;
/** wave portals closer than this to a living party member are skipped when others exist */
const PORTAL_SAFE_DIST = 9;
const SHORTFALL_REPEAT = 15;
const AGGRESSION_PERIOD = 0.5;
const FIRST_PACK_ID = 1000;
/** boss-room checkpoints sit this far outside the boss door */
const BOSS_CHECKPOINT_OFFSET = 4;

interface PackCtl {
  pending?: { id: string; pos: Vec2 }[];
  revealAt?: number;
  target?: number;
  courtAt?: number;
  nextTell?: number;
  room: RoomCtl;
  spec: PackSpec;
  packId: number;
  members: number[];
  forces: number;
}

interface WaveCtl {
  spec: WaveSpec;
  packId: number;
  /** forces expected before the wave exists (budget × party scale) */
  planned: number;
  /** the fewest forces this wave can bring: the smallest roll at the lowest adaptive budget */
  minimum: number;
  pending: string[];
  portals: Vec2[];
  slots?: Vec2[][];
  members: number[];
  spawned: boolean;
  cleared: boolean;
  /** forces actually spawned / already credited from this wave's kills */
  spawnForces: number;
  killedForces: number;
}

interface ArenaCtl {
  spec: ArenaSpec;
  table: SpawnTable;
  waves: WaveCtl[];
  state: 'idle' | 'grace' | 'warn' | 'fighting' | 'between' | 'done';
  /** index of the wave most recently started (−1 before the first) */
  current: number;
  timer: number;
  lowTimer: number;
  rearm: number;
}

interface BossCtl {
  spec: BossSpec;
  id: number;
  engaged: boolean;
  dead: boolean;
}

interface RoomCtl {
  index: number;
  def: RoomDef;
  spec: RoomSpec;
  rt: RoomRuntime;
  packs: PackCtl[];
  arena: ArenaCtl | null;
  boss: BossCtl | null;
  entered: boolean;
  enteredAt: number;
  locked: boolean;
  doors: DoorDef[];
}

type Membership =
  | { kind: 'pack'; room: RoomCtl; pack: PackCtl }
  | { kind: 'wave'; room: RoomCtl; wave: WaveCtl }
  | { kind: 'boss'; room: RoomCtl; boss: BossCtl };

const isSummon = (e: Entity): boolean => e.tags.some((t) => t.startsWith('summoner:'));

export function timeLimitFor(dungeonId: string, _depth: number): number {
  return getBlueprint(dungeonId).info.parTime;
}

export function createDirector(world: IWorld, options: RunOptions): IRunDirector {
  return new RunDirector(world, options);
}

class RunDirector implements IRunDirector {
  readonly state: RunState;
  private readonly world: IWorld;
  private readonly bp: Blueprint;
  private readonly rng: Rng;
  private readonly rooms: RoomCtl[] = [];
  private readonly cellRoom: Int16Array;
  private readonly memberOf = new Map<number, Membership>();
  private readonly progress = new Map<string, boolean>();
  private readonly roomById = new Map<string, RoomCtl>();
  private readonly affixes: AffixRuntime;
  /** the Lone Vigil (solo mode only) */
  private readonly solo: SoloRuntime | null;
  private readonly adaptive: AdaptiveDirector;
  private readonly queue: SimEvent[] = [];
  private readonly player: Entity;
  private playerRoom = 0;
  private wipeTimer: number | null = null;
  private readonly wilderness?: ReturnType<typeof wildernessRuntime>;
  private aggressionTimer = 0;
  private shortfallAt = -Infinity;
  private nextPackId = FIRST_PACK_ID;
  private lastForcesSent = -1;
  private lastRequiredSent = -1;

  constructor(world: IWorld, options: RunOptions) {
    this.world = world;
    world.partyMode=options.partyMode;
    this.adaptive = new AdaptiveDirector(options.partyMode);
    this.bp = getBlueprint(options.dungeonId);
    this.rng = world.rng.fork('run.director');
    const depth = Math.max(1, Math.floor(Number.isFinite(options.depth) ? options.depth : 1));
    const party = world.party(true);
    const player = party.find((e) => e.kind === 'player') ?? party[0];
    if (!player) throw new Error('createDirector: spawn the party before creating the director');
    this.player = player;
    const layout = world.layout;

    this.state = {
      options: { ...options, depth },
      info: { ...this.bp.info },
      affixes: affixesFor(options.dungeonId, depth),
      phase: 'intro',
      timeLimit: timeLimitFor(options.dungeonId, depth),
      elapsed: 0,
      penalty: 0,
      deaths: 0,
      deathLimit: deathLimitFor(depth, options.partyMode),
      forces: 0,
      forcesRequired: 0,
      rooms: [],
      roomIndex: 0,
      objective: null,
      objectivePos: null,
      checkpoint: { x: layout.spawn.x, z: layout.spawn.z },
      bossId: null,
      bossPhase: 0,
      bossPhases: 0,
      scaling: { ...baseScaling(depth, options.partyMode), adaptive: 0 },
      respawns: {},
      result: null,
    };
    world.bloodKinship=this.state.affixes.some(a=>a.id==='affix.kinship');
    this.affixes = createAffixRuntime(this.state.affixes.map((a) => a.id), {
      world,
      dmgMult: () => this.state.scaling.dmgMult,
      live: () => this.state.phase === 'active' && this.wipeTimer === null,
    });
    this.solo = options.partyMode === 'solo'
      ? createSoloRuntime(world, player, { live: () => !this.terminal() && this.wipeTimer === null })
      : null;

    if (this.bp.ambient) this.wilderness=wildernessRuntime(world,this.bp,this.state);
    this.buildRooms();
    this.cellRoom = this.mapCells();
    for (const d of layout.doors) this.progress.set(d.id, d.open);
    this.spawnPacks();
    this.planArenas();
    this.spawnBosses();
    this.recomputeRequired();

    const start = this.rooms[0];
    start.entered = true;
    start.rt.state = 'cleared';
    world.onEvent((ev) => this.onWorldEvent(ev));
    this.sendForces();
    this.updateObjective();
  }

  // ───────────── public API ─────────────

  begin(): void {
    if (this.state.phase === 'intro') this.activate();
  }

  abandon(): void {
    if (!this.terminal()) this.fail('abandoned');
  }

  update(dt: number): void {
    if (this.terminal()) return;
    const step = Number.isFinite(dt) && dt > 0 ? dt : 0;
    this.processEvents();
    if (this.terminal()) return;
    this.updatePresence();
    if (this.state.phase === 'active') this.state.elapsed += step;
    this.updateRespawns(step);
    if (this.terminal()) return;
    if (this.wipeTimer === null) {
      for (const room of this.rooms) {
        if (room.packs.some(p=>p.spec.court || p.pending?.length)) this.updateGathering(room);
        if (room.arena) this.updateArena(room, room.arena, step);
        if (room.boss) this.updateBoss(room, room.boss);
        if (room.packs.length > 0 && room.rt.state !== 'cleared' && this.packsDone(room)) this.clearRoom(room);
      }
      this.updateBossDoors();
      this.wilderness?.(step, this.rooms[this.playerRoom].spec.id);
    }
    this.updateAdaptive(step);
    this.affixes.update(step);
    this.solo?.update(step);
    this.sendForces();
    this.updateObjective();
  }

  // ───────────── setup ─────────────

  private buildRooms(): void {
    const layout = this.world.layout;
    this.bp.rooms.forEach((spec, index) => {
      const def = layout.rooms.find((r) => r.id === spec.id);
      if (!def) throw new Error('layout has no room ' + spec.id + ' for ' + this.bp.info.id);
      const arenaSpec = this.bp.arenas.find((a) => a.room === spec.id);
      const rt: RoomRuntime = { id: spec.id, kind: spec.kind, name: spec.name, state: 'pending', wave: 0, waves: arenaSpec ? arenaSpec.waves.length : 0 };
      const zone = spec.zone ?? def.zone;
      if (zone !== undefined) rt.zone = zone;
      const room: RoomCtl = { index, def, spec, rt, packs: [], arena: null, boss: null, entered: false, enteredAt: 0, locked: false, doors: [] };
      this.rooms.push(room);
      this.roomById.set(spec.id, room);
      this.state.rooms.push(rt);
    });
    for (const d of layout.doors) {
      const joined = doorRooms(d.id);
      if (!joined) continue;
      this.roomById.get(joined.from)?.doors.push(d);
      this.roomById.get(joined.to)?.doors.push(d);
    }
  }

  /** cell → room index via a flood bounded by each room's bounds (doorways belong to no room) */
  private mapCells(): Int16Array {
    const { cols, rows, tiles } = this.world.layout;
    const map = new Int16Array(cols * rows).fill(-1);
    const door = new Uint8Array(cols * rows);
    for (const d of this.world.layout.doors) for (const i of d.cells) door[i] = 1;
    for (const room of this.rooms) {
      const { minX, minZ, maxX, maxZ } = room.def;
      const start = cellIndex(this.world.layout, room.def.center);
      if (start < 0 || tiles[start] !== 1) throw new Error('room ' + room.spec.id + ' centre is not floor');
      const stack = [start];
      map[start] = room.index;
      while (stack.length > 0) {
        const i = stack.pop() as number;
        const c = i % cols;
        const r = (i - c) / cols;
        const nb = [c > minX ? i - 1 : -1, c + 1 < maxX ? i + 1 : -1, r > minZ ? i - cols : -1, r + 1 < maxZ ? i + cols : -1];
        for (const j of nb) {
          if (j < 0 || map[j] !== -1 || tiles[j] !== 1 || door[j]) continue;
          map[j] = room.index;
          stack.push(j);
        }
      }
    }
    return map;
  }

  private roomAt(p: Vec2): number {
    const i = cellIndex(this.world.layout, p);
    return i < 0 ? -1 : this.cellRoom[i];
  }

  private spawnOpts(packId: number, yaw: number, inCombat: boolean, tag: string): SpawnOpts {
    return { yaw, packId, hpMult: this.state.scaling.hpMult, dmgMult: this.state.scaling.dmgMult, inCombat, tags: ['run:' + tag] };
  }

  private bodyRadius(id: string): number {
    return hasEnemy(id) ? getEnemy(id).radius : 0.6;
  }

  private spawnHostile(id: string, pos: Vec2, opts: SpawnOpts): Entity {
    const e = this.world.spawnEnemy(id, this.world.nearestWalkable(pos, this.bodyRadius(id)), opts);
    e.custom.aggression = 1 + this.state.scaling.adaptive;
    this.affixes.onHostileSpawn(e);
    return e;
  }

  private spawnPacks(): void {
    const layout = this.world.layout;
    if (this.bp.packs.filter(p=>p.patrol).length>1) throw new Error('Only one patrol per dungeon');
    const courts = new Map<string, PackSpec[]>();
    for (const p of this.bp.packs) if(p.court) courts.set(p.court.id,[...(courts.get(p.court.id)??[]),p]);
    for (const packs of courts.values()) {
      if(packs.length<2 || packs.length>3 || packs.filter(p=>p.court?.head).length!==1 || packs.some(p=>p.room!==packs[0].room || (!p.court?.head && p.optional))) throw new Error('Invalid court membership');
    }
    for (const spec of this.bp.packs) {
      if (spec.needsFloorAt) {
        const i = cellIndex(layout, spec.needsFloorAt);
        if (i < 0 || layout.tiles[i] !== 1) continue;
      }
      const room = this.roomById.get(spec.room);
      if (!room) throw new Error('pack references unknown room ' + spec.room);
      if(spec.ambush || spec.patrol || spec.court) this.world.gatheringEnabled=true;
      const table = this.table(spec.table);
      const ids = rollComposition(table, spec.budget, !!spec.elite, this.rng, spec.lead);
      const pack: PackCtl = { room, spec, packId: this.nextPackId++, members: [], forces: 0 };
      const facing = spec.facing ?? yawTo(spec.at, room.def.entry);
      const slots = formation(spec.at, ids.length, this.rng, {...spec,facing}, ids);
      ids.forEach((id, k) => {
        pack.forces += getEnemy(id).forces;
        if (spec.ambush && k>0) (pack.pending ??= []).push({id,pos:slots[k]});
        else this.placeMember(pack,id,slots[k],facing);
      });
      room.packs.push(pack);
    }
  }

  private placeMember(pack:PackCtl,id:string,pos:Vec2,facing:number):Entity {
    const {room,spec}=pack;
    const e=this.spawnHostile(id,pos,this.spawnOpts(pack.packId,facing,false,'pack'));
    // A jackal concealed in a tuft waits until the party is within 9 m. Arena waves are already engaged.
    if (id === 'mob.steppe.herd.jackal') e.aggroRadius = 9;
    e.custom.room=spec.room; e.custom.optional=!!spec.optional; e.custom.postYaw=facing;
    e.stance=spec.stance ?? e.stance;
    if(e.stance==='dormant') this.world.applyStatus(e,'st.e.dormant');
    if(spec.court) e.tags.push('court:'+spec.court.id);
    if(spec.patrol){
      const route=spec.patrol.map(p=>({x:p.x+pos.x-spec.at.x,z:p.z+pos.z-spec.at.z}));
      validatePatrol(this.world, room.def, route, e.radius, e.pos);
      e.custom.patrol=route; e.stance='hold';
    }
    pack.members.push(e.id); this.memberOf.set(e.id,{kind:'pack',room,pack});
    return e;
  }

  private updateGathering(room:RoomCtl):void {
    const w=this.world;
    for(const pack of room.packs){
      if(pack.pending?.length && pack.revealAt!==undefined && w.time>=pack.revealAt){
        while(pack.pending.length && engaged(w).length<BODY_CAP){
          const body=pack.pending.shift()!;
          const e=this.placeMember(pack,body.id,body.pos,pack.spec.facing ?? yawTo(pack.spec.at,room.def.entry));
          w.alertPack(e,pack.target ?? this.player.id);
        }
      }
      if(!pack.spec.court?.head)continue;
      const head=pack.members.map(id=>w.getEntity(id)).find(e=>e?.alive);
      if(!head)continue;
      const satellites=room.packs.filter(p=>p!==pack && !p.spec.optional && p.spec.court?.id===pack.spec.court!.id);
      for(const other of satellites){
        const guard=other.members.map(id=>w.getEntity(id)).find(e=>e?.alive && !e.inCombat);
        if(!guard)continue;
        if(head.inCombat && pack.courtAt!==undefined && w.time>=pack.courtAt)chainPack(w,head,guard,pack.target ?? this.player.id);
        else if(!head.inCombat && w.time >= (pack.nextTell??0))cue(w,head.pos,1.1,.12,guard.pos);
      }
      if(!head.inCombat){pack.courtAt=undefined;if(w.time >= (pack.nextTell??0))pack.nextTell=w.time+1;}
    }
  }

  private planArenas(): void {
    for (const spec of this.bp.arenas) {
      const room = this.roomById.get(spec.room);
      if (!room) throw new Error('arena references unknown room ' + spec.room);
      if(spec.waves.some(w=>w.ambush))this.world.gatheringEnabled=true;
      room.arena = {
        spec,
        table: this.table(spec.table),
        waves: spec.waves.map((w) => ({
          spec: w, packId: this.nextPackId++, planned: Math.round(this.waveBudget(w, 0)),
          minimum: minRolledForces(this.table(w.table ?? spec.table), this.waveBudget(w, -Math.max(0, TUNING.run.adaptiveRange)), !!w.elite),
          pending: [], portals: [], members: [],
          spawned: false, cleared: false, spawnForces: 0, killedForces: 0,
        })),
        state: 'idle', current: -1, timer: 0, lowTimer: 0, rearm: 0,
      };
    }
  }

  private spawnBosses(): void {
    for (const spec of this.bp.bosses) {
      const room = this.roomById.get(spec.room);
      if (!room) throw new Error('boss references unknown room ' + spec.room);
      const opts = this.spawnOpts(this.nextPackId++, yawTo(room.def.center, room.def.entry), false, 'boss');
      opts.hpMult = bossHpMult(this.state.options.depth, this.state.options.partyMode);
      const e = this.spawnHostile(spec.enemyId, room.def.center, opts);
      const boss: BossCtl = { spec, id: e.id, engaged: false, dead: false };
      room.boss = boss;
      this.memberOf.set(e.id, { kind: 'boss', room, boss });
    }
  }

  private table(id: string): SpawnTable {
    const t = this.bp.tables[id];
    if (!t) throw new Error('unknown spawn table ' + id);
    return t;
  }

  private waveBudget(w: WaveSpec, adaptive: number): number {
    return w.budget * this.state.scaling.partyScale * (1 + adaptive);
  }

  // ───────────── events ─────────────

  private readonly watchCalls = new Set<number>();

  private ringCurfew(caller:Entity):void {
    const group=this.memberOf.get(caller.id);
    if (!group || caller.packId===null || this.watchCalls.has(caller.packId)) return;
    this.watchCalls.add(caller.packId);
    const room=group.room;
    if(this.state.options.partyMode!=='solo') {
      if(room.spec.id==='watchgate' && room.arena && room.arena.current+1<room.arena.waves.length && room.arena.state==='fighting') {
        this.world.announce({key:'announce.ambient.curfew'},'warning',2);
        this.startWave(room,room.arena,room.arena.current+1); return;
      }
      const eligible=room.packs.filter(p=>!p.spec.optional && p.packId!==caller.packId)
        .flatMap(p=>p.members.map(id=>this.world.getEntity(id)))
        .filter((e):e is Entity=>!!e && e.alive && !e.inCombat && e.tags.includes('watch') && vdistSq(e.pos,caller.pos)<=900)
        .sort((a,b)=>vdistSq(a.pos,caller.pos)-vdistSq(b.pos,caller.pos));
      if(eligible[0]) { if(eligible[0].packId!==null) this.watchCalls.add(eligible[0].packId); this.world.alertPack(eligible[0],caller.targetId??this.player.id);return; }
    }
    for(const ally of this.world.hostiles()) if(ally.packId===caller.packId) this.world.applyStatus(ally,'st.boss.quicken',{duration:6,srcId:caller.id});
  }

  private onWorldEvent(ev: SimEvent): void {
    if (this.terminal()) return;
    if (ev.type === 'aggro' || ev.type === 'death') {
      const member = this.memberOf.get(ev.id);
      if (member?.kind === 'pack') {
        const pack = member.pack;
        if (ev.type === 'aggro') {
          pack.target = ev.targetId;
          if (pack.spec.court?.head) pack.courtAt ??= this.world.time + 8;
        }
        // Admission at the body cap can suppress aggro even on the guard's lethal hit.
        if (pack.pending?.length && pack.revealAt === undefined) {
          if (ev.type === 'death' && ev.killerId !== null && this.world.getEntity(ev.killerId)?.team === 'party') {
            pack.target = ev.killerId;
          }
          pack.revealAt = this.world.time + 1.2;
          for (const body of pack.pending) cue(this.world, body.pos, 1.2, .9);
        }
      }
    }
    if (ev.type==='abilityRelease' && ev.abilityId==='e.linkboy.raisethelink') {
      const caller=this.world.getEntity(ev.id); if(caller) this.ringCurfew(caller);
    }
    if (ev.type === 'death' || ev.type === 'bossPhase') this.queue.push(ev);
    else if (ev.type === 'damage' && (this.affixes.wantsDamage || this.solo)) this.queue.push(ev);
    else if (ev.type === 'combo' && this.solo) this.queue.push(ev);
  }

  private processEvents(): void {
    for (let k = 0; k < this.queue.length && !this.terminal(); k++) {
      const ev = this.queue[k];
      if (ev.type === 'death') {
        const e = this.world.getEntity(ev.id);
        if (!e) continue;
        if (e.team === 'party') this.onPartyDeath(e);
        else {
          this.onHostileDeath(e, ev.pos);
          this.solo?.onHostileDeath(e, ev.killerId);
        }
      } else if (ev.type === 'bossPhase') {
        if (ev.id === this.state.bossId) {
          this.state.bossPhase = ev.phase;
          this.state.bossPhases = ev.of;
        }
      } else if (ev.type === 'damage') {
        if (this.affixes.wantsDamage) this.affixes.onDamage(ev);
        this.solo?.onDamage(ev);
      } else if (ev.type === 'combo') {
        this.solo?.onCombo(ev);
      }
    }
    this.queue.length = 0;
  }

  private onHostileDeath(e: Entity, pos: Vec2): void {
    if (e.forces > 0) this.state.forces += e.forces;
    const m = this.memberOf.get(e.id);
    if (m?.kind === 'wave') m.wave.killedForces += e.forces;
    if (m?.kind === 'boss') this.onBossDeath(m.room, m.boss, e);
    this.affixes.onHostileDeath(e, pos);
  }

  private onPartyDeath(e: Entity): void {
    const s = this.state;
    s.deaths++;
    s.penalty += TUNING.run.deathPenalty;
    this.world.emit({ type: 'timerPenalty', seconds: TUNING.run.deathPenalty, reason: 'death' });
    this.adaptive.recordDeath(this.world.time);
    if (s.deaths > s.deathLimit) {
      this.fail('deaths');
      return;
    }
    if (this.wipeTimer !== null) return;
    if (this.world.party().length === 0) this.startWipe();
    else s.respawns[e.id] = TUNING.run.respawnDelay;
  }

  // ───────────── phases ─────────────

  private terminal(): boolean {
    return this.state.phase === 'complete' || this.state.phase === 'failed';
  }

  private activate(): void {
    this.state.phase = 'active';
    this.world.emit({ type: 'runPhase', phase: 'active' });
  }

  private complete(): void {
    const s = this.state;
    s.phase = 'complete';
    s.result = buildResult(s, this.world, true);
    s.objective = {key:'objective.cleared'};
    s.objectivePos = null;
    this.world.emit({ type: 'runPhase', phase: 'complete' });
    this.world.emit({ type: 'runComplete', result: s.result });
  }

  private fail(reason: 'deaths' | 'abandoned'): void {
    const s = this.state;
    s.phase = 'failed';
    s.result = buildResult(s, this.world, false, reason);
    s.objective = reason === 'abandoned' ? {key:'objective.abandoned'} : {key:'objective.broken'};
    s.objectivePos = null;
    this.world.emit({ type: 'runPhase', phase: 'failed' });
    this.world.emit({ type: 'runComplete', result: s.result });
  }

  // ───────────── rooms ─────────────

  /** In a split party any living human can enter the next encounter. */
  private presenceLeader(party: Entity[]): Entity {
    const humans = party.filter(e => e.kind === 'player');
    const navigators = humans.length ? humans : this.state.options.lanSeats ? party : [];
    return navigators.reduce((front, e) => this.roomAt(e.pos) > this.roomAt(front.pos) ? e : front, navigators[0] ?? this.player);
  }
  private updatePresence(): void {
    const party = this.world.party();
    const front = this.presenceLeader(party);
    if (front.alive) {
      const idx = this.roomAt(front.pos);
      if (idx >= 0) {
        this.playerRoom = idx;
        const room = this.rooms[idx];
        if (!room.entered) this.enterRoom(room);
        if (idx > this.state.roomIndex) this.state.roomIndex = idx;
      }
    }
    if (this.state.phase === 'intro') {
      const left = party.some((p) => this.roomAt(p.pos) !== 0);
      if (left || this.anyCombat()) this.activate();
    }
  }

  private enterRoom(room: RoomCtl): void {
    room.entered = true;
    room.enteredAt = this.world.time;
    this.world.emit({ type: 'roomEnter', roomId: room.spec.id, kind: room.spec.kind });
    const cp = this.checkpointFor(room);
    this.state.checkpoint = cp;
    this.world.emit({ type: 'checkpoint', pos: { x: cp.x, z: cp.z } });
    if (room.rt.state === 'pending') room.rt.state = 'active';
    if (room.packs.length === 0 && !room.arena && !room.boss) this.clearRoom(room, true);
  }

  /**
   * Where a wipe in this room revives the party: the room entry, except for boss rooms, where the boss would re-aggro
   * on the spot; there the party regroups just outside the boss door (the door unlocks when the boss resets).
   */
  private checkpointFor(room: RoomCtl): Vec2 {
    const entry = { x: room.def.entry.x, z: room.def.entry.z };
    if (room.spec.kind !== 'boss' && room.spec.kind !== 'miniboss') return entry;
    const door = room.doors.find((d) => doorRooms(d.id)?.to === room.spec.id);
    const from = door ? this.roomById.get(doorRooms(door.id)?.from ?? '') : undefined;
    if (!door || !from) return entry;
    // the door's walking axis: yaw 0 → along Z, yaw π/2 → along X
    const alongX = Math.abs(Math.sin(door.yaw)) > 0.5;
    const sign = Math.sign(alongX ? from.def.center.x - door.pos.x : from.def.center.z - door.pos.z) || 1;
    const out = alongX ? { x: door.pos.x + sign * BOSS_CHECKPOINT_OFFSET, z: door.pos.z } : { x: door.pos.x, z: door.pos.z + sign * BOSS_CHECKPOINT_OFFSET };
    return this.roomAt(out) === from.index ? this.world.nearestWalkable(out, 0.5) : entry;
  }

  private packsDone(room: RoomCtl): boolean {
    return room.packs.every((p) => p.spec.optional || (!p.pending?.length && this.living(p.members) === 0));
  }

  private clearRoom(room: RoomCtl, silent = false): void {
    if (room.rt.state === 'cleared') return;
    room.rt.state = 'cleared';
    room.locked = false;
    if (!silent) this.world.emit({ type: 'roomCleared', roomId: room.spec.id });
    if (room.entered && room.spec.expectedClear > 0) this.adaptive.recordClear(room.spec.expectedClear, this.world.time - room.enteredAt);
    for (const d of room.doors) {
      const joined = doorRooms(d.id);
      if (joined?.from === room.spec.id && d.kind !== 'boss') this.progress.set(d.id, true);
    }
    this.applyDoors();
  }

  private applyDoors(): void {
    for (const d of this.world.layout.doors) {
      const joined = doorRooms(d.id);
      const lockedBy = (id: string | undefined): boolean => (id ? this.roomById.get(id)?.locked === true : false);
      const want = this.progress.get(d.id) === true && !lockedBy(joined?.from) && !lockedBy(joined?.to);
      if (d.open !== want) this.world.setDoorOpen(d.id, want);
    }
  }

  private lock(room: RoomCtl): void {
    room.locked = true;
    this.applyDoors();
    const party = this.world.party();
    party.forEach((p, k) => {
      if (this.roomAt(p.pos) !== room.index) this.world.teleport(p, this.around(room.def.entry, k, party.length));
    });
  }

  private unlock(room: RoomCtl): void {
    room.locked = false;
    this.applyDoors();
  }

  /** k-th of n spots on a small ring around p, snapped to walkable ground */
  private around(p: Vec2, k: number, n: number): Vec2 {
    const a = (k / Math.max(1, n)) * Math.PI * 2;
    const r = n > 1 ? 1.6 : 0;
    return this.world.nearestWalkable({ x: p.x + Math.sin(a) * r, z: p.z + Math.cos(a) * r }, 0.5);
  }

  private updateBossDoors(): void {
    const s = this.state;
    for (const d of this.world.layout.doors) {
      if (d.kind !== 'boss' || this.progress.get(d.id)) continue;
      const joined = doorRooms(d.id);
      const from = joined ? this.roomById.get(joined.from) : undefined;
      const to = joined ? this.roomById.get(joined.to) : undefined;
      if (!from || from.rt.state !== 'cleared') continue;
      if (s.forces >= s.forcesRequired || !this.trashLeft()) {
        this.progress.set(d.id, true);
        this.applyDoors();
        this.world.announce(to ? {key:'announce.wayOpen',params:{room:this.roomRef(to.spec.id)}} : {key:'announce.depthsOpen'}, 'success', 3);
      } else if (this.playerRoom === from.index && this.world.time >= this.shortfallAt) {
        this.shortfallAt = this.world.time + SHORTFALL_REPEAT;
        const need = s.forcesRequired - s.forces;
        this.world.announce({key:'announce.sealHolds',params:{need,have:s.forces,required:s.forcesRequired}}, 'warning', 3.5);
      }
    }
  }

  private trashLeft(): boolean {
    return this.world.hostiles().some((h) => h.forces > 0 && this.memberOf.get(h.id)?.kind !== 'boss');
  }

  // ───────────── arenas ─────────────

  private updateArena(room: RoomCtl, a: ArenaCtl, dt: number): void {
    if (a.state !== 'idle' && a.state !== 'done') this.markClearedWaves(room, a);
    switch (a.state) {
      case 'idle':
        if (a.rearm > 0) {
          a.rearm -= dt;
          return;
        }
        if (this.playerRoom === room.index && this.presenceLeader(this.world.party()).alive) {
          a.state = 'grace';
          a.timer = ARENA_GRACE;
          room.rt.state = 'active';
          this.world.announce({key:'announce.hold',params:{room:this.roomRef(room.spec.id)}}, 'warning', 2.5);
        }
        return;
      case 'grace':
        a.timer -= dt;
        if (a.timer <= 0) {
          this.lock(room);
          this.startWave(room, a, a.current + 1);
        }
        return;
      case 'warn':
        a.timer -= dt;
        if (a.timer <= 0) {
          const wave=a.waves[a.current];
          if(this.world.gatheringEnabled && engaged(this.world).length + wave.pending.length > BODY_CAP) return;
          this.spawnWave(room, wave);
          a.state = 'fighting';
        }
        return;
      case 'between':
        a.timer -= dt;
        if (a.timer <= 0) this.startWave(room, a, a.current + 1);
        return;
      case 'fighting': {
        if (a.current === a.waves.length - 1) {
          if (a.waves.every((w) => w.cleared)) this.finishArena(room, a);
          return;
        }
        const living = this.living(a.waves[a.current].members);
        if (living === 0) {
          a.state = 'between';
          a.timer = WAVE_BREATHER;
        } else if (living <= WAVE_LOW_COUNT) {
          a.lowTimer += dt;
          if (a.lowTimer >= WAVE_LOW_TIME) this.startWave(room, a, a.current + 1);
        } else {
          a.lowTimer = 0;
        }
        return;
      }
      case 'done':
        return;
    }
  }

  private startWave(room: RoomCtl, a: ArenaCtl, i: number): void {
    const wave = a.waves[i];
    a.current = i;
    a.state = 'warn';
    a.timer = WAVE_WARN;
    a.lowTimer = 0;
    wave.pending = rollComposition(wave.spec.table ? this.table(wave.spec.table) : a.table, this.waveBudget(wave.spec, this.state.scaling.adaptive), !!wave.spec.elite, this.rng, wave.spec.lead);
    if (wave.pending.some(id => getEnemy(id).traits?.length)) this.world.gatheringEnabled = true;
    wave.portals = this.pickPortals(room);
    if (wave.spec.ambush) {
      a.timer=Math.max(1.2,a.timer);
      wave.slots = wave.portals.map((portal,j)=>formation(portal,wave.pending.filter((_,k)=>k%wave.portals.length===j).length,this.rng));
      for(const slots of wave.slots)for(const pos of slots)cue(this.world,pos,a.timer,.9);
    }
    room.rt.wave = i + 1;
    const of = a.waves.length;
    this.world.emit({ type: 'waveStart', roomId: room.spec.id, wave: i + 1, of });
    this.world.announce(i === of - 1 ? {key:'announce.finalWave'} : {key:'announce.wave',params:{wave:i+1,of}}, i === of - 1 ? 'danger' : 'warning', 1.6);
  }

  /** up to two portals, preferring those farthest from the party (never on top of it) */
  private pickPortals(room: RoomCtl): Vec2[] {
    const party = this.world.party();
    const scored = room.def.portals.map((p) => {
      let near = Infinity;
      for (const m of party) near = Math.min(near, vdistSq(m.pos, p));
      return { p, near };
    });
    scored.sort((a, b) => b.near - a.near);
    const safe = scored.filter((s) => s.near >= PORTAL_SAFE_DIST * PORTAL_SAFE_DIST);
    const pool = safe.length > 0 ? safe : scored.slice(0, 1);
    if (pool.length === 0) return [room.def.center];
    const first = pool[this.rng.int(0, Math.min(2, pool.length - 1))];
    const second = pool.find((s) => s !== first);
    return second ? [first.p, second.p] : [first.p];
  }

  private spawnWave(room: RoomCtl, wave: WaveCtl): void {
    const perPortal: string[][] = wave.portals.map(() => []);
    wave.pending.forEach((id, k) => perPortal[k % perPortal.length].push(id));
    wave.members = [];
    wave.spawnForces = 0;
    const spawned: Entity[] = [];
    for (let j = 0; j < perPortal.length; j++) {
      const portal = wave.portals[j];
      const slots = wave.slots?.[j] ?? formation(portal, perPortal[j].length, this.rng);
      for (let k = 0; k < perPortal[j].length; k++) {
        const e = this.spawnHostile(perPortal[j][k], slots[k], this.spawnOpts(wave.packId, yawTo(portal, room.def.center), true, 'wave'));
        wave.members.push(e.id);
        wave.spawnForces += e.forces;
        this.memberOf.set(e.id, { kind: 'wave', room, wave });
        spawned.push(e);
      }
    }
    wave.spawned = true;
    wave.pending = [];
    const target = spawned.length > 0 ? this.nearestParty(spawned[0].pos) : null;
    if (target) this.world.alertPack(spawned[0], target.id);
    this.recomputeRequired();
  }

  private markClearedWaves(room: RoomCtl, a: ArenaCtl): void {
    a.waves.forEach((w, i) => {
      if (!w.spawned || w.cleared || this.living(w.members) > 0) return;
      w.cleared = true;
      this.world.emit({ type: 'waveCleared', roomId: room.spec.id, wave: i + 1, of: a.waves.length });
    });
  }

  private finishArena(room: RoomCtl, a: ArenaCtl): void {
    a.state = 'done';
    this.unlock(room);
    this.clearRoom(room);
  }

  /** after a wipe: waves from the first uncleared one onward are taken back and the arena re-arms */
  private resetArena(room: RoomCtl, a: ArenaCtl): void {
    const first = a.waves.findIndex((w) => !w.cleared);
    if (first < 0) return;
    for (let i = first; i < a.waves.length; i++) {
      const w = a.waves[i];
      if (w.spawned) {
        this.state.forces -= w.killedForces;
        for (const id of w.members) {
          const e = this.world.getEntity(id);
          if (e?.alive) this.world.despawn(id);
          this.memberOf.delete(id);
        }
      }
      w.spawned = false;
      w.members = [];
      w.pending = [];
      w.spawnForces = 0;
      w.killedForces = 0;
    }
    a.current = first - 1;
    a.state = 'idle';
    a.rearm = ARENA_REARM;
    room.rt.wave = first;
    room.rt.state = 'active';
    this.recomputeRequired();
  }

  // ───────────── bosses ─────────────

  private updateBoss(room: RoomCtl, b: BossCtl): void {
    if (b.dead) return;
    const e = this.world.getEntity(b.id);
    if (!e || !e.alive) return;
    if (!b.engaged && e.inCombat) this.engageBoss(room, b, e);
    else if (b.engaged && !e.inCombat) this.disengageBoss(room, b);
  }

  private engageBoss(room: RoomCtl, b: BossCtl, e: Entity): void {
    b.engaged = true;
    const info = BOSS_INFO[e.defId];
    this.world.emit({ type: 'bossEngage', id: e.id, defId: e.defId });
    if (info?.intro) this.world.announce({content:'boss',id:e.defId,field:'intro'}, 'boss', 3.5);
    this.state.bossId = e.id;
    this.state.bossPhase = 1;
    this.state.bossPhases = info?.phases ?? 1;
    room.rt.state = 'active';
    this.lock(room);
  }

  private disengageBoss(room: RoomCtl, b: BossCtl): void {
    b.engaged = false;
    if (this.state.bossId === b.id) {
      this.state.bossId = null;
      this.state.bossPhase = 0;
      this.state.bossPhases = 0;
    }
    this.unlock(room);
  }

  private onBossDeath(room: RoomCtl, b: BossCtl, e: Entity): void {
    if (b.dead) return;
    b.dead = true;
    b.engaged = false;
    this.world.emit({ type: 'bossDefeated', id: e.id, defId: e.defId });
    if (this.state.bossId === e.id) {
      this.state.bossId = null;
      this.state.bossPhase = 0;
      this.state.bossPhases = 0;
    }
    this.unlock(room);
    this.clearRoom(room);
    if (b.spec.final) this.complete();
  }

  // ───────────── deaths, respawns, wipes ─────────────

  private updateRespawns(dt: number): void {
    const s = this.state;
    if (this.wipeTimer !== null) {
      this.wipeTimer -= dt;
      if (this.wipeTimer <= 0) this.finishWipe();
      return;
    }
    if (this.world.party(true).length > 0 && this.world.party().length === 0) {
      this.startWipe();
      return;
    }
    const calm = !this.anyCombat();
    for (const key of Object.keys(s.respawns)) {
      const id = Number(key);
      const e = this.world.getEntity(id);
      if (!e || e.alive) {
        delete s.respawns[id];
        continue;
      }
      let t = s.respawns[id] - dt;
      if (calm) t = Math.min(t, CALM_RESPAWN);
      const ally = t <= 0 ? this.nearestParty(e.pos) : null;
      if (!ally) {
        s.respawns[id] = Math.max(0, t);
        continue;
      }
      delete s.respawns[id];
      const side = { x: ally.pos.x + Math.sin(ally.yaw + Math.PI / 2) * 1.5, z: ally.pos.z + Math.cos(ally.yaw + Math.PI / 2) * 1.5 };
      this.world.revive(e, RESPAWN_HP, this.world.nearestWalkable(side, e.radius), null);
    }
  }

  private startWipe(): void {
    const s = this.state;
    this.wipeTimer = WIPE_DELAY;
    for (const key of Object.keys(s.respawns)) delete s.respawns[Number(key)];
    s.penalty += TUNING.run.wipePenalty;
    this.world.emit({ type: 'wipe' });
    this.world.emit({ type: 'timerPenalty', seconds: TUNING.run.wipePenalty, reason: 'wipe' });
  }

  private finishWipe(): void {
    this.wipeTimer = null;
    this.resetAfterWipe();
    const party = this.world.party(true);
    party.forEach((p, k) => {
      const pos = this.around(this.state.checkpoint, k, party.length);
      if (p.alive) this.world.teleport(p, pos);
      else this.world.revive(p, 1, pos, null);
    });
  }

  private resetAfterWipe(): void {
    const current = this.rooms[this.state.roomIndex];
    for (const h of this.world.hostiles()) {
      if (isSummon(h)) {
        this.world.despawn(h.id);
        continue;
      }
      const m = this.memberOf.get(h.id);
      if (m?.kind === 'wave') continue;
      if (h.inCombat || m?.room === current) {
        this.world.resetHostile(h, true);
        this.world.teleport(h, h.homePos);
        this.affixes.onHostileReset(h);
      }
    }
    for (const room of this.rooms) {
      if (room.arena && room.arena.state !== 'idle' && room.arena.state !== 'done') this.resetArena(room, room.arena);
      if (room.boss?.engaged) this.disengageBoss(room, room.boss);
      room.locked = false;
    }
    this.applyDoors();
  }

  // ───────────── scaling ─────────────

  private updateAdaptive(dt: number): void {
    const party = this.world.party(true);
    const fighting = this.anyCombat();
    let hpFrac: number | null = null;
    if (fighting && party.length > 0) {
      let sum = 0;
      for (const p of party) sum += p.alive && p.stats.maxHp > 0 ? p.hp / p.stats.maxHp : 0;
      hpFrac = sum / party.length;
    }
    this.adaptive.update(dt, this.world.time, this.state.phase === 'active' ? hpFrac : null);
    this.state.scaling.adaptive = this.adaptive.value;
    this.aggressionTimer -= dt;
    if (this.aggressionTimer > 0) return;
    this.aggressionTimer = AGGRESSION_PERIOD;
    const aggression = 1 + this.adaptive.value;
    for (const h of this.world.hostiles()) h.custom.aggression = aggression;
  }

  /**
   * forcesRequired: 85% of all trash forces (spawned packs + waves, actual once spawned, planned before), but never
   * more than the mandatory trash is sure to give (non-optional packs, and each unspawned wave at the smallest roll
   * of the lowest adaptive budget), so a struggling party that skips every optional pack can still open the door.
   */
  private recomputeRequired(): void {
    let total = 0;
    let mandatory = 0;
    for (const room of this.rooms) {
      for (const p of room.packs) {
        total += p.forces;
        if (!p.spec.optional) mandatory += p.forces;
      }
      if (!room.arena) continue;
      for (const w of room.arena.waves) {
        total += w.spawned ? w.spawnForces : w.planned;
        mandatory += w.spawned ? w.spawnForces : w.minimum;
      }
    }
    this.state.forcesRequired = Math.min(Math.ceil(total * FORCES_SHARE), mandatory);
  }

  private sendForces(): void {
    const s = this.state;
    if (s.forces === this.lastForcesSent && s.forcesRequired === this.lastRequiredSent) return;
    this.lastForcesSent = s.forces;
    this.lastRequiredSent = s.forcesRequired;
    this.world.emit({ type: 'forces', value: s.forces, required: s.forcesRequired });
  }

  // ───────────── objective ─────────────

  private roomRef(roomId: string) {
    return {content: 'room' as const, id: this.bp.info.id + '/' + roomId};
  }

  private updateObjective(): void {
    const s = this.state;
    if (this.wipeTimer !== null) {
      s.objective = {key:'objective.regroup'};
      this.setObjectivePos(s.checkpoint);
      return;
    }
    const room = this.rooms[s.roomIndex];
    const fight = this.nearestHostile((h) => h.inCombat);
    let text: Msg | null = null;
    let pos: Vec2 | null = null;
    const boss = room.boss && !room.boss.dead ? this.world.getEntity(room.boss.id) : undefined;
    if (boss?.alive) {
      text = {key:'objective.defeat',params:{boss:{content:'boss',id:boss.defId}}};
      pos = boss.pos;
    } else if (room.arena && room.arena.state !== 'done') {
      text = room.arena.state === 'idle' ? {key:'objective.enter',params:{room:this.roomRef(room.spec.id)}} : {key:'objective.hold',params:{room:this.roomRef(room.spec.id),wave:Math.max(1,room.rt.wave),of:room.rt.waves}};
      pos = room.def.center;
    } else {
      const required = room.packs.filter((p) => !p.spec.optional && this.living(p.members) > 0);
      const optional = room.packs.filter((p) => p.spec.optional && this.living(p.members) > 0);
      if (required.length > 0) {
        text = {key:'objective.clearPacks',params:{room:this.roomRef(room.spec.id),n:required.length}};
        pos = this.nearestPack(required);
      } else if (optional.length > 0 && this.projectedForces() < s.forcesRequired) {
        text = {key:'objective.thin',params:{have:s.forces,required:s.forcesRequired}};
        pos = this.nearestPack(optional);
      } else {
        const next = this.rooms[s.roomIndex + 1];
        if (next) {
          const gate = room.doors.find((d) => doorRooms(d.id)?.to === next.spec.id);
          if (gate?.kind === 'boss' && !this.progress.get(gate.id) && room.rt.state === 'cleared') {
            text = {key:'objective.slay',params:{have:s.forces,required:s.forcesRequired}};
            pos = this.nearestHostile((h) => h.forces > 0 && this.memberOf.get(h.id)?.kind !== 'boss')?.pos ?? null;
          } else {
            text = {key:'objective.advance',params:{room:this.roomRef(next.spec.id)}};
            pos = next.def.entry;
          }
        }
      }
    }
    s.objective = text;
    this.setObjectivePos(fight ? fight.pos : pos);
  }

  private setObjectivePos(p: Vec2 | null): void {
    const s = this.state;
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) s.objectivePos = null;
    else if (s.objectivePos) {
      s.objectivePos.x = p.x;
      s.objectivePos.z = p.z;
    } else s.objectivePos = { x: p.x, z: p.z };
  }

  /** forces the party can still reach without optional packs */
  private projectedForces(): number {
    let total = this.state.forces;
    for (const room of this.rooms) {
      for (const p of room.packs) if (!p.spec.optional) total += this.livingForces(p.members) + (p.pending?.reduce((sum,b)=>sum+getEnemy(b.id).forces,0) ?? 0);
      if (room.arena) for (const w of room.arena.waves) total += w.spawned ? this.livingForces(w.members) : w.planned;
    }
    return total;
  }

  private nearestPack(packs: PackCtl[]): Vec2 | null {
    let best: Vec2 | null = null;
    let bestD = Infinity;
    for (const p of packs) {
      let x = 0;
      let z = 0;
      let n = 0;
      for (const id of p.members) {
        const e = this.world.getEntity(id);
        if (!e?.alive) continue;
        x += e.pos.x;
        z += e.pos.z;
        n++;
      }
      if (n === 0) continue;
      const c = { x: x / n, z: z / n };
      const d = vdistSq(c, this.player.pos);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }

  // ───────────── queries ─────────────

  private living(ids: readonly number[]): number {
    let n = 0;
    for (const id of ids) if (this.world.getEntity(id)?.alive) n++;
    return n;
  }

  private livingForces(ids: readonly number[]): number {
    let n = 0;
    for (const id of ids) {
      const e = this.world.getEntity(id);
      if (e?.alive) n += e.forces;
    }
    return n;
  }

  private anyCombat(): boolean {
    return this.world.party().some((p) => p.inCombat) || this.world.hostiles().some((h) => h.inCombat);
  }

  private nearestParty(p: Vec2): Entity | null {
    let best: Entity | null = null;
    let bestD = Infinity;
    for (const m of this.world.party()) {
      const d = vdistSq(m.pos, p);
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    }
    return best;
  }

  private nearestHostile(filter: (h: Entity) => boolean): Entity | null {
    let best: Entity | null = null;
    let bestD = Infinity;
    for (const h of this.world.hostiles()) {
      if (!filter(h)) continue;
      const d = vdistSq(h.pos, this.player.pos);
      if (d < bestD) {
        bestD = d;
        best = h;
      }
    }
    return best;
  }
}
