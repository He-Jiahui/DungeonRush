import { FACING_LOCK, pressureHit } from '../core/castResponse';
import { groundPoint } from '../core/groundCast';
import { clamp, vdist, yawTo } from '../core/math';
import type { AbilityDef, ActionState, EffectCtx, Entity, Vec2 } from '../core/types';
import { sampleCurve } from '../objects/curve';
import { runEffects } from '../sim/effects';
import { contacts } from '../sim/hitVolume';
import { consumeTrapReadiness } from '../sim/followups';
import { factor } from '../sim/gear/engine';
import { telegraphFor } from '../sim/shapes';
import { lockSelections } from '../sim/skillPlacement';
import { finishStrike } from '../sim/strikeFeedback';
import type { World } from '../sim/world';
import { flowRelease } from '../timeline/flows';
import { programFor, type Block, type Cue, type Program } from './compile';
import { Logic } from './logic/interpreter';
import type { Value } from './model';

const epsilon = 1e-9;
const tempo = (e: Entity) => 1 / (1 + e.stats.haste + (e.stats.brisk ?? 0)) / Number(e.custom.beatHaste ?? 1);
interface Active {
  scope?: Map<string,Value>;
  remaining: number;
  seen?: Map<number, number>;
  origin?: Vec2;
  yaw?: number;
  moved?: number;
  applied?: boolean;
}

function mark(def: AbilityDef, e: Entity, yaw: number, point: Vec2, target: Entity | null) {
  const shape = telegraphFor(def, e.team === 'hostile', e.pos, yaw, point, target);
  if (shape?.kind === 'circle' && shape.radius && e.stats.reach && def.effects.some(f => f.type === 'damage' && f.impactField === 'blast'))
    shape.radius *= 1 + e.stats.reach;
  return shape;
}

/** One host-only cursor per cast. Only its section index and local clock leave the host. */
export class Playback {
  readonly logic?:Logic;
  source?:string;
  private blending=false;
  private left=false;
  readonly program: Program;
  readonly active = new Map<Cue, Active>();
  readonly visits: number[];
  readonly rates = new Map<number, number>();
  readonly links = new Map<number, number>();
  readonly hits = new Set<string>();
  private committed = false;
  private commitContext?: EffectCtx;
  private entries = 0;
  private entryTick = -1;
  private destination?: number;
  private stopped = false;
  private readonly pressure;

  constructor(readonly w: World, readonly e: Entity, readonly def: AbilityDef, readonly a: ActionState,
    readonly advertised: number, graphStep = false) {
    this.program = programFor(def);
    this.visits = this.program.blocks.map(() => 0);
    if(this.program.logic||graphStep)this.logic=new Logic(this);
    this.pressure = e.team === 'hostile' ? pressureHit(def)?.unavoidable : undefined;
  }

  get block() { return this.program.blocks[this.a.section]; }
  jump(id:string){this.destination=this.program.blocks.findIndex(b=>b.id===id);}
  rate(index:number,value:number){
    if(!(value>0)||index<0)return;
    const old=this.rates.get(index)??this.program.blocks[index].rate??1;
    this.rates.set(index,value);
    if(index!==this.a.section)return;
    const progress=this.a.duration?this.a.t/this.a.duration:0;
    this.a.duration=this.duration(this.block);
    this.a.t=this.a.duration*progress;
    this.retime(old/value);
  }
  private retime(scale:number){
    if(scale===1)return;
    for(const [n,s] of this.active)if(n.class==='Pulse')this.a.tickLeft=s.remaining*=scale;
  }
  get live() { return !this.stopped && this.e.alive && this.e.action === this.a; }
  get time() {
    const { t, duration } = this.a;
    return this.block.start + this.block.span * (duration > 0 ? Math.min(1, t / duration) : 1);
  }
  get target() {
    const t = this.w.getEntity(this.a.targetId ?? -1);
    return t?.alive ? t : null;
  }
  private duration(b: Block) {
    const { e, def } = this;
    const scale = !b.timeScale || b.timeScale === 'fixed' || b.tag === 'channel' && this.pressure ||
      b.tag === 'windup' && def.id.startsWith('ai.point') ? 1 : tempo(e);
    const extra = b.tag === 'windup' && def.id === 'boss.vharn.pyre' ? .25 * Number(e.custom.threadTokens ?? 0) : 0;
    const seconds = (Math.max(0, b.span) + extra) * scale / (this.rates.get(b.index) ?? b.rate ?? 1);
    if (b.tag === 'windup' && this.pressure) return Math.max(1.6, this.advertised, seconds);
    return Math.max(b.minSeconds ?? 0, seconds);
  }

  prepare(start?: string) {
    const { w, a, program, pressure } = this;
    const entry = start && program.blocks.find(b => b.id === start);
    const block = entry || program.blocks[program.entry];
    a.section = block.index;
    a.phase = block.phase ?? 'windup';
    a.duration = this.duration(block);
    if (pressure) a.warnedIds = pressure === 'party' ? w.party().map(m => m.id) : this.target ? [this.target.id] : [];
    const tell = [...block.covering, ...block.cues].find(n => n.class === 'Telegraph' && n.at <= block.start);
    a.telegraph = tell || !program.states.some(n => n.class === 'Telegraph') ? this.telegraph(tell) : null;
    lockSelections(w, this.context(), program.selections, 'start');
  }

  private telegraph(tell?: Cue) {
    const { def, e, a } = this;
    const source = tell?.telegraph !== undefined && tell.telegraph !== def.telegraph ? { ...def, telegraph: tell.telegraph } : def;
    return mark(source, e, a.yaw, a.aimPoint, this.target);
  }
  context(): EffectCtx {
    const { w, e, a } = this;
    let amountMult = w.rt(e).castSnapshot?.potency ?? 1;
    const curve = this.program.curves.find(c => c.id === 'power');
    if (curve) amountMult *= Math.max(0, sampleCurve(curve.keys, this.time));
    return { caster: e, abilityId: a.abilityId, origin: { x: e.pos.x, z: e.pos.z }, yaw: a.yaw,
      aimPoint: { x: a.aimPoint.x, z: a.aimPoint.z }, target: this.target, amountMult };
  }
  private commit() {
    const { w, e, a, def } = this;
    const ctx = this.commitContext = this.context();
    this.committed = true;
    lockSelections(w, ctx, this.program.selections, 'release');
    // Body separation on the release tick must not move an advertised hostile lane.
    if (e.team === 'hostile' && (a.telegraph?.kind === 'cone' || a.telegraph?.kind === 'line')) ctx.origin = { ...a.telegraph.pos };
    flowRelease(w, e, def, undefined, this.logic);
    w.emit({ type: 'abilityRelease', id: e.id, abilityId: def.id, yaw: a.yaw, pos: { ...ctx.origin },
      aimPoint: { x: a.aimPoint.x, z: a.aimPoint.z }, feel: def.feel ?? 'small' });
    consumeTrapReadiness(w, e, def.id);
    this.logic?.send('commit');
  }
  private settle() {
    if (!this.commitContext) return;
    const { w, e, def, a } = this;
    const strike = w.currentCast?.strike;
    if (strike?.until === 'release') finishStrike(w, strike, e.id, def.id, this.commitContext.origin);
    this.commitContext = undefined;
    if (!e.alive) return;
    if (def.gain && factor(e, 'brimful') && e.resource >= e.stats.maxResource)
      e.custom.gearBank = Math.min(30, Number(e.custom.gearBank ?? 0) + def.gain);
    if (def.gain) e.resource = clamp(e.resource + def.gain, 0, Math.max(0, e.stats.maxResource));
    if (def.id === e.loadout.dodge) w.gear.signal(e, { kind: 'onDodge', ability: def.id });
    if (def.comboNext) {
      e.comboNext = def.comboNext;
      e.comboTimer = def.comboWindow ?? 1;
    }
    if (!this.block.phase) a.phase = 'recovery';
    a.telegraph = null;
  }
  private deliver(n: Cue) {
    const { w, e } = this;
    const ctx = this.commitContext ?? this.context();
    const echo = w.rt(e).castSnapshot?.echo;
    this.source=n.key;
    runEffects(w, n.effects, ctx, w.newSerial());
    if (echo && e.alive && n.class === 'Effects')
      runEffects(w, n.effects, { ...ctx, amountMult: (ctx.amountMult ?? 1) * echo }, w.newSerial());
    this.source=undefined;
    if(this.live&&n.class==='Effects'&&!this.hits.has(n.key)&&n.effects.some(f=>f.type==='damage'))this.logic?.send('miss',n.key);
  }

  private retarget() {
    const { w, e, a, def, target } = this;
    if (!target || w.rt(e).fixedPlacement) return;
    if (def.targeting === 'ground') {
      a.aimPoint = groundPoint(w, e.pos, def.range, target.pos);
      if (vdist(e.pos, a.aimPoint) > .05) a.yaw = yawTo(e.pos, a.aimPoint);
    } else {
      a.yaw = yawTo(e.pos, target.pos);
      a.aimPoint = { x: target.pos.x, z: target.pos.z };
    }
    e.yaw = a.yaw;
  }
  private interval(n: Cue) {
    const b = this.block;
    const scale = this.pressure || b.timeScale !== 'haste' && b.timeScale !== 'weapon' ? 1 : tempo(this.e);
    return Math.max(.001, Number(n.params?.interval)) * scale / (this.rates.get(b.index) ?? b.rate ?? 1);
  }
  private pulse(n: Cue) {
    const { w, e, a, def } = this;
    const index = a.pulseIndex = (a.pulseIndex ?? 0) + 1;
    w.withChannelPulse(e, def.id, w.rt(e).cast, index, () => {
      const route = w.rt(e).circuit, circuit = def.circuit;
      if (circuit && route) {
        const target = w.hostiles().filter(t => t.alive && !route.visited.has(t.id) &&
          vdist(t.pos, route.origin) <= circuit.radius && w.lineOfSight(e.pos, t.pos))
          .sort((u, v) => vdist(e.pos, u.pos) - vdist(e.pos, v.pos) || u.id - v.id)[0];
        if (!target || route.visited.size >= circuit.maxTargets) return;
        route.visited.add(target.id);
        a.targetId = target.id; a.yaw = yawTo(e.pos, target.pos); a.aimPoint = { ...target.pos };
        w.applyEffects(e, [{ type: 'dash', direction: 'toTarget', distance: circuit.radius * 2, duration: 0,
          through: true, iframes: true }], { target, yaw: a.yaw });
      }
      this.source=n.key;
      if (n.effects.length) runEffects(w, n.effects, this.context(), w.newSerial());
      if(this.live)this.logic?.send('pulse',n.key);
    });
    this.source=undefined;
  }

  emitFx(n:Cue,point=this.a.aimPoint) {
    if(!n.fx)return;
    this.w.emit({type:'objectFx',id:this.e.id,castId:this.a.castId,abilityId:this.def.id,
      asset:n.fx.asset,point:{...point},yaw:this.a.yaw,timelineKey:'$fx:'+n.key});
  }

  private sample(n: Cue, state: Active) {
    const { w, e, a } = this, volume = n.volume!;
    const anchor = volume.anchor === 'caster' ? e.pos : volume.anchor === 'target' ? this.target?.pos : a.aimPoint;
    if (!anchor) return;
    const pos = volume.follow ? anchor : (state.origin ??= { ...anchor });
    const yaw = volume.follow ? a.yaw : (state.yaw ??= a.yaw);
    const seen = state.seen ??= new Map();
    const targets = contacts(w, e, volume, pos, yaw).filter(t => (seen.get(t.id) ?? -1) <= w.time);
    for (const target of targets) {
      if (!this.live) break;
      const rehit = Number(n.params?.rehit ?? 0);
      seen.set(target.id, rehit > 0 ? w.time + rehit : Infinity);
      this.source=n.key;
      const ctx = this.context();
      runEffects(w, n.effects, { ...ctx, target, aimPoint: { ...target.pos }, origin: { ...pos },
        amountMult: (ctx.amountMult ?? 1) / (volume.splitDamage ? targets.length : 1) }, w.newSerial());
      this.source=undefined;
      if(!n.effects.some(f=>f.type==='damage'||f.type==='heal')){
        this.hits.add(n.key);this.logic?.send('hit',n.key,target.id);
      }
    }
  }
  private start(n: Cue) {
    const { w, e, a } = this;
    if (this.active.has(n) || !this.live || n.when&&!this.logic?.when(n.when)) return;
    if(n.class==='Fx')return this.emitFx(n);
    const state: Active = { remaining: 0 };
    if (n.duration !== undefined) this.active.set(n, state);
    this.logic?.send(n.duration===undefined?'fired':'began',n.key);
    if(!this.live)return;
    if(n.handler){
      state.scope=new Map(n.handler.parameters.map(v=>[v.name,(n.params?.[v.name]??v.initial) as Value]));
      this.source=n.key;
      this.logic?.handler(n,'onBegin',state.scope);
      this.source=undefined;
    }
    switch (n.class) {
      case 'Commit': this.commit(); break;
      case 'Effects': case 'Sound': case 'Camera': case 'HitPause': this.deliver(n); break;
      case 'Jump': this.destination = n.destination; break;
      case 'Emit': this.logic?.send('custom',String(n.params?.name));break;
      case 'SetVariable': this.logic?.set(String(n.params?.name),n.params?.value as Value);break;
      case 'Branch': {
        const branch=n.branches?.find(b=>this.logic?.when(b.when));
        if(branch)this.destination=this.program.blocks.findIndex(s=>s.id===branch.to);
        break;
      }
      case 'Pulse':
        if (this.def.circuit) {
          w.rt(e).circuit = { origin: { ...e.pos }, visited: new Set() };
          w.deriveFlags(e);
        }
        a.tickLeft = state.remaining = this.interval(n);
        break;
      case 'HitWindow': this.sample(n, state); break;
      case 'Telegraph': a.telegraph = this.telegraph(n); break;
      case 'StatusWindow': {
        const id = String(n.params?.status);
        if (!w.hasStatus(e, id)) state.applied = !!w.applyStatus(e, id, { srcId: e.id, duration: Infinity });
        break;
      }
    }
    if (n.duration === 0) this.end(n);
  }
  private end(n: Cue) {
    const state = this.active.get(n);
    if (!state) return;
    this.active.delete(n);
    if(state.scope)this.logic?.handler(n,'onEnd',state.scope);
    if(n.class==='HitWindow'&&!state.seen?.size&&this.live)this.logic?.send('miss',n.key);
    this.logic?.send('finished',n.key);
    if (state.applied) this.w.removeStatus(this.e, String(n.params?.status));
    if (n.class === 'Telegraph' && this.a.phase !== 'windup') this.a.telegraph = null;
  }
  stop() {
    if (this.stopped) return;
    this.stopped = true;
    if(!this.left)this.logic?.send('left',this.block.id);
    if(!this.blending)this.logic?.send('blendOut');
    for (const n of this.program.states) this.end(n);
    this.logic?.send('ended');this.logic?.close();
  }
  private tick(n: Cue, state: Active, dt: number) {
    const { w, e, a } = this;
    if(state.scope)this.logic?.handler(n,'onTick',state.scope);
    switch (n.class) {
      case 'Tracking':
        if (n.params?.enabled !== false && (a.phase !== 'windup' || a.duration - a.t > Number(n.params?.lock ?? FACING_LOCK))) this.retarget();
        break;
      case 'Pulse': {
        state.remaining -= dt;
        const interval = this.interval(n);
        let count=0;
        while (state.remaining <= 1e-6 && this.live) {
          // An extreme authored rate must not stall the host on sub-tick pulses.
          if(++count>256){w.montageDiagnostic(e,'pulses');w.endAction(e);return;}
          state.remaining += interval;
          a.tickLeft = state.remaining;
          this.pulse(n);
        }
        a.tickLeft = state.remaining;
        break;
      }
      case 'HitWindow': this.sample(n, state); break;
      case 'RootMotion': {
        if (e.rooted) break;
        const curve = this.program.curves.find(c => c.id === n.params?.curve);
        const amount = Number(n.params?.distance ?? 1) * (curve ? sampleCurve(curve.keys, this.time) :
          clamp((this.time - n.at) / Math.max(epsilon, n.duration!), 0, 1));
        const distance = amount - (state.moved ?? 0);
        state.moved = amount;
        if (distance) w.applyEffects(e, [{ type: 'dash', direction: distance < 0 ? 'back' : 'aim', distance: Math.abs(distance),
          duration: 0, through: !!n.params?.through }], this.context());
        break;
      }
    }
  }
  window(kind: string) {
    let found = false, implicit: boolean | undefined;
    for (const n of this.program.states) {
      const by = n.params?.by;
      if (kind === 'buffer' ? n.class !== 'InputBuffer' : n.class !== 'CancelWindow' ||
        !(Array.isArray(by) ? by.some(tag => String(tag) === kind) : by === kind)) continue;
      if (n.params?.frames !== undefined) {
        if (kind !== 'buffer') implicit = this.time + 1e-8 >= n.at;
      } else {
        found = true;
        if (this.active.has(n)) return true;
      }
    }
    if (found || this.def.motion?.disabledWindows?.some(action => action === kind)) return false;
    return implicit;
  }
  movement() {
    for (const [n] of this.active) if (n.class === 'MoveScale') {
      const curve = this.program.curves.find(c => c.id === n.params?.curve);
      return Number(n.params?.scale ?? 1) * (curve ? sampleCurve(curve.keys, this.time) : 1);
    }
  }
  interruptible() {
    for (const [n] of this.active) if (n.class === 'Interruptible' && n.params?.enabled !== false) return true;
    return false;
  }

  private fire(from: number, to: number) {
    for (const n of this.block.cues) {
      if (!this.live || n.at > to + epsilon) break;
      if (n.at <= from + epsilon) continue;
      this.start(n);
    }
    this.settle();
  }

  begin() { this.logic?.send('started');if(this.live)this.enter(this.a.section); }
  private enter(index: number) {
    const { program, w, e, a } = this;
    if (w.tick !== this.entryTick) { this.entryTick = w.tick; this.entries = 0; }
    const b = program.blocks[index];
    if (!b) { w.endAction(e); return; }
    if (++this.entries > 8) {
      w.montageDiagnostic(e, 'entries');
      w.endAction(e);
      return;
    }
    if (b.loops && this.visits[index] >= b.loops) { w.endAction(e); return; }
    this.visits[index]++;
    for (const n of program.states) if (n.at > b.start || n.end <= b.start) this.end(n);
    if (!this.live) return;
    this.retime((this.rates.get(a.section)??this.block.rate??1)/(this.rates.get(index)??b.rate??1));
    a.section = index;
    a.t = 0;
    a.duration = this.duration(b);
    a.phase = b.phase ?? (this.committed ? 'recovery' : 'windup');
    this.left=false;
    this.logic?.send('entered',b.id);
    for (const n of b.covering) this.start(n);
    this.fire(-Infinity, b.start);
    this.transition();
  }
  private transition() {
    const { a, w, e, block: b } = this;
    if (!this.live || this.destination === undefined && a.t < a.duration - epsilon) return;
    const strike = w.rt(e).cast?.strike;
    if (strike && strike.until === b.tag) finishStrike(w, strike, e.id, this.def.id, e.pos);
    if (b.tag === 'channel') w.endCircuit(e);
    this.left=true;
    this.logic?.send('left',b.id);
    if(!this.live)return;
    let next = this.destination ?? this.links.get(b.index) ?? b.successor;
    this.destination = undefined;
    // At a bounded back-edge, continue into the following block rather than re-entering the loop.
    const dest = this.program.blocks[next];
    if (dest?.loops && this.visits[next] >= dest.loops) next = b.index + 1;
    this.enter(next);
  }
  advance(dt: number) {
    const { a, w, e, block: b } = this, r = w.rt(e);
    const from = this.time;
    a.t += dt;
    const to = this.time;
    w.withCast(r.cast, () => {
      this.logic?.tick();
      if(!this.live)return;
      if(!this.blending&&b.successor<0&&a.duration-a.t<=(this.program.blendOut??0)){
        this.blending=true;this.logic?.send('blendOut');
      }
      for (const n of b.ends) {
        if (n.end > to + epsilon) break;
        const state = this.active.get(n);
        if (!state) continue;
        // Pulse and displacement integrate the closing interval, unlike half-open hit windows.
        if (n.class === 'Pulse' || n.class === 'RootMotion' || n.class === 'Tracking' && a.phase === 'channel') this.tick(n, state, dt);
        this.end(n);
      }
      if (!this.live) return;
      if (r.groundWarning && a.telegraph && a.t > a.duration - 1 + epsilon) {
        const mark = a.telegraph, last = r.groundWarning.at(-1);
        if (!last || mark.pos.x !== last.pos.x || mark.pos.z !== last.pos.z || mark.yaw !== last.yaw) r.groundWarning.push(mark);
      }
      this.fire(from, to);
      if (!this.live) return;
      let tell: Cue | undefined;
      for (const [n, state] of this.active) {
        if (n.class === 'Telegraph') tell = n;
        if (n.at <= from + epsilon) this.tick(n, state, dt);
        if (!this.live) return;
      }
      if (tell) a.telegraph = this.telegraph(tell);
      this.transition();
    });
  }
}
