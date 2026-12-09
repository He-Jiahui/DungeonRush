import { pressureHit, warnedBeats } from '../core/castResponse';
import { pointInShape, vdist } from '../core/math';
import type { AbilityDef, Entity, ForecastBlow, IWorld, Vec2 } from '../core/types';
import { bandOf, pattern, severityOf, type Severity } from '../mechanics/library';
import { allEffectsOf } from './common';
import { SlipLedger, delay } from './slips';
export interface Forecast {
  event: string;
  source: number;
  member: number;
  patternId?: string;
  at: number;
  loss: number;
  severity: Severity;
  fatal: boolean;
  partyFail: boolean;
  avoidable: boolean;
}
export const loadOf = (e: Entity) =>
  e.tags.includes('rank.great')
    ? 6
    : e.tags.some((t) => t.startsWith('duty.'))
      ? 2
      : e.tier === 'minion'
        ? 0.5
        : e.tier === 'normal'
          ? 1
          : e.tier === 'elite'
            ? 3
            : 8;
function scaledStrike(w: IWorld, src: Entity, def: AbilityDef, target: Entity) {
  let strike = 0;
  allEffectsOf(def, (e) => {
    if (e.type === 'damage') strike += w.evalScaling(e.amount, src, target);
    if (e.type === 'custom' && typeof e.params?.partyHitPower === 'number')
      strike += w.evalScaling({ power: e.params.partyHitPower }, src, target);
  });
  return strike;
}
export function estimateHit(w: IWorld, src: Entity, def: AbilityDef, target: Entity) {
  const hit = pressureHit(def);
  return w.estimateLoss(src, target, hit ? w.evalScaling(hit.amount, src, target, hit.school ?? def.school) : scaledStrike(w,src,def,target), def);
}
export class Slate {
  readonly band;
  readonly slips;
  releasedPointAt = -Infinity;
  firstClutch = '';
  pressure = 0;
  phase = 'Lull';
  trouble = false;
  forecast: Forecast[] = [];
  wedges: number[] = [];
  lowSince = 0;
  opened = 0;
  updated = -Infinity;
  loadCap = 9;
  extras = 0;
  counters = { humanKicks: 0, companionKicks: 0, mergeAttempts: 0, refusals: {} as Record<string, number> };
  way: { reason: string; candidate: number | null; pointUntil: number; gather: Vec2 | null } = {
    reason: 'idle',
    candidate: null,
    pointUntil: 0,
    gather: null,
  };
  private recent: { at: number; amount: number }[] = [];
  private packs = new Set<number>();
  private rolls = new Map<string, number>();
  constructor(
    readonly world: IWorld,
    readonly depth: number,
  ) {
    this.band = bandOf(depth);
    this.slips = new SlipLedger(world.seed, depth);
    world.onEvent((ev) => {
      if (ev.type === 'abilityRelease' && ev.abilityId.startsWith('ai.point')) this.releasedPointAt = world.time;
      if (ev.type === 'interrupted' && ev.byId !== null) {
        const by = world.getEntity(ev.byId);
        if (by?.kind === 'player') this.counters.humanKicks++;
        else if (by?.kind === 'companion') this.counters.companionKicks++;
      }
      if (ev.type !== 'damage') return;
      const target = world.getEntity(ev.targetId);
      if (target?.team !== 'party') return;
      if (target.role === 'tank') this.recent.push({ at: world.time, amount: ev.amount });
      if (
        this.slips.entries.some(
          (e) =>
            e.result === 'taken' &&
            e.member === target.id &&
            world.time - e.at < 3 &&
            e.event.startsWith(ev.srcId + ':' + ev.abilityId + ':'),
        )
      )
        this.slips.charge(target.id, world.time, ev.amount);
    });
  }
  roll(key: string) {
    let v = this.rolls.get(key);
    if (v === undefined) {
      v = this.slips.rng.next();
      this.rolls.set(key, v);
      if (this.rolls.size > 512) this.rolls.delete(this.rolls.keys().next().value!);
    }
    return v;
  }
  update() {
    const w = this.world,
      now = w.time;
    if (now - this.updated < 0.09999) return;
    const dt = Math.min(1, now - this.updated);
    this.updated = now;
    const party = w.party(),
      engaged = w.hostiles().filter((e) => e.inCombat);
    const tank = party.find((e) => e.role === 'tank');
    const healers = party.filter((e) => e.role === 'healer');
    const mean = party.reduce((n, e) => n + e.hp / e.stats.maxHp, 0) / Math.max(1, party.length);
    this.recent = this.recent.filter((e) => now - e.at <= 4);
    this.loadCap = Math.ceil((8 + this.band) * (w.party(true).length <= 3 ? 0.6 : 1));
    const p =
      0.4 * Math.min(1.5, this.recent.reduce((n, e) => n + e.amount, 0) / (0.4 * (tank?.stats.maxHp ?? 950))) +
      0.25 * Math.min(1.5, (1 - mean) / 0.5) +
      0.2 * Math.max(0, 1 - Math.min(1, ...healers.map((h) => h.resource / Math.max(1, h.stats.maxResource))) / 0.6) +
      0.15 * Math.min(1.5, engaged.reduce((n, e) => n + loadOf(e), 0) / this.loadCap);
    this.pressure += (p - this.pressure) * dt;
    if (this.pressure >= [0.3, 0.34, 0.38, 0.42][this.band - 1]) this.lowSince = now;
    this.forecast = [];
    this.wedges = [];
    const plans = new Map<Entity, { event: Forecast; blow: ForecastBlow }[]>();
    const plan = (m: Entity, event: Omit<Forecast,'member'|'loss'|'fatal'>, blow: Omit<ForecastBlow,'at'>) => {
      const list = plans.get(m) ?? [];
      list.push({ event: {...event,member:m.id,loss:0,fatal:false}, blow: {...blow,at:event.at} });
      plans.set(m,list);
    };
    for (const e of engaged) {
      if (
        e.abilities.some((a) => {
          const r = pattern(a.def.pattern);
          return r?.family === 'T' || r?.id === 'MP-079';
        })
      )
        this.wedges.push(e.id);
      const a = e.action;
      if (!a || a.phase === 'recovery' || (a.phase === 'windup' && a.t < .12)) continue;
      const def = e.abilities.find((x) => x.def.id === a.abilityId)?.def;
      if (!def) continue;
      const row = pattern(def.pattern);
      if (!a.telegraph && !row && !a.warnedIds) continue;
      const meta = {event: castKey(e,now), source: e.id, patternId: row?.id,
        severity: row ? severityOf(row, this.band, def) : 'strike' as const, partyFail: !!row?.partyFail};
      if (a.warnedIds) {
        const beats = warnedBeats(e,def,3);
        for (const m of party) {
          if (!a.warnedIds.includes(m.id)) continue;
          for (const {inSeconds,hit} of beats) {
            plan(m, {...meta, at:now+inSeconds, avoidable:false},
              {source:e, strike:hit.amount, school:hit.school??def.school, abilityId:def.id, unavoidable:true});
          }
        }
        continue;
      }
      const left = a.phase === 'channel' ? a.tickLeft : a.duration-a.t;
      if (left > 3) continue;
      for (const m of party) {
        if (!row?.partyFail && (a.telegraph ? !pointInShape(a.telegraph,m.pos,m.radius) :
          a.targetId!==m.id && !row?.tags.includes('pulse') && !row?.tags.includes('signature'))) continue;
        plan(m,{...meta,at:now+left,avoidable:!!a.telegraph&&!row?.partyFail&&!row?.tags.includes('unavoidable')},
          {source:e,strike:scaledStrike(w,e,def,m),school:def.school,abilityId:def.id});
      }
    }
    for (const z of w.zones) {
      const left = z.delayLeft > 0 ? z.delayLeft : z.def.trap ? 0 : Math.max(0,z.tickLeft);
      if (z.team !== 'hostile' || left > 3 || (z.delayLeft <= 0 && z.timeLeft > 0 && left > z.timeLeft)) continue;
      const owner = w.getEntity(z.ownerId),
        def = owner?.abilities.find((a) => a.def.id === z.abilityId)?.def;
      const row = pattern(def?.pattern);
      for (const m of party) {
        if (!pointInShape(z.shape, m.pos, m.radius)) continue;
        let raw = z.def.neutralDamage ?? 0;
        for (const e of z.def.onTick)
          if (e.type === 'damage')
            raw +=
              ((e.amount.base ?? 0) +
                (e.amount.power ?? 0) * (owner?.stats.power ?? 0) +
                (e.amount.targetMaxHpPct ?? 0) * m.stats.maxHp) *
              z.amountMult;
        plan(m,{event:'zone:'+z.id,source:z.ownerId,at:now+left,patternId:row?.id,
          severity:row?severityOf(row,this.band,def):'strike',partyFail:!!row?.partyFail,avoidable:z.followId!==m.id},
          {source:z.def.neutralDamage!==undefined ? null : owner??null,strike:raw,school:z.school??def?.school,abilityId:z.abilityId});
      }
    }
    for (const [member, entries] of plans) {
      const losses = w.projectBlows(member,entries.map(x=>x.blow));
      entries.forEach(({event},i) => {
        const {loss,hpBefore} = losses[i];
        event.loss = loss; event.fatal = (loss > 0 && loss >= .9*hpBefore) || event.severity==='knell' || event.partyFail;
        this.forecast.push(event);
      });
    }
    this.forecast.sort((a,b)=>a.at-b.at || a.source-b.source || a.member-b.member);
    if (!engaged.length) {
      this.opened = now;
      this.firstClutch = '';
      this.packs.clear();
      this.extras = 0;
    } else {
      for (const e of engaged) if (e.packId !== null) this.packs.add(e.packId);
      this.extras = Math.max(0, this.packs.size - 1);
    }
    const spike = this.forecast.some((h) => h.at - now <= 2 && (h.severity === 'breaker' || h.severity === 'knell'));
    this.phase = !engaged.length
      ? 'Lull'
      : spike
        ? 'Spike'
        : mean < 0.6
          ? 'Recovery'
          : now - this.opened < 4
            ? 'Opening'
            : engaged.some((e) => e.tier === 'boss' && e.hp / e.stats.maxHp < 0.25)
              ? 'Burn'
              : 'Steady';
    this.trouble = mean < 0.5 || this.phase === 'Recovery' || w.party(true).some((e) => !e.alive || e.downed);
  }
  effective(m: Entity) {
    return Math.max(
      0,
      (m.hp -
        this.forecast.filter((f) => f.member === m.id && f.at - this.world.time <= 2).reduce((n, f) => n + f.loss, 0)) /
        m.stats.maxHp,
    );
  }
  dump() {
    return {
      pressure: this.pressure,
      phase: this.phase,
      forecast: this.forecast,
      wedges: this.wedges,
      way: this.way,
      counters: this.counters,
      ledger: this.slips.entries,
    };
  }
}
const keys = new WeakMap<NonNullable<Entity['action']>, string>();
export function castKey(e: Entity, now: number) {
  const a = e.action;
  if (!a) return `${e.id}:idle`;
  let key = keys.get(a);
  if (!key) {
    key = `${e.id}:${a.abilityId}:${Math.round((now - a.t) * 60)}`;
    keys.set(a, key);
  }
  return key;
}
const shared = new WeakMap<IWorld, Slate>();
export function getSlate(w: IWorld, depth: number) {
  let s = shared.get(w);
  if (!s) {
    s = new Slate(w, depth);
    shared.set(w, s);
  }
  s.update();
  return s;
}
export const slateDump = (w: IWorld) => shared.get(w)?.dump() ?? null;
