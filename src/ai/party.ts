/**
 * Party brains: AI companions and the autoplay driver for the player entity. Same combat competence for a
 * role; companions follow and assist, autoplay leads (objective → pull → clear).
 *
 * Shape (skill ai-behavior-trees-utility-ai: "BT outside, utility inside"):
 *   reactive selector
 *   ├─ busy      winding up / channelling → keep aim; dodge-cancel only if a hit is imminent
 *   ├─ evade     standing in a hostile telegraph or zone → walk out, dodge when walking is too slow
 *   ├─ regroup   companions only: teleport beside the player when > 40 m away or stuck for 5 s
 *   ├─ combat    role logic (tank / dps rotations; healer picks via a utility selector with commitment)
 *   └─ travel    companions follow in formation; autoplay walks to the run objective or explores
 */
import {stationFor} from './stations';
import {tankBearing,wedgesFor} from './wedges';
import {pointInShape} from '../core/math';
import { foreWardTarget, clutchHeld, planGuard, canCleanse, bindThreat } from './planning';
import { getSlate, type Slate, castKey } from './slate';
import { castBeats, liveCast } from '../core/castResponse';
import { alreadyCovered, answerAt, castDanger, incomingStop } from '../sim/castAssist';
import { ownsKick } from './ownership';
import { waymake,leads } from './waymaking';
import { delay } from './slips';
import { pattern } from '../mechanics/library';
import { FORMATION } from '../core/party';
import { getStatus, hasStatusDef } from '../core/registry';
import { vdist } from '../core/math';
import type { AbilityDef, Brain, Entity, IWorld, Role, RunState, Vec2 } from '../core/types';
import { Action, BehaviorTree, Blackboard, type BtNode, Condition, FAILURE, ReactiveSelector, ReactiveSequence, RUNNING, type Status, SUCCESS } from './bt';
import { allEffectsOf, face, findAbility, hpPct, livingEntity, resetIntent, setMove } from './common';
import { collectThreats, findSafeSpot, type Threat, threatAt } from './danger';
import { analyzeKit, fire, isReady, type Kit, type KitAbility } from './kit';
import { getNav, type GridNav } from './nav';
import { consideration, Curves, Hysteresis, UtilityAction, UtilitySelector } from './utility';

type Mode = 'companion' | 'autoplay';

const TELEPORT_DIST = 40;
const STUCK_TELEPORT = 5;
const ENGAGE_RADIUS = 32;
const AUTOPLAY_PULL_RADIUS = 14;
const PERCEIVE_INTERVAL = 0.1;
const HEALER_BAND_MIN = 8;
const HEALER_BAND_MAX = 12;
/** interrupts reaching further than this (m) are ranged: used out to almost full reach, and kept in reach of the casters */
const LONG_INTERRUPT = 12;
/** party danger: members under this share of health count as low */
const SAVE_LOW = 0.45;
const SAVE_LOW_BOSS = 0.6;
/** a boss under this share of health is in its last moments: a save ultimate still on cooldown-free is spent then */
const BURN_PHASE = 0.25;
/** ... once anyone in its reach is below this share of health */
const BURN_HURT = 0.95;
/** the biggest single-target heal goes first once the deficit is this share of what it restores (party / alone) */
const BIG_HEAL_SHARE = 0.9;
const BIG_HEAL_SHARE_ALONE = 0.5;

export class PartyBB extends Blackboard {
  readonly self: Entity;
  readonly world: IWorld;
  readonly nav: GridNav;
  readonly role: Role;
  readonly mode: Mode;
  readonly getRun: () => RunState | null;
  slate?: Slate;
  depth?:number; leadSetting?:'auto'|'follow';
  slipShape:'late'|'long'|'early'|null=null;
  lastGateAt=-Infinity;
  waitPack=-1;waitStarted=0;
  lastFatalEvent='';
  sinceNeed=new Map<number,number>();
  kit: Kit;
  private kitCount: number;

  leader: Entity | null = null;
  engaged: Entity[] = [];
  target: Entity | null = null;
  threats: Threat[] = [];
  danger: Threat | null = null;
  nextPerceive = 0;
  /** where the brain wants to stand this tick (escape spots are biased toward it) */
  desired: Vec2 | null = null;
  safeSpot: Vec2 | null = null;
  safeSpotT = -Infinity;

  // stuck tracking
  stuckRef: Vec2;
  stuckT: number;
  // autoplay exploration
  visitedRooms = new Set<string>();
  goalBlockedUntil = 0;
  lastGoal: Vec2 | null = null;
  goalProgressRef: Vec2;
  goalProgressT: number;
  /** when the autoplay driver arrived at the objective and found nothing to fight (-1 = not waiting) */
  objectiveIdleT = -1;
  /** fetching an idle hostile of the room until this time */
  fetchUntil = 0;

  // healer
  readonly needLatch = new Map<number, Hysteresis>();
  readonly healerSelector: UtilitySelector<PartyBB>;
  healTarget: Entity | null = null;
  clusterPoint: Vec2 | null = null;
  clusterCount = 0;
  wardTarget: Entity | null = null;
  downedInCombat = 0;
  lowAllies = 0;
  /** an interruptible cast worth running toward this tick */
  interruptChase: Entity | null = null;
  /** ranged: the caster this brain is stepping toward to keep its interrupt in reach (hysteresis) */
  reachChase: number | null = null;
  /** progress check while walking out of a hazard that is already hurting */
  escapeRef: Vec2 | null = null;
  escapeT = 0;

  constructor(self: Entity, world: IWorld, role: Role, mode: Mode, getRun: () => RunState | null) {
    super();
    this.self = self;
    this.world = world;
    this.nav = getNav(world);
    this.role = role;
    this.mode = mode;
    this.getRun = getRun;
    this.kit = analyzeKit(self);
    this.kitCount = self.abilities.length;
    this.stuckRef = { x: self.pos.x, z: self.pos.z };
    this.stuckT = world.time;
    this.goalProgressRef = { x: self.pos.x, z: self.pos.z };
    this.goalProgressT = world.time;
    this.healerSelector = buildHealerSelector();
  }

  get now(): number {
    return this.world.time;
  }

  refreshKit(): void {
    if (this.self.abilities.length !== this.kitCount) {
      this.kit = analyzeKit(this.self);
      this.kitCount = this.self.abilities.length;
    }
  }
}

// ───────────── perception ─────────────

function isPrimed(e: Entity): boolean {
  for (const s of e.statuses) if (hasStatusDef(s.id) && getStatus(s.id).primer) return true;
  return false;
}

/** seconds until the last primer on e runs out (0 when none) */
function primerTimeLeft(e: Entity): number {
  let left = 0;
  for (const s of e.statuses) if (hasStatusDef(s.id) && getStatus(s.id).primer) left = Math.max(left, s.timeLeft);
  return left;
}

/** nobody else in the party is standing: solo, or the last one up */
function alone(bb: PartyBB): boolean {
  for (const m of bb.world.party()) if (m.id !== bb.self.id && m.alive && !m.downed) return false;
  return true;
}

/** dodge charges ready right now */
function dodgeCharges(bb: PartyBB): number {
  const d = bb.kit.dodge;
  if (!d || !isReady(bb.world, bb.self, d)) return 0;
  return findAbility(bb.self, d.id)?.charges ?? 0;
}

/**
 * melee damage dealers watch the basic swings wound up at them, but only while a dodge charge is spare
 * (two up, or one when already hurt): one dodge per recharge, never a dodge spam that costs the damage it saves
 */
function watchesSwings(bb: PartyBB): boolean {
  if (bb.role !== 'dps' || bb.kit.ranged || !bb.kit.dodge) return false;
  const charges = dodgeCharges(bb);
  return charges >= 2 || (charges >= 1 && hpPct(bb.self) < 0.5);
}

export function chooseAnchor(self: Entity, party: Entity[], previous: Entity | null): Entity | null {
  const humans = party.filter((e) => e.kind === 'player' && e !== self);
  let best = previous?.alive && humans.includes(previous) ? previous : null;
  for (const e of humans)
    if (e.alive && (!best || vdist(self.pos, e.pos) + (best === previous ? 2 : 0) < vdist(self.pos, best.pos)))
      best = e;
  return best ?? humans[0] ?? null;
}
function perceive(bb: PartyBB): void {
  const { self, world } = bb;
  bb.refreshKit();
  bb.leader = bb.mode === 'autoplay' ? self : chooseAnchor(self, world.party(true), bb.leader);
  if(bb.depth!==undefined){bb.slate=getSlate(world,bb.depth);if(bb.role!=='tank'&&bb.leadSetting!=='follow'&&!world.party(true).some(m=>m.kind==='player'&&m.role==='tank'))bb.leader=world.party().find(m=>m.role==='tank')??bb.leader;}
  collectThreats(world, self, bb.threats, { swingsAtSelf: watchesSwings(bb) });
  bb.danger = threatAt(bb.threats, self.pos, self.radius + 0.3);

  bb.slipShape=null;
  if(bb.slate&&bb.danger){const s=bb.slate,d=bb.danger,src=world.getEntity(d.srcId),f=s.forecast.find(f=>f.source===d.srcId&&f.member===self.id);const sev=f?.severity??'strike';
    const fatal=f?f.fatal:d.damage>=self.hp*.9+self.shield;
    const id=bb.role==='tank'?(sev==='breaker'?'SL-T3':'SL-T2'):bb.role==='healer'?(sev==='breaker'?'SL-H2':'SL-H1'):(sev==='breaker'?'SL-D2':'SL-D1');
    const age=src?.action?.t??1;const key=f?.event??d.event??'zone:'+d.srcId;
    if(age<delay(fatal?'SD-R3':sev==='breaker'?'SD-R2':'SD-R1',bb.depth)&&!fatal)bb.danger=null;
    else if(s.slips.decide(self.id,key,id,bb.now,self.stats.maxHp,fatal,s.trouble,true)==='taken'){
      const pick=s.roll(key+':shape:'+self.id);bb.slipShape=pick<.5?'late':pick<.8?'long':'early';
      if(bb.slipShape==='late'){const spot=escapeSpot(bb);if(spot&&d.timeLeft>.6*vdist(self.pos,spot)/Math.max(1,self.stats.moveSpeed))bb.danger=null;}
    }
  }
  if (bb.now < bb.nextPerceive) return;
  bb.nextPerceive = bb.now + PERCEIVE_INTERVAL;
  const anchor = bb.leader && bb.leader.alive ? bb.leader.pos : self.pos;
  bb.engaged.length = 0;
  for (const h of world.hostiles()) {
    if(h.custom.routing)continue;
    if(bb.mode==='autoplay'&&!h.inCombat&&h.custom.optional&&bb.getRun()?.rooms.some(r=>r.id===h.custom.room&&r.state==='cleared'))continue;
    const dA = vdist(h.pos, anchor);
    const dS = vdist(h.pos, self.pos);
    if (h.inCombat && (dA <= ENGAGE_RADIUS || dS <= ENGAGE_RADIUS * 0.75)) bb.engaged.push(h);
    // the autoplay driver leads: anything hostile close by and visible is fair game
    else if (bb.mode === 'autoplay' && dS <= AUTOPLAY_PULL_RADIUS && world.lineOfSight(self.pos, h.pos)) bb.engaged.push(h);
  }
  bb.target = selectTarget(bb);
  if (bb.target) {
    self.targetId = bb.target.id;
  } else if (bb.role !== 'healer') {
    self.targetId = null;
  }
}

function selectTarget(bb: PartyBB): Entity | null {
  const { self, world, engaged } = bb;
  const focused=engaged.find(e=>e.id===self.custom.objFocus);if(focused)return focused;
  if (engaged.length === 0) return null;
  const cur = bb.target && bb.target.alive && engaged.includes(bb.target) ? bb.target : null;
  if (bb.role === 'tank') {
    // protect: a hostile hitting someone else is the tank's business, healer first
    let loose: Entity | null = null;
    let looseScore = 0;
    for (const h of engaged) {
      const victim = world.topThreat(h);
      if (!victim || victim.id === self.id) continue;
      const w = (victim.role === 'healer' ? 2 : victim.role === 'dps' ? 1.4 : 1) * (h.tier === 'elite' || h.tier === 'miniboss' || h.tier === 'boss' ? 1.5 : 1);
      const score = w / (1 + vdist(h.pos, self.pos) * 0.1);
      if (score > looseScore) {
        looseScore = score;
        loose = h;
      }
    }
    if (loose) return loose;
    if (cur) return cur;
    return bestOf(engaged, self.pos, (h) => (h.tier === 'boss' || h.tier === 'miniboss' ? 3 : h.tier === 'elite' ? 2 : 1));
  }
  const assist = (id: number | null | undefined): Entity | null => {
    const e = livingEntity(world, id);
    return e && e.team !== self.team && engaged.includes(e) ? e : null;
  };
  if (bb.mode === 'companion') {
    const fromLeader = assist(bb.leader?.targetId);
    if (fromLeader) return fromLeader;
  }
  const tank = world.party().find((e) => e.role === 'tank' && e.id !== self.id);
  if (!tank) {
    // nobody holds the adds: quickly killable hostiles hitting us come before a boss or elite
    const quick = self.stats.power * 8;
    let add: Entity | null = null;
    let addD = Infinity;
    for (const h of engaged) {
      if (isBig(h) || h.hp > quick || world.topThreat(h)?.id !== self.id) continue;
      const d = vdist(h.pos, self.pos);
      if (d < addD && d < bb.kit.fightRange + 4) {
        addD = d;
        add = h;
      }
    }
    if (add) return add;
  }
  if (cur) return cur;
  const fromTank = assist(tank?.targetId);
  if (fromTank) return fromTank;
  // casters in an interruptible wind-up and low-health hostiles first, then the closest
  return bestOf(engaged, self.pos, (h) => (h.action && findAbility(h, h.action.abilityId)?.def.interruptible ? 1.6 : 1) * (1.4 - hpPct(h) * 0.4));
}

function bestOf(list: readonly Entity[], from: Vec2, weight: (e: Entity) => number): Entity | null {
  let best: Entity | null = null;
  let bestScore = 0;
  for (const e of list) {
    const s = weight(e) / (1 + vdist(e.pos, from) * 0.15);
    if (s > bestScore) {
      bestScore = s;
      best = e;
    }
  }
  return best;
}

// ───────────── movement ─────────────

function moveTo(bb: PartyBB, goal: Vec2, stopDist: number, speed = 1): boolean {
  if(bb.slate&&bb.role!=='tank'&&!bb.danger){for(const id of bb.slate.wedges){const h=bb.world.getEntity(id);if(!h)continue;const wedges=wedgesFor(h);if(!wedges.some(w=>pointInShape(w,goal,bb.self.radius)))continue;
    const reach=Math.max(2,Math.min(10,vdist(goal,h.pos)));const alt=[2,-2,2.6,-2.6,Math.PI].map(angle=>({x:h.pos.x+reach*Math.sin(h.yaw+angle),z:h.pos.z+reach*Math.cos(h.yaw+angle)})).filter(p=>bb.world.isWalkable(p,bb.self.radius)&&!wedges.some(w=>pointInShape(w,p,bb.self.radius))).sort((a,b)=>vdist(a,goal)-vdist(b,goal))[0];if(alt)goal=alt;}}
  bb.desired = goal;
  const ok = bb.nav.moveToward(bb.self, bb.world, goal, { stopDist, speed });
  return ok;
}

function partyCentroid(bb: PartyBB, excludeSelf: boolean): Vec2 | null {
  let x = 0;
  let z = 0;
  let n = 0;
  for (const m of bb.world.party()) {
    if (excludeSelf && m.id === bb.self.id) continue;
    x += m.pos.x;
    z += m.pos.z;
    n++;
  }
  return n > 0 ? { x: x / n, z: z / n } : null;
}

/** fighting spot for melee roles: tanks turn big hostiles away from the party, melee dps flank */
function meleeSpot(bb: PartyBB, target: Entity, range: number): Vec2 {
  const { self, world } = bb;
  const stand = Math.max(0.8, range * 0.7 + target.radius * 0.5);
  let dx = self.pos.x - target.pos.x;
  let dz = self.pos.z - target.pos.z;
  const big = target.tier === 'elite' || target.tier === 'miniboss' || target.tier === 'boss';
  if (bb.role === 'tank' && (big||bb.slate?.wedges.includes(target.id))) {
    const c = partyCentroid(bb, true);
    if(c&&bb.slate?.wedges.includes(target.id))return tankBearing(world,self,target,c,stand);
    if (c) {
      dx = target.pos.x - c.x;
      dz = target.pos.z - c.z;
    }
  } else if (bb.role === 'dps' && world.topThreat(target)?.id !== self.id) {
    // Three melee damage dealers can flank the same target without aiming for the same point.
    if(bb.slate?.wedges.includes(target.id)){const a=target.yaw+(self.partySeat==='dps2'?-1:1)*Math.PI*2/3;return world.nearestWalkable({x:target.pos.x+Math.sin(a)*stand,z:target.pos.z+Math.cos(a)*stand},self.radius);}
    const flank = target.yaw + (self.partySeat === 'dps2' ? -0.55 : self.partySeat === 'dps3' ? 0.55 : 0);
    dx = -Math.sin(flank) * 0.7 + dx * 0.3;
    dz = -Math.cos(flank) * 0.7 + dz * 0.3;
  }
  const len = Math.hypot(dx, dz);
  if (len < 1e-4) {
    dx = 1;
    dz = 0;
  } else {
    dx /= len;
    dz /= len;
  }
  const p = { x: target.pos.x + dx * stand, z: target.pos.z + dz * stand };
  return world.isWalkable(p, self.radius) ? p : world.nearestWalkable(p, self.radius);
}

/** healer: stay 8-12 m from hostiles, inside heal range of the tank (or leader) with line of sight */
function healerSpot(bb: PartyBB, healRange: number): Vec2 | null {
  const { self, world, engaged } = bb;
  if (engaged.length === 0) return null;
  let hx = 0;
  let hz = 0;
  for (const h of engaged) {
    hx += h.pos.x;
    hz += h.pos.z;
  }
  hx /= engaged.length;
  hz /= engaged.length;
  let nearestD = Infinity;
  for (const h of engaged) nearestD = Math.min(nearestD, vdist(h.pos, self.pos));
  const tank = world.party().find((e) => e.role === 'tank' && e.id !== self.id) ?? bb.leader;
  if(bb.kit.basic && !bb.kit.ranged){const target=(tank?.targetId!=null?world.getEntity(tank.targetId):undefined)??bb.target;
    if(target?.alive && target.team!==self.team)return meleeSpot(bb,target,bb.kit.fightRange);}
  // A lone caster has no tank to hold the target in the open. In the cave keep
  // a clear firing lane on the same gallery instead of retreating around a rock.
  if(alone(bb)&&world.layout.dungeonId.startsWith('gw.goblin_caves')&&bb.target?.tier==='boss'){
    const target=bb.target;
    if(nearestD>=3&&nearestD<=9&&world.lineOfSight(self.pos,target.pos))return null;
    const bearing=Math.atan2(self.pos.x-target.pos.x,self.pos.z-target.pos.z);
    for(const side of [0,1,-1,2,-2,3,-3,4]){
      const yaw=bearing+side*Math.PI/4;
      const point={x:target.pos.x+Math.sin(yaw)*6,z:target.pos.z+Math.cos(yaw)*6,y:target.pos.y};
      if(world.isWalkable(point,self.radius)&&world.lineOfSight(point,target.pos)&&bb.nav.reachable(self.pos,point))return point;
    }
  }
  const tankOk = !tank || tank.id === self.id || (vdist(tank.pos, self.pos) < healRange - 3 && world.lineOfSight(self.pos, tank.pos));
  // hysteresis: only reposition when outside the band or the tank is out of reach
  if (nearestD >= HEALER_BAND_MIN - 1 && nearestD <= HEALER_BAND_MAX + 2 && tankOk) return null;
  let dx = self.pos.x - hx;
  let dz = self.pos.z - hz;
  let len = Math.hypot(dx, dz);
  if (len < 1e-3) {
    dx = 1;
    dz = 0;
    len = 1;
  }
  const want = (HEALER_BAND_MIN + HEALER_BAND_MAX) / 2;
  let p = { x: hx + (dx / len) * want, z: hz + (dz / len) * want };
  if (tank && tank.id !== self.id && vdist(p, tank.pos) > healRange - 4) {
    const t = (healRange - 4) / Math.max(1e-3, vdist(p, tank.pos));
    p = { x: tank.pos.x + (p.x - tank.pos.x) * t, z: tank.pos.z + (p.z - tank.pos.z) * t };
  }
  return world.isWalkable(p, self.radius) ? p : world.nearestWalkable(p, self.radius);
}

// ───────────── combat actions ─────────────

function reaches(self: Entity, target: Entity, k: KitAbility, margin = 0.9): boolean {
  return vdist(self.pos, target.pos) - target.radius <= k.reach * margin;
}

function aimAt(bb: PartyBB, k: KitAbility, target: Entity): boolean {
  const { self, world } = bb;
  const yaw = Math.atan2(target.pos.x - self.pos.x, target.pos.z - self.pos.z);
  return fire(world, self, k, { yaw: Number.isFinite(yaw) ? yaw : self.yaw, point: { x: target.pos.x, z: target.pos.z }, targetId: target.id });
}

/**
 * Interrupt any interruptible hostile wind-up / channel in reach (claims it so allies do not double up).
 * A cast that is out of reach while an interrupt is ready is remembered in bb.interruptChase.
 */
function tryInterrupt(bb: PartyBB, only?: Entity): boolean {
  const { self, world, kit } = bb;
  bb.interruptChase = null;
  if(self.custom.beatChain && world.party().some(p=>p.kind==='player'&&p.abilities.some(a=>a.def.tags?.includes('interrupt')&&a.cooldownLeft<=0))&&Number(self.custom.chainUntil??0)<world.time)return false;
  if (kit.interrupts.length === 0) return false;
  const fatal = (id: number) => !!bb.slate?.forecast.some(f => f.source === id && f.fatal);
  const casts = (only ? [only] : bb.engaged).flatMap(h => {
    const def = liveCast(h);
    if (!def?.interruptible || (h.action!.phase === 'windup' && h.action!.t < (fatal(h.id) ? .12 : .2))) return [];
    return [{ h, def, fatal: fatal(h.id), danger: castDanger(def), next: castBeats(h, def).next }];
  });
  casts.sort((a,b) => Number(b.fatal)-Number(a.fatal) || b.danger-a.danger || a.next-b.next || a.h.id-b.h.id);
  for (const {h, def, next} of casts) {
    if (!ownsKick(bb, h, def)) continue;
    const incoming = incomingStop(world, h);
    for (const k of kit.interrupts) {
      if (k.ult || !isReady(world, self, k)) continue;
      const answer = answerAt(world, self, k.def, h);
      if (answer?.rank === 3 && !alreadyCovered(incoming, answer) && aimAt(bb, k, h)) return true;
      if (!answer && !reaches(self, h, k, 1)) {
        const walk = (vdist(self.pos, h.pos) - h.radius - k.reach * .9) / Math.max(1, self.stats.moveSpeed);
        if (walk < next - .25 && !bb.interruptChase) bb.interruptChase = h;
      }
    }
  }
  return false;
}

/** a tank's defensive on a cooldown this short is meant to be rolled through a fight, not held for the last stand */
const ROLLING_DEFENSIVE_CD = 20;
/** a hostile hit this big (share of max health, before mitigation) is braced for, this many seconds before it lands */
const BRACE_HIT = 0.1;
const BRACE_LEAD = 0.6;

/** raise a rolling defensive (instant ones only: bracing must not cost the step out of the hit) */
function tryBrace(bb: PartyBB): boolean {
  const { self, world, kit } = bb;
  for (const k of kit.defensives) {
    if (k.ult || (k.def.cooldown || 0) > ROLLING_DEFENSIVE_CD || k.def.castTime > 0) continue;
    if (isReady(world, self, k) && fire(world, self, k, { yaw: self.intent.aimYaw, targetId: self.id })) return true;
  }
  return false;
}

function tryDefensive(bb: PartyBB): boolean {
  const { self, world, kit } = bb;
  if(bb.slate&&bb.danger)return false;
  const hp = hpPct(self);
  for (const k of kit.defensives) {
    const threshold = bb.role === 'tank' ? ((k.def.cooldown || 0) <= ROLLING_DEFENSIVE_CD ? 0.7 : 0.5) : 0.35;
    if (hp > threshold || clutchHeld(bb,k)) continue;
    if (isReady(world, self, k) && fire(world, self, k, { yaw: self.intent.aimYaw, targetId: self.id })) return true;
  }
  return false;
}

function tryTaunt(bb: PartyBB, target: Entity): boolean {
  const { self, world, kit } = bb;
  const victim = world.topThreat(target);
  if (!victim || victim.id === self.id) return false;
  for (const k of kit.taunts) {
    if(k.ult)continue;
    if (!isReady(world, self, k)) continue;
    const r = k.tauntRadius > 0 ? k.tauntRadius : k.reach;
    if (vdist(self.pos, target.pos) - target.radius > r * 0.9) continue;
    if (aimAt(bb, k, target)) return true;
  }
  return false;
}

const isBig = (e: Entity): boolean => e.tier === 'elite' || e.tier === 'miniboss' || e.tier === 'boss';

function countNear(list: readonly Entity[], p: Vec2, r: number): number {
  let n = 0;
  for (const e of list) if (vdist(e.pos, p) <= r + e.radius) n++;
  return n;
}

/** an ultimate that saves the party (raises the fallen, heals or shields allies, or is tagged defensive) */
function isSaveUlt(k: KitAbility): boolean {
  return k.revive || k.shieldAlly || k.healAoe || k.healGround || k.defensive;
}

/** reach of a party-save ultimate around its caster (its widest ally-affecting shape, else its range) */
function saveReach(k: KitAbility): number {
  return Math.max(k.area, k.def.range, 4);
}

/**
 * The party is in trouble: an ally is down (only counts for an ultimate that raises), or several members (one when
 * alone) are low, inside the ultimate's reach. Against a boss "low" starts earlier: its blows come in waves.
 */
function partyDanger(bb: PartyBB, k: KitAbility): boolean {
  const { self, world } = bb;
  if (bb.engaged.length === 0) return false;
  const lowAt = bb.engaged.some((h) => h.tier === 'boss') ? SAVE_LOW_BOSS : SAVE_LOW;
  const r = saveReach(k);
  let low = 0;
  let members = 0;
  let hurt = false;
  for (const m of world.party(true)) {
    if (vdist(m.pos, self.pos) > r) continue;
    if (m.downed || !m.alive) {
      if (k.revive && m.id !== self.id) return true;
      continue;
    }
    members++;
    if (hpPct(m) < lowAt) low++;
    if (hpPct(m) < BURN_HURT) hurt = true;
  }
  if (low >= Math.min(2, Math.max(1, members))) return true;
  // use it or lose it: a boss fight's last moments are worth the ultimate once anyone in reach is hurt
  if (hurt && bb.engaged.some((h) => h.tier === 'boss' && hpPct(h) < BURN_PHASE)) return true;
  return false;
}

/** fire a party-save ultimate when the party is in danger (any role; healers call this before their utility pick) */
function trySaveUltimate(bb: PartyBB): boolean {
  const { self, world, kit } = bb;
  const ult = kit.ult;
  if (!ult || clutchHeld(bb,ult) || !isSaveUlt(ult) || !isReady(world, self, ult) || !partyDanger(bb, ult)) return false;
  const t = bb.target ?? self;
  return aimAt(bb, ult, t);
}

function tryUltimate(bb: PartyBB, target: Entity): boolean {
  const { self, world, kit } = bb;
  const ult = kit.ult;
  if (!ult || clutchHeld(bb,ult) || !isReady(world, self, ult)) return false;
  if (isSaveUlt(ult)) {
    if (trySaveUltimate(bb)) return true;
    // a raise is only ever spent to save the party; a shield / taunt rampart may still open a big fight
    if (ult.revive) return false;
  }
  if (!reaches(self, target, ult, 0.85)) return false;
  // a detonating ultimate waits for its primer while one is ready to be laid
  if (ult.detonator && !isPrimed(target) && bb.kit.primers.some((p) => isReady(world, self, p) && reaches(self, target, p))) return false;
  const crowd = countNear(bb.engaged, target.pos, 4);
  if ((isBig(target) && hpPct(target) > 0.3) || crowd >= 4) return aimAt(bb, ult, target);
  return false;
}

/**
 * Ranged fighters with a ready long-range interrupt: the engaged hostile owning an interruptible ability that stands
 * beyond the interrupt's comfortable reach (or out of sight), nearest first. Hysteresis: once inside 0.9 of the reach
 * nothing is reported until the caster is beyond 0.95 again.
 */
function castersOutOfReach(bb: PartyBB): { h: Entity; k: KitAbility } | null {
  const { self, world, kit } = bb;
  // off cooldown is enough: a caster chaining its own casts is nearly always 'busy', and the walk takes longer than a cast
  const k = kit.interrupts.find((i) => {
    const st = !i.ult && i.reach > LONG_INTERRUPT ? findAbility(self, i.id) : null;
    return !!st && st.charges > 0 && st.lockout <= 0;
  });
  if (!k) return null;
  let best: Entity | null = null;
  let bestD = Infinity;
  for (const h of bb.engaged) {
    if (!h.abilities.some((st) => st.def.interruptible)) continue;
    const d = vdist(self.pos, h.pos) - h.radius;
    const out = d > k.reach * (bb.reachChase === h.id ? 0.9 : 0.95) || !world.lineOfSight(self.pos, h.pos);
    if (out && d < bestD) {
      bestD = d;
      best = h;
    }
  }
  bb.reachChase = best ? best.id : null;
  return best ? { h: best, k } : null;
}

/** true when some engaged hostile owns an interruptible ability: interrupts are then saved for it */
function castersAround(bb: PartyBB): boolean {
  for (const h of bb.engaged) for (const st of h.abilities) if (st.def.interruptible) return true;
  return false;
}

const interruptIds = new Map<string, boolean>();
function hasInterruptEffect(def: AbilityDef): boolean {
  let v = interruptIds.get(def.id);
  if (v === undefined) {
    v = false;
    allEffectsOf(def, (e) => {
      if (e.type === 'interrupt') v = true;
    });
    interruptIds.set(def.id, v);
  }
  return v;
}

/** the basic chain lays a primer somewhere along it */
function basicPrimes(bb: PartyBB): boolean {
  let def = bb.kit.basic?.def;
  for (let i = 0; def && i < 6; i++) {
    let found = false;
    allEffectsOf(def, (e) => {
      if (e.type === 'status' && hasStatusDef(e.status) && getStatus(e.status).primer) found = true;
    });
    if (found) return true;
    def = def.comboNext ? findAbility(bb.self, def.comboNext)?.def : undefined;
  }
  return false;
}

/** another standing party member has an interrupt ready (then this brain need not hold its own) */
function otherInterruptReady(bb: PartyBB): boolean {
  for (const m of bb.world.party()) {
    if (m.id === bb.self.id || !m.alive || m.downed) continue;
    for (const st of m.abilities) if (hasInterruptEffect(st.def) && bb.world.canUse(m, st.def.id) === 'ok') return true;
  }
  return false;
}

/** some engaged hostile is hitting another party member: a tank's ranged taunt is kept for it */
function somethingLoose(bb: PartyBB): boolean {
  for (const h of bb.engaged) {
    const v = bb.world.topThreat(h);
    if (v && v.id !== bb.self.id && v.team === bb.self.team) return true;
  }
  return false;
}

/** seconds before a primer lapses within which a held pick-up taunt may detonate it instead */
const PRIMER_LAPSE = 2;

/**
 * May this detonator be spent on the primed target now?
 *  - a gap closer that lands on its target is spent in melee too (it does not throw the caster out of the fight)
 *  - a single-target taunt is a tank's pick-up tool: with the party standing it detonates only when nothing needs
 *    picking up and the primer is about to lapse unused
 */
function detonatorFree(bb: PartyBB, k: KitAbility, target: Entity): boolean {
  if (k.mobility) {
    if (!k.dashToTarget) return false;
    if (vdist(bb.self.pos, target.pos) - target.radius > k.dashDistance + 0.5) return false;
  }
  if (k.taunt && k.tauntRadius === 0 && !alone(bb)) {
    if (somethingLoose(bb) || primerTimeLeft(target) > PRIMER_LAPSE) return false;
    if (bb.kit.detonators.some((d) => d !== k && !d.taunt && isReady(bb.world, bb.self, d) && reaches(bb.self, target, d))) return false;
  }
  return true;
}

/**
 * Lay a self-centred taunt as part of the rotation? Worth it when it covers two or more engaged hostiles, when nobody
 * else is standing (the burn is pure damage then), or when it also heals the allies fighting inside it.
 */
function areaTauntWorthIt(bb: PartyBB, k: KitAbility): boolean {
  if (k.tauntRadius <= 0) return false;
  const inside = countNear(bb.engaged, bb.self.pos, k.tauntRadius * 0.9);
  if (inside >= 2) return true;
  return inside >= 1 && (alone(bb) || k.healGround);
}

/** primer → detonator loop, gap closers, then the strongest ready ability in reach */
function tryRotation(bb: PartyBB, target: Entity, allowMobility: boolean): boolean {
  const { self, world, kit } = bb;
  // interrupts are held for casters; a tank whose basic chain lays no primer has only its interrupt to prime with, so
  // it lets that go as a primer while someone else in the party holds an interrupt ready
  const saveInterrupts = castersAround(bb) && !(bb.role === 'tank' && !basicPrimes(bb) && otherInterruptReady(bb));
  const usable = (k: KitAbility): boolean => !(bb.slate&&bb.role==='dps'&&bb.now-bb.slate.opened<1.5&&k.def.hudTags?.includes('aoe_damage')) && !((saveInterrupts||bb.slate&&target.action)&&k.interrupt) && !clutchHeld(bb,k) && isReady(world,self,k);
  const primed = isPrimed(target);
  if (primed) {
    for (const k of kit.detonators) {
      if (usable(k) && reaches(self, target, k) && detonatorFree(bb, k, target) && aimAt(bb, k, target)) return true;
    }
  }
  const dist = vdist(self.pos, target.pos) - target.radius;
  if (allowMobility && dist > kit.fightRange + 2.5 && world.lineOfSight(self.pos, target.pos)) {
    for (const k of kit.mobility) {
      if (!usable(k) || dist > k.dashDistance + 0.5) continue;
      if (aimAt(bb, k, target)) return true;
    }
  }
  if (!primed) {
    for (const k of kit.primers) if (usable(k) && !k.mobility && !k.escape && reaches(self, target, k) && aimAt(bb, k, target)) return true;
  }
  for (const k of kit.damage) {
    // backward leaps are spent by tryEscape, when something is actually too close
    if (k.mobility || k.escape || k.revive) continue;
    // alone, a taunt is just damage; with a party, single-target taunts stay ready for pick-ups
    if (k.taunt ? !(areaTauntWorthIt(bb, k) || (k.tauntRadius === 0 && alone(bb))) : k.healGround) continue;
    if (k.detonator && !primed && kit.primers.length > 0) continue;
    if (usable(k) && reaches(self, target, k) && aimAt(bb, k, target)) return true;
  }
  return false;
}

/** a hostile this close to a ranged fighter is answered with a backward leap (m, edge to edge) */
const ESCAPE_NEAR = 4;

/**
 * A ranged fighter with a ready backward leap opens distance when an engaged hostile is on top of it: the leap is aimed
 * at that hostile, so it carries the fighter straight away from it. A leap that is also the interrupt is kept while
 * casters are around.
 */
function tryEscape(bb: PartyBB): boolean {
  const { self, world, kit } = bb;
  if (!kit.ranged || kit.escapes.length === 0) return false;
  let near: Entity | null = null;
  let nearD = ESCAPE_NEAR;
  for (const h of bb.engaged) {
    const d = vdist(self.pos, h.pos) - h.radius - self.radius;
    if (d < nearD) {
      nearD = d;
      near = h;
    }
  }
  if (!near) return false;
  const holdInterrupts = castersAround(bb);
  for (const k of kit.escapes) {
    if (k.interrupt && holdInterrupts) continue;
    if (isReady(world, self, k) && aimAt(bb, k, near)) return true;
  }
  return false;
}

function basicAttack(bb: PartyBB, target: Entity): boolean {
  const { self, kit } = bb;
  if (!kit.basic || !reaches(self, target, kit.basic, 0.95)) return false;
  self.intent.targetId = target.id;
  self.intent.aimPoint = { x: target.pos.x, z: target.pos.z };
  face(self, target.pos);
  self.intent.use.push(kit.basic.id);
  return true;
}

function trySpecUtility(bb:PartyBB,target:Entity):boolean {
  for(const k of bb.kit.followers){if(!bb.world.zones.some(z=>z.ownerId===bb.self.id&&z.abilityId===k.id)&&isReady(bb.world,bb.self,k)&&aimAt(bb,k,target))return true;}
  for(const k of bb.kit.buffs)if(isReady(bb.world,bb.self,k)&&aimAt(bb,k,target))return true;
  return false;
}
function fighterCombat(bb: PartyBB): Status {
  const { self, kit } = bb;
  const target = bb.target;
  if (!target) return FAILURE;
  face(self, target.pos);
  self.custom.aiState = 'fighting';
  if (kit.ranged && target.tier === 'boss' && !bb.world.lineOfSight(self.pos,target.pos)) {
    // Do not chain aimed casts into an obstructing wall. Closing gradually also
    // works on a winding staircase; normal ranged spacing resumes once the shot is clear.
    moveTo(bb,target.pos,.8);
    return RUNNING;
  }
  if (!planGuard(bb) && !tryInterrupt(bb) && !bindThreat(bb) && !tryDefensive(bb)) {
    const acted = (bb.role === 'tank' && tryTaunt(bb, target)) || tryEscape(bb) || trySpecUtility(bb,target) || tryUltimate(bb, target) || tryRotation(bb, target, true);
    if (!acted) basicAttack(bb, target);
  }
  // positioning: running down an interruptible cast beats everything else
  const way=bb.slate?.way;
  if(way?.gather&&leads(bb)){if(vdist(self.pos,way.gather)>1&&bb.now-(bb.slate?.opened??0)<4){moveTo(bb,way.gather,.8);return RUNNING;}way.gather=null;}
  const chase = bb.interruptChase;
  if (chase) {
    const k = kit.interrupts[0];
    moveTo(bb, chase.pos, Math.max(0.5, k.reach * 0.6 + chase.radius));
    face(self, chase.pos);
    return RUNNING;
  }
  if (kit.ranged) {
    const d = vdist(self.pos, target.pos);
    // After a leash reset, fight from the home side. Standing at maximum range on
    // the far side continually pulls the same hostile past its reset boundary.
    if (bb.mode === 'autoplay' && typeof target.custom.lastLeashReset === 'number' &&
      bb.now - target.custom.lastLeashReset < 15 && vdist(self.pos, target.homePos) > vdist(target.pos, target.homePos)) {
      moveTo(bb, target.homePos, kit.fightRange * 0.7);
      face(self, target.pos);
      return RUNNING;
    }
    const caster = castersOutOfReach(bb);
    if (caster) {
      // a back-row caster beyond the ready interrupt: close to well inside its reach before it starts a cast
      moveTo(bb, caster.h.pos, caster.k.reach * 0.75);
      face(self, target.pos);
      return RUNNING;
    }
    if (!bb.world.lineOfSight(self.pos, target.pos)) {
      // Reach the next side of the obstruction. A normal ranged stopping distance
      // can leave the archer motionless behind a column, even with a valid path.
      moveTo(bb,target.pos,.8);
    }
    else if (d > kit.fightRange * 0.85) moveTo(bb, target.pos, kit.fightRange * 0.7);
    else if (d < 6) moveTo(bb, awayFrom(bb, target.pos, 8), 0.5);
    else setMove(self, 0, 0);
  } else {
    const spot = meleeSpot(bb, target, kit.fightRange);
    const inReach = kit.basic ? reaches(self, target, kit.basic, 0.9) : vdist(self.pos, target.pos) < 3;
    if (!inReach || vdist(self.pos, spot) > 1.2) moveTo(bb, spot, 0.4);
    else bb.desired = spot;
  }
  face(self, target.pos);
  return RUNNING;
}

function awayFrom(bb: PartyBB, from: Vec2, dist: number): Vec2 {
  const { self, world } = bb;
  let dx = self.pos.x - from.x;
  let dz = self.pos.z - from.z;
  const len = Math.hypot(dx, dz) || 1;
  dx /= len;
  dz /= len;
  const p = { x: from.x + dx * dist, z: from.z + dz * dist };
  return world.isWalkable(p, self.radius) ? p : world.nearestWalkable(p, self.radius);
}

// ───────────── healer (utility) ─────────────

function needOf(bb: PartyBB, ally: Entity): number {
  let latch = bb.needLatch.get(ally.id);
  if (!latch) {
    latch = ally.role === 'tank' ? new Hysteresis(0.28, 0.06) : new Hysteresis(0.2, 0.06);
    bb.needLatch.set(ally.id, latch);
  }
  const missing = 1 - (bb.slate?.effective(ally)??hpPct(ally));
  if(!latch.update(missing)){bb.sinceNeed.delete(ally.id);return 0;}
  if(bb.slate){const since=bb.sinceNeed.get(ally.id)??bb.now;bb.sinceNeed.set(ally.id,since);if(!bb.slate.trouble&&bb.slate.effective(ally)>=.35&&bb.now-since<delay('SD-H1',bb.depth))return 0;}
  if(bb.slate)return Math.min(1.5,missing*(ally.role==='tank'?1.15:ally===bb.self||ally.kind==='player'?1.10:1));
  const roleW = ally.role === 'tank' ? 1.1 : ally.id === bb.self.id ? 1.05 : 1;
  return Math.min(1, missing * roleW);
}

function healerFacts(bb: PartyBB): void {
  const { self, world, kit } = bb;
  const allies = world.party();
  let best: Entity | null = null;
  let bestNeed = 0;
  let low = 0;
  for (const a of allies) {
    const n = needOf(bb, a);
    if (hpPct(a) < 0.45) low++;
    if (n > bestNeed) {
      bestNeed = n;
      best = a;
    }
  }
  if(best&&bb.slate){const s=bb.slate;const second=allies.filter(a=>a!==best).sort((a,b)=>s.effective(a)-s.effective(b))[0];const danger=allies.some(m=>s.effective(m)<.35)||s.forecast.some(f=>f.member===best!.id&&f.fatal);
    if(second&&bb.kit.healsSingle.some(k=>isReady(world,self,k))&&s.slips.decide(self.id,'heal:'+best.id+':'+bb.sinceNeed.get(best.id),'SL-H3',bb.now,self.stats.maxHp,danger,s.trouble)==='taken')best=second;}
  bb.healTarget = best;
  bb.lowAllies = low;
  bb.downedInCombat = bb.engaged.length > 0 ? world.party(true).filter((e) => e.downed).length : 0;
  // densest cluster of injured allies for ground heals
  const radius = kit.healsGround[0]?.area ?? 4;
  bb.clusterPoint = null;
  bb.clusterCount = 0;
  for (const a of allies) {
    if (hpPct(a) > 0.8) continue;
    let n = 0;
    let x = 0;
    let z = 0;
    for (const b of allies) {
      if (hpPct(b) > 0.85 || vdist(a.pos, b.pos) > radius * 0.9) continue;
      n++;
      x += b.pos.x;
      z += b.pos.z;
    }
    if (n > bb.clusterCount) {
      bb.clusterCount = n;
      bb.clusterPoint = { x: x / n, z: z / n };
    }
  }
  // ward: the tank while it is being hit, anyone a telegraph is about to land on, or anyone with a cleansable debuff
  bb.wardTarget = null;
  let wardScore = 0;
  for (const a of allies) {
    let s = 0;
    if (a.role === 'tank' && a.shield <= 1 && bb.engaged.length > 0) s = 0.5;
    if (threatAt(bb.threats, a.pos, a.radius) && a.shield <= 1) s = Math.max(s, 0.8);
    if (kit.cleanses.length > 0 && hasCleansable(a)) s = Math.max(s, 0.75);
    if (s > wardScore) {
      wardScore = s;
      bb.wardTarget = a;
    }
  }
  if (bb.healTarget === null && hpPct(self) < 0.75) bb.healTarget = self;
}

function hasCleansable(e: Entity): boolean {
  for (const s of e.statuses) {
    if (!hasStatusDef(s.id)) continue;
    const d = getStatus(s.id);
    if (d.kind === 'debuff' && d.dispellable) return true;
  }
  return false;
}

const readyAny = (bb: PartyBB, list: readonly KitAbility[]): number => (list.some((k) => isReady(bb.world, bb.self, k)) ? 1 : 0);

function buildHealerSelector(): UtilitySelector<PartyBB> {
  return new UtilitySelector<PartyBB>(
    [
      new UtilityAction<PartyBB>(
        'revive',
        [
          consideration('ready', (bb) => readyAny(bb, bb.kit.revives)),
          consideration('need', (bb) => Math.max(bb.downedInCombat > 0 ? 1 : 0, Curves.inverseLerp(bb.lowAllies, 1, 3))),
        ],
        1.5,
      ),
      new UtilityAction<PartyBB>(
        'groundHeal',
        [
          consideration('ready', (bb) => readyAny(bb, bb.kit.healsGround)),
          consideration('cluster', (bb) => Curves.inverseLerp(bb.clusterCount, 1, 3)),
        ],
        1.1,
      ),
      new UtilityAction<PartyBB>(
        'heal',
        [
          consideration('ready', (bb) => readyAny(bb, bb.kit.healsSingle) || readyAny(bb, bb.kit.healsAoe)),
          consideration('need', (bb) => (bb.healTarget ? Curves.sigmoid(1 - hpPct(bb.healTarget), 10, 0.25) : 0)),
        ],
        1.0,
      ),
      new UtilityAction<PartyBB>(
        'ward',
        [
          consideration('ready', (bb) => readyAny(bb, bb.kit.shields) || readyAny(bb, bb.kit.cleanses)),
          consideration('need', (bb) => (bb.wardTarget ? 0.6 : 0)),
        ],
        0.8,
      ),
      new UtilityAction<PartyBB>('attack', [consideration('target', (bb) => (bb.target ? 0.3 : 0))], 1),
    ],
    { inertia: 0.08, minCommit: 0.35, overrideMargin: 0.3 },
  );
}

/**
 * Single-target heals in the order to try them: the default order (longest cooldown first) unless the ally is missing
 * more than the biggest direct heal restores, then that big heal goes first instead of trickling the deficit back
 */
function singleHealOrder(bb: PartyBB, ally: Entity): readonly KitAbility[] {
  const list = bb.kit.healsSingle;
  if(bb.slate&&bb.self.resource<.3*bb.self.stats.maxResource)return [...list].sort((a,b)=>b.healAmount/Math.max(1,b.def.cost??0)-a.healAmount/Math.max(1,a.def.cost??0));
  if (list.length < 2) return list;
  let big: KitAbility | null = null;
  for (const k of list) if (!big || k.healAmount > big.healAmount) big = k;
  if (!big || big === list[0]) return list;
  const missing = ally.stats.maxHp - ally.hp;
  // alone, a healer's own deficit is the only one: the big heal is not held back for someone who needs it more
  const share = alone(bb) ? BIG_HEAL_SHARE_ALONE : BIG_HEAL_SHARE;
  if (missing < big.healAmount * bb.self.stats.power * bb.self.stats.healPower * share) return list;
  return [big, ...list.filter((k) => k !== big)];
}

function healOn(bb: PartyBB, list: readonly KitAbility[], ally: Entity): 'fired' | 'moving' | 'none' {
  const { self, world } = bb;
  for (const k of list) {
    if (!isReady(world, self, k)) continue;
    if (vdist(self.pos, ally.pos) > k.def.range * 0.9 || !world.lineOfSight(self.pos, ally.pos)) {
      moveTo(bb, ally.pos, k.def.range * 0.6);
      return 'moving';
    }
    if (fire(world, self, k, { yaw: self.intent.aimYaw, targetId: ally.id, point: { x: ally.pos.x, z: ally.pos.z } })) return 'fired';
  }
  return 'none';
}

function healerCombat(bb: PartyBB): Status {
  const { self, world, kit } = bb;
  self.custom.aiState = 'healing';
  healerFacts(bb);
  const s=bb.slate;
  let acted=false;
  const incoming = foreWardTarget(bb);
  if(incoming&&s){const ally=world.getEntity(incoming.member);if(ally&&s.slips.decide(self.id,incoming.event,incoming.severity==='breaker'?'SL-H5':'SL-H4',bb.now,self.stats.maxHp,incoming.fatal,s.trouble||world.party().some(m=>s.effective(m)<.35))!=='taken')acted=healOn(bb,[...kit.guardsAlly,...kit.shields],ally)==='fired';}
  if(!acted)acted = tryInterrupt(bb) || trySaveUltimate(bb);
  if (!acted) {
    const choice = bb.healerSelector.select(bb, bb.now);
    switch (choice?.name) {
      case 'revive': {
        for (const k of kit.revives) if (isReady(world, self, k) && fire(world, self, k, { yaw: self.intent.aimYaw })) acted = true;
        break;
      }
      case 'groundHeal': {
        const p = bb.clusterPoint;
        const k = kit.healsGround.find((g) => isReady(world, self, g));
        if (p && k) {
          if (vdist(self.pos, p) > k.def.range * 0.9) moveTo(bb, p, k.def.range * 0.6);
          else acted = fire(world, self, k, { yaw: self.intent.aimYaw, point: p });
        }
        break;
      }
      case 'heal': {
        if (bb.healTarget) {
          const groupHot = kit.healsAoe.find(skill => skill.def.effects.some(e => e.type === 'status' && e.shape?.kind === 'circle' &&
            world.party().filter(ally=>ally.alive && hpPct(ally)<.93 && vdist(ally.pos,self.pos)<=skill.area && !world.hasStatus(ally,e.status)).length >= 2));
          if (groupHot && healOn(bb,[groupHot],self)==='fired') { acted = true; break; }
          const r = healOn(bb, singleHealOrder(bb, bb.healTarget), bb.healTarget);
          acted = r === 'fired';
          if (r === 'none' && kit.healsAoe.length > 0 && vdist(self.pos, bb.healTarget.pos) < (kit.healsAoe[0].area || 6)) {
            acted = healOn(bb, kit.healsAoe, self) === 'fired';
          }
        }
        break;
      }
      case 'ward': {
        if (bb.wardTarget) {
          // a cleansable debuff is answered with a cleanse first: a shield does not lift it
          const list = hasCleansable(bb.wardTarget)&&canCleanse(bb,bb.wardTarget)
            ? [...kit.cleanses, ...kit.shields]
            : kit.shields;
          acted = healOn(bb, list, bb.wardTarget) === 'fired';
        }
        break;
      }
      default:
        break;
    }
  }
  const target = bb.target;
  if (!acted && target && bb.slate?.phase!=='Spike' && !(bb.slate&&self.resource<.3*self.stats.maxResource && (kit.basic?.def.cost??0)>0)) {
    face(self, target.pos);
    if (!trySpecUtility(bb,target) && !tryRotation(bb, target, false)) basicAttack(bb, target);
  }
  // positioning (only when nothing above already chose a destination this tick)
  if (bb.desired === null && target && alone(bb) && !world.lineOfSight(self.pos,target.pos)){moveTo(bb,target.pos,1);}
  if (bb.desired === null) {
    const healRange = kit.healsSingle[0]?.def.range ?? 20;
    const spot = healerSpot(bb, healRange);
    if (spot) moveTo(bb, spot, 1);
    else setMove(self, 0, 0);
  }
  if (target && self.action === null) face(self, target.pos);
  return RUNNING;
}

// ───────────── evade / busy / regroup / travel ─────────────

/** is this hit worth a dodge charge? the last charge is kept for big hits */
function worthDodging(bb: PartyBB, damage: number): boolean {
  const st = bb.kit.dodge ? findAbility(bb.self, bb.kit.dodge.id) : null;
  const charges = st ? st.charges : 0;
  const maxHp = Math.max(1, bb.self.stats.maxHp);
  return damage >= maxHp * (charges >= 2 ? 0.05 : 0.08);
}

function dodgeToward(bb: PartyBB, p: Vec2): boolean {
  const { self, world, kit } = bb;
  const dodge = kit.dodge;
  if (!dodge || !isReady(world, self, dodge)) return false;
  const dx = p.x - self.pos.x;
  const dz = p.z - self.pos.z;
  const len = Math.hypot(dx, dz);
  if (len < 1e-3) return false;
  setMove(self, dx / len, dz / len);
  return fire(world, self, dodge, { yaw: Math.atan2(dx, dz), point: { x: p.x, z: p.z } });
}

function escapeSpot(bb: PartyBB): Vec2 | null {
  const { self } = bb;
  const pad = self.radius + 0.45;
  if (bb.safeSpot && bb.now - bb.safeSpotT < 0.3 && !threatAt(bb.threats, bb.safeSpot, pad)) return bb.safeSpot;
  bb.safeSpot = findSafeSpot(bb.world, bb.nav, self, bb.threats, bb.desired ?? escapePreference(bb),bb.slipShape==='long',bb.depth===undefined?.45:.4+.5*Math.min(1,(bb.depth-1)/14));
  bb.safeSpotT = bb.now;
  return bb.safeSpot;
}

/**
 * where an escape should lean when the brain has not chosen a spot this tick: toward its target, except that a ranged
 * damage dealer leans toward its standoff distance instead of into the target's melee (cleaves, lashes, point-blank
 * bursts)
 */
function escapePreference(bb: PartyBB): Vec2 | null {
  const t = bb.target;
  if (!t) return null;
  if (bb.role !== 'dps' || !bb.kit.ranged) return t.pos;
  let dx = bb.self.pos.x - t.pos.x;
  let dz = bb.self.pos.z - t.pos.z;
  const len = Math.hypot(dx, dz);
  if (len < 1e-3) return t.pos;
  dx /= len;
  dz /= len;
  const r = Math.max(6, bb.kit.fightRange * 0.5);
  return { x: t.pos.x + dx * r, z: t.pos.z + dz * r };
}

/** seconds of no progress toward an escape spot, while already being hurt, after which a dodge is spent to get there */
const ESCAPE_STALL = 0.6;

/** a tracking telegraph is answered with a dodge right after it locks, if a dodge charge is ready */
const LATE_DODGE = 0.18;

function evade(bb: PartyBB): Status {
  const { self } = bb;
  const danger = bb.danger;
  if (!danger) return SUCCESS;
  if(bb.slipShape==='early'&&danger.timeLeft>.35){const spot=escapeSpot(bb);if(spot&&dodgeToward(bb,spot))return RUNNING;}
  // an interruptible cast in reach beats stepping aside (a failed interrupt costs more than a hit)
  if (tryInterrupt(bb)) return RUNNING;
  // a tank braces for a heavy blow it is about to take with a defensive it is meant to roll through fights
  if (bb.role === 'tank' && danger.timeLeft > 0 && danger.timeLeft < BRACE_LEAD && danger.damage >= self.stats.maxHp * BRACE_HIT) tryBrace(bb);
  if (danger.swing) {
    // a basic swing aimed at us (collected only while a dodge charge is spare): keep fighting until it locks, then
    // roll out of it; never walk away from one
    if (danger.timeLeft <= 0 || danger.timeLeft > LATE_DODGE) return FAILURE;
    const spot = escapeSpot(bb);
    if (spot && dodgeToward(bb, spot)) return RUNNING;
    return FAILURE;
  }
  if (danger.tracking && danger.timeLeft > 0) {
    if (isReady(bb.world, self, bb.kit.dodge) && worthDodging(bb, danger.damage)) {
      // keep fighting until the shape locks, then dash out (the dash carries the body clear and grants i-frames)
      if (danger.timeLeft > LATE_DODGE) return FAILURE;
      const spot = escapeSpot(bb);
      if (spot && dodgeToward(bb, spot)) return RUNNING;
    }
    const src = bb.world.getEntity(danger.srcId);
    const s = danger.shape;
    if (!src || (s.kind !== 'cone' && s.kind !== 'line')) return FAILURE; // a target-following circle cannot be outrun
    // a tracking cone / lane only reaches so far from its caster: outrun it radially
    self.custom.aiState = 'evading';
    const reach = (s.kind === 'cone' ? s.range ?? 0 : s.length ?? 0) + self.radius + 0.8;
    moveTo(bb, awayFrom(bb, src.pos, reach), 0.2);
    return RUNNING;
  }
  self.custom.aiState = 'evading';
  if(danger.shape.kind==='ring' && danger.shape.inner && bb.world.layout.dungeonId.startsWith('gw.')){
    // A shrinking ring burns OUTSIDE its centre. On galleries the safe floor may be
    // round a corner or down stairs, so a straight-line flee can run forever.
    const centre=bb.world.nearestWalkable(danger.shape.pos,self.radius);
    if(!bb.nav.segmentClear(self.pos,centre,self.radius) && bb.nav.reachable(self.pos,centre)){
      moveTo(bb,centre,Math.max(.3,danger.shape.inner*.55));
      // A boss can hold the only doorway into the safe centre. Keep attacking or
      // interrupting in melee while the capsule moves toward it.
      if(bb.target){face(self,bb.target.pos);if(!tryRotation(bb,bb.target,false))basicAttack(bb,bb.target);}
      return RUNNING;
    }
  }
  // a ranged fighter with a hostile on top of it leaps back first: most blows land around their source
  if (tryEscape(bb)) return RUNNING;
  const spot = escapeSpot(bb);
  if (!spot) {
    if(danger.shape.low && danger.timeLeft<=.25 && danger.timeLeft>=.05)self.intent.jump=true;
    // nowhere obviously safe: back away from the source
    const src = bb.world.getEntity(danger.srcId);
    if (src) {
      const target=danger.shape.kind==='ring' && danger.shape.inner ? danger.shape.pos : awayFrom(bb,src.pos,8);
      moveTo(bb,target,0.3);
    }
    return RUNNING;
  }
  const speed = Math.max(1, self.stats.moveSpeed);
  const walkTime = vdist(self.pos, spot) / speed;
  if (danger.timeLeft > 0 && walkTime > danger.timeLeft - 0.08 && worthDodging(bb, danger.damage) && dodgeToward(bb, spot)) return RUNNING;
  // standing in something that already hurts and the walk out is stalled (a body or a corner in the way): dodge out
  if (danger.timeLeft <= 0) {
    if (bb.escapeRef === null || vdist(self.pos, bb.escapeRef) > 0.5) {
      bb.escapeRef = { x: self.pos.x, z: self.pos.z };
      bb.escapeT = bb.now;
    } else if (bb.now - bb.escapeT > ESCAPE_STALL && dodgeToward(bb, spot)) {
      bb.escapeRef = null;
      return RUNNING;
    }
  } else bb.escapeRef = null;
  bb.nav.moveToward(self, bb.world, spot, { stopDist: 0.15 });
  // keep pressure while walking out: instant ranged attacks / heals still go off
  if (bb.target && bb.kit.ranged) {
    face(self, bb.target.pos);
    basicAttack(bb, bb.target);
  }
  return RUNNING;
}

function busy(bb: PartyBB): Status {
  const { self } = bb;
  const a = self.action;
  if (!a || a.phase === 'recovery') return FAILURE;
  const danger = bb.danger;
  if (danger) {
    const late = danger.tracking ? LATE_DODGE : 0.35;
    if (danger.timeLeft > 0 && danger.timeLeft < late && bb.kit.dodge?.def.cancelsWindup && worthDodging(bb, danger.damage)) {
      const spot = escapeSpot(bb);
      if (spot && dodgeToward(bb, spot)) return RUNNING;
    }
    // party casts and channels allow movement: drift out of a fixed telegraph while finishing the action
    const def = findAbility(self, a.abilityId)?.def;
    if (!danger.tracking && !danger.swing && (def?.moveMult ?? 1) > 0) {
      const spot = escapeSpot(bb);
      if (spot) bb.nav.moveToward(self, bb.world, spot, { stopDist: 0.15 });
    }
  }
  const t = livingEntity(bb.world, a.targetId) ?? bb.target;
  if (t) face(self, t.pos);
  return RUNNING;
}

function regroupNeeded(bb: PartyBB): boolean {
  const { self, leader } = bb;
  if (bb.mode !== 'companion' || !leader || !leader.alive || leader.downed) return false;
  if (vdist(self.pos, leader.pos) > TELEPORT_DIST) return true;
  // stuck: wanted to move but made no progress for a while
  const wants = Math.hypot(self.intent.move.x, self.intent.move.z) > 0.2 || (bb.desired !== null && vdist(self.pos, bb.desired) > 2);
  if (!wants || vdist(self.pos, bb.stuckRef) > 1) {
    bb.stuckRef = { x: self.pos.x, z: self.pos.z };
    bb.stuckT = bb.now;
    return false;
  }
  return bb.now - bb.stuckT > STUCK_TELEPORT && vdist(self.pos, leader.pos) > 6;
}

function regroup(bb: PartyBB): Status {
  const { self, world, leader } = bb;
  if (!leader) return FAILURE;
  const off = FORMATION[self.partySeat ?? bb.role];
  const p = formationPoint(leader, off);
  world.teleport(self, world.nearestWalkable(p, self.radius));
  bb.nav.forget(self.id);
  bb.stuckRef = { x: self.pos.x, z: self.pos.z };
  bb.stuckT = bb.now;
  return SUCCESS;
}

function formationPoint(leader: Entity, off: Vec2): Vec2 {
  const fx = Math.sin(leader.yaw);
  const fz = Math.cos(leader.yaw);
  // right = forward × up on a Y-up ground plane
  const rx = -fz;
  const rz = fx;
  return { x: leader.pos.x + rx * off.x + fx * off.z, z: leader.pos.z + rz * off.x + fz * off.z };
}

function follow(bb: PartyBB): Status {
  const { self, world, leader } = bb;
  self.custom.aiState = 'following';
  if (!leader || !leader.alive) {
    setMove(self, 0, 0);
    return RUNNING;
  }
  // aim slightly ahead of a moving leader so the formation keeps pace instead of trailing
  const slot = formationPoint(leader, FORMATION[self.partySeat ?? bb.role]);
  let p = { x: slot.x + leader.vel.x * 0.4, z: slot.z + leader.vel.z * 0.4 };
  if (!world.isWalkable(p, self.radius)) p = world.nearestWalkable(p, self.radius);
  const d = vdist(self.pos, p);
  if (d > 1.2) moveTo(bb, p, 0.8, d > 2.5 ? 1 : 0.7);
  else {
    bb.desired = p;
    setMove(self, 0, 0);
    self.intent.aimYaw = leader.yaw;
  }
  return RUNNING;
}

/** seconds of standing at the objective with nothing to fight before an idle hostile of the room is fetched */
const OBJECTIVE_IDLE = 4;
/** once fetching, keep at it this long (walking off the objective must not cancel it) */
const FETCH_TIME = 12;
/** how far from its arena a straying wave spawn is still fetched (m) */
const IDLE_WAVE_REACH = 40;

/** a living, out-of-combat hostile inside the room the run is waiting on, or a wave spawn that wandered out of it (nearest first) */
function idleRoomHostile(bb: PartyBB, run: RunState | null): Vec2 | null {
  const rr = run ? run.rooms[run.roomIndex] : undefined;
  const room = rr ? bb.world.layout.rooms.find((r) => r.id === rr.id) : undefined;
  if (!room) return null;
  let best: Vec2 | null = null;
  let bestD = Infinity;
  for (const h of bb.world.hostiles()) {
    if (h.inCombat) continue;
    const inRoom = h.pos.x >= room.minX && h.pos.x <= room.maxX && h.pos.z >= room.minZ && h.pos.z <= room.maxZ;
    if (!inRoom && !(h.tags.includes('run:wave') && vdist(h.pos, room.center) < IDLE_WAVE_REACH)) continue;
    if (!bb.nav.reachable(bb.self.pos, h.pos)) continue;
    const d = vdist(h.pos, bb.self.pos);
    if (d < bestD) {
      bestD = d;
      best = h.pos;
    }
  }
  return best;
}

/** autoplay: objective → nearest living hostile → next unvisited room; never idles */
function lead(bb: PartyBB): Status {
  const { self, world, nav } = bb;
  self.custom.aiState = 'leading';
  const layout = world.layout;
  for (const r of layout.rooms) {
    if (self.pos.x >= r.minX && self.pos.x <= r.maxX && self.pos.z >= r.minZ && self.pos.z <= r.maxZ) bb.visitedRooms.add(r.id);
  }
  const run = bb.getRun();
  let goal: Vec2 | null = null;
  const objective = run?.objectivePos ?? null;
  if (objective && bb.now >= bb.goalBlockedUntil && nav.reachable(self.pos, objective)) goal = objective;
  // waiting at the objective while a hostile of the room stands idle (it lost its target and went home): go and
  // wake it, or the room never clears
  if (goal && objective && vdist(self.pos, objective) < 4 && bb.now >= bb.fetchUntil) {
    if (bb.objectiveIdleT < 0) bb.objectiveIdleT = bb.now;
    if (bb.now - bb.objectiveIdleT > OBJECTIVE_IDLE) bb.fetchUntil = bb.now + FETCH_TIME;
  } else bb.objectiveIdleT = -1;
  if (goal && bb.now < bb.fetchUntil) {
    const idle = idleRoomHostile(bb, run);
    if (idle) goal = idle;
    else bb.fetchUntil = 0;
  }
  if (!goal) {
    let best = Infinity;
    for (const h of world.hostiles()) {
      if (!nav.reachable(self.pos, h.pos)) continue;
      const d = vdist(h.pos, self.pos);
      if (d < best) {
        best = d;
        goal = h.pos;
      }
    }
  }
  if (!goal) {
    for (const r of layout.rooms) {
      if (!bb.visitedRooms.has(r.id) && nav.reachable(self.pos, r.center)) {
        goal = r.center;
        break;
      }
    }
  }
  if (!goal) goal = objective ?? run?.checkpoint ?? null;
  if (!goal) {
    setMove(self, 0, 0);
    return RUNNING;
  }
  // progress guard: a goal that does not get closer for 8 s is set aside for a while
  if (!bb.lastGoal || vdist(bb.lastGoal, goal) > 2 || vdist(self.pos, bb.goalProgressRef) > 1.5) {
    bb.goalProgressRef = { x: self.pos.x, z: self.pos.z };
    bb.goalProgressT = bb.now;
  } else if (bb.now - bb.goalProgressT > 8 && vdist(self.pos, goal) > 3) {
    bb.goalBlockedUntil = bb.now + 10;
    bb.goalProgressT = bb.now;
  }
  bb.lastGoal = goal;
  moveTo(bb, goal, 1.2);
  const m = self.intent.move;
  if (m.x * m.x + m.z * m.z > 1e-4) self.intent.aimYaw = Math.atan2(m.x, m.z);
  return RUNNING;
}

// ───────────── assembly ─────────────

function heldDuty(bb:PartyBB):Status {
  if(!bb.slate)return FAILURE;
  const {self,world}=bb,party=world.party();const host=party.find(e=>e.kind==='player');const companions=party.filter(e=>e.kind==='companion').sort((a,b)=>a.id-b.id);
  const plates=world.zones.filter(z=>{const owner=world.getEntity(z.ownerId);const id=owner?.abilities.find(a=>a.def.id===z.abilityId)?.def.pattern??z.abilityId;return ['MP-061','MP-068','MP-070'].includes(id??'')&&z.delayLeft>0;});
  if(plates.length){const point=stationFor(self,party,plates.map(z=>z.shape.pos),Math.min(...plates.map(z=>z.delayLeft)));if(point){moveTo(bb,point,.25);return RUNNING;}}
  const spread=party.filter(e=>world.hasStatus(e,'st.boss.spread'));
  if(spread.includes(self)){const mark=world.getStatus(self,'st.boss.spread')!;if(bb.role==='dps'&&bb.slate.slips.decide(self.id,'spread:'+Math.round((bb.now+mark.timeLeft)*30),'SL-D5',bb.now,self.stats.maxHp,bb.slate.forecast.some(f=>f.member===self.id&&f.fatal),bb.slate.trouble)==='taken'&&mark.duration-mark.timeLeft<.5)return FAILURE;const centre=party.reduce((p,e)=>({x:p.x+e.pos.x/party.length,z:p.z+e.pos.z/party.length}),{x:0,z:0});const angle=2*Math.PI*party.indexOf(self)/party.length;
    moveTo(bb,world.nearestWalkable({x:centre.x+Math.sin(angle)*6,z:centre.z+Math.cos(angle)*6},self.radius),.3);return RUNNING;}
  const gather=party.find(e=>world.hasStatus(e,'st.boss.stack'));
  if(gather){const point=gather===self?(host??companions.find(e=>e!==self))?.pos:gather.pos;if(point){moveTo(bb,point,.6);return RUNNING;}}
  for(const h of bb.engaged){const a=h.action;if(!a||a.phase!=='windup'||a.t<.12||!a.telegraph)continue;const row=pattern(findAbility(h,a.abilityId)?.def.pattern);if(row?.id!=='MP-060')continue;
    const p=a.telegraph.pos;const slots=Math.min(3,party.length);const idx=companions.indexOf(self);if(idx<0||idx>=slots)continue;
    if(idx===slots-1&&host&&(a.duration-a.t>.7||vdist(host.pos,p)<2.5))continue;
    const angle=Math.atan2(p.x-(host?.pos.x??h.pos.x),p.z-(host?.pos.z??h.pos.z))+.55*(idx-(slots-2)/2);moveTo(bb,{x:p.x+Math.sin(angle)*1.3,z:p.z+Math.cos(angle)*1.3},.25);return RUNNING;}
  return FAILURE;
}

function buildPartyTree(): BtNode<PartyBB> {
  return new ReactiveSelector<PartyBB>([
    new Action<PartyBB>(bb=>{
      if(!bb.slate)return FAILURE;
      // A covering kicker is often not the victim. Release its own commitment in time to save the other seat.
      for(const hit of bb.slate.forecast){if(!hit.fatal)continue;const src=bb.world.getEntity(hit.source),a=src?.action,def=a&&src&&findAbility(src,a.abilityId)?.def;
        if(!src||!def?.interruptible||!ownsKick(bb,src,def,true))continue;
        if(bb.self.action)bb.world.interrupt(bb.self,{force:true});if(tryInterrupt(bb,src))return RUNNING;
      }
      const fatal=bb.slate.forecast.find(f=>f.member===bb.self.id&&f.fatal);
      if(!fatal)return FAILURE;
      const source = bb.world.getEntity(fatal.source);
      if (source && incomingStop(bb.world,source)?.by.id === bb.self.id) return RUNNING;
      if(bb.lastFatalEvent!==fatal.event){bb.lastFatalEvent=fatal.event;if(bb.self.action&&bb.self.action.phase!=='recovery')bb.world.interrupt(bb.self,{force:true});}
      if(tryInterrupt(bb))return RUNNING;
      if(fatal.partyFail)return heldDuty(bb);
      return fatal.avoidable&&bb.danger?evade(bb):planGuard(bb)||tryDefensive(bb)?RUNNING:FAILURE;
    }),
    new Action<PartyBB>(busy),
    new Action<PartyBB>(heldDuty),
    new ReactiveSequence<PartyBB>([new Condition((bb) => bb.danger !== null), new Action<PartyBB>(evade)]),
    new Action<PartyBB>((bb) => {
      const goal = (bb.self.custom.beatGoal ?? bb.self.custom.roadGoal) as Vec2 | undefined;
      if (!goal || vdist(bb.self.pos,goal)<=1.4) return FAILURE;
      bb.nav.moveToward(bb.self,bb.world,goal,{stopDist:1.2});
      return RUNNING;
    }),
    new Action<PartyBB>((bb)=>{
      if(bb.mode!=='autoplay')return FAILURE;const run=bb.getRun(),b=run?.beat;if(!run||!b||b.grade||!run.objectivePos)return FAILURE;
      const goal=run.objectivePos,hero=bb.self;const item=b.actors.find(a=>a.carrier===hero.id);
      if(['toll','hold','carry','slip','weigh','surge','recover'].includes(b.type)&&vdist(hero.pos,goal)<2&&bb.now>=Number(hero.custom.nextBeatUse??0)){
        if(b.actors.some(a=>a.usable&&!a.done&&!a.cooldown&&vdist(a,goal)<.5)&&!(b.type==='carry'&&item&&b.room==='meadows')){hero.intent.interact=true;hero.custom.nextBeatUse=bb.now+.6}}
      const station=b.actors.find(a=>!a.done&&vdist(a,goal)<.5);
      if(station && ((b.type==='lure'&&b.room==='ford')||b.type==='cleanse') && hero.hp>hero.stats.maxHp*.5){
        if(vdist(hero.pos,station)>1.5){moveTo(bb,station,1);return RUNNING;}
        if(station.work && station.progress>0 && station.progress<1){setMove(hero,0,0);return RUNNING;}
      }
      if(b.room==='meadows'&&bb.target&&(b.meter.value>=2||bb.engaged.some(e=>e.inCombat&&e.packId===hero.custom.offeringFight)))return FAILURE;
      if((b.type==='cleanse'||b.type==='kindle'||b.type==='carry'||b.type==='seize'||b.type==='recover')&&hero.hp>hero.stats.maxHp*.5&&b.actors.some(a=>vdist(a,goal)<.5&&!a.done)){
        if(vdist(hero.pos,goal)>1.3){moveTo(bb,goal,.8);return RUNNING}if(b.type==='carry'&&b.room==='meadows'&&item){setMove(hero,0,0);return RUNNING}return FAILURE}
      return FAILURE;
    }),
    new Action<PartyBB>(bb=>bb.engaged.length&&leads(bb)?waymake(bb):FAILURE),
    new ReactiveSequence<PartyBB>([new Condition(regroupNeeded), new Action<PartyBB>(regroup)]),
    new ReactiveSequence<PartyBB>([
      new Condition((bb) => bb.target !== null || (bb.role === 'healer' && bb.engaged.length > 0)),
      new Action<PartyBB>((bb) => (bb.role === 'healer' ? healerCombat(bb) : fighterCombat(bb))),
    ]),
    new Action<PartyBB>((bb) => {
      bb.healerSelector.clear();
      // out of combat the healer still tops people up
      if (bb.role === 'healer') {
        healerFacts(bb);
        if (bb.healTarget && bb.self.action === null) healOn(bb, singleHealOrder(bb, bb.healTarget), bb.healTarget);
      }
      if(leads(bb)&&waymake(bb)!==FAILURE)return RUNNING;
      return bb.mode === 'autoplay' ? lead(bb) : follow(bb);
    }),
  ]);
}

class PartyBrain implements Brain {
  private bb: PartyBB | null = null;
  private tree: BehaviorTree<PartyBB> | null = null;

  constructor(
    private readonly role: Role,
    private readonly mode: Mode,
    private readonly getRun: () => RunState | null,
    private readonly depth?:number, private readonly leadSetting?:'auto'|'follow',
  ) {}

  update(self: Entity, world: IWorld, dt: number): void {
    resetIntent(self);
    if (!this.bb || this.bb.self !== self || this.bb.world !== world) {
      this.bb = new PartyBB(self, world, this.role, this.mode, this.getRun);
      this.bb.depth=this.depth;this.bb.leadSetting=this.leadSetting;
      this.tree = new BehaviorTree(buildPartyTree(), this.bb);
    }
    if (!self.alive || self.downed) return;
    const bb = this.bb;
    bb.desired = null;
    perceive(bb);
    this.tree?.tick(dt);
  }
}

/** AI companion for a party role: follows the player, engages only what the party is fighting. */
export function createCompanionBrain(role: Role, opts:{depth?:number;lead?:'auto'|'follow';getRun?:()=>RunState|null}={}): Brain {
  return new PartyBrain(role, 'companion', opts.getRun??(()=>null),opts.depth,opts.lead);
}

/** Drives the player entity (headless runs, attract mode): leads to the objective and clears what it meets. */
export function createAutoplayBrain(role: Role, getRun: () => RunState | null): Brain {
  return new PartyBrain(role, 'autoplay', getRun);
}
