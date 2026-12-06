/**
 * Lookahead music sequencer on the AudioContext clock. The caller asks it to schedule everything up to a horizon
 * slightly ahead of currentTime (once per frame, or in one go for offline rendering); notes are placed at exact
 * clock times, so frame jitter never reaches the beat. State / flavour switches and intensity changes are applied
 * on bar boundaries; a state switch crossfades the outgoing section's tails into the incoming one.
 */
import { playRecipe } from '../synth';
import { buildArrangement, STEPS_PER_BAR, TRACKS, type Arrangement, type Flavour, type Level, type MusicState, type NoteEv, type ScoredState, type Track } from './arrange';
import type { MusicTarget } from './director';
import { INSTRUMENTS, PERCUSSION } from './instruments';
import { midiToHz } from './theory';

interface Compiled {
  key: string;
  arr: Arrangement;
  stepDur: number;
  byStep: Array<Array<{ track: Track; ev: NoteEv }>>;
}

interface Section {
  master: GainNode;
  echo: GainNode;
  gains: Record<Track, GainNode>;
}

const compiledCache = new Map<string, Compiled>();

export function compileArrangement(state: ScoredState, flavour: Flavour): Compiled {
  const key = state + '/' + flavour;
  let c = compiledCache.get(key);
  if (c) return c;
  const arr = buildArrangement(state, flavour);
  const total = arr.bars * STEPS_PER_BAR;
  const byStep: Compiled['byStep'] = Array.from({ length: total }, () => []);
  for (const track of TRACKS) for (const ev of arr.tracks[track]) if (ev.step >= 0 && ev.step < total) byStep[ev.step].push({ track, ev });
  c = { key, arr, stepDur: 60 / arr.bpm / 4, byStep };
  compiledCache.set(key, c);
  return c;
}

/** seconds of fade for the outgoing section on a normal switch and after a one-shot cadence */
const SWITCH_FADE_BEATS = 1.5;
const ONE_SHOT_TAIL = 2.5;

export class MusicSequencer {
  private cur: Compiled | null = null;
  private section: Section | null = null;
  private retired: Array<{ s: Section; until: number }> = [];
  private step = 0;
  private nextTime = 0;
  private level: Level = 0;
  private target: MusicTarget = { state: 'none', flavour: 'neutral', level: 0, intensity: 0, urgency: 0, fallback: 'none' };
  private finishedOneShot: MusicState | null = null;
  private readonly echoIn: GainNode;
  private readonly echoDelay: DelayNode;
  private readonly echoFb: GainNode;
  private readonly tickBus: GainNode;

  constructor(
    private readonly ctx: BaseAudioContext,
    private readonly out: AudioNode,
  ) {
    this.echoIn = ctx.createGain();
    this.echoDelay = ctx.createDelay(2);
    this.echoFb = ctx.createGain();
    const echoTone = ctx.createBiquadFilter();
    echoTone.type = 'lowpass';
    echoTone.frequency.value = 2800;
    this.echoIn.connect(this.echoDelay);
    this.echoDelay.connect(echoTone);
    echoTone.connect(this.echoFb);
    this.echoFb.connect(this.echoDelay);
    echoTone.connect(out);
    this.echoFb.gain.value = 0.3;
    this.tickBus = ctx.createGain();
    this.tickBus.gain.value = 0.55;
    this.tickBus.connect(out);
  }

  /** state of the arrangement currently playing ('none' when silent) */
  get playing(): MusicState {
    return this.cur ? this.cur.arr.state : 'none';
  }

  get currentFlavour(): Flavour | null {
    return this.cur ? this.cur.arr.flavour : null;
  }

  setTarget(t: MusicTarget): void {
    if (t.state !== this.finishedOneShot) this.finishedOneShot = null;
    this.target = t;
  }

  /** the state to play now, after a finished cadence has handed over to its fallback */
  private desired(): MusicState {
    const t = this.target;
    if (this.finishedOneShot !== null && t.state === this.finishedOneShot) return t.fallback === this.finishedOneShot ? 'none' : t.fallback;
    return t.state;
  }

  scheduleUntil(horizon: number): void {
    const ctx = this.ctx;
    const now = ctx.currentTime;
    this.cleanup(now);
    if (!Number.isFinite(horizon)) return;
    if (!this.cur) {
      const want = this.desired();
      if (want === 'none') return;
      this.begin(want, this.target.flavour, Math.max(now + 0.05, this.nextTime));
    }
    if (this.cur && this.nextTime < now) this.catchUp(now);

    while (this.cur && this.nextTime < horizon) {
      const c: Compiled = this.cur;
      const total = c.arr.bars * STEPS_PER_BAR;
      if (this.step >= total) {
        if (c.arr.oneShot) this.finishedOneShot = c.arr.state;
        this.step = 0;
      }
      if (this.step % STEPS_PER_BAR === 0) {
        const want = this.desired();
        const wantKey = want === 'none' ? null : want + '/' + this.target.flavour;
        if (wantKey !== c.key) {
          const fade = c.arr.oneShot && this.finishedOneShot === c.arr.state ? ONE_SHOT_TAIL : (SWITCH_FADE_BEATS * 4 * c.stepDur);
          if (want === 'none') {
            this.retire(this.nextTime, fade);
            this.cur = null;
            break;
          }
          this.retire(this.nextTime, fade);
          this.begin(want, this.target.flavour, this.nextTime);
          continue;
        }
        if (this.target.level !== this.level) this.applyLevel(this.target.level, this.nextTime, c);
      }
      this.playStep(c, this.step, this.nextTime);
      this.nextTime += c.stepDur;
      this.step++;
    }
  }

  /** fade out everything now and go silent until a new target arrives */
  stop(fade = 0.4): void {
    if (this.cur) this.retire(this.ctx.currentTime, fade);
    this.cur = null;
  }

  dispose(): void {
    this.stop(0.05);
    for (const n of [this.echoIn, this.echoDelay, this.echoFb, this.tickBus]) n.disconnect();
  }

  private begin(state: MusicState, flavour: Flavour, at: number): void {
    if (state === 'none') return;
    const c = compileArrangement(state, flavour);
    const ctx = this.ctx;
    this.level = this.target.level;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, Math.max(ctx.currentTime, at - 0.01));
    master.gain.linearRampToValueAtTime(1, at + 0.12);
    master.connect(this.out);
    const echo = ctx.createGain();
    echo.gain.value = c.arr.echo.send;
    echo.connect(this.echoIn);
    const gains = {} as Record<Track, GainNode>;
    for (const t of TRACKS) {
      const g = ctx.createGain();
      g.gain.value = c.arr.levels[t][this.level];
      g.connect(master);
      if (t === 'arp' || t === 'lead') g.connect(echo);
      gains[t] = g;
    }
    this.echoDelay.delayTime.setValueAtTime(Math.min(1.9, c.arr.echo.steps * c.stepDur), at);
    this.echoFb.gain.setValueAtTime(c.arr.echo.feedback, at);
    this.section = { master, echo, gains };
    this.cur = c;
    this.step = 0;
    this.nextTime = at;
  }

  private retire(at: number, fade: number): void {
    const s = this.section;
    if (!s) return;
    const t = Math.max(this.ctx.currentTime, at);
    s.master.gain.cancelScheduledValues(t);
    s.master.gain.setValueAtTime(1, t);
    s.master.gain.linearRampToValueAtTime(0, t + fade);
    this.retired.push({ s, until: t + fade + 0.1 });
    this.section = null;
  }

  private cleanup(now: number): void {
    if (!this.retired.length) return;
    this.retired = this.retired.filter(({ s, until }) => {
      if (until > now) return true;
      s.master.disconnect();
      s.echo.disconnect();
      return false;
    });
  }

  private applyLevel(level: Level, at: number, c: Compiled): void {
    this.level = level;
    const s = this.section;
    if (!s) return;
    for (const t of TRACKS) s.gains[t].gain.setTargetAtTime(c.arr.levels[t][level], at, c.stepDur * 2);
  }

  /** after a stall (hidden tab, long frame) jump forward on the grid instead of firing every missed note */
  private catchUp(now: number): void {
    const c = this.cur;
    if (!c) return;
    const missed = Math.ceil((now + 0.03 - this.nextTime) / c.stepDur);
    if (missed <= 0) return;
    this.nextTime += missed * c.stepDur;
    const total = c.arr.bars * STEPS_PER_BAR;
    const advanced = this.step + missed;
    if (advanced >= total && c.arr.oneShot) this.finishedOneShot = c.arr.state;
    this.step = advanced >= total ? (c.arr.oneShot ? total : advanced % total) : advanced;
  }

  private playStep(c: Compiled, step: number, t: number): void {
    const s = this.section;
    if (!s) return;
    for (const { track, ev } of c.byStep[step]) {
      if ((ev.min ?? 0) > this.level) continue;
      const recipe = INSTRUMENTS[ev.inst];
      const pitch = PERCUSSION.has(ev.inst) ? 1 : midiToHz(ev.midi) / 440;
      playRecipe(this.ctx, s.gains[track], recipe, t, { pitch, gain: ev.vel, hold: Math.max(0, ev.len * c.stepDur - 0.12) });
    }
    const urgency = this.target.urgency;
    if (urgency > 0 && !c.arr.oneShot && step % (urgency === 2 ? 2 : 4) === 0) {
      const beat = Math.floor(step / 4);
      playRecipe(this.ctx, this.tickBus, beat % 2 === 0 ? INSTRUMENTS.tick : INSTRUMENTS.tock, t, { gain: urgency === 2 ? 1 : 0.7 });
    }
  }
}
