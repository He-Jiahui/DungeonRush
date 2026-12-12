import type { ScoreLayer, SourceAudio } from '../../../assets/greywolf/audio.js';
import type { Level } from './arrange';
import { inRoom } from './acoustics';
import { playBar } from './orchestra';
import { prepareEnsemble } from './sampler';
import { LOOP_BARS, scoreBar, type Cue, type Note, type Score } from './scores';

const stages: Cue[] = ['explore', 'encounter', 'combat', 'boss'];
const approach = (value: number, target: number, limit: number) =>
  value + Math.sign(target - value) * Math.min(Math.abs(target - value), limit);

/** A single eighth-note clock per map. Every arrangement shares the bar index and chord.
 * Interpolate adjacent orchestrations at note onset, preserving each note's natural release. */
export class Conductor {
  private bar = 0;
  private slot = 0;
  private energy: number;
  private intensity = 0;
  private cache = new Map<string, Note[][]>();
  bpm: number;

  constructor(readonly score: Score, cue: Cue) {
    this.bpm = score.tempo[cue];
    this.energy = stages.indexOf(cue);
  }

  get nextBar() { return this.bar; }
  get downbeat() { return this.slot === 0; }

  /** Launch a phrase on a grid boundary without restarting tempo or orchestration. */
  seek(bar: number) {
    this.bar = Math.max(0, Math.min(31, Math.floor(bar)));
    this.slot = 0;
    this.cache.clear();
  }

  private pattern(cue: Cue, level: Level, urgency: number) {
    const key = cue + level + '/' + urgency;
    let slots = this.cache.get(key);
    if (!slots) {
      const { notes, eighth } = scoreBar(this.score, cue, this.bar, level, urgency);
      slots = Array.from({ length: this.score.pulse.length }, () => []);
      for (const note of notes) {
        const step = note.at / eighth;
        const i = Math.floor(step + 1e-6);
        slots[i].push({ ...note, at: Math.max(0, step - i), duration: note.duration / eighth });
      }
      this.cache.set(key, slots);
    }
    return slots[this.slot];
  }

  next(target: Cue, level: Level, urgency = 0) {
    const targetEnergy = stages.indexOf(target);
    const targetBpm = this.score.tempo[target] + (target === 'boss' ? level * 3 : 0);
    // One stage takes a bar. Even a direct jump to the boss moves through the intervening colors.
    const n = this.score.pulse.length;
    this.energy = approach(this.energy, targetEnergy, 1 / n);
    this.intensity = approach(this.intensity, level, 1 / n);
    const bpm = this.bpm = approach(this.bpm, targetBpm, 3.5);
    const duration = 30 / bpm;
    const left = Math.floor(this.energy);
    const x = this.energy - left;
    const mix = x * x * (3 - 2 * x);
    const notes: Note[] = [];
    for (const [stage, weight] of [[left, 1 - mix], [left + 1, mix]]) {
      if (weight < .0001) continue;
      const cue = stages[stage];
      const pattern = this.pattern(cue, Math.round(this.intensity) as Level, urgency);
      for (const note of pattern) {
        // Long notes follow the projected accelerating beat. Coincident shared parts sound once.
        const at = note.at * duration;
        const existing = notes.find(e => e.part === note.part && e.voice === note.voice && e.midi === note.midi && Math.abs(e.at - at) < .002);
        if (existing) existing.gain += note.gain * weight;
        else {
          const average = (bpm + approach(bpm, targetBpm, 3.5 * Math.max(0, note.duration - 1))) / 2;
          notes.push({ ...note, at, duration: note.duration * 30 / average, gain: note.gain * weight });
        }
      }
    }
    const frame = { bar: this.bar, slot: this.slot, bpm, duration, notes, cue: stages[Math.round(this.energy)] };
    if (++this.slot === n) {
      this.slot = 0;
      this.bar = (this.bar + 1) % LOOP_BARS[frame.cue];
      this.cache.clear();
    }
    return frame;
  }
}

export class ScorePlayer {
  private active?: { line: Conductor; layer: ScoreLayer; next: number };
  private beats: { at: number; bpm: number; slot: number; bar: number }[] = [];

  constructor(private readonly engine: Pick<SourceAudio, 'createScoreLayer'>) {}

  /** What the listener is hearing, excluding scheduled lookahead. */
  get position() {
    if (!this.active) return;
    const now = this.active.layer.output.context.currentTime;
    while (this.beats.length > 1 && this.beats[1].at <= now) this.beats.shift();
    return this.beats[0];
  }

  stop(fade = .85) {
    this.active?.layer.fade(fade);
    this.active = undefined;
    this.beats.length = 0;
  }

  update(score: Score, cue: Cue, level: Level, urgency = 0) {
    let part = this.active;
    if (!part || part.line.score !== score) {
      this.stop(1.45);
      const layer = inRoom(this.engine.createScoreLayer(), score);
      void prepareEnsemble(layer.output.context);
      const now = layer.output.context.currentTime;
      this.active = part = { layer, line: new Conductor(score, cue), next: now + .045 };
    }
    const now = part.layer.output.context.currentTime;
    if (part.next < now) part.next = now + .035;
    while (part.next <= now + .31) {
      const frame = part.line.next(cue, level, urgency);
      playBar(part.layer, score, frame.cue, part.next, frame.notes);
      this.beats.push({ at: part.next, bpm: frame.bpm, slot: frame.slot, bar: frame.bar });
      if (this.beats.length > 6) this.beats.shift();
      part.next += frame.duration;
    }
  }
}
