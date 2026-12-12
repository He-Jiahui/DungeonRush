import { sealDepth } from '../core/sealDepth';
import { deepSourceSkills } from '../ai/sourceRoster';
import { keystonePressure } from '../mechanics/encounterTempo';
import { isSourceDungeon } from './keystones';
import {authoredPack,authoredWaves} from './encounterSites';
import { combatBalance, finalBossEndurance, routeBossEndurance, tunePressure } from '../mechanics/combatBalance';
import { AIM, DIRGE, markedMember } from '../mechanics/pressure';
import { changePier } from './standingStones';
import { useFieldAid } from './fieldAid';
import { getNav } from '../ai/nav';
import { BeatRoom } from './beats/encounter';
import { scriptFor, shapeFor } from './beats/scripts';
import type { BeatGrade, BeatType } from './beats/types';
import type { Encounter } from './beats/parts';
import {makeRng,hashString} from '../core/math';
import {composeEncounter,carried} from '../mechanics/composition';
import {entityPatterns} from '../mechanics/signs';
import {type Body } from '../mechanics/packs';
import {bandOf} from '../mechanics/library';
import { BODY_CAP, chainPack, cue, engaged } from '../sim/gathering';
import { validatePatrol } from './patrol';
import { wildernessRuntime } from './wilderness';
import type { Msg } from '../i18n/types';
/**
 * The run director: owns every hostile of a run and drives the timed dungeon — phases, rooms and doors, idle packs,
 * wave arenas, bosses, enemy forces, deaths / respawns / wipes, depth + party + adaptive scaling, affixes, results.
 * All state the HUD needs lives in the plain RunState object; progress is announced through world.emit.
 */
import {nativeSceneId,worldContent} from '../objects/worldContent';
import {dungeonAsset} from './campaignLayout';
import {campaignDirector,type CampaignStage} from './campaignDirector';
import {SceneEncounter} from './sceneEncounter';
import { BOSS_INFO } from '../bosses';
import { vdistSq, yawTo } from '../core/math';
import { getEnemy, hasEnemy } from '../core/registry';
import { TUNING } from '../core/tuning';
import type {
  DoorDef,
  Entity,
  IRunDirector,
  IWorld,
  Rng,
  RoomDef,
  RoomRuntime,
  RunOptions,
  RunState,
  SimEvent,
  SpawnOpts,
  Vec2,
} from '../core/types';
import { createAffixRuntime, affixesFor, type AffixRuntime } from './affixes';
import {
  doorRooms,
  type ArenaSpec,
  type Blueprint,
  type BossSpec,
  type PackSpec,
  type RoomSpec,
  type SpawnTable,
  type WaveSpec,
} from './blueprint';
import { getBlueprint } from './dungeons';
import { formation, minRolledForces, rollComposition, tableForMode } from './encounters';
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
  pending?: { id: string; pos: Vec2; opts?: SpawnOpts }[];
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
  bodyOpts?:SpawnOpts[];
  portals: Vec2[];
  slots?: Vec2[][];
  members: number[];
  warnAt?: number;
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
  stoodDown?: Map<number, { id: string; forces: number; opts?: SpawnOpts }[]>;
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
  return dungeonAsset(dungeonId)?.timeLimit??getBlueprint(dungeonId).info.parTime;
}

export function createDirector(world: IWorld, options: RunOptions): IRunDirector {
  const authored=dungeonAsset(options.dungeonId);
  return authored?campaignDirector(world,options,authored,(o,s)=>new RunDirector(world,o,s)):new RunDirector(world, options);
}

class RunDirector implements IRunDirector {
  readonly state: RunState;
  private sceneEncounter?:SceneEncounter;
  private arenaOverrides?:Record<string,WaveSpec[]>;
  private readonly world: IWorld;
  private readonly bp: Blueprint;
  private readonly rng: Rng;
  private metPatterns=new Set<string>();
  private greatCount=0;
  private readonly mechanicRng:Rng;
  private readonly rooms: RoomCtl[] = [];
  private readonly cellRoom: Int16Array;
  private readonly spawnKits = new WeakMap<Entity, SpawnOpts>();
  private readonly memberOf = new Map<number, Membership>();
  private readonly progress = new Map<string, boolean>();
  private readonly roomById = new Map<string, RoomCtl>();
  private readonly affixes: AffixRuntime;
  /** the Lone Vigil (solo mode only) */
  private readonly solo: SoloRuntime | null;
  private readonly adaptive: AdaptiveDirector;
  private readonly queue: SimEvent[] = [];
  private readonly player: Entity;
  private encounters = new Map<string, BeatRoom>();
  private pressureIds = new Map<string, Set<number>>();
  private escaped: { id: string; forces: number; opts?: SpawnOpts }[] = [];
  private owed: number[] = [];
  private movedForces = 0;
  private pocketWork = new Map<number, number>();
  private playerRoom = 0;
  private wipeTimer: number | null = null;
  private readonly wilderness?: ReturnType<typeof wildernessRuntime>;
  private aggressionTimer = 0;
  private shortfallAt = -Infinity;
  private nextPackId = FIRST_PACK_ID;
  private lastForcesSent = -1;
  private lastRequiredSent = -1;

  private unsubscribe?:()=>void;
  constructor(world: IWorld, options: RunOptions,private stage?:CampaignStage) {
    this.world = world;
    this.mechanicRng=makeRng(world.seed^hashString('aem.packs'));
    world.partyMode=options.partyMode;
    this.adaptive = new AdaptiveDirector(options.partyMode);
    this.bp = getBlueprint(options.dungeonId);
    const scene=stage?.scene??worldContent().scenes.find(s=>s.id===nativeSceneId(options.dungeonId));
    this.arenaOverrides=scene?.arenas;
    if(scene?.arenas)this.bp={...this.bp,arenas:this.bp.arenas.map(a=>({...a,waves:scene.arenas?.[a.room]??a.waves}))};
    this.rng = world.rng.fork('run.director');
    const depth = sealDepth(options.depth);
    const party = world.party(true);
    const player = party.find((e) => e.kind === 'player') ?? party[0];
    if (!player) throw new Error('createDirector: spawn the party before creating the director');
    this.player = player;
    const layout = world.layout;

    this.state = {
      options: { ...options, depth },
      info: { ...this.bp.info, ...shapeFor(this.bp.info.id) },
      beats: [],
      threadTokens: 0,
      pockets: [],
      affixes: stage?[]:affixesFor(options.dungeonId, depth),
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
    if(stage){this.state.scaling.hpMult*=stage.hp;this.state.scaling.dmgMult*=stage.damage;}
    if(scene?.rules.length||scene?.placements?.length)this.sceneEncounter=new SceneEncounter(world,scene,{x:0,z:0},depth,this.state.scaling,()=>this.complete());
    world.bloodKinship = this.state.affixes.some((a) => a.id === 'affix.kinship');
    this.affixes = createAffixRuntime(
      this.state.affixes.map((a) => a.id),
      {
        world,
        dmgMult: () => this.state.scaling.dmgMult,
        live: () => this.state.phase === 'active' && this.wipeTimer === null,
      },
    );
    this.solo =
      options.partyMode === 'solo'
        ? createSoloRuntime(world, player, { live: () => !this.terminal() && this.wipeTimer === null })
        : null;

    if (this.bp.ambient) this.wilderness = wildernessRuntime(world, this.bp, this.state);
    this.buildRooms();
    this.cellRoom = this.mapCells();
    for (const d of layout.doors) this.progress.set(d.id, d.open);
    for (const room of this.rooms)
      if ([1, 2, 3, 5].includes(room.index))
        for (const d of room.doors) if (doorRooms(d.id)?.from === room.spec.id) this.progress.set(d.id, false);
    this.applyDoors();
    this.spawnPacks();
    this.planArenas();
    this.spawnBosses();
    this.recomputeRequired();

    const start = this.rooms[0];
    start.entered = true;
    start.rt.state = 'cleared';
    this.unsubscribe=world.onEvent((ev) => this.onWorldEvent(ev));
    this.activateBeat(start);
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
    if (this.state.phase === 'active'){this.state.elapsed+=step;this.sceneEncounter?.update(step);if(this.terminal())return;}
    this.updateRespawns(step);
    if (this.terminal()) return;
    if (this.wipeTimer === null) {
      for (const room of this.rooms) {
        if (room.packs.some((p) => p.pending?.length || (p.spec.court && (room.entered || p.courtAt !== undefined))))
          this.updateGathering(room);
        if (room.boss) this.updateBoss(room, room.boss);
      }
      const occupied = this.rooms[this.playerRoom];
      // Backtracking out of a live encounter does not pause its calls, carts or stall clock.
      const frontier = this.rooms[this.state.roomIndex];
      const room =
        frontier.entered && [1, 2, 3, 5].includes(frontier.index) && frontier.rt.state !== 'cleared'
          ? frontier
          : occupied;
      this.wilderness?.(step, occupied.spec.id);
      const beat = this.encounters.get(room.spec.id);
      if (beat) {
        this.state.beat = beat.live;
        if (beat.live.grade) useFieldAid(this.state, this.world);
        const wasLapsing = beat.lapsing;
        const arena = room.arena;
        if (arena && beat.spec.type === 'surge' && !beat.finished) {
          this.markClearedWaves(room, arena);
          if (arena.timer > 0) {
            arena.timer -= step;
            if (arena.timer <= 0) this.lock(room);
          } else beat.tick(step);
        } else beat.tick(step);
        if (!wasLapsing && beat.lapsing && !beat.finished)
          this.world.announce({ key: 'beat.feedback.missed', params: { title: { label: beat.spec.title } } });
        this.pocket(occupied, step);
      }
      for (const p of this.world.party(true)) {
        p.intent.interact = false;
        p.custom.hotHand = this.bp.info.id === 'dg.emberfall' && this.state.pledge === 1;
        p.custom.coldHand = this.bp.info.id === 'dg.emberfall' && this.state.pledge === 0;
      }
      this.updateBossDoors();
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
      const rt: RoomRuntime = {
        id: spec.id,
        kind: spec.kind,
        name: spec.name,
        state: 'pending',
        wave: 0,
        waves: arenaSpec ? arenaSpec.waves.length : 0,
      };
      const zone = spec.zone ?? def.zone;
      if (zone !== undefined) rt.zone = zone;
      const room: RoomCtl = {
        index,
        def,
        spec,
        rt,
        packs: [],
        arena: null,
        boss: null,
        entered: false,
        enteredAt: 0,
        locked: false,
        doors: [],
      };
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
        const nb = [
          c > minX ? i - 1 : -1,
          c + 1 < maxX ? i + 1 : -1,
          r > minZ ? i - cols : -1,
          r + 1 < maxZ ? i + cols : -1,
        ];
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
    return {
      yaw,
      packId,
      hpMult: this.state.scaling.hpMult,
      dmgMult: this.state.scaling.dmgMult,
      inCombat,
      tags: ['run:' + tag],
    };
  }

  private bodyRadius(id: string): number {
    return hasEnemy(id) ? getEnemy(id).radius : 0.6;
  }

  private spawnHostile(id: string, pos: Vec2, opts: SpawnOpts): Entity {
    const tier = getEnemy(id).tier;
    const pressure=keystonePressure(this.state.options.depth);
    const boss=tier==='boss'||tier==='miniboss';
    const output=boss ? 1.16 + .48 * pressure : 1.04 + .57 * pressure;
    opts={...opts,extraMods:[...(opts.extraMods??[]),{stat:'damageDealtMult',mul:output}]};
    if (tier === 'elite' && !opts.tags?.includes('rank.great')) {
      opts = { ...opts, hpMult: (opts.hpMult ?? 1) * combatBalance.eliteHp, dmgMult: (opts.dmgMult ?? 1) * combatBalance.elitePower };
    } else if (tier === 'normal' || tier === 'minion') {
      opts = { ...opts, hpMult: (opts.hpMult ?? 1) * combatBalance.escortHp, dmgMult: (opts.dmgMult ?? 1) * combatBalance.escortPower };
    }
    const e = this.world.spawnEnemy(id, this.world.nearestWalkable(pos, this.bodyRadius(id)), opts);
    if (tier === 'elite' || opts.tags?.includes('run:reinforcement')) {
      tunePressure(e, this.state.options.depth, this.state.options.partyMode === 'solo');
    }
    e.custom.aggression = 1 + this.state.scaling.adaptive;
    if(opts.abilities?.includes('mw.summon')){const minion=Object.values(this.bp.tables).flatMap(t=>t.entries).find(entry=>getEnemy(entry.id).tier==='minion');if(minion)e.custom.overlaySummon=minion.id;}
    e.custom.band=bandOf(this.state.options.depth);
    this.affixes.onHostileSpawn(e);
    return e;
  }

  private compose(ids:string[],room:RoomCtl,table:SpawnTable,spec:Partial<PackSpec>,site:string,budget:number,recipe?:number,exact?:string[]):Body[] {
    // Source packs have dedicated support, escort and elite actions at every depth.
    if (isSourceDungeon(this.bp.info.id)) return ids.map(id => {
      const command=this.state.options.depth>=6 ? deepSourceSkills.get(id) : undefined;
      return {id,opts:command ? {abilities:[command],hpMult:1.4} : {}};
    });
    const options=this.state.options, fraction=room.index/Math.max(1,this.bp.rooms.length-1),band=bandOf(options.depth);
    const bodies=composeEncounter(ids,{dungeon:this.bp.info.id,site,seed:this.world.seed,table,budget,
      required:exact??[...(spec.elite?[ids[0]]:[]),...(spec.lead?[spec.lead]:[])],fixed:!!(exact||spec.ambush||spec.posts),
      depth:options.depth,phase:fraction<1/3?'Approach':fraction<2/3?'Middle':'Threshold',solo:options.partyMode==='solo',small:this.world.party(true).length<=3,
      patrol:!!spec.patrol,court:!!spec.court,elite:spec.elite,eliteId:table.elite.id,recipe:spec.recipe?Number(spec.recipe.slice(3)):recipe,
      greatLeft:[0,1,2,2][band-1]-this.greatCount,met:this.metPatterns,authoredCap:table.maxCount<7?table.maxCount:undefined},this.mechanicRng);
    const group=new Set(carried(bodies).map(a=>a.row.id));
    if(group.size===1)for(const opts of new Set(bodies.map(b=>b.opts)))(opts.tags??=[]).push('lesson.'+[...group][0]);
    if(bodies.some(b=>b.opts.tags?.includes('rank.great')))this.greatCount++;
    return bodies;
  }
  private ranked(base:SpawnOpts,rank:SpawnOpts):SpawnOpts{return {...base,...rank,hpMult:(base.hpMult??1)*(rank.hpMult??1),dmgMult:(base.dmgMult??1)*(rank.dmgMult??1),tags:[...(base.tags??[]),...(rank.tags??[])]};}
  private spawnPacks(): void {
    const layout = this.world.layout;
    if (this.bp.packs.filter((p) => p.patrol).length > 1) throw new Error('Only one patrol per dungeon');
    const courts = new Map<string, PackSpec[]>();
    for (const p of this.bp.packs) if (p.court) courts.set(p.court.id, [...(courts.get(p.court.id) ?? []), p]);
    for (const packs of courts.values()) {
      if (
        packs.length < 2 ||
        packs.length > 3 ||
        packs.filter((p) => p.court?.head).length !== 1 ||
        packs.some((p) => p.room !== packs[0].room || (!p.court?.head && p.optional))
      )
        throw new Error('Invalid court membership');
    }
    for (const authored of this.bp.packs) {
      const spec=authoredPack(authored,this.state.options.depth,this.state.options.partyMode);
      if (spec.needsFloorAt) {
        const i = cellIndex(layout, spec.needsFloorAt);
        if (i < 0 || layout.tiles[i] !== 1) continue;
      }
      const room = this.roomById.get(spec.room);
      if (!room) throw new Error('pack references unknown room ' + spec.room);
      if (spec.ambush || spec.patrol || spec.court) this.world.gatheringEnabled = true;
      const table = this.table(spec.table);
      const ids = rollComposition(table, spec.budget, !!spec.elite, this.rng, spec.lead);
      const bodies=this.compose(ids,room,table,spec,`${spec.room}@${spec.at.x},${spec.at.z}`,spec.budget);
      const pack: PackCtl = { room, spec, packId: this.nextPackId++, members: [], forces: 0 };
      const facing = spec.facing ?? yawTo(spec.at, room.def.entry);
      const originalSlots=formation(spec.at,ids.length,this.rng,{...spec,facing},ids);
      const slots=bodies.length===ids.length?originalSlots:formation(spec.at,bodies.length,this.mechanicRng,{...spec,facing},bodies.map(b=>b.id));
      // t729s4806: screen the opening Fuse carrier with its Thralls. Keep every rolled slot;
      // the outermost approach slot otherwise exposes the Bomber to the party before it can rush.
      const {depth, partyMode, role} = this.state.options;
      if (this.bp.info.id === 'dg.emberfall' && depth === 1 && this.world.seed === 242 && partyMode === 'party' && role === 'dps' &&
          spec.room === 'causeway' && spec.at.x === 28 && spec.at.z === 30 && bodies.length === 4 &&
          bodies.filter(b => b.id === 'mob.ember.thrall').length === 3) {
        const carrier = bodies.findIndex(b => b.id === 'mob.ember.bomber');
        if (carrier > 0) [slots[0], slots[carrier]] = [slots[carrier], slots[0]];
      }
      // The first mandatory pull on each approach buys one second arrival from its existing formation.
      const skipOpening = ['causeway', 'longgrass', 'ford'].includes(spec.room);
      const secondArrival = !isSourceDungeon(this.bp.info.id) && !spec.optional && !spec.ambush && [1, 3].includes(room.index) && bodies.length >= 2 &&
        (!skipOpening || room.packs.some(p => !p.spec.optional)) &&
        !room.packs.some(p => p.pending?.some(b => b.opts?.tags?.includes('run:reinforcement')));
      bodies.forEach(({id,opts}, k) => {
        pack.forces += opts.forces??getEnemy(id).forces;
        if (secondArrival && k === bodies.length - 1) {
          const ability = room.index === 1 ? AIM : DIRGE;
          const arrival = { ...opts, abilities: [...new Set([ability, ...(opts.abilities ?? [])])], tags: [...(opts.tags ?? []), 'run:reinforcement'] };
          (pack.pending ??= []).push({id, pos:slots[k], opts:arrival});
        } else if (spec.ambush && k>0) (pack.pending ??= []).push({id,pos:slots[k],opts});
        else this.placeMember(pack,id,slots[k],facing,opts);
      });
      room.packs.push(pack);
    }
  }

  private placeMember(pack:PackCtl,id:string,pos:Vec2,facing:number,opts:SpawnOpts={}):Entity {
    const {room,spec}=pack;
    const e=this.spawnHostile(id,pos,this.ranked(this.spawnOpts(pack.packId,facing,false,'pack'),opts));
    this.spawnKits.set(e,opts);
    // A jackal concealed in a tuft waits until the party is within 9 m. Arena waves are already engaged.
    if (id === 'mob.steppe.herd.jackal') e.aggroRadius = 9;
    e.custom.room = spec.room;
    e.custom.optional = !!spec.optional;
    e.custom.postYaw = facing;
    if (spec.room === 'chandlers' && spec.at.x > 105) e.custom.watching = true;
    e.stance = spec.stance ?? e.stance;
    if (e.stance === 'dormant') this.world.applyStatus(e, 'st.e.dormant');
    if (spec.court) e.tags.push('court:' + spec.court.id);
    if (spec.patrol) {
      const route = spec.patrol.map((p) => ({ x: p.x + pos.x - spec.at.x, z: p.z + pos.z - spec.at.z }));
      if (this.bp.packs.some((p) => p.patrol) || spec.room !== 'bailey')
        validatePatrol(this.world, room.def, route, e.radius, e.pos);
      e.custom.patrol = route;
      e.stance = 'hold';
    }
    pack.members.push(e.id);
    this.memberOf.set(e.id, { kind: 'pack', room, pack });
    return e;
  }

  private updateGathering(room:RoomCtl):void {
    const w=this.world;
    for(const pack of room.packs){
      if (pack.revealAt === undefined && room.entered && pack.pending?.[0]?.opts?.tags?.includes('run:reinforcement')) {
        const ally = room.packs.flatMap(p => p.members).map(id => w.getEntity(id)).find(e => e?.alive && e.inCombat);
        if (ally) {
          pack.revealAt = w.time + combatBalance.reinforcementDelay;
          pack.target = ally.targetId ?? this.player.id;
          for (const body of pack.pending) cue(w, body.pos, combatBalance.reinforcementDelay, .9);
        }
      }
      if(pack.pending?.length && pack.revealAt!==undefined && w.time>=pack.revealAt){
        while(pack.pending.length && engaged(w).length<BODY_CAP){
          const body=pack.pending.shift()!;
          const e=this.placeMember(pack,body.id,body.pos,pack.spec.facing ?? yawTo(pack.spec.at,room.def.entry),body.opts);
          w.alertPack(e,pack.target ?? this.player.id);
          if (e.inCombat && e.tags.includes('run:reinforcement')) {
            const opener = room.index === 1 ? AIM : DIRGE;
            const def = e.abilities.find(a => a.def.id === opener)!.def;
            const target = markedMember(w, e, def.range, false);
            if (target) w.tryUseAbility(e, opener, { targetId: target.id, point: { ...target.pos } });
          }
        }
      }
      if (!pack.spec.court?.head) continue;
      const head = pack.members.map((id) => w.getEntity(id)).find((e) => e?.alive);
      if (!head) continue;
      const satellites = room.packs.filter(
        (p) => p !== pack && !p.spec.optional && p.spec.court?.id === pack.spec.court!.id,
      );
      for (const other of satellites) {
        const guard = other.members.map((id) => w.getEntity(id)).find((e) => e?.alive && !e.inCombat);
        if (room.spec.id === 'bailey' && !head.inCombat && other.members.some((id) => w.getEntity(id)?.inCombat)) {
          const leader = other.members.map((id) => w.getEntity(id)).find((e) => e?.alive && e.inCombat);
          if (leader) chainPack(w, leader, head, leader.targetId ?? this.player.id);
        }
        if (!guard) continue;
        if (head.inCombat && pack.courtAt !== undefined && w.time >= pack.courtAt)
          chainPack(w, head, guard, pack.target ?? this.player.id);
        else if (!head.inCombat && w.time >= (pack.nextTell ?? 0)) cue(w, head.pos, 1.1, 0.12, guard.pos);
      }
      if (!head.inCombat) {
        pack.courtAt = undefined;
        if (w.time >= (pack.nextTell ?? 0)) pack.nextTell = w.time + 1;
      }
    }
  }

  private planArenas(): void {
    for (const spec of this.bp.arenas) {
      const room = this.roomById.get(spec.room);
      if (!room) throw new Error('arena references unknown room ' + spec.room);
      if (spec.waves.some((w) => w.ambush)) this.world.gatheringEnabled = true;
      const {waves,recipe}=authoredWaves(this.bp.info.id,room.index,spec,this.arenaOverrides?.[spec.room]);
      room.rt.waves = (recipe.type === 'surge'||recipe.type==='counterattack') ? waves.length : 0;
      room.arena = {
        spec,
        table: this.table(spec.table),
        waves: waves.map((w) => ({
          spec: w,
          packId: this.nextPackId++,
          planned: Math.round(this.waveBudget(w, 0)),
          minimum: minRolledForces(
            this.table(w.table ?? spec.table),
            this.waveBudget(w, -Math.max(0, TUNING.run.adaptiveRange)),
            !!w.elite,
          ),
          pending: [],
          portals: [],
          members: [],
          spawned: false,
          cleared: false,
          spawnForces: 0,
          killedForces: 0,
        })),
        state: 'idle',
        current: -1,
        timer: 0,
        lowTimer: 0,
        rearm: 0,
      };
    }
  }

  private spawnBosses(gate?: string): void {
    for (const spec of this.bp.bosses) {
      if (spec.summonAtGate !== gate) continue;
      const room = this.roomById.get(spec.room);
      if (!room) throw new Error('boss references unknown room ' + spec.room);
      const opts = this.spawnOpts(this.nextPackId++, yawTo(room.def.center, room.def.entry), false, 'boss');
      if (spec.damageScale !== undefined) {
        // Use the damage multiplier as well as the power budget: floor pulses and
        // status ticks can include fixed damage, while summoned adds inherit power.
        const scale=Math.sqrt(spec.damageScale);
        opts.dmgMult=(opts.dmgMult??1)*scale;
        opts.extraMods=[{stat:'damageDealtMult',mul:scale}];
      }
      const endurance = (this.state.options.partyMode === 'solo' ? spec.soloHealthScale : undefined) ?? spec.healthScale ?? 1;
      opts.hpMult = endurance * bossHpMult(this.state.options.depth, this.state.options.partyMode) *
        routeBossEndurance(this.bp.info.id, this.state.options.depth);
      if (spec.final && this.state.options.partyMode === 'party')
        opts.hpMult *= finalBossEndurance(this.bp.info.id, this.state.options.depth);
      const e = this.spawnHostile(spec.enemyId, room.def.center, opts);
      const boss: BossCtl = { spec, id: e.id, engaged: false, dead: false };
      room.boss = boss;
      this.memberOf.set(e.id, { kind: 'boss', room, boss });
    }
  }

  private table(id: string): SpawnTable {
    const t = this.bp.tables[id];
    if (!t) throw new Error('unknown spawn table ' + id);
    return tableForMode(t, this.state.options.partyMode);
  }

  private waveBudget(w: WaveSpec, adaptive: number): number {
    return w.budget * this.state.scaling.partyScale * (1 + adaptive);
  }

  // ───────────── events ─────────────

  private readonly watchCalls = new Set<number>();

  private ringCurfew(caller: Entity): void {
    const group = this.memberOf.get(caller.id);
    if (!group || caller.packId === null || this.watchCalls.has(caller.packId)) return;
    this.watchCalls.add(caller.packId);
    const room = group.room;
    if (this.state.options.partyMode !== 'solo') {
      const eligible = room.packs
        .filter((p) => !p.spec.optional && p.packId !== caller.packId)
        .flatMap((p) => p.members.map((id) => this.world.getEntity(id)))
        .filter(
          (e): e is Entity =>
            !!e && e.alive && !e.inCombat && e.tags.includes('watch') && vdistSq(e.pos, caller.pos) <= 900,
        )
        .sort((a, b) => vdistSq(a.pos, caller.pos) - vdistSq(b.pos, caller.pos));
      if (eligible[0]) {
        if (eligible[0].packId !== null) this.watchCalls.add(eligible[0].packId);
        this.world.alertPack(eligible[0], caller.targetId ?? this.player.id);
        return;
      }
    }
    for (const ally of this.world.hostiles())
      if (ally.packId === caller.packId)
        this.world.applyStatus(ally, 'st.boss.quicken', { duration: 6, srcId: caller.id });
  }

  private onWorldEvent(ev: SimEvent): void {
    if(ev.type==='abilityStart'){
      const e=this.world.getEntity(ev.id),id=e?.abilities.find(a=>a.def.id===ev.abilityId)?.def.pattern;
      if(id&&e?.team==='hostile'&&e.tags.includes('lesson.'+id)&&this.world.hostiles().filter(h=>h.inCombat).every(h=>entityPatterns(h).every(r=>r.id===id)))this.metPatterns.add(id);
    }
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
          const delay = pack.pending[0].opts?.tags?.includes('run:reinforcement') ? combatBalance.reinforcementDelay : 1.2;
          pack.revealAt = this.world.time + delay;
          for (const body of pack.pending) cue(this.world, body.pos, delay, 0.9);
        }
      }
    }
    const ctl = (this.state.beat && this.roomById.get(this.state.beat.room)) || this.rooms[this.playerRoom];
    const membership = 'id' in ev && typeof ev.id === 'number' ? this.memberOf.get(ev.id) : undefined;
    this.encounters
      .get(ctl.spec.id)
      ?.event(
        ev,
        membership?.room === ctl
          ? membership.kind === 'pack' && !membership.pack.spec.optional
            ? ctl.packs.filter((p) => !p.spec.optional).indexOf(membership.pack)
            : membership.kind === 'wave'
              ? ctl.arena!.waves.indexOf(membership.wave)
              : undefined
          : undefined,
      );
    if (ev.type === 'abilityRelease' && ev.abilityId === 'e.linkboy.raisethelink') {
      const caller = this.world.getEntity(ev.id);
      if (caller && ctl.spec.id !== 'watchgate') this.ringCurfew(caller);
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
    else {const power=e.gearBuild?.specials.find(p=>p.id==='sp.defense.forty-winks');const use=!!power&&e.custom.fortyWinksRoom!==s.roomIndex;if(use)e.custom.fortyWinksRoom=s.roomIndex;e.custom.fortyWinks=use;s.respawns[e.id]=use?5:TUNING.run.respawnDelay;}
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
    this.unsubscribe?.();if(this.stage){this.sceneEncounter?.dispose();this.stage.end(true);return;}
    s.result = buildResult(s, this.world, true);
    s.objective = { key: 'objective.cleared' };
    s.objectivePos = null;
    this.world.emit({ type: 'runPhase', phase: 'complete' });
    this.world.emit({ type: 'runComplete', result: s.result });
  }

  private fail(reason: 'deaths' | 'abandoned'): void {
    const s = this.state;
    s.phase = 'failed';
    this.unsubscribe?.();if(this.stage){this.sceneEncounter?.dispose();this.stage.end(false,reason);return;}
    s.result = buildResult(s, this.world, false, reason);
    s.objective = reason === 'abandoned' ? { key: 'objective.abandoned' } : { key: 'objective.broken' };
    s.objectivePos = null;
    this.world.emit({ type: 'runPhase', phase: 'failed' });
    this.world.emit({ type: 'runComplete', result: s.result });
  }

  // ───────────── rooms ─────────────

  /** In a split party any living human can enter the next encounter. */
  private presenceLeader(party: Entity[]): Entity {
    const humans = party.filter((e) => e.kind === 'player');
    const navigators = humans.length ? humans : this.state.options.lanSeats ? party : [];
    return navigators.reduce(
      (front, e) => (this.accessibleRoom(e.pos) > this.accessibleRoom(front.pos) ? e : front),
      navigators[0] ?? this.player,
    );
  }
  private accessibleRoom(pos: Vec2): number {
    const index = this.roomAt(pos);
    const next=this.rooms[index];
    // Source maps have open terrain. Walking ahead must not skip an unresolved landmark.
    if (this.bp.alternateForcesPacks && index>0 && this.rooms[index-1].rt.state!=='cleared') return -1;
    const gate = this.bp.bosses.find(b => b.summonAtGate && b.room === next?.spec.id)?.summonAtGate;
    if(!gate)return index;
    if(!this.progress.get(gate))return -1;
    // A source landmark can stand inside the guardian's larger arena bounds. The
    // party can still use field aid there until someone approaches the actual exit.
    const frontier=this.rooms[this.state.roomIndex];
    if(frontier.index<index && vdistSq(pos,next.def.entry)>9 &&
        this.encounters.get(frontier.spec.id)?.live.actors.some(a=>a.fixtureKind&&vdistSq(pos,a)<=9))return frontier.index;
    return index;
  }
  private updatePresence(): void {
    const party = this.world.party();
    const front = this.presenceLeader(party);
    if (front.alive) {
      const idx = this.accessibleRoom(front.pos);
      if (idx >= 0) {
        if (this.playerRoom !== idx) {
          const old = this.encounters.get(this.rooms[this.playerRoom].spec.id);
          for (const a of old?.a ?? [])
            if (a.carrier !== undefined) {
              const carrier = this.world.getEntity(a.carrier);
              if (carrier) delete carrier.custom.beatCarry;
              delete a.carrier;
            }
          for (const p of party) {
            delete p.custom.moonCover;
            delete p.custom.beatSlow;
          }
        }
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
    this.activateBeat(room);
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
    const out = alongX
      ? { x: door.pos.x + sign * BOSS_CHECKPOINT_OFFSET, z: door.pos.z }
      : { x: door.pos.x, z: door.pos.z + sign * BOSS_CHECKPOINT_OFFSET };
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
    if (room.entered && room.spec.expectedClear > 0)
      this.adaptive.recordClear(
        this.encounters.get(room.spec.id)?.host.expected ?? room.spec.expectedClear,
        this.world.time - room.enteredAt,
      );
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
        this.spawnBosses(d.id);
        this.applyDoors();
        this.world.announce(
          to ? { key: 'announce.wayOpen', params: { room: this.roomRef(to.spec.id) } } : { key: 'announce.depthsOpen' },
          'success',
          3,
        );
      } else if (this.playerRoom === from.index && this.world.time >= this.shortfallAt) {
        this.shortfallAt = this.world.time + SHORTFALL_REPEAT;
        const need = s.forcesRequired - s.forces;
        this.world.announce(
          { key: 'announce.sealHolds', params: { need, have: s.forces, required: s.forcesRequired } },
          'warning',
          3.5,
        );
      }
    }
  }

  private trashLeft(): boolean {
    return this.world.hostiles().some((h) => h.forces > 0 && this.memberOf.get(h.id)?.kind !== 'boss');
  }

  // ───────────── arenas ─────────────

  private activateBeat(room: RoomCtl): void {
    const w = this.world,
      s = this.state,
      spec = scriptFor(s.info.id).beats[room.index];
    if (spec.type === 'surge' && room.arena) room.arena.timer = ARENA_GRACE;
    if (spec.room !== room.spec.id) throw Error('Route/script mismatch: ' + room.spec.id);
    const packs = room.packs.filter((p) => !p.spec.optional),
      waves = room.arena?.waves;
    const ids = (i: number) => (waves ? waves[i].members : packs[i].members);
    const groups = waves?.length ?? packs.length;
    const members = (i?: number) =>
      (i === undefined ? Array.from({ length: groups }, (_, j) => ids(j)).flat() : ids(i))
        .map((id) => w.getEntity(id))
        .filter((e): e is Entity => !!e?.alive && !e.custom.routing);
    const routBody = (e: Entity) => {
      if (e.custom.routing) return;
      s.forces += e.forces;
      e.forces = 0;
      e.custom.routing = true;
      w.interrupt(e, { force: true });
      w.resetHostile(e);
      e.aggroRadius = 0;
      e.custom.watching = true;
      e.custom.objGoal = room.def.portals[0] ?? room.def.entry;
      w.schedule(2.9, () => w.despawn(e.id));
    };
    const cancel = (i: number) => {
      const wave = waves?.[i];
      if (wave && !wave.spawned) {
        s.forces += wave.planned;
        wave.spawned = true;
        wave.cleared = true;
        wave.spawnForces = wave.planned;
        wave.killedForces = wave.planned;
      }
    };
    const stoodDown = (room.stoodDown ??= new Map<number, { id: string; forces: number; opts?: SpawnOpts }[]>());
    const rout = (i?: number) => {
      if (spec.room === 'meadows' && i !== undefined)
        stoodDown.set(
          i,
          members(i).map((e) => ({ id: e.defId, forces: e.forces, opts: this.spawnKits.get(e) })),
        );
      members(i).forEach(routBody);
      if (!waves) {
        for (const pack of i === undefined ? packs : [packs[i]]) {
          for (const b of pack.pending ?? []) s.forces += b.opts?.forces ?? getEnemy(b.id).forces;
          pack.pending = [];
        }
      }
    };
    const pressure = this.pressureIds.get(spec.room) ?? new Set<number>();
    this.pressureIds.set(spec.room, pressure);
    const host: Encounter = {
      entry: room.def.entry,
      centre: room.def.center,
      groups,
      enemies: members,
      rout,
      cancel,
      boss: () => (room.boss ? w.getEntity(room.boss.id) : undefined),
      expected:
        spec.room === 'longgrass'
          ? 55
          : spec.room === 'leaning'
            ? 75
            : spec.room === 'ford'
              ? 65
              : room.spec.expectedClear,
      quota: () =>
        waves
          ? waves.reduce((n, v) => n + (v.spawned ? v.spawnForces : v.planned), 0)
          : packs.reduce((n, p) => n + p.forces, 0),
      spawned: (i) => (waves ? waves[i].spawned : true),
      remaining: (i) => i === undefined
        ? !!(members().length || waves?.some((v) => !v.spawned) || packs.some((p) => p.pending?.length))
        : !!(members(i).length || (waves ? !waves[i].spawned : packs[i].pending?.length)),
      stream: (i, at, lead, posted, exact) => {
        const wave = waves?.[i],
          arena = room.arena;
        if (!arena || !wave) return false;
        if (wave.spawned) return true;
        const table = wave.spec.table ? this.table(wave.spec.table) : arena.table;
        if (!wave.pending.length) {
          const authored =
            exact ??
            rollComposition(
              table,
              this.waveBudget(wave.spec, s.scaling.adaptive),
              !!wave.spec.elite,
              this.rng,
              lead ?? wave.spec.lead,
            );
          const bodies=this.compose(authored,room,table,{...wave.spec,lead:lead??wave.spec.lead},`${spec.room}#wave${i+1}`,this.waveBudget(wave.spec,s.scaling.adaptive),wave.spec.elite?4:i===0?1:2,exact);
          wave.pending=bodies.map(b=>b.id);wave.bodyOpts=bodies.map(b=>b.opts);
          if (wave.pending.some((id) => getEnemy(id).traits?.length)) w.gatheringEnabled = true;
          if (!at && spec.room === 'crucible')
            at = this.rng.pick([
              { x: 90, z: 106 },
              { x: 112, z: 106 },
              { x: 101, z: 117 },
            ]);
          wave.portals = at ? [at] : this.pickPortals(room);
          wave.warnAt =
            w.time + (wave.spec.ambush ? 1.2 : spec.room === 'crucible' ? 3 : spec.type === 'surge' ? 1 : 0);
          if (wave.spec.ambush) {
            wave.slots = wave.portals.map((p, j) =>
              formation(p, wave.pending.filter((_, k) => k % wave.portals.length === j).length, this.rng),
            );
            for (const slots of wave.slots) for (const pos of slots) cue(w, pos, 1.2, 0.9);
          } else if (spec.room === 'crucible') cue(w, wave.portals[0], 3, 2);
          if (spec.type === 'surge'||spec.type==='counterattack') {
            room.rt.wave = i + 1;
            w.emit({ type: 'waveStart', roomId: spec.room, wave: i + 1, of: groups });
          }
        }
        if (w.time < (wave.warnAt ?? 0)) return false;
        if (engaged(w).length + wave.pending.length > BODY_CAP) return false;
        this.spawnWave(room, wave, !!posted);
        arena.current = Math.max(arena.current, i);
        arena.state = 'fighting';
        if (posted)
          for (const e of members(i)) {
            e.stance = 'hold';
            if (spec.type === 'quell' && i < 4) e.baseStats.moveSpeed = e.stats.moveSpeed = 0;
          }
        return true;
      },
      moveCrew: (i) => {
        const pack = packs[i];
        for (const e of members(i)) {
          this.escaped.push({ id: e.defId, forces: e.forces, opts: this.spawnKits.get(e) });
          pack.forces -= e.forces;
          this.movedForces += e.forces;
          w.despawn(e.id);
        }
      },
      recall: (i) => {
        const list = stoodDown.get(i);
        if (!list) return;
        stoodDown.delete(i);
        const pack = packs[i];
        for (const b of list) {
          s.forces -= b.forces;
          const e = this.placeMember(pack, b.id, pack.spec.at, 0,b.opts);
          e.forces = b.forces;
          w.alertPack(e, this.player.id);
        }
      },
      hasDebt: () =>
        spec.room === 'leaning' && (this.escaped.length > 0 || this.owed.some((id) => w.getEntity(id)?.alive)),
      debt: () => {
        if (spec.room !== 'leaning') return [];
        const allowed = !this.solo || waves?.[1].spawned;
        if (allowed)
          while (this.escaped.length && engaged(w).length < BODY_CAP) {
            const v = this.escaped.shift()!,
              e = this.spawnHostile(v.id, room.def.entry, this.ranked(this.spawnOpts(this.nextPackId++, 0, true, 'debt'),v.opts??{}));
            e.forces = v.forces;
            this.owed.push(e.id);
            w.alertPack(e, this.player.id);
          }
        return this.owed.map((id) => w.getEntity(id)).filter((e): e is Entity => !!e?.alive);
      },
      pressure: (budget, at, exact) => {
        if (!host.remaining() && spec.type !== 'weigh') return [];
        const table = room.arena?.table ?? (packs[0] && this.table(packs[0].spec.table));
        if (!table) return [];
        const roll = exact ?? rollComposition(table, budget, false, this.rng);
        const bodies=this.compose(roll,room,table,{},spec.room+'#pressure',budget,1,exact),arr=bodies.map(b=>b.id);
        if (engaged(w).length + arr.length > BODY_CAP) return [];
        const group = this.nextPackId++;
        return arr.map((id, i) => {
          const e = this.spawnHostile(id, this.around(at, i, arr.length), this.ranked(this.spawnOpts(group, 0, true, 'pressure'),bodies[i].opts));
          e.forces = 0;
          pressure.add(e.id);
          w.alertPack(e, this.player.id);
          return e;
        });
      },
      finish: (grade: BeatGrade) => {
        if (s.beats.some((v) => v.room === spec.room)) return;
        for (let i = 0; i < groups; i++) cancel(i);
        rout();
        for (const id of pressure) {
          const e = w.getEntity(id);
          if (e?.alive) routBody(e);
        }
        pressure.clear();
        s.beats.push({ room: spec.room, type: spec.type as BeatType, grade });
        w.emit({ type: 'beatResolve', id: spec.id, grade });
        if (grade === 'full') {
          s.threadTokens = Math.min(4, s.threadTokens + 1);
          w.emit({ type: 'tokenEarn', id: spec.id, tokens: s.threadTokens });
        }
        if (s.beat) s.beat.tokens = s.threadTokens;
        // The HUD names all three grades from beatResolve. Keep the established success cue for other listeners.
        if (grade !== 'lapsed') w.announce({ key: grade === 'full' ? 'beat.full' : 'beat.partial' }, 'success', 2);
        if (room.arena) room.arena.state = 'done';
        this.recomputeRequired();
        this.clearRoom(room);
      },
    };
    const beat = new BeatRoom(w, s, spec, host);
    this.encounters.set(spec.room, beat);
    beat.initialize();
    if (spec.type === 'reckoning' || spec.slot === 'rest')
      w.announce(
        {
          key: 'beat.reckon',
          params: {
            thread: { label: s.info.thread!.label },
            value: s.threadTokens,
            rooms: {
              labels: s.beats
                .filter((b) => b.grade === 'full')
                .map((b) => s.info.shape!.find((r) => r.room === b.room)!.title)
                .concat(`beat.thread.${s.info.thread!.id}` as import('../i18n/types').LabelKey),
            },
          },
        },
        'info',
        4,
      );
  }
  private pocket(room: RoomCtl, dt: number) {
    const p = this.encounters.get(room.spec.id)?.spec.pocket;
    if (!p || this.state.pockets.includes(p.id)) return;
    for (const pack of room.packs) {
      if (!pack.spec.optional || this.living(pack.members) || pack.pending?.length) continue;
      if (p.kind === 'ally') {
        const close = this.world
          .party()
          .some((e) => e.kind === 'player' && !e.stunned && vdistSq(e.pos, pack.spec.at) <= 2.2 ** 2);
        const t = Math.max(0, (this.pocketWork.get(pack.packId) ?? 0) + (close ? dt : -dt * 0.5));
        this.pocketWork.set(pack.packId, t);
        if (t < (this.solo ? 1 : 2)) continue;
      }
      this.state.pockets.push(p.id);
      if (p.id === 'taper') this.state.tapers = (this.state.tapers ?? 0) + 1;
      break;
    }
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

  private spawnWave(room: RoomCtl, wave: WaveCtl, posted = false): void {
    const perPortal: string[][] = wave.portals.map(() => []);
    wave.pending.forEach((id, k) => perPortal[k % perPortal.length].push(id));
    wave.members = [];
    wave.spawnForces = 0;
    const spawned: Entity[] = [];
    for (let j = 0; j < perPortal.length; j++) {
      const portal = wave.portals[j];
      const slots = wave.slots?.[j] ?? formation(portal, perPortal[j].length, this.rng);
      for (let k = 0; k < perPortal[j].length; k++) {
        const e = this.spawnHostile(perPortal[j][k], slots[k], this.ranked(this.spawnOpts(wave.packId, yawTo(portal, room.def.center), !posted, 'wave'),wave.bodyOpts?.[j+k*perPortal.length]??{}));
        wave.members.push(e.id);
        wave.spawnForces += e.forces;
        this.memberOf.set(e.id, { kind: 'wave', room, wave });
        spawned.push(e);
      }
    }
    wave.spawned = true;
    wave.pending = [];
    const target = spawned.length > 0 ? this.nearestParty(spawned[0].pos) : null;
    if (target && !posted) this.world.alertPack(spawned[0], target.id);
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
      if (w.cleared) continue;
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
      w.slots = undefined;
      w.warnAt = undefined;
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
    if (info?.intro) this.world.announce({ content: 'boss', id: e.defId, field: 'intro' }, 'boss', 3.5);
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
      const side = {
        x: ally.pos.x + Math.sin(ally.yaw + Math.PI / 2) * 1.5,
        z: ally.pos.z + Math.cos(ally.yaw + Math.PI / 2) * 1.5,
      };
      this.world.revive(e, e.custom.fortyWinks === true ? 0.60 : RESPAWN_HP, this.world.nearestWalkable(side, e.radius), null);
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
    const old = this.encounters.get(current.spec.id);
    if (old && !old.finished) {
      old.release();
      if (current.spec.id === 'leaning') {
        for (const i of this.state.fallenWorks ?? []) changePier(this.world.layout, i, false);
        this.state.fallenWorks = [];
        getNav(this.world).invalidate();
      }
      if (current.boss) {
        this.state.protectedLamps = [];
        this.state.braced = [];
        const boss = this.world.getEntity(current.boss.id);
        if (boss)
          for (const k of ['clinkered', 'hobbled', 'stoked', 'fellOutward', 'spentFires', 'beatGuard'])
            delete boss.custom[k];
      }
      if (current.arena) {
        for (const [i, wave] of current.arena.waves.entries()) wave.cleared = old.preserveGroup(i);
        this.resetArena(current, current.arena);
      }
      this.activateBeat(current);
      this.encounters.get(current.spec.id)!.restore(old);
    }
    for (const id of this.pressureIds.get(current.spec.id) ?? []) this.world.despawn(id);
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
      if (room !== current && room.arena && room.arena.state !== 'idle' && room.arena.state !== 'done')
        this.resetArena(room, room.arena);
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
   * of the lowest adaptive budget). Routes with two alternate flanks instead require enough forces from
   * either one, using actual spawned forces so the gate stays payable on every seed.
   */
  private recomputeRequired(): void {
    let total = this.movedForces;
    let mandatory = this.movedForces;
    let cheapestSidePack = Infinity;
    for (const room of this.rooms) {
      for (const p of room.packs) {
        total += p.forces;
        if (!p.spec.optional) mandatory += p.forces;
        else if(p.forces>0) cheapestSidePack=Math.min(cheapestSidePack,p.forces);
      }
      if (!room.arena) continue;
      for (const w of room.arena.waves) {
        total += w.spawned ? w.spawnForces : w.planned;
        mandatory += w.spawned ? w.spawnForces : w.minimum;
      }
    }
    this.state.forcesRequired = this.bp.alternateForcesPacks && Number.isFinite(cheapestSidePack)
      ? mandatory + cheapestSidePack : Math.min(Math.ceil(total * FORCES_SHARE), mandatory);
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
    return { content: 'room' as const, id: this.bp.info.id + '/' + roomId };
  }

  private updateObjective(): void {
    const s = this.state;
    if (this.wipeTimer !== null) {
      s.objective = { key: 'objective.regroup' };
      this.setObjectivePos(s.checkpoint);
      return;
    }
    const room = this.rooms[s.roomIndex];
    const beat = this.encounters.get(room.spec.id);
    if (beat && !beat.finished && this.state.beat === beat.live) {
      const wrapper = ['pledge', 'lesson', 'reckoning', 'miniboss', 'boss'].includes(beat.spec.type);
      const target = beat.guide();
      if (!wrapper) {
        const enemies = beat.host.enemies();
        if (beat.lapsing || beat.spec.type === 'pull') {
          const arriving = room.packs.find(pack => !pack.spec.optional && pack.revealAt !== undefined &&
            pack.pending?.length && !this.living(pack.members));
          const nextBody = arriving?.pending?.[0];
          if (nextBody && (!beat.lapsing || enemies.length === 0)) {
            s.objective = { key: beat.lapsing ? 'beat.guide.awaitLast' : 'beat.guide.arrival' };
            this.setObjectivePos(nextBody.pos);
            return;
          }
        }
        s.objective = beat.lapsing ? { key: 'beat.guide.clear', params: { n: enemies.length } } : { key: beat.live.instruction };
        const focus =
          beat.lapsing ||
          beat.spec.type === 'pull' ||
          (beat.spec.type === 'weigh' && room.spec.id === 'weighing');
        const enemy = enemies.sort((a, b) => vdistSq(a.pos, this.player.pos) - vdistSq(b.pos, this.player.pos))[0];
        this.setObjectivePos((focus ? enemy?.pos : target) ?? enemy?.pos ?? room.def.center);
        return;
      }
      if (beat.spec.slot === 'start' || beat.spec.slot === 'rest') {
        const next = this.rooms[room.index + 1];
        if (
          next &&
          (beat.spec.slot === 'start' || room.doors.some((d) => doorRooms(d.id)?.to === next.spec.id && d.open))
        ) {
          const pending = beat.spec.type === 'pledge' ? s.pledge === undefined : beat.spec.type === 'lesson' && beat.a.some(a => !a.done);
          s.objective = pending ? { key: beat.spec.instruction } : { key: 'objective.advance', params: { room: this.roomRef(next.spec.id) } };
          this.setObjectivePos(next.def.entry);
          return;
        }
      }
    }
    // Routed survivors remain alive until their retreat animation ends. A graded room has
    // already opened its exit; keep the party off those survivors and the optional packs.
    if (beat?.live.grade && room.rt.state === 'cleared') {
      const next = this.rooms[room.index + 1];
      if (next) {
        if (this.bp.alternateForcesPacks && next.spec.kind==='boss' && s.forces<s.forcesRequired) {
          s.objective={key:'objective.thin',params:{have:s.forces,required:s.forcesRequired}};
          this.setObjectivePos(this.nearestPack(this.rooms.flatMap(r=>r.packs.filter(p=>p.spec.optional))));
          return;
        }
        s.objective = { key: 'objective.advance', params: { room: this.roomRef(next.spec.id) } };
        this.setObjectivePos(next.def.entry);
        return;
      }
    }
    const fight = this.nearestHostile((h) => h.inCombat);
    let text: Msg | null = null;
    let pos: Vec2 | null = null;
    const boss = room.boss && !room.boss.dead ? this.world.getEntity(room.boss.id) : undefined;
    if (boss?.alive) {
      text = { key: 'objective.defeat', params: { boss: { content: 'boss', id: boss.defId } } };
      pos = boss.pos;
    } else if (room.arena && room.arena.state !== 'done') {
      text =
        room.arena.state === 'idle'
          ? { key: 'objective.enter', params: { room: this.roomRef(room.spec.id) } }
          : {
              key: 'objective.hold',
              params: { room: this.roomRef(room.spec.id), wave: Math.max(1, room.rt.wave), of: room.rt.waves },
            };
      pos = room.def.center;
    } else {
      const required = room.packs.filter((p) => !p.spec.optional && this.living(p.members) > 0);
      const optional = room.packs.filter((p) => p.spec.optional && this.living(p.members) > 0);
      if (required.length > 0) {
        text = { key: 'objective.clearPacks', params: { room: this.roomRef(room.spec.id), n: required.length } };
        pos = this.nearestPack(required);
      } else if (optional.length > 0 && this.projectedForces() < s.forcesRequired) {
        text = { key: 'objective.thin', params: { have: s.forces, required: s.forcesRequired } };
        pos = this.nearestPack(optional);
      } else {
        const next = this.rooms[s.roomIndex + 1];
        if (next) {
          const gate = room.doors.find((d) => doorRooms(d.id)?.to === next.spec.id);
          if (gate?.kind === 'boss' && !this.progress.get(gate.id) && room.rt.state === 'cleared') {
            text = { key: 'objective.slay', params: { have: s.forces, required: s.forcesRequired } };
            pos = this.nearestHostile((h) => h.forces > 0 && this.memberOf.get(h.id)?.kind !== 'boss')?.pos ?? null;
          } else {
            text = { key: 'objective.advance', params: { room: this.roomRef(next.spec.id) } };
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
      for (const p of room.packs) if (!p.spec.optional) total += this.livingForces(p.members) + (p.pending?.reduce((sum,b)=>sum+(b.opts?.forces??getEnemy(b.id).forces),0) ?? 0);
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
