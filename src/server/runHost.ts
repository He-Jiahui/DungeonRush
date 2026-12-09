import { createLanSession } from '../game/session';
import { createAutoplayBrain, createCompanionBrain } from '../ai';
import { idleIntent } from '../net/netSession';
import { seatRole, type PartySeat, type CompanionPicks } from '../core/types';
import type { RunOptions, SeatSpec, Intent, SimEvent, RunResult } from '../core/types';
import { applyTuning, TUNING } from '../core/tuning';
import { contentHash } from '../net/contentHash';
type Driver = 'player' | 'idle' | 'companion' | 'bot';
type Change =
  | { tick: number; seat: PartySeat; idle: true }
  | { tick: number; seat: PartySeat; driver: Driver; name: string }
  | { tick: number; seat: PartySeat; intent: Intent }
  | { tick: number; abandon: true };
export interface Recording {
  version: 4;
  hash: string;
  options: RunOptions;
  seats: SeatSpec[];
  aiPicks: Partial<CompanionPicks>;
  rules: { run: typeof TUNING.run; player: typeof TUNING.player };
  changes: Change[];
  ticks: number;
  result: RunResult | null;
}
export class RunHost {
  readonly session;
  readonly record: Recording | null;
  constructor(options: RunOptions, seats: SeatSpec[], record: boolean, aiPicks: Partial<CompanionPicks> = {}) {
    this.session = createLanSession(options, seats, aiPicks);
    this.record = record
      ? {
          version: 4,
          hash: contentHash(),
          options,
          seats,
          aiPicks,
          rules: structuredClone({ run: TUNING.run, player: TUNING.player }),
          changes: [],
          ticks: 0,
          result: null,
        }
      : null;
  }
  entity(seat: PartySeat) {
    return this.session.world.party(true).find((e) => e.partySeat === seat)!;
  }
  drive(seat: PartySeat, driver: Driver, name: string) {
    const e = this.entity(seat);
    this.session.world.clearInputBuffer(e);
    e.intent = idleIntent();
    e.name = name;
    e.kind = driver === 'companion' ? 'companion' : 'player';
    e.brain =
      driver === 'bot'
        ? createAutoplayBrain(seatRole(seat), () => this.session.run)
        : driver === 'companion'
          ? createCompanionBrain(seatRole(seat),{depth:this.session.run.options.depth,lead:this.session.run.options.companionLead,getRun:()=>this.session.run})
          : null;
    this.record?.changes.push({ tick: this.session.world.tick, seat, driver, name });
  }
  idle(seat: PartySeat) {
    const e = this.entity(seat);
    this.session.world.clearInputBuffer(e);
    e.intent = idleIntent();
    this.record?.changes.push({ tick: this.session.world.tick, seat, idle: true });
  }
  input(seat: PartySeat, intent: Intent) {
    const e = this.entity(seat);
    if (e.brain) return;
    if (intent.targetId !== null) e.targetId = intent.targetId;
    const use = [...new Set([...e.intent.use, ...intent.use])].slice(0, 8);
    const placements = [...(e.intent.placements ?? []).filter(p=>!intent.use.includes(p.abilityId)), ...(intent.placements ?? [])].filter(p=>use.includes(p.abilityId));
    e.intent = { ...intent, use, ...(placements.length ? {placements} : {}), ...(intent.interact||e.intent.interact?{interact:true}:{}), ...(intent.jump||e.intent.jump?{jump:true}:{}) };
    this.record?.changes.push({ tick: this.session.world.tick, seat, intent: structuredClone(intent) });
  }
  abandon() {
    this.record?.changes.push({ tick: this.session.world.tick, abandon: true });
    this.session.director.abandon();
  }
  private autonomous = false;
  step(): SimEvent[] {
    // Without a human navigator, companions advance the dungeon objectives themselves.
    const autonomous = this.session.world.party(true).every((e) => e.kind === 'companion');
    if (autonomous !== this.autonomous) {
      this.autonomous = autonomous;
      for (const e of this.session.world.party(true))
        if (e.kind === 'companion')
          e.brain = autonomous ? createAutoplayBrain(e.role!, () => this.session.run) : createCompanionBrain(e.role!,{depth:this.session.run.options.depth,lead:this.session.run.options.companionLead,getRun:()=>this.session.run});
    }
    const events = this.session.step();
    for (const e of this.session.world.party(true)) if (!e.brain) { e.intent.use = []; delete e.intent.placements; }
    if (this.record) {
      this.record.ticks = this.session.world.tick;
      this.record.result = this.session.run.result;
    }
    return events;
  }
}
export function replay(r: Recording) {
  if (r.version !== 4 || r.hash !== contentHash()) throw Error('Recording version mismatch');
  const saved = structuredClone({ run: TUNING.run, player: TUNING.player });
  try {
    applyTuning(r.rules);
    const run = new RunHost(r.options, r.seats, false, r.aiPicks);
    let i = 0;
    for (let tick = 0; tick < r.ticks; tick++) {
      while (r.changes[i]?.tick === tick) {
        const c = r.changes[i++];
        if ('abandon' in c) run.abandon();
        else if ('idle' in c) run.idle(c.seat);
        else if ('driver' in c) run.drive(c.seat, c.driver, c.name);
        else run.input(c.seat, c.intent);
      }
      run.step();
    }
    return run.session.run.result;
  } finally {
    applyTuning(saved);
  }
}
