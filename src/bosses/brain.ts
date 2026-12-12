import {bindGameplay} from '../objects/gameplayData';
import {suggestedSteps} from '../timeline/flows';
import type { Band } from '../mechanics/library';
import { WEAK_LINK, markedMember } from '../mechanics/pressure';
import { combatBalance } from '../mechanics/combatBalance';
import { encounterTempo, keystonePressure } from '../mechanics/encounterTempo';
/**
 * Generic boss brain: one behavior tree shared by every boss, driven by a per-boss BossScript (phases,
 * ability decks, intermissions, phase passives, soft enrage).
 *
 * Priority (highest first, re-evaluated every tick by a reactive selector):
 *   1. reset        — engaged but no longer in combat (wipe / director reset): back to phase 1, clear summons + zones
 *   2. dormant      — out of combat: proximity aggro, otherwise walk home
 *   3. phase change — hp crossed the next threshold (and no wind-up is in flight): bossPhase event, quicken,
 *                     intermission, phase hooks
 *   4. committed    — an ability is winding up / channelling / recovering, or the boss is staggered: hold and face
 *   5. intermission — warded while adds / patterns play out; ends when adds die (after a minimum) or on timeout
 *   6. cast         — pick a card from the phase deck (distance band, no immediate repeat, forced ranged/area
 *                     cast after two melee actions, mark and party deadlines) once the between-action gap has elapsed
 *   7. approach     — path toward the current target (threat holder)
 */
import type { Brain, Entity, IWorld, Vec2 } from '../core/types';
import { getEnemy, registerBrain } from '../core/registry';
import { angleDiff, vcopy, vdist, yawTo } from '../core/math';
import { getNav } from '../ai/nav';
import { Action, Condition, ReactiveSelector, Sequence, guard, type BtNode, type BtStatus } from './bt';
import {
  type Arena, addCount, arenaOf, bumpEpoch, edgePoints, farthestFrom, livingParty, nearestTo, removeOwnedZones, spawnMults, summon, summonsOf,
} from './arena';
import { ST_ENRAGE, ST_QUICKEN, ST_SPREAD, ST_STACK, ST_WARD } from './mechanics';

export type CardKind = 'melee' | 'ranged' | 'area' | 'signature';
/** The victim is chosen before the cast. Wounded marks the lowest health fraction. */
export type CardAim = 'threat' | 'far' | 'random' | 'wounded';

export interface DeckCard {
  pattern?: string;
  minBand?: Band;
  ability: string;
  kind: CardKind;
  /** max edge-to-edge distance to the aimed target for the card to be playable (Infinity = any range) */
  reach: number;
  weight: number;
  aim: CardAim;
}

export interface PatternScript {
  /** seconds until the first run, then between runs */
  first: number;
  every: number;
  run(world: IWorld, boss: Entity, arena: Arena, count: number): void;
}

export interface IntermissionScript {
  announce: string;
  /** the boss cannot leave the intermission before this, even with every add dead */
  minTime: number;
  maxTime: number;
  toCentre: boolean;
  adds: { id: string; count: number }[];
  pattern?: PatternScript;
  /** runs once right after the intermission's adds arrive (e.g. sending them after someone the tank must pick them off) */
  onStart?: (world: IWorld, boss: Entity, arena: Arena) => void;
}

export interface PhaseScript {
  name: string;
  /** hp fraction at or below which the phase begins (phase 1 uses 1) */
  at: number;
  /** Native cards in teaching order; marks and signatures reserve two slots. */
  deck: DeckCard[];
  /** apply the shared quickening (≈0.9× wind-ups) from this phase on */
  quicken?: boolean;
  announce?: string;
  intermission?: IntermissionScript;
  /** summoned at phase start without an intermission (mini-boss escalation) */
  adds?: { id: string; count: number }[];
  passive?: PatternScript;
}

// These arrays also feed the HUD. Card objects are shared with the Folio's later pattern binding.
const bandDecks = new WeakMap<PhaseScript, Map<number, DeckCard[]>>();
/** Abilities that fill a boss's healer-pressure mark lane: the shared Weak Link, or a boss's own mark. */
const markAbilities = new Set<string>([WEAK_LINK]);
/** Count every playable card, even a native card without a Folio pattern binding. */
export function phaseCards(phase: PhaseScript, band: Band, solo = false): DeckCard[] {
  const limit = 3 + Math.max(1, band - Number(solo));
  let bands = bandDecks.get(phase);
  if (!bands) { bands = new Map(); bandDecks.set(phase, bands); }
  const key = band * 2 + Number(solo), cached = bands.get(key);
  if (cached) return cached;
  const available = phase.deck.filter(c => !c.minBand || c.minBand <= band);
  const pressure = (c: DeckCard) => markAbilities.has(c.ability) || c.kind === 'signature';
  const cards = [...available.filter(pressure), ...available.filter(c => !pressure(c))].slice(0, limit);
  bands.set(key, cards);
  return cards;
}

export interface BossScript {
  id: string;
  /** seconds in combat before the soft enrage starts stacking */
  enrageAt: number;
  enrageText: string;
  /** base seconds between actions (divided by custom.aggression) */
  gap: number;
  phases: PhaseScript[];
  /** The boss's own unavoidable mark on the most wounded seat. Defaults to the shared Weak Link. */
  mark?: string;
  /** statuses this boss may put on itself that must not survive a reset */
  selfStatuses?: string[];
  /**
   * The arena has solid landmarks (a fallen bell, column rows): when the threat holder is out of sight the boss walks
   * round to it instead of playing cards from where it stands, so nobody (bot or player) idles behind cover.
   */
  seekSight?: boolean;
}

const NO_PARTY_RESET = 4;
/** seekSight bosses: seconds out of sight of their target before they give up walking round and cast anyway */
const SIGHT_PATIENCE = 8;
/** seekSight bosses: a walk that moves the body less than this in STALL_WINDOW seconds (a quarter of its pace) is caught on cover */
const STALL_DIST = 1;
const STALL_WINDOW = 1;
/** ...and then follows a path re-planned with room for its whole body (at most this long) */
const DETOUR_TIME = 3;
/** clearance added to the body radius when re-planned waypoints are pushed off walls */
const DETOUR_MARGIN = 0.4;

interface Intermission { script: IntermissionScript; t: number; patternT: number; runs: number }

class BossBrain implements Brain {
  private readonly arena: Arena;
  private readonly root: BtNode;
  private engaged = false;
  private phase = 1;
  private fightTime = 0;
  private vulnerableTime = 0;
  private gap = 0;
  private enrageT = 0;
  private enraged = false;
  private passiveT = 0;
  private passiveRuns = 0;
  private noPartyT = 0;
  private inter: Intermission | null = null;
  private target: Entity | null = null;
  private liningUp?: {card: DeckCard; target: Entity; until: number};
  private planted = false;
  private readonly shown = new Set<string>();
  private phaseAttacks = 0;
  private lastAbility: string | null = null;
  private readonly history: string[] = [];
  private meleeStreak = 0;
  // seekSight: time without sight of the target, stall watch and detour state (execution-local)
  private sightLostT = 0;
  private stallT = 0;
  private readonly stallFrom: Vec2 = { x: 0, z: 0 };
  private readonly detourPath: Vec2[] = [];
  private detourT = 0;
  // Reuse candidate buffers across decisions.
  private readonly cands: DeckCard[] = [];
  private readonly candTargets: Entity[] = [];
  private readonly candWeights: number[] = [];

  constructor(
    private readonly self: Entity,
    private readonly world: IWorld,
    private readonly script: BossScript,
  ) {
    this.arena = arenaOf(world, self);
    self.custom.phase = 1;
    this.root = new ReactiveSelector([
      guard(() => this.engaged && !self.inCombat, new Action(() => this.reset())),
      guard(() => !self.inCombat, new Action(() => this.dormant())),
      guard(() => this.phaseDue() && !self.stunned && (self.action === null || self.action.phase === 'recovery'), new Action(() => this.advancePhase())),
      guard(() => self.action !== null || self.stunned, new Action(() => this.hold())),
      guard(() => this.inter !== null, new Action((dt) => this.runIntermission(dt))),
      new Sequence([new Condition(() => this.gap <= 0), new Action(() => this.cast())]),
      new Action((dt) => this.approach(dt)),
    ]);
    const unsubscribe = world.onEvent((ev) => {
      if (ev.type === 'death' && ev.id === self.id) world.schedule(0, () => this.cleanup(true));
      else if (ev.type === 'interrupted' && ev.id === self.id && ev.byId !== null && world.getEntity(ev.byId)?.team === 'party') {
        const stopped = self.abilities.find(a => a.def.id === ev.abilityId)?.def;
        // A successful signature stop buys a real opportunity to cast a heal or attack.
        // Phase hazards and adds still run; only this boss's next draw waits.
        if (stopped?.tags?.includes('signature')) {
          this.gap = Math.max(this.gap, 1.5, stopped.recovery);
          this.nativeReply = true;
        }
      } else if (ev.type === 'despawn' && ev.id === self.id) unsubscribe();
    });
  }

  update(self: Entity, _world: IWorld, dt: number): void {
    if (!self.alive) return;
    this.sense(dt);
    this.root.tick(dt);
  }

  /** blackboard refresh: engagement, timers, target, default intent */
  private sense(dt: number): void {
    const { self, world } = this;
    self.intent.move.x = 0;
    self.intent.move.z = 0;
    if (self.inCombat && !this.engaged) this.engage();
    if (this.engaged && self.inCombat) {
      this.fightTime += dt;
      if (!this.inter && !world.hasStatus(self, ST_WARD)) {
        this.vulnerableTime += dt;
        this.tickEnrage(dt);
        this.tickPassive(dt);
      }
      this.noPartyT = livingParty(world).length === 0 ? this.noPartyT + dt : 0;
      if (this.noPartyT > NO_PARTY_RESET) world.resetHostile(self, true);
    }
    if (self.action === null && !self.stunned) this.gap -= dt;
    const threat = world.topThreat(self) ?? nearestTo(livingParty(world), self.pos);
    if (self.stunned || self.action || this.inter) this.liningUp = undefined;
    if (this.liningUp && (!this.liningUp.target.alive || world.getEntity(this.liningUp.target.id) !== this.liningUp.target ||
        (this.liningUp.card.aim === 'threat' && this.liningUp.target !== threat))) this.liningUp = undefined;
    const committed = self.action && self.action.phase !== 'recovery' && self.action.targetId !== null
      ? world.getEntity(self.action.targetId) : undefined;
    const t = this.liningUp?.target ?? (committed?.alive && committed.team !== self.team ? committed : threat);
    if (t !== this.target) this.planted = false;
    this.target = t;
    self.targetId = t ? t.id : null;
    if (t) self.intent.aimYaw = yawTo(self.pos, t.pos);
    if (this.script.seekSight) this.sightLostT = t && self.inCombat && !world.lineOfSight(self.pos, t.pos) ? this.sightLostT + dt : 0;
  }

  // Deadlines count real combat time. They never interrupt a committed tell or an intermission.
  private markDue = 0;
  private partyDue = 0;
  private previousMark?: number;
  private introducePhase = true;
  private lastWasPressure = false;
  private nativeReply = false;

  private engage(): void {
    this.engaged = true;
    bumpEpoch(this.self);
    this.setPhase(1);
    this.fightTime = 0;
    this.gap = 0.8;
    this.markDue = 3; this.partyDue = 7; this.previousMark = undefined;
    this.introducePhase = true;
    this.lastWasPressure = this.nativeReply = false;
    this.passiveT = this.phaseScript.passive?.first ?? 0;
    this.passiveRuns = 0;
  }

  private setPhase(n: number): void {
    this.phaseAttacks = 0;
    if (n === 1) this.shown.clear();
    this.phase = n;
    this.self.custom.phase = n;
    const bell = this.self.abilities.find(s => s.def.id === 'mech.007');
    if (bell) {
      const power = (this.self.defId === 'boss.unbridled' ? .85 : .72) + (n - 1) * .27;
      const def = { ...bell.def, targeting: 'none' as const, effects: bell.def.effects.map(e =>
        e.type === 'damage' ? { ...e, amount: { power } } : e) };
      // The LAN writer sends a new resolved kit when the ability array changes identity.
      this.self.abilities = this.self.abilities.map(state => state === bell ? { ...state, def } : state);
    }
  }

  private get phaseScript(): PhaseScript {
    return this.script.phases[this.phase - 1];
  }

  private tickEnrage(dt: number): void {
    if (this.vulnerableTime < this.script.enrageAt) return;
    this.enrageT -= dt;
    if (this.enrageT > 0) return;
    this.enrageT = combatBalance.enrageInterval;
    this.world.applyStatus(this.self, ST_ENRAGE, { srcId: this.self.id, stacks: 1 });
    if (!this.enraged) {
      this.enraged = true;
      this.world.announce({content:'boss',id:this.self.defId,field:'enrage'}, 'danger', 3);
    }
  }

  private tickPassive(dt: number): void {
    const p = this.phaseScript.passive;
    if (!p) return;
    this.passiveT -= dt;
    if (this.passiveT > 0) return;
    this.passiveT = p.every * (.88 - .18 * keystonePressure(this.world.depth)) * encounterTempo[this.world.partyMode ?? 'party'].floor;
    p.run(this.world, this.self, this.arena, this.passiveRuns++);
  }

  // ── leaves ──

  private reset(): BtStatus {
    this.cleanup(false);
    return 'success';
  }

  /** shared by reset (wipe) and death: no summons, zones, markers or self-buffs outlive the encounter */
  private cleanup(dead: boolean): void {
    const { self, world } = this;
    bumpEpoch(self);
    this.inter = null;
    const summons = summonsOf(world, self, false);
    const owners = new Set<number>([self.id]);
    for (const s of summons) owners.add(s.id);
    for (const s of summons) {
      if (!s.alive) continue;
      if (dead) world.kill(s, null);
      else world.despawn(s.id);
    }
    removeOwnedZones(world, owners);
    for (const p of world.party(true)) {
      for (const st of p.statuses.slice()) {
        if (st.srcId === self.id && (st.id === ST_SPREAD || st.id === ST_STACK || st.id.startsWith(`st.${self.defId}.`))) {
          world.removeStatus(p, st.id);
        }
      }
    }
    if (dead) return;
    for (const st of [ST_WARD, ST_QUICKEN, ST_ENRAGE, ...(this.script.selfStatuses ?? [])]) {
      if (world.hasStatus(self, st)) world.removeStatus(self, st);
    }
    this.engaged = false;
    this.liningUp = undefined;
    this.planted = false;
    this.setPhase(1);
    this.fightTime = 0;
    this.enrageT = 0;
    this.vulnerableTime = 0;
    this.enraged = false;
    this.passiveT = 0;
    this.passiveRuns = 0;
    this.noPartyT = 0;
    this.lastAbility = null;
    this.history.length = 0;
    this.meleeStreak = 0;
    this.sightLostT = 0;
    this.stallT = 0;
    this.detourPath.length = 0;
  }

  private dormant(): BtStatus {
    const { self, world } = this;
    let seen: Entity | null = null;
    let best = self.aggroRadius * self.aggroRadius;
    for (const p of livingParty(world)) {
      const dx = p.pos.x - self.pos.x;
      const dz = p.pos.z - self.pos.z;
      const d = dx * dx + dz * dz;
      if (d <= best && world.lineOfSight(self.pos, p.pos)) { best = d; seen = p; }
    }
    if (seen) world.alertPack(self, seen.id);
    else if (vdist(self.pos, self.homePos) > 1) this.moveTo(self.homePos, 0.5);
    return 'running';
  }

  private hold(): BtStatus {
    return 'running';
  }

  private phaseDue(): boolean {
    if (this.inter !== null || this.phase >= this.script.phases.length) return false;
    const next = this.script.phases[this.phase];
    return this.self.hp <= this.self.stats.maxHp * next.at;
  }

  private advancePhase(): BtStatus {
    const { self, world, script } = this;
    // a committed wind-up resolves first; the recovery after it is cut short by the transition
    if (self.action) world.interrupt(self, { force: true, lockout: 0 });
    this.liningUp = undefined;
    this.planted = false;
    this.setPhase(this.phase + 1);
    this.introducePhase = true;
    const ps = this.phaseScript;
    world.emit({ type: 'bossPhase', id: self.id, phase: this.phase, of: script.phases.length, defId:self.defId });
    if (ps.announce) world.announce({content:'boss',id:self.defId,field:`phase.${this.phase}.announce`}, 'boss', 3);
    if (ps.quicken) world.applyStatus(self, ST_QUICKEN, { srcId: self.id });
    if (ps.adds) this.summonWave(ps.adds);
    if (ps.intermission) {
      const im = ps.intermission;
      world.applyStatus(self, ST_WARD, { srcId: self.id, duration: im.maxTime + 1 });
      this.summonWave(im.adds);
      im.onStart?.(world, self, this.arena);
      this.inter = { script: im, t: 0, patternT: im.pattern ? im.pattern.first : Infinity, runs: 0 };
      world.announce({content:'boss',id:self.defId,field:`phase.${this.phase}.intermission`}, 'warning', 3);
    }
    this.passiveT = ps.passive ? ps.passive.first : 0;
    this.passiveRuns = 0;
    this.meleeStreak = 0;
    this.gap = Math.max(this.gap, 0.6);
    return 'success';
  }

  private summonWave(adds: readonly { id: string; count: number }[]): void {
    const def = getEnemy(this.self.defId);
    const mults = spawnMults(this.self, def.stats.maxHp, def.stats.power);
    // waves are written for a full party; a smaller party meets proportionally fewer adds
    const counts = adds.map((a) => a.id.includes('dross.add')&&this.self.custom.clinkered?0:addCount(this.world, a.id==='boss.vharn.add.cinder'&&a.count===3&&Number(this.self.custom.threadTokens)>=2?(this.self.custom.threadTokens===4?1:2):a.count));
    const total = counts.reduce((n, c) => n + c, 0);
    const points = edgePoints(this.world, this.arena, total, this.world.rng.range(0, Math.PI * 2));
    let i = 0;
    adds.forEach((a, j) => {
      for (let k = 0; k < counts[j]; k++) summon(this.world, this.self, a.id, points[i++], mults);
    });
  }

  private runIntermission(dt: number): BtStatus {
    const inter = this.inter;
    if (!inter) return 'failure';
    const { self, world } = this;
    inter.t += dt;
    const im = inter.script;
    if (im.toCentre && vdist(self.pos, this.arena.center) > 1.5) this.moveTo(this.arena.center, 1);
    if (im.pattern) {
      inter.patternT -= dt;
      if (inter.patternT <= 0) {
        inter.patternT = im.pattern.every * encounterTempo[this.world.partyMode ?? 'party'].floor;
        im.pattern.run(world, self, this.arena, inter.runs++);
      }
    }
    const addsLeft = summonsOf(world, self, true).length;
    if ((inter.t >= im.minTime && addsLeft === 0) || inter.t >= im.maxTime) {
      this.inter = null;
      if (world.hasStatus(self, ST_WARD)) world.removeStatus(self, ST_WARD);
      this.gap = 0.8;
      return 'success';
    }
    return 'running';
  }

  private aimTarget(aim: CardAim): Entity | null {
    if (aim === 'threat') return this.target;
    if (aim === 'wounded') return markedMember(this.world, this.self, 45, true, this.previousMark);
    const party = livingParty(this.world);
    if (party.length === 0) return null;
    if (aim === 'far') return farthestFrom(party, this.self.pos);
    return this.world.rng.pick(party);
  }

  private cast(): BtStatus {
    const { self, world, cands, candTargets, candWeights } = this;
    // out of sight: walk round to the target for a while; if that does not restore sight, fight from here
    if (this.script.seekSight && this.target && !world.lineOfSight(self.pos, this.target.pos) && this.sightLostT < SIGHT_PATIENCE) return 'failure';
    if (this.liningUp) {
      const {card, target, until} = this.liningUp;
      const distance = vdist(self.pos, target.pos) - self.radius - target.radius;
      if (distance <= card.reach && world.canUse(self, card.ability) === 'ok') {
        if (world.time < until && Math.abs(angleDiff(self.yaw, self.intent.aimYaw)) > .22) return 'running';
        this.liningUp = undefined;
        return this.commitCard(card, target);
      }
      this.liningUp = undefined;
      return 'failure';
    }
    cands.length = 0;
    candTargets.length = 0;
    const band = (self.custom.band ?? 1) as Band;
    const hand = phaseCards(this.phaseScript, band, world.partyMode === 'solo');
    // Keep the opener and pressure lanes. After teaching the opening pair, rotate
    // one native slot through unseen, level-appropriate attacks in longer fights.
    const reserve = this.phaseAttacks >= 2 && this.script.phases.length >= 3
      ? this.phaseScript.deck.find(card => !hand.includes(card) && !this.shown.has(card.ability) &&
          (!card.minBand || card.minBand <= band) && card.weight > 0 && card.kind !== 'signature' &&
          world.canUse(self, card.ability) === 'ok' && this.target &&
          vdist(self.pos, this.target.pos) <= card.reach + self.radius + this.target.radius)
      : undefined;
    for (const activeCard of hand) {
      const card = reserve && activeCard === hand.at(-1) ? reserve : activeCard;
      if (world.canUse(self, card.ability) !== 'ok') continue;
      const t = this.aimTarget(card.aim);
      if (!t) continue;
      if (card.reach !== Infinity && vdist(self.pos, t.pos) - self.radius - t.radius > card.reach) continue;
      cands.push(card);
      candTargets.push(t);
    }
    if (cands.length === 0) return 'failure';
    // Give each due pressure lane the first playable turn; interleave the boss's own deck between deadlines.
    const mark = this.script.mark ?? WEAK_LINK;
    const dueAt = (c: DeckCard) => c.ability === mark ? this.markDue : c.kind === 'signature' ? this.partyDue : Infinity;
    // Introduce the first playable native card in the authored teaching order. Never stall an
    // out-of-reach party or interrupt an intermission to do this; due pressure can still fire.
    const introduction = this.introducePhase ? cands.find(c => dueAt(c) === Infinity) : undefined;
    const fresh = reserve && cands.includes(reserve) ? reserve : undefined;
    // After a mark/party pair or an answered signature, give the formation a positional
    // or threat mechanic. If none is playable, keep the pressure deadlines moving.
    const reply = this.nativeReply && cands.some(c => dueAt(c) === Infinity);
    const oldest = Math.min(...cands.map(dueAt));
    const active = (c: DeckCard) => introduction ? c === introduction :
      fresh && (reply || oldest > this.fightTime) ? c === fresh : reply ? dueAt(c) === Infinity :
      dueAt(c) === (oldest <= this.fightTime ? oldest : Infinity);
    const alternate = cands.some(c => active(c) && c.ability !== this.lastAbility);
    const eligible = (c: DeckCard) => active(c) && (!alternate || c.ability !== this.lastAbility);
    const forceRanged = this.meleeStreak >= 2 && cands.some(c => eligible(c) && c.kind !== 'melee');
    const next=suggestedSteps(world,self,this.phase);
    let total = 0;
    candWeights.length = 0;
    for (const c of cands) {
      let w = eligible(c) && (!forceRanged || c.kind !== 'melee') ? c.weight : 0;
      if (this.history.includes(c.ability)) w *= 0.35;
      if(next.includes(c.ability))w*=3;
      candWeights.push(w);
      total += w;
    }
    if (total <= 0) return 'failure';
    let r = world.rng.next() * total;
    let pick = cands.length - 1;
    for (let i = 0; i < cands.length; i++) {
      r -= candWeights[i];
      if (r <= 0 && candWeights[i] > 0) { pick = i; break; }
    }
    const card = cands[pick];
    const t = candTargets[pick];
    const facing = yawTo(self.pos, t.pos);
    if (Math.abs(angleDiff(self.yaw, facing)) > .38) {
      // Turn during the gap, before committing the telegraph. Keep the same roll
      // until the victim is lined up, moves out of reach, or becomes invalid.
      this.liningUp = {card, target:t, until:world.time+.34};
      self.intent.aimYaw = facing;
      self.targetId = t.id;
      return 'running';
    }
    return this.commitCard(card,t);
  }

  private commitCard(card: DeckCard, t: Entity): BtStatus {
    const {world,self} = this;
    if (!world.tryUseAbility(self, card.ability, { yaw: yawTo(self.pos, t.pos), point: vcopy(t.pos), targetId: t.id })) return 'failure';
    // heavy blows are aimed at a guardian; against anyone else they land where the target stood when the wind-up began
    if (t.role !== 'tank' && self.action && isTankbuster(self, card.ability)) self.action.targetId = null;
    const mark = this.script.mark ?? WEAK_LINK;
    if (card.ability === mark || card.kind === 'signature') {
      const due = this.fightTime + self.abilities.find(s => s.def.id === card.ability)!.def.cooldown;
      if (card.ability === mark) { this.markDue = due; this.previousMark = t.id; }
      else this.partyDue = due;
    }
    const pressure = card.ability === mark || card.kind === 'signature';
    this.nativeReply = pressure && (this.nativeReply || this.lastWasPressure);
    this.lastWasPressure = pressure;
    if (!pressure) {
      this.introducePhase = false;
      this.shown.add(card.ability);
      this.phaseAttacks++;
    }
    this.lastAbility = card.ability;
    this.history.push(card.ability);
    if (this.history.length > 3) this.history.shift();
    if (card.kind === 'melee') this.meleeStreak++;
    else this.meleeStreak = 0;
    const aggression = typeof self.custom.aggression === 'number' && self.custom.aggression > 0 ? self.custom.aggression : 1;
    this.gap = this.script.gap * (.82 - .15 * keystonePressure(world.depth)) * encounterTempo[world.partyMode ?? 'party'].bossGap / Math.max(0.25, aggression);
    return 'success';
  }

  private approach(dt: number): BtStatus {
    const t = this.target;
    if (!t) return 'running';
    const self = this.self;
    if (this.detourPath.length > 0) {
      // walk the re-planned path off whatever the big body was caught on, until sight or reach returns
      this.detourT -= dt;
      while (this.detourPath.length > 0 && vdist(this.detourPath[0], self.pos) < 0.5) this.detourPath.shift();
      const wp = this.detourPath[0];
      const near = vdist(self.pos, t.pos) <= self.radius + t.radius + 1.5;
      if (wp && this.detourT > 0 && !near) {
        const dx = wp.x - self.pos.x;
        const dz = wp.z - self.pos.z;
        const d = Math.hypot(dx, dz);
        self.intent.move.x = dx / d;
        self.intent.move.z = dz / d;
        if (this.sightLostT > 0 || this.detourPath.length > 1) return 'running';
      }
      this.detourPath.length = 0;
      this.restartStallWatch();
    }
    const stop = self.radius + t.radius + 1;
    const remaining = vdist(self.pos, t.pos) - stop;
    // Brake on the last stride and hold a stable stance through small target corrections.
    if (remaining <= 0) this.planted = true;
    if (remaining > .32 || this.sightLostT > 0) this.planted = false;
    if (!this.planted) {
      const speed = Math.min(1, Math.max(.32, remaining / .95));
      getNav(this.world).moveToward(self, this.world, t.pos, {stopDist:stop, speed});
    }
    if (this.script.seekSight) this.watchStall(dt, t.pos);
    return 'running';
  }

  private restartStallWatch(): void {
    this.stallT = 0;
    this.stallFrom.x = this.self.pos.x;
    this.stallFrom.z = this.self.pos.z;
  }

  /**
   * The grid path is planned for a small body; a big one can catch on a column or a wall corner and push into it
   * forever. A boss that keeps trying to walk but does not move re-plans with room for its own body (every waypoint
   * pushed out to where the whole body fits) and walks that path for a while.
   */
  private watchStall(dt: number, goal: Vec2): void {
    const self = this.self;
    if (Math.hypot(self.intent.move.x, self.intent.move.z) <= 0.1) {
      this.restartStallWatch();
      return;
    }
    this.stallT += dt;
    if (this.stallT < STALL_WINDOW) return;
    if (vdist(self.pos, this.stallFrom) < STALL_DIST) this.planDetour(goal);
    this.restartStallWatch();
  }

  private planDetour(goal: Vec2): void {
    const { self, world } = this;
    const path = getNav(world).findPath(self.pos, goal);
    this.detourPath.length = 0;
    if (!path) return;
    // the grid path's legs cut corners at a small body's clearance: walk them in 1 m steps, each pushed out to where
    // the whole body fits
    const r = self.radius + DETOUR_MARGIN;
    let from: Vec2 = self.pos;
    for (const wp of path) {
      const steps = Math.max(1, Math.ceil(vdist(from, wp)));
      for (let k = 1; k <= steps; k++) {
        const p = { x: from.x + ((wp.x - from.x) * k) / steps, z: from.z + ((wp.z - from.z) * k) / steps };
        const fit = world.isWalkable(p, r) ? p : world.nearestWalkable(p, r);
        if (vdist(fit, self.pos) > 0.5) this.detourPath.push(fit);
      }
      from = wp;
    }
    this.detourT = DETOUR_TIME;
  }

  private moveTo(goal: Vec2, stopDist: number): void {
    getNav(this.world).moveToward(this.self, this.world, goal, { stopDist });
  }
}

function isTankbuster(self: Entity, abilityId: string): boolean {
  const st = self.abilities.find((a) => a.def.id === abilityId);
  return !!st && !!st.def.tags && st.def.tags.includes('tankbuster');
}

export const bossThresholds=new Map<string,number[]>();
export function registerBossBrain(script: BossScript): void {
  const authored=bindGameplay('boss',script.id,script);
  if(authored!==script){for(const k of Object.keys(script))Reflect.deleteProperty(script,k);Object.assign(script,authored);}
  const cards = getEnemy(script.id).abilities;
  const mark = script.mark ?? WEAK_LINK;
  markAbilities.add(mark);
  if (!cards.includes(mark)) cards.push(mark);
  for (const phase of script.phases) {
    if (!phase.deck.some(c => c.ability === mark))
      phase.deck.push({ ability: mark, ...(mark === WEAK_LINK ? { pattern: 'MP-005' } : {}), kind: 'ranged', aim: 'wounded', reach: 45, weight: 1 });
    bandDecks.delete(phase);
  }
  bossThresholds.set(script.id,script.phases.slice(1).map(p=>p.at));
  registerBrain(script.id, (self, world) => new BossBrain(self, world, script));
}
