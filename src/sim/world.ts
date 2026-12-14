import {behaviorBrain,lifecycleBrain} from '../objects/npcBehavior';
import {modifierAmount,continuousMod,type StatusModifier} from '../objects/statusAsset';
import {clearFlow,graphHit} from '../timeline/flows';
import {unitObject} from '../objects/catalog';
import {applyGrowth} from '../objects/curve';
import {cancelWarnings} from './skillPlacement';
import { bandOf } from '../mechanics/library';
import { tuneHostileCooldowns } from '../mechanics/encounterTempo';
import { immuneToHardControl, kickWindow, pressureHit } from '../core/castResponse';
import { watchMechanics,pointAbilities } from '../mechanics/abilities';
import { EMBERLING } from '../data/emberling';
import {GearEngine,factor as powerFactor} from './gear/engine';
import {isGearId} from './gear/effects';
import {ADVANCED,isAdvanced} from '../data/gear/attributes';
import { hardControl, protectedControl, immuneToMaterial } from './materialStatuses';
import { BODY_CAP, engaged, collapse, gatheringDeath, resetChainIfQuiet } from './gathering';
import { collectZones, rankedDamageMod, type DamageMod, CRIT_ZONE, steadyCrit, resolveHit, gatherZone, compoundZone } from '../core/damage';
import type { Msg } from '../i18n/types';
import type { TallySignal } from '../core/types';
import { applyStatMods, defaultStats, ARMOR_CAP } from '../core/stats';
import { getAbility, getBrainFactory, getClass, getEnemy, getStatus, hasAbility, hasBrain, hasClass } from '../core/registry';
import { makeRng, vdist, turnToward, yawOf, yawTo, clamp } from '../core/math';
import { TUNING } from '../core/tuning';
import type {
  AbilityDef, AbilityState, AimInput, DamageOpts, DungeonLayout, EffectCtx, EffectDef, Entity, FeelTier, ForecastBlow, ForecastLoss, IWorld,
  PartyMemberSpec, Projectile, ProjectileSpec, ResolvedShape, Rng, Scaling, School, SimEvent, SpawnOpts, StatMod, StatusDef,
  StatusInstance, Team, UseCheck, Vec2, Zone, ZoneSpec,
} from '../core/types';
import { pointInShape } from '../core/math';
import { Grid } from './geometry';
import { createRuntime, type CastTrace, type EntityRuntime, type ShieldInstance } from './runtime';
import {
  BOSS_STAGGER_DURATION, CORPSE_TIME, INTERRUPT_LOCKOUT, KNOCK_DECAY, ST_BARED, ST_STAGGERED, QUINTAIN_ID, STAGGER_DECAY, STAGGER_IMMUNITY,
} from './builtins';
import { advanceActions, checkUse, processRequests, startAbility, tickAbilityTimers } from './abilities';
import { runEffects } from './effects';
import { commandLeash, createProjectile, createZone, removeZone, updateProjectiles, updateZones, type HazardMeta } from './hazards';

import { blockStrike } from './strikeFeedback';

const FEEL_ORDER: FeelTier[] = ['none', 'small', 'medium', 'large'];
const TIMED_COMBAT_EVENTS = new Set<SimEvent['type']>([
  'skillLink','skillWave','presentationCue','skillCamera','abilityStart', 'abilityRelease', 'strikeOutcome', 'abilityPulse', 'abilityEnd', 'interrupted', 'damage', 'heal',
  'shieldChange', 'cleansed', 'groupChecked', 'fixation', 'statusApplied', 'statusRemoved', 'statusSpread', 'statusExtended', 'statusProgress', 'combo', 'dodged',
  'zoneDischarged','distraction','threatRaised','weaponReturn','trapsReadied','trapQuickened','comboPrepared','blast', 'aidResolved', 'healthPaid', 'resourceRestored', 'drainSettled', 'criticalRefund', 'staggered', 'dash', 'repositioned', 'finisherSpent', 'projectileSpawn', 'projectileHit', 'projectileEnd', 'zoneSpawn', 'zoneArmed',
  'zoneEnd', 'death', 'revive',
]);
const raiseFeel = (f: FeelTier, min: FeelTier): FeelTier =>
  FEEL_ORDER.indexOf(f) >= FEEL_ORDER.indexOf(min) ? f : min;
const stepFeel = (f: FeelTier): FeelTier => FEEL_ORDER[Math.min(3, FEEL_ORDER.indexOf(f) + 1)];

const HOSTILE_TURN_RATE = 10;
/** separation strength between two party members (hostiles separate fully) */
const PARTY_SEPARATION = 0.2;
const ELITE_KNOCK_SCALE = 0.3;

interface Scheduled { at: number; seq: number; fn: () => void; cast?: CastTrace; pulse?: number }

/** Only the cast resolver and its forecast can carry this proof past evasion. */
type ResolvedDamageOpts = DamageOpts & { unavoidable?: boolean; incomingYaw?: number; contact?: Vec2 };

export interface DamageResult { dealt: number; absorbed: number; dodged: boolean; killed: boolean }

const finiteOr = (x: number, fallback: number): number => (Number.isFinite(x) ? x : fallback);

const noBonuses: readonly number[] = [];

/** The deterministic headless combat simulation. See IWorld in src/core/types.ts for the public contract. */
export class World implements IWorld {
  readonly gear=new GearEngine(this);
  partyMode: import('../core/types').PartyMode = 'party';
  bloodKinship = false;
  gatheringEnabled = false;
  time = 0;
  tick = 0;
  readonly rng: Rng;
  layout: DungeonLayout;
  readonly entities: Entity[] = [];
  readonly projectiles: Projectile[] = [];
  readonly zones: Zone[] = [];
  grid: Grid;

  private readonly byId = new Map<number, Entity>();
  private readonly runtimes = new Map<number, EntityRuntime>();
  readonly hazardMeta = new Map<number, HazardMeta>();
  private queue: SimEvent[] = [];
  private tickEvents: SimEvent[] = [];
  private readonly listeners: ((ev: SimEvent) => void)[] = [];
  private readonly tallyListeners = new Set<(signal: TallySignal) => void>();
  get tracksTally(): boolean { return this.tallyListeners.size > 0; }
  onTally(fn: (signal: TallySignal) => void): () => void {
    this.tallyListeners.add(fn);
    return () => { this.tallyListeners.delete(fn); };
  }
  emitTally(signal: TallySignal): void {
    for (const listener of this.tallyListeners) listener(signal);
  }
  private scheduled: Scheduled[] = [];
  private nextEntityId = 1;
  nextHazardId = 1;
  private scheduleSeq = 0;
  private serialCounter = 0;
  private resolvingReaction=false;
  /** serial of the effect application currently running (0 = direct API call) */
  currentSerial = 0;
  currentCast?: CastTrace;
  private currentPulse?: number;
  private pulseField?: {zone:Zone; cast?:CastTrace; index:number; settled:boolean; damageSchool?:School};
  private nextCastId = 1;
  private nextShieldId = 1;
  private readonly statusCasts = new WeakMap<StatusInstance, CastTrace>();

  currentPulseIndex(){return this.currentPulse;}

  newCast(): CastTrace {
    return { id: this.nextCastId++, contacted: false };
  }

  withCast<T>(cast: CastTrace | undefined, resolve: () => T, pulse?:number): T {
    const previous = this.currentCast;
    const previousPulse = this.currentPulse;
    this.currentCast = cast;
    this.currentPulse = pulse ?? (cast===previous ? previousPulse : undefined);
    try { return resolve(); }
    finally { this.currentCast = previous; this.currentPulse = previousPulse; }
  }

  withChannelPulse(caster: Entity, abilityId: string, cast: CastTrace | undefined, index: number, resolve: () => void): void {
    this.withCast(cast, () => {
      const first = this.tickEvents.length;
      resolve();
      for (let i = first; i < this.tickEvents.length; i++) {
        const event = this.tickEvents[i];
        if (event.castId !== cast?.id || event.pulseIndex !== index) continue;
        if (!this.settlesChannel(event, caster.id, abilityId)) continue;
        this.emit({type:'abilityPulse', id:caster.id, abilityId, index, pos:{...caster.pos}});
        break;
      }
    }, index);
  }

  private settlesChannel(event: SimEvent, owner: number, ability: string): boolean {
    switch (event.type) {
      case 'damage': return event.srcId === owner && event.abilityId === ability && (event.amount > 0 || event.absorbed > 0);
      case 'heal': return event.srcId === owner && event.abilityId === ability && event.amount > 0;
      case 'resourceRestored': case 'cleansed': case 'statusExtended':
        return event.srcId === owner && event.abilityId === ability;
      case 'shieldChange': return event.phase === 'gain' && event.srcId === owner && event.abilityId === ability;
      case 'statusApplied': return event.srcId === owner;
      case 'skillLink': case 'skillWave': return event.id === owner && event.abilityId === ability;
      case 'dash': return event.id === owner && (event.from.x !== event.to.x || event.from.z !== event.to.z);
      case 'projectileSpawn': return this.projectiles.some(p => p.id === event.id && p.ownerId === owner && p.abilityId === ability);
      case 'zoneSpawn': return this.zones.some(z => z.id === event.id && z.ownerId === owner && z.abilityId === ability);
      default: return false;
    }
  }

  withFieldPulse(zone:Zone, cast:CastTrace|undefined, index:number, resolve:()=>void):void {
    const previous = this.pulseField;
    const field:NonNullable<World['pulseField']> = this.pulseField = {zone,cast,index,settled:false};
    try {
      this.withCast(cast,resolve,index);
    } finally {
      this.pulseField = previous;
    }
    const abilityId = zone.abilityId;
    const shape=zone.shape;
    const lane=field.damageSchool && shape.kind==='line'
      ? {yaw:shape.yaw,length:shape.length??0,width:shape.width??0} : undefined;
    if (field.settled && abilityId) this.withCast(cast,() => this.emit({
      type:'abilityPulse', id:zone.ownerId, abilityId, zoneId:zone.id, index, pos:{...shape.pos},
      ...(field.damageSchool?{damageSchool:field.damageSchool}:{}),...(lane?{lane}:{}),
    }),index);
  }

  constructor(layout: DungeonLayout, readonly seed: number, readonly depth=1) {
    this.layout = layout;
    this.rng = makeRng(seed);
    this.grid = new Grid(layout);
    watchMechanics(this);
  }

  enterScene(layout:DungeonLayout){
    for(const e of [...this.entities]){
      if(e.kind==='enemy'){this.despawn(e.id);continue;}
      this.endAction(e);this.clearInputBuffer(e);clearFlow(e);e.targetId=e.intent.targetId=null;e.intent.aimPoint=null;e.threat={};e.inCombat=false;
      const rt=this.rt(e);rt.dash=null;rt.knock={x:0,z:0};rt.moveVel={x:0,z:0};
    }
    this.scheduled=[];this.projectiles.length=0;this.zones.length=0;this.hazardMeta.clear();
    this.layout=layout;this.grid=new Grid(layout);
    for(const [i,e] of this.party(true).entries()){
      const p=this.nearestWalkable({x:layout.spawn.x+(i%2)*.65,z:layout.spawn.z+Math.floor(i/2)*.65},e.radius);
      if(!e.alive)this.revive(e,.4,p,null);this.teleport(e,p,layout.spawnYaw);this.deriveFlags(e);
    }
  }

  // ───────────── events / scheduling ─────────────

  emit(ev: SimEvent): void {
    if (this.currentCast && !('castId' in ev)) ev.castId = this.currentCast.id;
    if(ev.type==='damage' && ev.abilityId && ev.srcId!=null && (ev.amount>0||ev.absorbed>0)){
      const source=this.getEntity(ev.srcId);if(source)graphHit(source,ev.abilityId,ev.castId);
    }
    if(this.currentCast?.key && ev.castId===this.currentCast.id) ev.timelineKey??=this.currentCast.key;
    if (TIMED_COMBAT_EVENTS.has(ev.type) || (ev.type==='spawn' && ev.reinforcement)) {
      ev.simTick = this.tick;
      ev.simTime = this.time;
      if(this.currentPulse!==undefined && this.currentCast?.id===ev.castId)ev.pulseIndex=this.currentPulse;
      if (this.pulseField && ((ev.type==='damage' && (ev.amount>0 || ev.absorbed>0)) || ev.type==='heal' || ev.type==='cleansed' || ev.type==='resourceRestored' || ev.type==='threatRaised' || ev.type==='statusExtended')) {
        const field=this.pulseField;
        if (ev.abilityId===field.zone.abilityId && ev.srcId===field.zone.ownerId && ev.castId===field.cast?.id) {
          ev.pulseIndex=field.index;
          ev.zoneId=field.zone.id;
          field.settled=true;
          if(ev.type==='damage')field.damageSchool=ev.school;
        }
      }
    }
    this.queue.push(ev);
    this.tickEvents.push(ev);
    for (let i = 0; i < this.listeners.length; i++) this.listeners[i](ev);
    if(this.gear.active)this.gear.sim(ev);
    if((ev.type==='damage'||ev.type==='heal'||ev.type==='dodged')&&ev.srcId!=null&&ev.castId!=null){
      const source=this.getEntity(ev.srcId);
      if(source?.action)this.rt(source).playback?.logic?.contact(ev);
    }else if((ev.type==='abilityPulse'||ev.type==='projectileSpawn')&&ev.castId!=null){
      const owner=ev.type==='abilityPulse'?ev.id:this.projectiles.find(p=>p.id===ev.id)?.ownerId;
      const source=owner!=null?this.getEntity(owner):undefined;
      if(source?.action)this.rt(source).playback?.logic?.contact(ev);
    }
  }
  drainEvents(): SimEvent[] {
    const out = this.queue;
    this.queue = [];
    return out;
  }
  onEvent(fn: (ev: SimEvent) => void): () => void {
    this.listeners.push(fn);
    return () => {
      const i = this.listeners.indexOf(fn);
      if (i >= 0) this.listeners.splice(i, 1);
    };
  }
  schedule(delay: number, fn: () => void): void {
    const d = Number.isFinite(delay) && delay > 0 ? delay : 0;
    this.scheduled.push({ at: this.time + d, seq: this.scheduleSeq++, fn, cast: this.currentCast, pulse:this.currentPulse });
  }
  announce(msg: Msg, style: 'info' | 'warning' | 'danger' | 'success' | 'boss' = 'info', duration?: number): void {
    this.emit(duration === undefined ? { type: 'announce', msg, style } : { type: 'announce', msg, style, duration });
  }
  newSerial(): number {
    return ++this.serialCounter;
  }

  // ───────────── lookup ─────────────

  clearInputBuffer(e: Entity): void { this.rt(e).requests.length=0; this.rt(e).jumpBuffer=0;e.intent.jump=false;e.intent.interact=false;e.intent.use=[];delete e.intent.placements; }

  rt(e: Entity): EntityRuntime {
    let r = this.runtimes.get(e.id);
    if (!r) {
      r = createRuntime(e);
      this.runtimes.set(e.id, r);
    }
    return r;
  }
  getEntity(id: number): Entity | undefined {
    return this.byId.get(id);
  }
  party(includeDowned = false): Entity[] {
    return this.entities.filter((e) => e.team === 'party' && e.kind!=='enemy' && (e.alive || (includeDowned && e.downed)));
  }
  hostiles(): Entity[] {
    return this.entities.filter((e) => e.team === 'hostile' && e.alive);
  }
  enemiesOf(e: Entity | Team): Entity[] {
    const team = typeof e === 'string' ? e : e.team;
    return this.entities.filter((x) => x.alive && !x.custom.nonHittable && x.team !== team);
  }
  alliesOf(e: Entity | Team): Entity[] {
    const team = typeof e === 'string' ? e : e.team;
    return this.entities.filter((x) => x.alive && x.team === team);
  }
  query(pos: Vec2, radius: number, filter?: (e: Entity) => boolean): Entity[] {
    const out: Entity[] = [];
    for (const e of this.entities) {
      if (!e.alive) continue;
      const r = radius + e.radius;
      if ((e.pos.x - pos.x) ** 2 + (e.pos.z - pos.z) ** 2 > r * r) continue;
      if (filter && !filter(e)) continue;
      out.push(e);
    }
    return out;
  }
  queryShape(shape: ResolvedShape, filter?: (e: Entity) => boolean, source?:Entity): Entity[] {
    const out: Entity[] = [];
    for (const e of this.entities) {
      if (!e.alive || !pointInShape(shape, e.pos, e.radius)) continue;
      if (filter && !filter(e)) continue;
      if(shape.low && source?.team==='hostile' && e.team==='party' && (e.air??0)>0){
        const j=TUNING.player.jump,t=j.airtime-e.air!;
        if(t>=j.clearStart-1e-9 && t<=j.clearEnd+1e-9){
          this.emit({type:'dodged',how:'jump',srcId:source.id,targetId:e.id,pos:{...e.pos}});continue;
        }
      }
      out.push(e);
    }
    return out;
  }

  // ───────────── geometry ─────────────

  isWalkable(pos: Vec2, radius = 0): boolean {
    return this.grid.isWalkable(pos, radius);
  }
  lineOfSight(a: Vec2, b: Vec2): boolean {
    return this.grid.lineOfSight(a, b);
  }
  raycast(pos: Vec2, yaw: number, maxDist: number): number {
    return this.grid.raycast(pos, yaw, maxDist);
  }
  nearestWalkable(pos: Vec2, radius = 0): Vec2 {
    return this.grid.nearestWalkable(pos, radius);
  }
  setDoorOpen(doorId: string, open: boolean): void {
    const door = this.layout.doors.find((d) => d.id === doorId);
    if (!door) throw new Error('setDoorOpen: unknown door id ' + doorId);
    for (const c of door.cells) if (c >= 0 && c < this.layout.solid.length) this.layout.solid[c] = open ? 0 : 1;
    door.open = open;
    this.emit({ type: 'door', doorId, open });
    if (open) return;
    for (const e of this.entities) {
      if (this.grid.isWalkable(e.pos, e.radius)) continue;
      const p = this.grid.nearestWalkable(e.pos, e.radius);
      Object.assign(e.pos,p);
    }
  }

  // ───────────── spawning ─────────────

  private baseEntity(
    kind: Entity['kind'], team: Team, defId: string, name: string, stats: Entity['stats'], pos: Vec2, yaw: number, radius: number,
  ): Entity {
    const id = this.nextEntityId++;
    const p = this.grid.nearestWalkable(pos, radius);
    const y = finiteOr(yaw, 0);
    return {
      id, kind, team, defId, name, role: null, tier: null,
      pos: p, vel: { x: 0, z: 0 }, yaw: y, radius,
      hp: stats.maxHp, shield: 0, resource: 0, baseStats: stats, stats: { ...stats },
      alive: true, downed: false,
      abilities: [], loadout: {}, action: null, comboNext: null, comboTimer: 0,
      statuses: [], bared: false, stunned: false, rooted: false, silenced: false, invulnerable: false, dashing: false,
      intent: { move: { x: 0, z: 0 }, aimYaw: y, aimPoint: null, targetId: null, use: [] },
      brain: null,
      threat: {}, inCombat: false, packId: null, homePos: { x: p.x, z: p.z }, aggroRadius: 0, targetId: null,
      stagger: 0, knockbackImmune: false, forces: 0,
      visual: { archetype: 'humanoid', primary: 0xffffff, secondary: 0x888888 },
      tags: [], meters: { damageDone: 0, healingDone: 0, damageTaken: 0, kills: 0, deaths: 0, interrupts: 0, combos: 0 },
      spawnTime: this.time, deathTime: null, custom: {},
    };
  }

  /** ability states for a list of defs, plus every basic-chain step they reference that is registered */
  private abilityStates(defs: readonly AbilityDef[]): AbilityState[] {
    const out: AbilityState[] = [];
    const seen = new Set<string>();
    const add = (def: AbilityDef): void => {
      if (seen.has(def.id)) return;
      seen.add(def.id);
      out.push({ def, cooldownLeft: 0, charges: Math.max(1, def.charges ?? 1), lockout: 0 });
    };
    defs.forEach(add);
    for (let i = 0; i < out.length; i++) {
      const next = out[i].def.comboNext;
      if (next && !seen.has(next)) {
        const local = defs.find((d) => d.id === next);
        if (local) add(local);
        else if (hasAbility(next)) add(getAbility(next));
        else throw new Error('ability ' + out[i].def.id + ' chains to unknown ability id: ' + next);
      }
    }
    return out;
  }

  private register(e:Entity,reinforcement?:Extract<SimEvent,{type:'spawn'}>['reinforcement']):void {
    this.entities.push(e);
    this.byId.set(e.id, e);
    this.rt(e);
    this.emit({ type:'spawn',id:e.id,...(reinforcement?{reinforcement}:{}) });
  }

  spawnPartyMember(spec: PartyMemberSpec, pos: Vec2, yaw = 0): Entity {
    const stats = applyStatMods(spec.stats, []);
    const e = this.baseEntity(spec.isPlayer ? 'player' : 'companion', 'party', spec.classId, spec.name, stats, pos, yaw, 0.45);
    e.level=spec.level??1;
    e.gearBuild=spec.gearBuild;
    e.damageMods = spec.damageMods?.slice();
    e.role = spec.role;
    e.specId = spec.specId;
    e.air=0;
    e.classKey = spec.classKey ?? spec.role;
    e.abilities = this.abilityStates(!spec.isPlayer && spec.role==='tank'?[...spec.abilities,...pointAbilities]:spec.abilities);
    e.loadout = { ...spec.loadout };
    e.visual = spec.visual;
    e.tags = ['party', ...spec.flags];
    // build-and-spend pools start empty (tanks by default); hand-built test specs fall back to the seat's rule
    const start = spec.resourceStart ?? (hasClass(e.classKey) ? getClass(e.classKey).resourceStart : undefined);
    e.resource = (start ?? (spec.role === 'tank' ? 'empty' : 'full')) === 'empty' ? 0 : stats.maxResource;
    this.register(e);this.gear.attach(e);
    for (const st of spec.passives) this.applyStatus(e, st, { srcId: e.id });
    return e;
  }

  spawnEnemy(defId: string, pos: Vec2, opts: SpawnOpts = {}): Entity {
    const def = getEnemy(defId);
    // The range target has no encounter scaling or spawn buffs; ordinary player effects still apply.
    if (defId === QUINTAIN_ID) opts = {yaw: opts.yaw, inCombat: opts.inCombat};
    const hpMult = finiteOr(opts.hpMult ?? 1, 1);
    const dmgMult = finiteOr(opts.dmgMult ?? 1, 1);
    let base = applyGrowth(defaultStats({ critBonus: 0, ...def.stats }),unitObject(defId)?.growth,this.depth);
    if(opts.tags?.includes('rank.great'))base.poise*=2;
    if(this.depth>=5 && ['elite','boss','miniboss'].includes(def.tier) && defId!==QUINTAIN_ID){
      const reduction=def.tier==='boss'?.2:.1;base.armor=1-(1-base.armor)*(1-reduction);base.maxHp*=1-reduction;
    }
    base.maxHp *= hpMult;
    base.power *= dmgMult;
    base = applyStatMods(base, opts.extraMods ?? []);
    const e = this.baseEntity('enemy', opts.summonTeam??'hostile', def.id, def.name, base, pos, opts.yaw ?? 0, def.radius*(opts.tags?.includes('rank.great')?1.35:1));
    const unit=unitObject(defId),npc=unit?.npc;
    if(npc){
      if(!npc.canBeHit)e.custom.nonHittable=true;
      if(npc.invulnerable)e.invulnerable=e.custom.unitInvulnerable=true;
      if(npc.controller!=='native')e.custom.authoredController=true;
    }
    e.level=this.depth;
    e.tier = def.tier;
    e.custom.band = bandOf(this.depth);
    e.traits = def.traits;
    if(e.traits?.length)this.gatheringEnabled=true;
    const rooted = def.traits?.includes('rooted');
    if (rooted) e.baseStats.moveSpeed = e.stats.moveSpeed = 0;
    if (def.brainParams?.wakeRadius !== undefined) e.custom.wakeRadius=clamp(Number(def.brainParams.wakeRadius),6,8);
    e.custom.postYaw=e.yaw;
    e.stance = def.traits?.includes('dormant') ? 'dormant' : def.traits?.includes('hold') ? 'hold' : undefined;
    e.abilities = this.abilityStates([...new Set([...(opts.nativeAbilities ?? def.abilities),...(opts.abilities??[])])].map((id) => getAbility(id)));
    for (const [trait,id] of [['caller','mw.call'],['summoner','mw.summon']] as const) {
      if (def.traits?.includes(trait)) e.abilities.push(...this.abilityStates([getAbility(id)]));
    }
    if(opts.abilities?.length)e.custom.overlayAbilities=opts.abilities;
    if (defId !== QUINTAIN_ID) tuneHostileCooldowns(e.abilities, this.partyMode, def.tier, this.depth);
    e.packId = opts.packId ?? null;
    e.inCombat = opts.inCombat ?? false;
    e.aggroRadius = def.aggroRadius;
    e.forces = opts.forces ?? def.forces;
    e.knockbackImmune = opts.tags?.includes('rank.great') || rooted || (def.knockbackImmune ?? (def.tier === 'boss' || def.tier === 'miniboss'));
    e.visual = def.visual;
    if (!def.visual.surface && (def.family==='graven' || def.family==='lingerer')) {
      const skin=def.family==='graven'?'stone':def.faction?.startsWith('ember.')?'ghost_fire':def.faction?.startsWith('tide.')?'ghost_water':'ghost';
      e.visual={...def.visual,surface:{skin}};
    }
    e.tags = [...(def.tags ?? []), ...(opts.tags ?? [])];
    if (opts.summonerId !== undefined) {
      const tag = 'summoner:' + opts.summonerId;
      if (!e.tags.includes(tag)) e.tags.push(tag);
      if (!e.tags.includes('summon')) e.tags.push('summon');
    }
    e.resource = base.maxResource;
    e.custom.hpMult = hpMult;
    e.custom.dmgMult = dmgMult;
    this.register(e,opts.reinforcementAbility && opts.summonerId!==undefined?
      {srcId:opts.summonerId,abilityId:opts.reinforcementAbility,pos:{...e.pos}}:undefined);
    if (e.stance === 'dormant') this.applyStatus(e,'st.e.dormant');
    for (const st of def.spawnStatuses ?? []) this.applyStatus(e, st, { srcId: null });
    for (const st of opts.statuses ?? []) this.applyStatus(e, st, { srcId: null });
    if(unit?.lifecycle){e.custom.authoredController=true;e.brain=lifecycleBrain(unit.lifecycle);}
    else if(npc?.controller==='tree'&&npc.tree)e.brain=behaviorBrain(npc.tree);
    else if (npc?.controller!=='idle'&&hasBrain(def.brain)) e.brain = getBrainFactory(def.brain)(e, this, def.brainParams ?? {});
    return e;
  }

  despawn(id: number): void {
    const e = this.byId.get(id);
    if (!e) return;
    this.clearFixationsFor(e);
    const i = this.entities.indexOf(e);
    if (i >= 0) this.entities.splice(i, 1);
    this.byId.delete(id);
    this.runtimes.delete(id);
    this.emit({ type: 'despawn', id });
  }

  // ───────────── stats & statuses ─────────────

  private auraOwners=new Set<Entity>();
  private auraBonuses=new Map<Entity,StatMod[]>();
  private syncAuras(){
    if(!this.auraOwners.size&&!this.auraBonuses.size)return;
    const next=new Map<Entity,StatMod[]>();
    for(const owner of this.auraOwners){
      if(!owner.alive||this.byId.get(owner.id)!==owner){this.auraOwners.delete(owner);continue;}
      let holding=false;
      for(const status of owner.statuses){
        const def=getStatus(status.id);if(!def.aura)continue;holding=true;
        for(const target of this.entities){
          if(target===owner||!target.alive||(target.team===owner.team)!==(def.auraTeam!=='enemies')||vdist(owner.pos,target.pos)>(def.auraRadius??5))continue;
          const mods=next.get(target)??[];
          if(def.mods)for(let i=0;i<status.stacks;i++)mods.push(...def.mods);
          for(const op of def.authoredModifiers??[])if(op.mode==='continuous'){
            mods.push(continuousMod(op,target,status));
          }
          if(mods.length)next.set(target,mods);
        }
      }
      if(!holding)this.auraOwners.delete(owner);
    }
    const previous=this.auraBonuses;this.auraBonuses=next;
    for(const e of new Set([...previous.keys(),...next.keys()])){
      const old=previous.get(e)??[],fresh=next.get(e)??[];
      if(old.length!==fresh.length||fresh.some((m,i)=>m.stat!==old[i].stat||m.add!==old[i].add||m.mul!==old[i].mul||m.override!==old[i].override))this.recomputeStats(e);
    }
  }
  recomputeStats(e: Entity): void {
    let mods: StatMod[] | null = null;
    for (const s of e.statuses) {
      const def = getStatus(s.id);
      if(s.gearMods){mods??=[];for(let i=0;i<s.stacks;i++)mods.push(...s.gearMods);}
      if(s.id==='sp.party.door-left-ajar'||s.id==='galecarver.rainpost.set'&&!s.gearSource){mods??=[];const owner=s.srcId===null?null:this.getEntity(s.srcId);mods.push({stat:'damageTakenMult',mul:1-(s.id.startsWith('sp.')?.08*powerFactor(owner,'door-left-ajar'):.10*(owner?.gearBuild?.crown??1))});}
      for(const op of def.authoredModifiers??[])if(op.mode==='continuous'){
        (mods??=[]).push(continuousMod(op,e,s));
      }
      if (!def.mods || def.mods.length === 0) continue;
      mods ??= [];
      for (let k = 0; k < s.stacks; k++) for (const m of def.mods) mods.push(m);
    }
    const aura=this.auraBonuses.get(e);if(aura)(mods??=[]).push(...aura);
    e.stats = applyStatMods(e.baseStats, mods ?? []);
    for(const m of mods??[])if(isAdvanced(m.stat))e.stats[m.stat]=Math.max(m.stat==='menace'?-.4:0,Math.min(ADVANCED[m.stat].cap,e.stats[m.stat]??0));
    if (e.hp > e.stats.maxHp) e.hp = e.stats.maxHp;
    if (e.resource > e.stats.maxResource) e.resource = Math.max(0, e.stats.maxResource);
  }

  /** derives CC flags from statuses and dash state; a fresh stun or silence breaks the current cast */
  deriveFlags(e: Entity): void {
    let stun = false, root = false, silence = false, invuln = false, slow = 0, bared = false;
    for (const s of e.statuses) {
      const d = getStatus(s.id);
      if (s.id === ST_BARED) bared = true;
      if (d.stun) stun = true;
      if (d.root) root = true;
      if (d.silence) silence = true;
      if (d.invulnerable) invuln = true;
      if (d.slow !== undefined) slow = Math.max(slow,d.slow * (d.surfaceBy === 'stacks' ? s.stacks : 1));
    }
    const r = this.rt(e);
    if (r.dash && r.dash.iframes) invuln = true;
    if(r.circuit)invuln=true;
    const newlyStunned = stun && !e.stunned;
    const newlySilenced = silence && !e.silenced;
    e.bared = bared;
    e.stunned = stun;
    e.rooted = root;
    e.silenced = silence;
    e.invulnerable = invuln || e.custom.unitInvulnerable===true;
    e.dashing = r.dash !== null;
    r.slow = clamp(slow, 0, 1);
    if (e.action && e.action.phase !== 'recovery') {
      if (newlyStunned) this.interrupt(e, { force: true, lockout: 0 });
      else if (newlySilenced && !this.isBasic(e, e.action.abilityId)) this.interrupt(e, { force: true, lockout: 0 });
    }
  }

  isBasic(e: Entity, abilityId: string): boolean {
    if (e.loadout.basic === abilityId || e.comboNext === abilityId) return true;
    const st = e.abilities.find((a) => a.def.id === abilityId);
    return !!st && !!st.def.tags && st.def.tags.includes('basic');
  }

  applyStatus(target: Entity, statusId: string, opts: { srcId?: number | null; duration?: number; stacks?: number } = {}): StatusInstance | null {
    return this.applyStatusInternal(target, statusId, opts.srcId ?? null, opts.duration, opts.stacks, 1);
  }

  applyStatusInternal(
    target: Entity, statusId: string, srcId: number | null, duration: number | undefined, stacks: number | undefined, amountMult: number, warned = false, abilityId?: string,
  ): StatusInstance | null {
    const def = getStatus(statusId);
    if (!target.alive) return null;
    if((def.slow||def.root)&&this.hasStatus(target,'sp.anticc.clean-heels'))return null;
    if((def.stun||def.silence)&&this.hasStatus(target,'sp.anticc.thick-skull')){this.removeStatus(target,'sp.anticc.thick-skull');return null;}
    const src = srcId !== null ? this.byId.get(srcId) ?? null : null;
    const hostileSource = !src || src.team !== target.team;
    if (def.kind === 'debuff' && hostileSource && (target.invulnerable || target.statuses.some(s=>getStatus(s.id).blockDebuffs))) return null;

    const partyControl = target.team === 'party' && hostileSource && protectedControl(def);
    if (partyControl && (!warned || !src || !def.dispellable || this.hasStatus(target,'st.cc_grace') || target.statuses.some(s => hardControl(getStatus(s.id))))) return null;
    if (target.team === 'hostile' && immuneToMaterial(target,getEnemy(target.defId).kind,statusId)) {
      this.emit({type:'materialImmune',id:target.id}); return null;
    }
    if (src && src.team === 'party' && immuneToHardControl(target, def)) return null;
    if (statusId==='st.phased' && (target.team!=='hostile' || srcId!==target.id || !target.traits?.includes('phase'))) return null;
    let dur = duration !== undefined && duration >= 0 && !Number.isNaN(duration) ? duration : def.duration;
    if (target.team === 'hostile') {
      if (statusId === 'st.frozen') {
        const skin = target.visual.surface?.skin;
        dur = (duration ?? 2) * (skin === 'ghost_water' ? 1.5 : skin === 'ghost_fire' ? .5 : 1);
      } else if (statusId === 'st.petrified') dur = duration ?? 2.5;
    } else if (partyControl && hardControl(def) && this.partyMode === 'solo') dur *= .6;
    if(def.kind==='buff'||def.dot||def.hot)dur*=1+(src?.stats.linger??0);
    if(hostileSource&&(def.stun||def.root||def.silence||def.slow))dur*=(1-Math.min(.5,(target.stats.bearing??0)/3000+.15*powerFactor(target,'short-tether')))*(1+(src?.stats.grip??0)*(target.tier==='boss'?0:target.tier==='elite'?.5:1));
    if(src?.gearBuild?.bind){
      const adjusted:Record<string,[string,number]>={'st.pal.guard':['paladin.bastion.set',2],'st.dps.momentum':['dps.stormtread.set',3],'st.rog.venom':['rogue.venomcraft.set',3],'st.rog.shroud':['rogue.smokehand.set',1],'st.priest.vow':['priest.votary.set',3],'st.ash.smoulder':['ashbinder.slowburn.set',4]};
      const row=adjusted[statusId];if(row && src.gearBuild.set===row[0])dur+=row[1];
    }
    const add = Math.max(1, Math.floor(stacks ?? 1));
    const max = Math.max(1, def.maxStacks ?? 1);
    let inst = target.statuses.find((s) => s.id === statusId);
    if (inst) {
      if (def.refresh === 'extend' && dur <= inst.timeLeft) return inst;
      if(def.refresh!=='keep'){inst.timeLeft=dur;inst.duration=dur;}
      if(def.tickRefresh){inst.modifierTimers=undefined;inst.tickLeft=def.dot?.interval??def.hot?.interval??0;}
      inst.stacks = Math.min(max, inst.stacks + add);
      inst.srcId = srcId;
    } else {
      const interval = def.dot?.interval ?? def.hot?.interval ?? 0;
      inst = { id: statusId, srcId, timeLeft: dur, duration: dur, stacks: Math.min(max, add), tickLeft: interval };
      target.statuses.push(inst);
    }
    if (this.currentCast) this.statusCasts.set(inst, this.currentCast);
    else this.statusCasts.delete(inst);
    if(def.aura){this.auraOwners.add(target);this.syncAuras();}
    this.snapshotPeriodic(target, def, src, amountMult, abilityId);
    if(def.onApply&&src)this.applyEffects(src,def.onApply,{target,abilityId:def.id});
    if (def.mods?.length||def.authoredModifiers?.length||isGearId(statusId)) this.recomputeStats(target);
    this.deriveFlags(target);
    if (def.taunt && src && target.team === 'hostile') this.liftThreatToTop(target, src.id);
    this.emit({ type: 'statusApplied', id: target.id, statusId, srcId, stacks: inst.stacks, duration: dur });
    if (statusId === ST_STAGGERED) {
      const bared = this.applyStatus(target, ST_BARED, {srcId, duration: dur + 1.5});
      if (bared) bared.breakUntil = Math.max(bared.breakUntil ?? 0, this.time + dur + 1.5);
    }
    if (def.onMaxStacks && inst.stacks >= max) {
      this.removeStatus(target,statusId);
      return this.applyStatusInternal(target,def.onMaxStacks,srcId,undefined,1,1,warned,abilityId);
    }
    if (statusId === 'st.e.shelled') this.addShield(target,target.stats.maxHp*.25,dur,srcId,abilityId??statusId);
    return inst;
  }

  private snapshotPeriodic(target: Entity, def: StatusDef, src: Entity | null, amountMult: number, abilityId?: string): void {
    const periodic = def.dot?.amount ?? def.hot?.amount;
    if (!periodic) return;
    const caster = src ?? target;
    let amount = this.evalScaling(periodic,caster,target,def.hot?'heal':def.dot?.school??'physical') * amountMult;
    if (def.dot && src) {
      const mods = this.hitMods(src, target, def.dot.school ?? 'physical', abilityId, true, false);
      amount = amount * (1+(src.stats.fester??0)) * (powerFactor(src,'caught-cold')?1:steadyCrit(src.stats.crit,src.stats.critBonus)) * gatherZone(src.stats.gather, mods?.gather ?? noBonuses) * compoundZone(src.stats.damageDealtMult, mods?.compound ?? noBonuses);
    }
    if (def.hot && src) amount *= src.stats.healPower*(1+(src.stats.bloom??0));
    this.rt(target).snaps.set(def.id, finiteOr(amount, 0));
  }

  removeStatus(target: Entity, statusId: string): boolean {
    return this.removeStatusInternal(target, statusId, false);
  }

  removeStatusInternal(target: Entity, statusId: string, expired: boolean): boolean {
    const i = target.statuses.findIndex((s) => s.id === statusId);
    if (i < 0) return false;
    const previous = target.statuses.splice(i, 1)[0];
    const applier=previous.srcId===null?undefined:this.byId.get(previous.srcId);if(expired&&getStatus(statusId).hot)this.gear.signal(applier,{kind:'onHotEnd',target,status:statusId,amount:this.rt(target).snaps.get(statusId)??0});
    if (expired && statusId === 'st.e.fallen') {
      target.hp = target.stats.maxHp*.4;
      target.custom.wakingUntil = this.time+1;
    }
    this.rt(target).snaps.delete(statusId);
    const def = getStatus(statusId);
    if (def.mods?.length||def.authoredModifiers?.length||isGearId(statusId)) this.recomputeStats(target);
    this.deriveFlags(target);
    if(def.aura)this.syncAuras();
    this.emit({ type: 'statusRemoved', id: target.id, statusId, expired });
    if (target.alive && target.team === 'party' && hardControl(def) && previous.srcId !== target.id) this.applyStatus(target,'st.cc_grace',{duration:this.partyMode==='solo'?8:6});
    return true;
  }
  hasStatus(e: Entity, statusId: string): boolean {
    return e.statuses.some((s) => s.id === statusId);
  }
  getStatus(e: Entity, statusId: string): StatusInstance | undefined {
    return e.statuses.find((s) => s.id === statusId);
  }

  private clearStatuses(e: Entity, keepPermanent: boolean): void {
    const list = e.statuses.slice();
    for (const s of list) if (!keepPermanent || Number.isFinite(s.duration)) this.removeStatusInternal(e, s.id, false);
  }

  private updateStatuses(e: Entity, dt: number): void {
    // Most ticks only advance clocks. Snapshot before the first operation that
    // can change membership; new or replaced instances start on the next tick.
    let list = e.statuses;
    for (let i = 0; i < list.length; i++) {
      if (!e.alive) return;
      const s = list[i];
      if (list !== e.statuses && !e.statuses.includes(s)) continue;
      const def = getStatus(s.id);
      if (list === e.statuses && (def.stationaryStacks || def.authoredModifiers?.length)) list = list.slice();
      if (def.stationaryStacks) {
        const {status}=def.stationaryStacks;const interval=e.gearBuild?.bind&&e.gearBuild.set==='snarewright.farshot.set'?.8:def.stationaryStacks.interval;
        if (e.intent.move.x || e.intent.move.z || e.dashing || (e.air??0)>0) {
          s.tickLeft = 0;
          if(e.gearBuild?.bind&&e.gearBuild.set==='snarewright.farshot.set'&&e.dashing&&e.action?.abilityId==='snare.fs.vault'){const steady=this.getStatus(e,status);if(steady)steady.stacks=1;}else this.removeStatus(e,status);
        } else if ((s.tickLeft += dt) >= interval) {
          s.tickLeft -= interval;
          this.applyStatus(e,status,{srcId:e.id});
        }
      }
      const periodic = def.dot ?? def.hot;
      const buffs = periodic && s.srcId !== null ? this.byId.get(s.srcId)?.statuses : undefined;
      let sustained = false;
      if (buffs) for (const buff of buffs) {
        if (getStatus(buff.id).sustainPeriodic?.status === s.id) { sustained = true; break; }
      }
      const activeTime=Math.max(0,Math.min(dt,sustained?dt:s.timeLeft));
      if (!sustained) s.timeLeft -= dt;
      if(def.authoredModifiers?.length){
        if(def.authoredModifiers.some(op=>op.mode==='continuous'&&op.amount.perSecond!==0))this.recomputeStats(e);
        const timers=s.modifierTimers??=def.authoredModifiers.map(op=>op.mode==='periodic'?op.interval:0);
        for(const [i,op] of def.authoredModifiers.entries())if(op.mode==='periodic'){
          timers[i]=(timers[i]??op.interval)-activeTime*this.timerRate(s.srcId,'status',s.id);
          while(timers[i]<=1e-6&&e.alive&&e.statuses.includes(s)){
            timers[i]+=op.interval;
            this.withCast(this.statusCasts.get(s),()=>this.pulseModifier(e,s,op));
          }
        }
      }
      if (periodic && periodic.interval > 0) {
        // An authored pulse above may have changed the source's buffs.
        const rate = buffs?.length || def.authoredModifiers?.length ? this.timerRate(s.srcId,'status',s.id) : 1;
        s.tickLeft -= dt * rate;
        if (s.tickLeft <= 1e-6 && list === e.statuses) list = list.slice();
        while (s.tickLeft <= 1e-6 && e.alive && e.statuses.includes(s)) {
          s.tickLeft += periodic.interval;
          this.withCast(this.statusCasts.get(s), () => this.periodicTick(e, s, def));
        }
      }
      if (s.timeLeft <= 1e-6 && e.alive && e.statuses.includes(s)) {
        if (list === e.statuses) list = list.slice();
        if(def.decayOne && s.stacks>1){s.stacks--;s.timeLeft=def.duration;this.recomputeStats(e);continue;}
        this.removeStatusInternal(e, s.id, true);
        if (def.onExpire && def.onExpire.length) {
          const applier = s.srcId !== null ? this.byId.get(s.srcId) : undefined;
          const caster = applier && applier.alive ? applier : e;
          this.withCast(this.statusCasts.get(s), () => this.applyEffects(caster, def.onExpire!, { statusId: s.id, origin: { ...e.pos }, aimPoint: { ...e.pos }, target: e }));
        }
      }
    }
  }

  private pulseModifier(holder:Entity,s:StatusInstance,op:Extract<StatusModifier,{mode:'periodic'}>){
    const source=(s.srcId===null?undefined:this.byId.get(s.srcId))??holder;
    const amount=modifierAmount(op.amount,holder,s);
    const targets=op.target==='holder'?[holder]:this.entities.filter(t=>t.alive&&t!==holder&&
      (t.team===holder.team)===(op.target==='allies')&&vdist(t.pos,holder.pos)<=op.radius);
    for(const target of targets){
      if(!target.alive)continue;
      if(op.action==='damage')this.damageInternal(source,target,Math.max(0,amount),{statusId:s.id,school:'physical',dot:true,raw:true,canCrit:false});
      else if(op.action==='heal')this.healInternal(source,target,Math.max(0,amount),{statusId:s.id,hot:true,raw:true,canCrit:false});
      else if(op.action==='resource')target.resource=clamp(target.resource+amount,0,target.stats.maxResource);
      else if(op.action==='status'&&op.status)this.applyStatus(target,op.status,{srcId:source.id});
      else if(op.action==='skill'&&op.skill){
        const skill=getAbility(op.skill);
        this.applyEffects(source,skill.effects,{target,abilityId:skill.id,statusId:s.id,origin:{...holder.pos},aimPoint:{...target.pos},amountMult:Math.max(0,amount)});
      }
    }
  }
  private periodicTick(e: Entity, s: StatusInstance, def: StatusDef): void {
    const per = this.rt(e).snaps.get(s.id) ?? 0;
    let amount = per * s.stacks;
    if (!(amount > 0)) return;
    const src = s.srcId !== null ? this.byId.get(s.srcId) ?? null : null;
    if (def.dot) {
      for (const buff of src?.statuses ?? []) {
        const sustain = getStatus(buff.id).sustainPeriodic;
        if (sustain?.status === s.id) amount *= sustain.potency;
      }
      const hit=this.damageInternal(src, e, amount, { statusId: s.id, school: def.dot.school ?? 'physical', dot: true, raw: true, canCrit: false, feel: 'none' });
      if (src?.alive && hit.dealt > 0) for (const buff of src.statuses) {
        const conversion = getStatus(buff.id).periodicHeal;
        if (!conversion) continue;
        const ally = this.party().filter(a=>a.alive && a.team===src.team && Math.hypot(a.pos.x-src.pos.x,a.pos.z-src.pos.z)<=conversion.radius)
          .sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp||a.id-b.id)[0];
        if (ally) this.healInternal(src, ally, hit.dealt * conversion.pct, {statusId:buff.id, canCrit:false}, 'periodic');
      }
    } else if (def.hot) {
      this.healInternal(src, e, amount, { statusId: s.id, hot: true, raw: true, canCrit: false });
    }
  }
  timerRate(owner:number|null,kind:'status'|'zone',id:string|undefined,bound=false):number {
    if(owner===null)return 1;
    let rate=1;for(const s of this.byId.get(owner)?.statuses??[]){const mod=getStatus(s.id).timerRate;if(mod && ((!!id && mod[kind]===id) || (bound && mod.bound)))rate*=mod.mult;}
    return clamp(rate,0,20);
  }

  // ───────────── combat ─────────────

  evalScaling(s: Scaling,
    caster: Entity, target: Entity | null, kind:School|'heal'='physical', hp = target?.hp ?? 0): number {
    const schoolPower = caster.stats[kind==='heal'?'healAtk':kind==='physical'?'physAtk':'magAtk']??0;
    let v = (s.base ?? 0) + (s.basePower ?? 0)*caster.stats.power + (s.power ?? 0) * (caster.stats.power+schoolPower) + (s.casterMaxHpPct ?? 0) * caster.stats.maxHp;
    if (target) v += (s.targetMaxHpPct ?? 0) * target.stats.maxHp + (s.targetMissingHpPct ?? 0) * Math.max(0, target.stats.maxHp - hp);
    return finiteOr(v, 0);
  }

  dealDamage(srcId: number | null, target: Entity, amount: number, opts: DamageOpts = {}): number {
    const src = srcId !== null ? this.byId.get(srcId) ?? null : null;
    return this.damageInternal(src, target, amount, opts).dealt;
  }

  private react(holder:Entity,attacker:Entity|null,when:'onStruck'|'onAvoid'):void {
    if(this.resolvingReaction||!attacker?.alive||holder.team===attacker.team)return;
    this.resolvingReaction=true;
    try{for(const s of holder.statuses.slice()){
      const effects=getStatus(s.id)[when];if(effects)this.applyEffects(holder,effects,{target:attacker,abilityId:s.id});
    }}finally{this.resolvingReaction=false;}
  }

  private hitMods(src: Entity, target: Entity, school: School, abilityId: string | undefined, dot: boolean, crit: boolean, bound = false, vitals: Pick<Entity,'hp'|'shield'> = target) {
    let mods: DamageMod[] | undefined = src.damageMods?.length ? src.damageMods.slice() : undefined;
    for (let side=0; side<2; side++) {
      const statuses = side ? target.statuses : src.statuses;
      for (const s of statuses) {
        const def = getStatus(s.id), list = side ? def.takenMods : def.damageMods;
        if (!list?.length) continue;
        mods ??= [];
        for (const m of list) mods.push(m.perStack ? rankedDamageMod(m,s.stacks) : m);
      }
    }
    if (!mods) return;
    const marks = new Set<string>();
    for (const s of target.statuses) {
      marks.add(s.id); const d = getStatus(s.id);
      if (d.primer) marks.add('primer:'+d.primer);
      for (const tag of d.tags ?? []) marks.add('tag:'+tag);
    }
    return collectZones(mods,{bound,school,abilityId,dot,crit,targetTier:target.tier ?? null,targetBared:target.bared,
      targetShielded:vitals.shield>0,targetHpFrac:vitals.hp/target.stats.maxHp,targetMarks:marks,selfMarks:new Set(src.statuses.map(s=>s.id))});
  }

  estimateLoss(src: Entity,target: Entity,strike: number,def: AbilityDef): number {
    return this.damageInternal(src,target,strike,{abilityId:def.id,school:def.school,canCrit:false,unavoidable:!!pressureHit(def)},false,target).dealt;
  }

  /** A read-only view at impact: a ward that ends after the first pulse cannot protect the next. */
  private defensesAt(target: Entity, left: number): Entity {
    const runtime = this.rt(target), dash = runtime.dash;
    const dashAlive = !!dash?.iframes && dash.duration-dash.t >= left-1e-6;
    const circuitAlive = !!runtime.circuit && !!target.action && target.action.duration-target.action.t >= left-1e-6;
    if (!target.statuses.some(s=>s.timeLeft < left-1e-6) && (!dash?.iframes || dashAlive) && (!runtime.circuit || circuitAlive)) return target;
    let statsChanged = false;
    const statuses = target.statuses.flatMap(s=>{
      if (s.timeLeft >= left-1e-6) return [s];
      const d = getStatus(s.id);
      if ((d.dot || d.hot) && s.srcId!==null && this.byId.get(s.srcId)?.statuses.some(b=>getStatus(b.id).sustainPeriodic?.status===s.id)) return [s];
      statsChanged ||= !!d.mods?.length || !!s.gearMods || isGearId(s.id);
      const stacks = d.decayOne && d.duration>0 ? s.stacks-Math.ceil((left-s.timeLeft-1e-6)/d.duration) : 0;
      return stacks>0 ? [{...s,stacks}] : [];
    });
    const live = statuses.map(s=>getStatus(s.id));
    const projection = {...target,statuses, invulnerable:dashAlive || circuitAlive || live.some(d=>d.invulnerable),
      bared:statuses.some(s=>s.id===ST_BARED),stunned:live.some(d=>d.stun),rooted:live.some(d=>d.root)};
    if (statsChanged) this.recomputeStats(projection);
    return projection;
  }

  /** Known impacts in time order, with no speculative healing or procs. Results keep the caller’s input order. */
  projectBlows(target: Entity, hits: readonly ForecastBlow[]): ForecastLoss[] {
    const layers = this.rt(target).shields.map(s => ({ amount: s.amount, ends: this.time + s.timeLeft }));
    const result: ForecastLoss[] = [];
    let hp = target.hp;
    for (const { hit, i } of hits.map((hit,i) => ({ hit, i })).sort((a,b) => a.hit.at-b.hit.at || a.i-b.i)) {
      let shield = 0;
      for (const layer of layers) {
        if (layer.ends < hit.at - 1e-6) layer.amount = 0;
        shield += layer.amount;
      }
      const view = this.defensesAt(target, hit.at - this.time);
      hp = Math.min(hp, view.stats.maxHp);
      const strike = typeof hit.strike === 'number' ? hit.strike
        : hit.source ? this.evalScaling(hit.strike, hit.source, view, hit.school, hp) : 0;
      const res = hp > 0 ? this.damageInternal(hit.source,view,strike,{abilityId:hit.abilityId,school:hit.school,
        unavoidable:hit.unavoidable,canCrit:false},false,{hp,shield}) : {dealt:0,absorbed:0};
      result[i] = { hpBefore: hp, loss: res.dealt, absorbed: res.absorbed };
      hp = Math.max(0,hp-res.dealt);
      let spend = res.absorbed;
      for (const layer of layers) {
        if (spend <= 0) break;
        const used = Math.min(layer.amount, spend); layer.amount -= used; spend -= used;
      }
    }
    return result;
  }

  damageInternal(src: Entity | null, target: Entity, amount: number, opts: ResolvedDamageOpts, redirected=false, preview?: Pick<Entity,'hp'|'shield'>): DamageResult {
    const res: DamageResult = { dealt: 0, absorbed: 0, dodged: false, killed: false };
    if (target.custom.nonHittable || target.custom.unitInvulnerable || target.custom.routing || (target.custom.moonCover && opts.abilityId==='boss.eclipsed.dark')) return res;
    if (!target.alive || !(amount > 0) || !Number.isFinite(amount)) return res;
    if(target.custom.coldHand && /slag|fire|pour/.test(opts.abilityId??''))amount*=.75;
    const school: School = opts.school ?? 'physical';
    // Only ordinary declared direct blows are eligible. Scripted damage has no direct provenance;
    // zones, casts with a telegraph, boss abilities and tankbusters cannot be dodged by gear.
    const attack=src?.abilities.find(a=>a.def.id===opts.abilityId)?.def;
    const avoidable=!!(!opts.unavoidable && src && attack && opts.direct && !opts.dot && !opts.raw && !opts.proc && !redirected &&
      src.team!==target.team && src.tier!=='boss' && src.tier!=='miniboss' && !attack.tags?.includes('tankbuster') &&
      (attack.telegraph==='none'||!attack.telegraph&&attack.castTime===0));
    // Ignore the dash contribution alone. Independent immunity statuses and an active ultimate still protect.
    const immune = target.invulnerable && (!opts.unavoidable || !this.rt(target).dash?.iframes || this.rt(target).circuit ||
      target.statuses.some(s => getStatus(s.id).invulnerable));
    if (immune || (avoidable && target.stats.sidestep && this.rng.chance(target.stats.sidestep))) {
      if (preview) return res;
      res.dodged = true;
      const r = this.rt(target);
      if (!opts.dot && (this.currentSerial === 0 || r.lastDodgeSerial !== this.currentSerial)) {
        r.lastDodgeSerial = this.currentSerial;
        const cover=immune && opts.abilityId && target.statuses.some(s=>s.srcId===src?.id &&
          getStatus(s.id).coverFrom===opts.abilityId && this.statusCasts.get(s)?.id===this.currentCast?.id);
        this.emit({type:'dodged',targetId:target.id,srcId:src?.id??null,pos:{...target.pos},
          ...(cover?{how:'cover',abilityId:opts.abilityId} as const:{})});
        this.react(target,src,'onAvoid');
      }
      return res;
    }
    const vitals = preview ?? target;
    const fromGear=opts.proc||this.gear.proccing||isGearId(opts.abilityId)||isGearId(opts.statusId);
    if(fromGear)opts={...opts,proc:true};
    const attacker = opts.raw ? null : src;
    const crit=!fromGear&&!!src&&!powerFactor(src,'level-scales')&&((!!attacker&&opts.canCrit!==false&&!opts.dot)||(!!opts.dot&&!!powerFactor(src,'caught-cold')))&&this.rng.chance(src.stats.crit);
    const compound: number[] = [];
    if (attacker && !opts.dot && !redirected && attacker.team !== target.team) {
      let statuses = attacker.statuses;
      for (let i=0; i<statuses.length; i++) {
        const instance = statuses[i];
        const next = getStatus(instance.id).nextHit;
        if (!next) continue;
        if (!preview && statuses === attacker.statuses) statuses = statuses.slice();
        compound.push((next.multiplier ?? 1) - 1);
        if (!preview && --instance.stacks <= 0) this.removeStatus(attacker, instance.id);
        if (!preview && next.effects) this.applyEffects(attacker, next.effects, {target, abilityId: instance.id});
      }
      for (const mark of target.statuses) {
        const bonus = getStatus(mark.id).finisherBonus;
        if (bonus && mark.srcId === attacker.id && opts.abilityId && bonus.abilities.includes(opts.abilityId)) compound.push(bonus.multiplier - 1);
      }
    }
    let sceneTaken = target.stats.damageTakenMult;
    if(attacker?.gearBuild){
      if(crit===false&&powerFactor(attacker,'level-scales'))compound.push((attacker.stats.sharpsight??0)*.7*powerFactor(attacker,'level-scales'));
      const fingers=powerFactor(attacker,'five-fingers');if(fingers)compound.push(Math.min(5,new Set(target.statuses.map(s=>getStatus(s.id).primer).filter(Boolean)).size)*.04*fingers);
      for(const s of target.statuses)if(s.srcId===attacker.id){if(s.id==='sp.control.wide-open'||s.id==='rogue.smokehand.set')compound.push((s.id.endsWith('.set')?0.16*(attacker.gearBuild.crown??1):.1*powerFactor(attacker,'wide-open')));if(s.id==='sp.threat.first-name-basis')compound.push(.06*powerFactor(attacker,'first-name-basis'));}
    }
    if(opts.dot&&src?.gearBuild&&vitals.hp<target.stats.maxHp*.35)compound.push(.18*powerFactor(src,'overripe'));
    if (avoidable && target.statuses.some(s => s.id === 'sp.absorb.hourglass-pane') && amount <= target.stats.maxHp * .15 * powerFactor(target, 'hourglass-pane')) {
      if (!preview) {
        this.removeStatus(target, 'sp.absorb.hourglass-pane');
        blockStrike(this, src, target, opts.abilityId);
      }
      res.absorbed = amount;
      return res;
    }
    if(opts.dot)sceneTaken*=1-(target.stats.weathering??0);
    if(attacker && vitals.hp<target.stats.maxHp*.30)compound.push(attacker.stats.reaping??0);
    if(attacker?.stats.opportune && (opts.detonation||target.stunned||target.rooted||target.statuses.some(s=>getStatus(s.id).primer)))compound.push(attacker.stats.opportune/3000);
    if (src && target.defId.endsWith('.watch.liveryman') && Math.cos(yawTo(target.pos,src.pos)-target.yaw)>0 && this.query(target.pos,2.1,e=>e!==target && e.defId===target.defId).length) sceneTaken *= .7;
    if (src && !opts.dot) {
      const front = (src.pos.x - target.pos.x) * Math.sin(target.yaw) + (src.pos.z - target.pos.z) * Math.cos(target.yaw) > 0;
      if ((front || powerFactor(target, 'no-blind-side')) && avoidable && target.stats.brace && this.rng.chance(target.stats.brace)) {
        sceneTaken *= powerFactor(target, 'no-blind-side') ? .7 : .6;
        if (!preview) {
          this.gear.signal(target, { kind: 'onBlock', target: src });
          blockStrike(this, src, target, opts.abilityId);
        }
      }
      if (front) for (const s of target.statuses) {
        const dr = getStatus(s.id).frontReduction;
        if (dr) sceneTaken *= 1 - clamp(dr, 0, 1);
      }
    }
    for (const status of target.statuses) {
      const weakness = getStatus(status.id).schoolVulnerability;
      if (weakness?.school === school) sceneTaken *= weakness.multiplier;
    }
    sceneTaken *= Number(target.custom.beatGuard ?? 1);
    if (typeof target.custom.roadGuard === 'number') sceneTaken *= target.custom.roadGuard;
    const mods = attacker && this.hitMods(attacker,target,school,opts.abilityId,!!opts.dot,crit,opts.boundBite,vitals);
    let gather = mods?.gather;
    if (crit && attacker) (gather ??= []).push(attacker.stats.critBonus);
    if (mods) compound.push(...mods.compound);
    let strike = amount * (1+.1*Number(src?.custom.stoked??0));
    if (!redirected) {
      for (const s of target.statuses) {
        const link = getStatus(s.id).redirect;
        if (!link || s.srcId === null) continue;
        const protector = this.byId.get(s.srcId);
        if (!protector?.alive || protector === target || protector.team !== target.team) continue;
        const probe = resolveHit({strike: amount, gatherBase: attacker?.stats.gather ?? 0, gather: gather ?? noBonuses,
          compoundBase: attacker?.stats.damageDealtMult ?? 1, compound, crit, bared: !opts.proc&&target.bared,
          armor: 0, taken: 1, shield: 0});
        const share = probe.preGuard * clamp(link.pct, 0, 1);
        if (!preview && share > 0) this.damageInternal(src, protector, share, {...opts, raw: true, canCrit: false, knockback: 0, stagger: 0}, true);
        strike = amount * (1 - clamp(link.pct, 0, 1));
        break;
      }
    }
    if (strike <= 0) return res;
    const defense=target.stats[school==='physical'?'physDef':'magDef']??0;
    const mit=defense?1-(1-target.stats.armor)*(400+40*this.depth)/(400+40*this.depth+defense):target.stats.armor;
    const pierce=(attacker?.stats.pierce??0)/3000;
    const hit = resolveHit({strike, gatherBase: attacker?.stats.gather ?? 0, gather: gather ?? noBonuses,
      compoundBase: attacker?.stats.damageDealtMult ?? 1, compound, crit, bared: !opts.proc&&target.bared,
      armor: opts.ignoreArmor ? 0 : clamp(mit*(1-pierce), -1, ARMOR_CAP), taken: sceneTaken, shield: vitals.shield*(1-pierce)});

    if (preview) return {dealt:hit.hp,absorbed:hit.absorbed,dodged:false,killed:hit.hp>=vitals.hp};
    const r = this.rt(target);
    let absorbed = 0;
    const from = opts.from ?? src?.pos;
    const incomingYaw = opts.incomingYaw ?? (from ? Math.atan2(target.pos.x - from.x, target.pos.z - from.z) : undefined);
    let absorbs: Extract<TallySignal, {type:'damage'}>['absorbs'];
    if (target.shield > 0 && r.shields.length) {
      let left = hit.absorbed;
      const cause = {srcId:src?.id??null, abilityId:opts.abilityId, castId:this.currentCast?.id, pulseIndex:this.currentPulse};
      for (const sh of r.shields) {
        if (left <= 0) break;
        const take = Math.min(sh.amount, left);
        sh.amount -= take;
        left -= take;
        absorbed += take;
        if (take > 0) this.emit({ type: 'shieldChange', phase: 'absorb', targetId: target.id,
          pos: { ...target.pos }, incomingYaw, amount: take, abilityId: sh.abilityId, castId: sh.cast?.id,
          srcId:sh.srcId, layerId:sh.id, cause });
        if (this.tracksTally && take > 0) (absorbs ??= []).push({srcId: sh.srcId, abilityId: sh.abilityId, amount: take});
        const giver = sh.srcId !== null ? this.byId.get(sh.srcId) : undefined;
        if (giver) giver.meters.healingDone += take;
      }
      const ended=r.shields.filter(s=>s.amount<=1e-9);
      r.shields = r.shields.filter((s) => s.amount > 1e-9);
      target.shield = r.shields.reduce((a, s) => a + s.amount, 0);
      for(const sh of ended)this.withCast(sh.cast, () => this.shieldEnded(target,sh,'break',cause));
    }
    let hpLoss=hit.hp;
    if(target.hp>1&&hpLoss>=target.hp&&powerFactor(target,'not-yet')&&avoidable&&this.gear.preventDeath(target)){hpLoss=target.hp-1;}
    const before = target.hp;
    target.hp -= hpLoss;
    if (hpLoss > 0 && target.statuses.some(s => getStatus(s.id).breakOnDamage)) {
      for (const s of target.statuses.slice()) if (getStatus(s.id).breakOnDamage) this.removeStatus(target,s.id);
    }
    // Threshold effects can remove other marks, so freeze the iteration only on a crossing.
    let marks = target.statuses;
    for (let i = 0; i < marks.length; i++) {
      const s = marks[i];
      const trigger=getStatus(s.id).threshold;
      if(!trigger || before<target.stats.maxHp*trigger.below || target.hp>=target.stats.maxHp*trigger.below)continue;
      if (marks === target.statuses) marks = marks.slice();
      const applier=s.srcId===null?target:this.byId.get(s.srcId);
      this.removeStatus(target,s.id);
      if(applier?.alive)this.applyEffects(applier,trigger.effects,{origin:{...target.pos},target,abilityId:s.id});
    }
    const dealt = Math.min(hpLoss, Math.max(0, before));
    const overkill = Math.max(0, hpLoss - dealt);
    if(this.gear.active)this.gear.hit(src,target,Math.max(0,dealt),before,opts,crit);
    const killed = target.hp <= 0 && !collapse(this,target);
    res.dealt = dealt;
    res.absorbed = absorbed;
    res.killed = killed;

    let feel: FeelTier = opts.feel ?? 'small';
    if (crit) feel = stepFeel(feel);
    if (killed) feel = raiseFeel(feel, 'medium');
    if (src) src.meters.damageDone += dealt + absorbed;
    target.meters.damageTaken += dealt + absorbed;
    if (this.tracksTally) this.emitTally({type:'damage', srcId:src?.id ?? null, targetId:target.id, dealt, absorbed, overkill, crit, killed, abilityId:opts.abilityId, statusId:opts.statusId, absorbs});

    const ev: SimEvent = {
      type: 'damage', srcId: src ? src.id : null, targetId: target.id, amount: dealt, absorbed, crit, school,
      pos: { x: target.pos.x, z: target.pos.z }, feel, killed, incomingYaw, contact:opts.contact,
    };
    if (this.currentCast && !opts.dot && (dealt > 0 || absorbed > 0)) {
      // A shield can catch the first edge of a cleave. Reserve the body accent for the first HP loss.
      ev.primary = dealt > 0 && !this.currentCast.contacted;
      if (dealt > 0) this.currentCast.contacted = true;
    }
    if (opts.abilityId !== undefined) ev.abilityId = opts.abilityId;
    if (opts.dot) ev.dot = true;
    if (overkill > 0) ev.overkill = overkill;
    this.emit(ev);

    if(src && !opts.proc && !redirected && src.team!==target.team)this.convertHealing('damage',src,target,dealt);
    if (src && src.team !== target.team) {
      if (target.team === 'hostile') {
        const aoe=attack?.hudTags?.includes('aoe_damage');const loud=aoe?1+.4*powerFactor(src,'loud-steel'):1;this.addThreat(target,src.id,(dealt+absorbed)*src.stats.threatMult*(opts.threatMult??1)*loud);
        if (!target.inCombat && src.team === 'party') this.alertPack(target, src.id);
      } else if (src.team === 'hostile' && !src.inCombat && src.alive) {
        this.alertPack(src, target.id);
      }
    }

    if (src?.alive && dealt>0 && this.hasStatus(src,'st.e.communion')) this.healInternal(src,src,dealt*.5,{raw:true,canCrit:false});
    if(src?.alive && attacker && dealt>0 && !opts.proc && !redirected){
      if(src.stats.siphon){const n=this.healInternal(src,src,dealt*src.stats.siphon/4000*((opts.aoeTargets??1)>3?.5:1),{raw:true,canCrit:false});if(n)this.gear.signal(src,{kind:'onSiphon',amount:n});}
      if(opts.direct&&!opts.dot&&(src.stats.echo||src.stats.sweep)){
        const follow={...opts,raw:true,canCrit:false,proc:true,stagger:0,knockback:0};
        if(!killed && src.stats.echo && this.rng.chance(src.stats.echo))this.damageInternal(src,target,hit.preGuard*.3,follow);
        if(opts.single && src.stats.sweep && this.rng.chance(src.stats.sweep))for(const e of this.query(target.pos,3,e=>e.id!==target.id&&e.alive&&e.team===target.team).slice(0,2))this.damageInternal(src,e,hit.preGuard*.35,follow);
      }
    }
    if (killed) {
      this.kill(target, src ? src.id : null);
      return res;
    }
    if(!opts.dot && !redirected && !opts.proc)this.react(target,src,'onStruck');
    if (opts.stagger && opts.stagger > 0) this.addStagger(target, opts.stagger * (src?.custom.hotHand?1.15:1), src);
    if (opts.knockback && opts.knockback > 0) this.knockback(target, opts.knockback, opts.from ?? (src ? src.pos : null), src);
    return res;
  }

  private addStagger(target: Entity, amount: number, src: Entity | null): void {
    if(this.hasStatus(target,'sp.defense.once-bitten'))return;
    if (target.team==='party' && (this.hasStatus(target,'st.cc_grace') || target.statuses.some(s=>hardControl(getStatus(s.id))))) return;
    const poise = target.stats.poise;
    const r = this.rt(target);
    if (!(poise > 0) || r.staggerImmune > 0) return;
    amount*=1-(target.stats.bearing??0)/3000;
    amount*=1+(src?.stats.brawn??0)/3000+(['elite','miniboss','boss'].includes(target.tier??'')?(src?.stats.breakforce??0):0);
    target.stagger += amount;
    if (target.stagger < poise) return;
    target.stagger = 0;
    const reinforced = target.tier === 'elite' || target.tier === 'miniboss' || target.tier === 'boss';
    r.staggerImmune = reinforced && src?.kind === 'companion' ? STAGGER_IMMUNITY * 1.65 : STAGGER_IMMUNITY;
    if(target.team==='party')this.applyStatus(target,'st.cc_grace',{duration:STAGGER_IMMUNITY});
    const big = target.tier === 'boss' || target.tier === 'miniboss';
    const duration = big ? BOSS_STAGGER_DURATION+Number(target.defId==='boss.vharn'&&target.custom.pledge===1) : getStatus(ST_STAGGERED).duration;
    this.interrupt(target, { force: true, lockout: 0, byId: src ? src.id : null });
    this.applyStatusInternal(target, ST_STAGGERED, src ? src.id : null, duration, 1, 1);
    this.emit({ type: 'staggered', id: target.id, duration });
  }

  /** pushes target away from 'from' by roughly distance metres (negative distance pulls) */
  knockback(target: Entity, distance: number, from: Vec2 | null, src: Entity | null): void {
    if (powerFactor(target,'dropped-anchor') || target.knockbackImmune || !target.alive || target.statuses.some(s=>getStatus(s.id).knockbackImmune)) return;
    let dx = from ? target.pos.x - from.x : 0;
    let dz = from ? target.pos.z - from.z : 0;
    let len = Math.hypot(dx, dz);
    if (len < 1e-6) {
      const yaw = src ? src.yaw : target.yaw + Math.PI;
      dx = Math.sin(yaw);
      dz = Math.cos(yaw);
      len = 1;
    }
    const scale = target.tier === 'elite' ? ELITE_KNOCK_SCALE : 1;
    const v = KNOCK_DECAY * distance * scale;
    const r = this.rt(target);
    r.knock.x += (dx / len) * v;
    r.knock.z += (dz / len) * v;
  }

  heal(srcId: number | null, target: Entity, amount: number, opts: { abilityId?: string; canCrit?: boolean; hot?: boolean } = {}): number {
    const src = srcId !== null ? this.byId.get(srcId) ?? null : null;
    return this.healInternal(src, target, amount, opts);
  }

  private convertHealing(event:'damage'|'heal',src:Entity,target:Entity,actual:number):void {
    if(actual<=0 || src.team!=='party')return;
    // Healing callbacks may change party membership. Pay for that snapshot
    // only if there is a conversion to deliver, and before the first callback.
    let linked=false;
    for(const e of this.entities){
      if(e===target || !e.alive || e.team!=='party' || e.kind==='enemy')continue;
      for(const s of e.statuses)if(s.srcId===src.id && getStatus(s.id).convert?.event===event){linked=true;break;}
      if(linked)break;
    }
    if(!linked)return;
    for(const bearer of this.party())if(bearer!==target && bearer.team===src.team){
      for(const s of bearer.statuses){const link=getStatus(s.id).convert;
        if(link?.event===event && s.srcId===src.id)this.healInternal(src,bearer,actual*link.pct,{raw:true,statusId:s.id},'linked');
      }
    }
  }
  healInternal(src: Entity | null, target: Entity, amount: number, opts: { abilityId?: string; statusId?: string; canCrit?: boolean; hot?: boolean; raw?: boolean }, conversion?: 'periodic' | 'linked'): number {
    if (!target.alive || !(amount > 0) || !Number.isFinite(amount)) return 0;
    let amt = amount*(1+(target.stats.rally??0)/3000)*(target.hp<target.stats.maxHp*.35?1+(src?.stats.brinkmend??0):1);
    let crit = false;
    if (!opts.raw && src) {
      amt *= src.stats.healPower;
      if (opts.canCrit && this.rng.chance(src.stats.crit)) {
        crit = true;
        amt *= CRIT_ZONE * (1 + src.stats.critBonus);
      }
    }
    amt = Math.max(1, Math.round(finiteOr(amt, 1)));
    if (this.hasStatus(target,'st.e.litany')) amt = Math.round(amt*.8);
    const actual = Math.max(0, Math.min(amt, target.stats.maxHp - target.hp));
    if (actual > 0) target.hp += actual;
    if (this.tracksTally) this.emitTally({type:'heal', srcId:src?.id ?? null, targetId:target.id, healed:actual, overheal:amt-actual, crit, hot:opts.hot, abilityId:opts.abilityId, statusId:opts.statusId});
    if(this.gear.active&&src&&!this.gear.proccing&&!isGearId(opts.abilityId)&&!isGearId(opts.statusId)){
      const context={target,ability:opts.abilityId,status:opts.statusId,amount:actual};
      if(amt>actual)this.gear.signal(src,{...context,kind:'x.onOverheal',overheal:amt-actual});
      if(crit){this.gear.signal(src,{...context,kind:'onHealCrit'});this.gear.signal(src,{...context,kind:'onCrit',of:'heal'});}
      if(opts.hot)this.gear.signal(src,{...context,kind:'onHotTick'});else if(!conversion){this.gear.signal(src,{...context,kind:'onHeal',single:src.abilities.find(a=>a.def.id===opts.abilityId)?.def.hudTags?.includes('single_heal')});if(opts.abilityId==='priest.psalm3'||opts.abilityId==='pal.sc.mend3')this.gear.signal(src,{...context,kind:'onFinisher'});}
    }
    if (actual <= 0) return 0;
    if (src) {
      src.meters.healingDone += actual;
      if (src.team === 'party') {
        const engaged = this.entities.filter((h) => h.alive && h.team === 'hostile' && h.inCombat);
        const share = (0.5 * actual * src.stats.threatMult) / Math.max(1, engaged.length);
        for (const h of engaged) this.addThreat(h, src.id, share);
      }
    }
    const ev: SimEvent = { type: 'heal', srcId: src ? src.id : null, targetId: target.id, amount: actual, crit, pos: { x: target.pos.x, z: target.pos.z } };
    // Public conversion events historically carry the source status in abilityId.
    const eventSource = conversion ? opts.statusId : opts.abilityId;
    if (eventSource !== undefined) ev.abilityId = eventSource;
    if (opts.hot) ev.hot = true;
    this.emit(ev);
    if(src && !this.gear.proccing && !isGearId(opts.abilityId) && conversion !== 'linked')this.convertHealing('heal',src,target,actual);
    return actual;
  }

  private shieldEnded(holder:Entity,shield:ShieldInstance,phase:'break'|'expire'|'dispel',
    cause?:Extract<SimEvent,{type:'shieldChange'}>['cause']):void {
    this.emit({type:'shieldChange',phase,targetId:holder.id,pos:{...holder.pos},abilityId:shield.abilityId,
      amount:shield.amount,srcId:shield.srcId,layerId:shield.id,cause});
    if(phase==='dispel')return;
    if(!isGearId(shield.abilityId)){this.gear.signal(holder,{kind:shield.amount<=0?'onShieldBroken':'onShieldExpired',ability:shield.abilityId,amount:Math.max(0,shield.amount)});}
    if(!shield.onEnd)return;
    const caster=shield.srcId===null?holder:this.byId.get(shield.srcId);
    if(caster)this.applyEffects(caster,shield.onEnd,{target:holder,origin:{...holder.pos},aimPoint:{...holder.pos},abilityId:shield.abilityId});
  }
  dispelShields(holder:Entity,count:number,caster:Entity,abilityId?:string):void {
    const layers=this.rt(holder).shields;
    const removed=layers.splice(0,count);
    holder.shield=layers.reduce((sum,s)=>sum+s.amount,0);
    const cause={srcId:caster.id,abilityId,castId:this.currentCast?.id,pulseIndex:this.currentPulse};
    for(const layer of removed)this.withCast(layer.cast,()=>this.shieldEnded(holder,layer,'dispel',cause));
  }
  addShield(target: Entity, amount: number, duration: number, srcId: number | null = null, abilityId?: string, onEnd?:EffectDef[]): void {
    amount*=(1+(target.stats.rally??0)/3000)*(1+(srcId===null?0:this.getEntity(srcId)?.stats.shieldcraft??0));
    if (!target.alive || !(amount > 0) || !Number.isFinite(amount) || !(duration > 0)) return;
    const r = this.rt(target);
    if(srcId!==null&&!isGearId(abilityId))this.gear.signal(this.byId.get(srcId),{kind:'onShieldApplied',ability:abilityId,target});
    const id=this.nextShieldId++;
    r.shields.push({ id, amount, timeLeft: duration, srcId, abilityId, onEnd, cast: this.currentCast });
    // soonest-expiring absorbs first
    r.shields.sort((a, b) => a.timeLeft - b.timeLeft);
    target.shield = r.shields.reduce((a, s) => a + s.amount, 0);
    this.emit({type:'shieldChange',phase:'gain',targetId:target.id,pos:{...target.pos},amount,abilityId,srcId,layerId:id});
  }

  addThreat(hostile: Entity, srcId: number, amount: number): void {
    if (hostile.team !== 'hostile' || !(amount > 0) || !Number.isFinite(amount)) return;
    hostile.threat[srcId] = (hostile.threat[srcId] ?? 0) + amount;
  }

  private liftThreatToTop(hostile: Entity, srcId: number): void {
    let top = 0;
    for (const k in hostile.threat) top = Math.max(top, hostile.threat[k]);
    const mine = hostile.threat[srcId] ?? 0;
    if (mine <= top) hostile.threat[srcId] = top + Math.max(1, top * 0.1);
  }

  topThreat(hostile: Entity): Entity | null {
    for (const s of hostile.statuses) {
      if (s.srcId === null || !getStatus(s.id).taunt) continue;
      const t = this.byId.get(s.srcId);
      if (t && t.alive && !t.custom.nonHittable && t.team !== hostile.team) return t;
    }
    let best: Entity | null = null;
    let bestT = -Infinity;
    for (const key in hostile.threat) {
      const e = this.byId.get(Number(key));
      if (!e || !e.alive || e.custom.nonHittable || e.team === hostile.team) continue;
      const t = hostile.threat[key];
      if (t > bestT || (t === bestT && best !== null && e.id < best.id)) {
        best = e;
        bestT = t;
      }
    }
    return best;
  }

  alertPack(hostile: Entity, targetId: number): void {
    const members = hostile.packId === null
      ? [hostile]
      : this.entities.filter((e) => e.alive && e.team === hostile.team && e.packId === hostile.packId);
    if (this.gatheringEnabled && engaged(this).length+members.filter(m=>!m.inCombat).length>BODY_CAP) return;
    if (!members.includes(hostile) && hostile.alive) members.unshift(hostile);
    for (const m of members) {
      if (m.inCombat) continue;
      m.inCombat = true;
      if ((m.threat[targetId] ?? 0) < 1) m.threat[targetId] = 1;
      this.emit({ type: 'aggro', id: m.id, targetId });
    }
  }

  startFixation(holder:Entity,target:Entity,abilityId:string,duration:number):void {
    this.endFixation(holder);
    const link=holder.fixation={targetId:target.id,until:this.time+duration,abilityId,castId:this.currentCast?.id};
    this.emit({type:'fixation',phase:'start',id:holder.id,targetId:target.id,pos:{...target.pos},abilityId});
    this.schedule(duration,()=>{if(holder.fixation===link)this.endFixation(holder);});
  }

  private endFixation(holder:Entity):void {
    const link=holder.fixation;
    if(!link)return;
    holder.fixation=null;
    this.emit({type:'fixation',phase:'end',id:holder.id,targetId:link.targetId,
      pos:{...(this.byId.get(link.targetId)?.pos??holder.pos)},abilityId:link.abilityId,castId:link.castId});
  }

  private clearFixationsFor(unit:Entity):void {
    this.endFixation(unit);
    if(unit.team==='party')for(const e of this.entities)if(e.fixation?.targetId===unit.id)this.endFixation(e);
  }

  resetHostile(hostile: Entity, healToFull = false): void {
    clearFlow(hostile);
    this.endFixation(hostile);
    if(hostile.summonWarnings)hostile.summonWarnings=[];
    if (hostile.traits?.length) {
      hostile.custom.generation = Number(hostile.custom.generation ?? 0)+1;
      for (const h of this.hostiles()) if (h.tags.includes('summoner:'+hostile.id)) this.despawn(h.id);
      delete hostile.custom.called; delete hostile.custom.phaseAt; delete hostile.custom.wakingUntil;
    }
    hostile.threat = {};
    hostile.inCombat = false;
    hostile.targetId = null;
    this.endAction(hostile);
    this.clearStatuses(hostile, true);
    if(hostile.stance==='dormant')this.applyStatus(hostile,'st.e.dormant');
    const r = this.rt(hostile);
    r.shields = [];
    hostile.shield = 0;
    r.knock.x = r.knock.z = 0;
    r.requests.length = 0;
    r.dash = null;
    hostile.stagger = 0;
    hostile.comboNext = null;
    hostile.comboTimer = 0;
    this.deriveFlags(hostile);
    if (healToFull && hostile.alive) hostile.hp = hostile.stats.maxHp;
  }

  /** ends the current action without the interrupt rules (death, reset, forced cancels) */
  endAction(e: Entity): void {
    cancelWarnings(this,e);
    const a = e.action;
    if (!a) return;
    const runtime = this.rt(e);
    runtime.playback?.stop();
    if(e.action!==a)return;
    runtime.playback = undefined;
    this.endCircuit(e);
    e.action = null;
    this.emit({ type: 'abilityEnd', id: e.id, abilityId: a.abilityId, castId: a.castId });
  }
  /** Local observers only: diagnostics never enter the replay queue or the wire. */
  montageDiagnostic(e: Entity, reason: string) {
    const ev: SimEvent = { type: 'montageDiagnostic', id: e.id, abilityId: e.action?.abilityId ?? '', reason };
    for (const listener of this.listeners) listener(ev);
  }
  endCircuit(e:Entity):void {
    const r=this.rt(e);if(!r.circuit)return;const origin=r.circuit.origin;r.circuit=undefined;
    const p=this.nearestWalkable(origin,e.radius);e.pos.x=p.x;e.pos.z=p.z;this.deriveFlags(e);
  }

  interrupt(e: Entity, opts: { lockout?: number; byId?: number | null; force?: boolean } = {}): boolean {
    const phased = this.hasStatus(e,'st.phased') && this.removeStatus(e,'st.phased');
    const a = e.action;
    if (!a) return phased;
    if (a.phase === 'recovery') {
      if (opts.force) this.endAction(e);
      return false;
    }
    const st = e.abilities.find((s) => s.def.id === a.abilityId);
    if (!opts.force && (!kickWindow(e, st?.def) || this.rt(e).playback?.interruptible() === false)) return false;
    const lockout = opts.lockout ?? (opts.force ? 0 : INTERRUPT_LOCKOUT);
    if (st && lockout > 0) st.lockout = Math.max(st.lockout, lockout);
    clearFlow(e);
    this.emit({ type: 'interrupted', id: e.id, abilityId: a.abilityId, byId: opts.byId ?? null, castId: a.castId });
    this.rt(e).playback?.logic?.send('interrupted',undefined,opts.byId??undefined);
    this.endAction(e);
    return true;
  }

  kill(e: Entity, killerId: number | null = null): void {
    clearFlow(e);
    if (!e.alive) return;
    this.clearFixationsFor(e);
    this.gear.killed(e);e.alive = false;
    if(e.summonWarnings)e.summonWarnings=[];
    for(const s of e.statuses.slice()){
      const effects=getStatus(s.id).onHolderDeath,applier=s.srcId===null?undefined:this.byId.get(s.srcId);
      if(effects && applier?.alive){this.removeStatus(e,s.id);this.applyEffects(applier,effects,{origin:{...e.pos},target:e,abilityId:s.id});}
    }
    e.hp = 0;
    e.deathTime = this.time;
    if(this.gatheringEnabled)gatheringDeath(this,e);
    this.endAction(e);
    const r = this.rt(e);
    r.dash = null;
    r.knock.x = r.knock.z = 0;
    r.moveVel.x = r.moveVel.z = 0;
    r.requests.length = 0;
    r.shields = [];
    e.shield = 0;
    e.stagger = 0;
    e.comboNext = null;
    e.comboTimer = 0;
    e.intent.move.x = e.intent.move.z = 0;
    e.intent.use.length = 0;
    e.intent.interact=false;e.intent.jump=false;e.air=0;this.rt(e).jumpCooldown=this.rt(e).jumpBuffer=0;
    e.vel.x = e.vel.z = 0;
    this.clearStatuses(e, true);
    e.stunned = e.rooted = e.silenced = e.invulnerable = e.dashing = false;
    if (e.team === 'party' && e.kind!=='enemy') {
      e.downed = true;
      e.meters.deaths++;
    } else {
      r.despawnAt = this.time + CORPSE_TIME;
    }
    const killer = killerId !== null ? this.byId.get(killerId) : undefined;
    if (killer && killer !== e) killer.meters.kills++;
    this.emit({ type: 'death', id: e.id, killerId, pos: { x: e.pos.x, z: e.pos.z }, team: e.team, tier: e.tier });
  }

  revive(e: Entity, hpPct: number, pos?: Vec2, byId: number | null = null): void {
    if (e.alive) return;
    if (pos) {
      const p = this.grid.nearestWalkable(pos, e.radius);
      Object.assign(e.pos,p);
    }
    e.alive = true;
    e.downed = false;
    e.deathTime = null;
    this.rt(e).despawnAt = null;
    this.recomputeStats(e);
    e.hp = Math.max(1, Math.min(e.stats.maxHp, e.stats.maxHp * clamp(finiteOr(hpPct, 0), 0, 1)));
    this.deriveFlags(e);
    this.emit({ type: 'revive', id: e.id, byId });
  }

  teleport(e: Entity, pos: Vec2, yaw?: number): void {
    const p = this.grid.nearestWalkable(pos, e.radius);
    Object.assign(e.pos,p);
    if (yaw !== undefined && Number.isFinite(yaw)) e.yaw = yaw;
    const r = this.rt(e);
    r.dash = null;
    r.knock.x = r.knock.z = 0;
    r.moveVel.x = r.moveVel.z = 0;
    r.prev.x = p.x;
    r.prev.z = p.z;
    e.vel.x = e.vel.z = 0;
    this.deriveFlags(e);
  }

  // ───────────── abilities / effects / hazards ─────────────

  canUse(e: Entity, abilityId: string): UseCheck {
    return checkUse(this, e, currentAsset('skill',abilityId), undefined).check;
  }
  tryUseAbility(e: Entity, abilityId: string, aim?: AimInput): boolean {
    return startAbility(this, e, currentAsset('skill',abilityId), aim);
  }
  applyEffects(caster: Entity, effects: EffectDef[], ctx: Partial<EffectCtx> = {}): void {
    const origin = ctx.origin ?? { x: caster.pos.x, z: caster.pos.z };
    const target = ctx.target !== undefined ? ctx.target : caster.targetId !== null ? this.byId.get(caster.targetId) ?? null : null;
    const full: EffectCtx = {
      caster,
      origin,
      yaw: ctx.yaw ?? caster.yaw,
      aimPoint: ctx.aimPoint ?? caster.intent.aimPoint ?? { x: origin.x, z: origin.z },
      target,
      amountMult: ctx.amountMult ?? 1, boundBite: ctx.boundBite, capturedStacks:ctx.capturedStacks,
    };
    if (ctx.abilityId !== undefined) full.abilityId = ctx.abilityId;
    if (ctx.statusId !== undefined) full.statusId = ctx.statusId;
    runEffects(this, effects, full, this.newSerial());
  }
  spawnZone(spec: ZoneSpec): Zone {
    return createZone(this, spec, null, this.currentSerial);
  }
  spawnProjectile(spec: ProjectileSpec): Projectile {
    return createProjectile(this, spec, null, this.currentSerial);
  }
  answerEmptyLeash(owner: Entity, ctx: Partial<EffectCtx>, ifEmpty=EMBERLING): void {
    if (!this.zones.some(z=>z.ownerId===owner.id && (z.def.bound?.hold==='heel' || z.def.bound?.hold==='latch'))) {
      this.applyEffects(owner,[ifEmpty],ctx);
    }
  }
  commandLeash(owner: Entity, prey: Entity, ctx: Partial<EffectCtx> = {}, ifEmpty=EMBERLING): void {
    if (prey.team === owner.team) return;
    this.answerEmptyLeash(owner,ctx,ifEmpty);
    commandLeash(this,owner,prey);
  }
  removeZone(id: number): boolean {
    return removeZone(this, id);
  }

  // ───────────── step ─────────────

  step(dt: number): void {
    if (!(dt > 0) || !Number.isFinite(dt)) return;
    resetChainIfQuiet(this);
    this.runScheduled();

    const n = this.entities.length;
    for (let i = 0; i < n && i < this.entities.length; i++) {
      const e = this.entities[i];
      if (e.alive && e.brain) e.brain.update(e, this, dt);
    }
    for (const e of this.entities) if (e.alive) this.deriveFlags(e);
    for(const e of this.entities)if(e.team==='party' && e.alive){
      const r=this.rt(e),j=TUNING.player.jump;
      if(e.intent.move.x||e.intent.move.z)for(const s of e.statuses.slice())if(getStatus(s.id).endOnMove)this.removeStatus(e,s.id);
      if(e.intent.jump)r.jumpBuffer=j.buffer;
      e.intent.jump=false;
      if (r.jumpBuffer > 1e-9 && !e.air && r.jumpCooldown <= 1e-9 && !e.stunned && !e.dashing && (!e.action || e.action.phase === 'recovery')) {
        const blocked = e.rooted && e.statuses.some(s => {
          const def = getStatus(s.id);
          return def.root && !def.endOnJump;
        });
        if (!blocked) {
          e.air = j.airtime;this.gear.signal(e,{kind:'onJump'});
          r.jumpBuffer = 0;
          r.jumpCooldown = j.airtime + j.cooldown;
          for (const s of e.statuses.slice()) if (getStatus(s.id).endOnJump) this.removeStatus(e, s.id);
        }
      }
      r.jumpBuffer=Math.max(0,r.jumpBuffer-dt);r.jumpCooldown=Math.max(0,r.jumpCooldown-dt);
    }
    for (const e of this.entities.slice()) if (e.alive) processRequests(this, e, dt);
    advanceActions(this, dt);
    this.moveEntities(dt);
    this.syncAuras();
    updateProjectiles(this, dt);
    updateZones(this, dt);
    for (const e of this.entities.slice()) if (e.alive) this.updateStatuses(e, dt);
    for (const e of this.entities) if (e.alive) this.recover(e, dt);
    this.gear.tick(dt);this.cleanup();
    this.deliverBrainEvents();
    for(const e of this.entities)if(e.air)e.air=e.air-dt>1e-9?e.air-dt:0;

    this.time += dt;
    this.tick++;
  }

  private runScheduled(): void {
    if (this.scheduled.length === 0) return;
    const due = this.scheduled.filter((s) => s.at <= this.time + 1e-9);
    if (due.length === 0) return;
    this.scheduled = this.scheduled.filter((s) => s.at > this.time + 1e-9);
    due.sort((a, b) => a.at - b.at || a.seq - b.seq);
    for (const s of due) this.withCast(s.cast, s.fn, s.pulse);
  }

  private recover(e: Entity, dt: number): void {
    const r = this.rt(e);
    const poise = e.stats.poise;
    if (e.stagger > 0) e.stagger = Math.max(0, e.stagger - STAGGER_DECAY * poise * dt);
    if (r.staggerImmune > 0) r.staggerImmune = Math.max(0, r.staggerImmune - dt);
    if(e.stats.knit&&Math.floor(this.time/5)!==Math.floor((this.time-dt)/5)&&this.hostiles().some(h=>h.inCombat&&h.alive))this.healInternal(e,e,e.stats.maxHp*e.stats.knit,{raw:true,canCrit:false});
    if (e.stats.resourceRegen !== 0) e.resource = clamp(e.resource + e.stats.resourceRegen * dt, 0, Math.max(0, e.stats.maxResource));
    if (r.shields.length) {
      for (const s of r.shields) s.timeLeft -= dt;
      if (r.shields.some((s) => s.timeLeft <= 1e-9)) {
        const ended=r.shields.filter(s=>s.timeLeft<=1e-9);
        r.shields = r.shields.filter((s) => s.timeLeft > 1e-9);
        for(const sh of ended)this.withCast(sh.cast, () => this.shieldEnded(e,sh,'expire'));
      }
      e.shield = r.shields.reduce((a, s) => a + s.amount, 0);
    }
    tickAbilityTimers(e, dt);
  }

  private cleanup(): void {
    for (const e of this.entities.slice()) {
      if (e.alive) {
        if (e.targetId !== null) {
          const t = this.byId.get(e.targetId);
          if (!t || (!t.alive && !t.downed)) e.targetId = null;
        }
        if (!Number.isFinite(e.pos.x) || !Number.isFinite(e.pos.z)) {
          const p = this.grid.nearestWalkable(e.homePos, e.radius);
          Object.assign(e.pos,p);
        }
        continue;
      }
      const r = this.runtimes.get(e.id);
      if (e.kind === 'enemy' && r && r.despawnAt !== null && this.time + 1e-9 >= r.despawnAt) this.despawn(e.id);
    }
  }

  private deliverBrainEvents(): void {
    const events = this.tickEvents;
    this.tickEvents = [];
    if (events.length === 0) return;
    for (const e of this.entities.slice()) {
      const b = e.brain;
      if (!b || !b.onEvent || !e.alive) continue;
      for (const ev of events) b.onEvent(e, ev, this);
    }
  }

  // ───────────── movement ─────────────

  private moveEntities(dt: number): void {
    const accel = TUNING.player.accel;
    const knockDecay = Math.exp(-KNOCK_DECAY * dt);
    for (const e of this.entities) {
      const r = this.rt(e);
      r.prev.x = e.pos.x;
      r.prev.z = e.pos.z;
      if (!e.alive) continue;
      if (r.dash) {
        this.advanceDash(e, r, dt);
        continue;
      }
      const party = e.team === 'party';
      let mult = 1;
      const a = e.action;
      if (a) {
        mult = r.playback?.movement() ?? (party ? (a.phase === 'recovery' ? .6 : 1) : 0);
      }
      if (e.stunned || e.rooted) mult = 0;
      let mx = finiteOr(e.intent.move.x, 0);
      let mz = finiteOr(e.intent.move.z, 0);
      const ml = Math.hypot(mx, mz);
      if (ml > 1) {
        mx /= ml;
        mz /= ml;
      }
      const outside=powerFactor(e,'long-legs')&&!this.hostiles().some(h=>h.inCombat&&h.alive)?1+.15*powerFactor(e,'long-legs'):1;
      const speed = outside * Number(e.custom.beatSlow??1) * (e.custom.beatCarry ? .8 : 1) * e.stats.moveSpeed * (e.stats.stride&&this.hostiles().some(h=>h.inCombat&&h.alive)?1+e.stats.stride:1) * (1 - r.slow) * mult;
      const tx = mx * speed;
      const tz = mz * speed;
      if (party && accel > 0) {
        const dvx = tx - r.moveVel.x;
        const dvz = tz - r.moveVel.z;
        const dv = Math.hypot(dvx, dvz);
        const maxDv = accel * dt;
        if (dv <= maxDv) {
          r.moveVel.x = tx;
          r.moveVel.z = tz;
        } else {
          r.moveVel.x += (dvx / dv) * maxDv;
          r.moveVel.z += (dvz / dv) * maxDv;
        }
      } else {
        r.moveVel.x = tx;
        r.moveVel.z = tz;
      }
      if (e.knockbackImmune) r.knock.x = r.knock.z = 0;
      const dx = (r.moveVel.x + r.knock.x) * dt;
      const dz = (r.moveVel.z + r.knock.z) * dt;
      if (!this.grid.isWalkable(e.pos, e.radius)) {
        const p = this.grid.nearestWalkable(e.pos, e.radius);
        Object.assign(e.pos,p);
      }
      const hit = this.grid.moveCircle(e.pos, dx, dz, e.radius,dt);
      if (hit.blockedX) {
        r.knock.x = 0;
        r.moveVel.x = 0;
      }
      if (hit.blockedZ) {
        r.knock.z = 0;
        r.moveVel.z = 0;
      }
      r.knock.x *= knockDecay;
      r.knock.z *= knockDecay;
      if (Math.abs(r.knock.x) + Math.abs(r.knock.z) < 0.01) r.knock.x = r.knock.z = 0;
      this.updateFacing(e, mx, mz, ml, dt);
    }
    this.separate();
    for (const e of this.entities) {
      const r = this.rt(e);
      e.vel.x = (e.pos.x - r.prev.x) / dt;
      e.vel.z = (e.pos.z - r.prev.z) / dt;
    }
  }

  private updateFacing(e: Entity, mx: number, mz: number, ml: number, dt: number): void {
    if (e.action) {
      e.yaw = e.action.yaw;
      return;
    }
    if (e.stunned) return;
    const moving = ml > 0.05;
    if (e.team === 'party') {
      const facing = e.intent.facingYaw;
      if (facing !== undefined || moving)
        e.yaw = turnToward(e.yaw, facing ?? yawOf({ x: mx, z: mz }), TUNING.player.turnRate * dt);
      return;
    }
    const goal = e.inCombat || !moving ? finiteOr(e.intent.aimYaw, e.yaw) : yawOf({ x: mx, z: mz });
    e.yaw = turnToward(e.yaw, goal, HOSTILE_TURN_RATE * dt);
  }

  startDash(e: Entity, to: Vec2, duration: number, iframes: boolean, onArrive: EffectDef[] | undefined, ctx: EffectCtx, serial: number, arcHeight?:number): void {
    const r = this.rt(e);
    const from = { x: e.pos.x, z: e.pos.z };
    this.emit({ type: 'dash', id: e.id, from, to: { x: to.x, z: to.z }, duration,...(arcHeight?{arcHeight}:{}) });
    r.knock.x = r.knock.z = 0;
    r.moveVel.x = r.moveVel.z = 0;
    r.dash = { from, to: { x: to.x, z: to.z }, t: 0, duration: Math.max(0, duration), iframes, onArrive, ctx, serial, cast: this.currentCast, pulse:this.currentPulse };
    this.deriveFlags(e);
    if (duration <= 0) this.finishDash(e, r);
  }

  private advanceDash(e: Entity, r: EntityRuntime, dt: number): void {
    const d = r.dash;
    if (!d) return;
    d.t += dt;
    const f = d.duration > 0 ? Math.min(1, d.t / d.duration) : 1;
    const gx = d.from.x + (d.to.x - d.from.x) * f;
    const gz = d.from.z + (d.to.z - d.from.z) * f;
    this.grid.moveCircle(e.pos, gx - e.pos.x, gz - e.pos.z, e.radius);
    if (f >= 1) this.finishDash(e, r);
  }

  private finishDash(e: Entity, r: EntityRuntime): void {
    const d = r.dash;
    if (!d) return;
    if (d.duration <= 0) this.grid.moveCircle(e.pos, d.to.x - e.pos.x, d.to.z - e.pos.z, e.radius);
    r.dash = null;
    this.deriveFlags(e);
    if (d.onArrive && d.onArrive.length && e.alive) {
      const ctx: EffectCtx = { ...d.ctx, origin: { x: e.pos.x, z: e.pos.z } };
      this.withCast(d.cast, () => runEffects(this, d.onArrive!, ctx, d.serial),d.pulse);
    }
  }

  /** soft circle separation: hostiles push each other and the party; party members only nudge one another */
  private separate(): void {
    const list = this.entities;
    const n = list.length;
    for (let i = 0; i < n; i++) {
      const a = list[i];
      if (!a.alive || a.dashing) continue;
      for (let j = i + 1; j < n; j++) {
        const b = list[j];
        if (!b.alive || b.dashing) continue;
        let dx = b.pos.x - a.pos.x;
        let dz = b.pos.z - a.pos.z;
        const minD = a.radius + b.radius;
        const d2 = dx * dx + dz * dz;
        if (d2 >= minD * minD) continue;
        let d = Math.sqrt(d2);
        if (d < 1e-6) {
          // coincident bodies: split along a deterministic id-based direction
          const ang = (a.id * 2.399963 + b.id * 0.7) % (Math.PI * 2);
          dx = Math.sin(ang);
          dz = Math.cos(ang);
          d = 1;
        }
        const overlap = minD - Math.sqrt(d2);
        let wa: number;
        let wb: number;
        let strength = 1;
        if (a.team === b.team) {
          wa = wb = 0.5;
          if (a.team === 'party') strength = PARTY_SEPARATION;
        } else {
          const ma = a.radius * a.radius;
          const mb = b.radius * b.radius;
          wa = mb / (ma + mb);
          wb = ma / (ma + mb);
        }
        if (a.knockbackImmune && !b.knockbackImmune) { wa = 0; wb = 1; }
        else if (b.knockbackImmune && !a.knockbackImmune) { wa = 1; wb = 0; }
        const push = overlap * 0.5 * strength;
        const ux = dx / d;
        const uz = dz / d;
        if (wa > 0) this.grid.moveCircle(a.pos, -ux * push * wa, -uz * push * wa, a.radius);
        if (wb > 0) this.grid.moveCircle(b.pos, ux * push * wb, uz * push * wb, b.radius);
      }
    }
  }
}
import {currentAsset} from '../objects/project';
