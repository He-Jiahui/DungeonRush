/**
 * Procedural arrangement generator (pure, deterministic). For a music state and a dungeon flavour it writes a short
 * looping score: chord progression, pad / bass / arpeggio / lead / percussion tracks on a 16-step-per-bar grid,
 * and per-layer levels for the three intensity levels. Note events can carry a minimum intensity level so a
 * track gains density as intensity rises (vertical layering inside one loop).
 * All material is generated here from scales and rhythm templates written for this game.
 */
import { hashString, makeRng } from '../../core/math';
import type { Rng } from '../../core/types';
import type { InstrumentKey } from './instruments';
import { chordMidis, degreeToMidi, type ScaleName } from './theory';

export type MusicState = 'menu' | 'explore' | 'combat' | 'boss' | 'victory' | 'defeat' | 'none';
export const MUSIC_STATES: readonly MusicState[] = ['menu', 'explore', 'combat', 'boss', 'victory', 'defeat', 'none'];
export type ScoredState = Exclude<MusicState, 'none'>;
export const isMusicState = (s: unknown): s is MusicState => typeof s === 'string' && (MUSIC_STATES as readonly string[]).includes(s);

export type Flavour = 'neutral' | 'foundry' | 'reliquary' | 'steppe' | 'town' | 'crags';
export const FLAVOURS: readonly Flavour[] = ['neutral', 'foundry', 'reliquary', 'steppe', 'town', 'crags'];

export type Track = 'pad' | 'bass' | 'arp' | 'lead' | 'perc';
export const TRACKS: readonly Track[] = ['pad', 'bass', 'arp', 'lead', 'perc'];
export type Level = 0 | 1 | 2;

export const STEPS_PER_BAR = 16;

export interface NoteEv {
  /** step index from the arrangement start */
  step: number;
  midi: number;
  /** length in steps */
  len: number;
  /** 0..1 */
  vel: number;
  inst: InstrumentKey;
  /** only plays at this intensity level or above */
  min?: Level;
}

export interface Arrangement {
  state: ScoredState;
  flavour: Flavour;
  bpm: number;
  bars: number;
  /** plays once, then the sequencer falls back */
  oneShot: boolean;
  root: number;
  scale: ScaleName;
  /** chord degree per bar */
  chords: number[];
  tracks: Record<Track, NoteEv[]>;
  /** layer gain per intensity level */
  levels: Record<Track, [number, number, number]>;
  /** echo send amount for arp / lead and its delay in steps */
  echo: { send: number; steps: number; feedback: number };
}

/** dungeon id (or theme particle hint) → tonal colour */
export function flavourFor(dungeonId: string | null | undefined, particles?: string): Flavour {
  const id = dungeonId ?? '';
  if (id==='dg.steppe') return 'steppe';
  if (id==='dg.tallowgate') return 'town';
  if (id==='dg.crags') return 'crags';
  if (id.includes('emberfall') || id.includes('foundry') || particles === 'embers') return 'foundry';
  if (id.includes('reliquary') || particles === 'drips' || particles === 'snow') return 'reliquary';
  return 'neutral';
}

type PerFlavour<T> = Record<Flavour, T>;
interface StateStyle {
  bpm: PerFlavour<number>;
  root: PerFlavour<number>;
  scale: PerFlavour<ScaleName>;
  bars: number;
  oneShot: boolean;
  progressions: number[][];
  bass: string[];
  /** arp grid in steps (1 = sixteenths, 2 = eighths, 4 = quarters) and fill probability */
  arp: { rate: number; density: number } | null;
  lead: 'none' | 'motif' | 'cadenceUp' | 'cadenceDown';
  levels: Record<Track, [number, number, number]>;
}

const L = (a: number, b = a, c = b): [number, number, number] => [a, b, c];

const STYLES: Record<ScoredState, StateStyle> = {
  menu: {
    bpm: { neutral: 68, foundry: 62, reliquary: 64, steppe: 72, town: 64, crags: 60 },
    root: { neutral: 57, foundry: 50, reliquary: 52, steppe: 55, town: 51, crags: 59 },
    scale: { neutral: 'dorian', foundry: 'phrygian', reliquary: 'aeolian', steppe: 'dorian', town: 'harmonicMinor', crags: 'aeolian' },
    bars: 4,
    oneShot: false,
    progressions: [[0, 5, 3, 4], [0, 3, 5, 6], [0, 6, 5, 4]],
    bass: ['x...............'],
    arp: { rate: 4, density: 0.45 },
    lead: 'none',
    levels: { pad: L(0.9), bass: L(0.35), arp: L(0.45), lead: L(0), perc: L(0.5) },
  },
  explore: {
    bpm: { neutral: 84, foundry: 80, reliquary: 76, steppe: 88, town: 80, crags: 76 },
    root: { neutral: 57, foundry: 50, reliquary: 52, steppe: 55, town: 51, crags: 59 },
    scale: { neutral: 'aeolian', foundry: 'phrygian', reliquary: 'harmonicMinor', steppe: 'dorian', town: 'harmonicMinor', crags: 'aeolian' },
    bars: 4,
    oneShot: false,
    progressions: [[0, 0, 5, 6], [0, 5, 0, 6], [0, 3, 0, 6]],
    bass: ['x.......x.......', 'x.....x.........', 'x.......x...x...'],
    arp: { rate: 2, density: 0.32 },
    lead: 'none',
    levels: { pad: L(0.7, 0.65, 0.6), bass: L(0.45, 0.55, 0.65), arp: L(0.3, 0.42, 0.5), lead: L(0), perc: L(0.3, 0.45, 0.55) },
  },
  combat: {
    bpm: { neutral: 126, foundry: 120, reliquary: 132, steppe: 130, town: 122, crags: 118 },
    root: { neutral: 57, foundry: 50, reliquary: 52, steppe: 55, town: 51, crags: 59 },
    scale: { neutral: 'aeolian', foundry: 'phrygian', reliquary: 'harmonicMinor', steppe: 'dorian', town: 'harmonicMinor', crags: 'aeolian' },
    bars: 4,
    oneShot: false,
    progressions: [[0, 5, 3, 6], [0, 6, 5, 6], [0, 3, 4, 0], [0, 5, 6, 4]],
    bass: ['x.x.x.xox.x.x.xo', 'xx.xx.x.xx.xx.xf', 'x..x..x.x..x..x.'],
    arp: { rate: 1, density: 0.6 },
    lead: 'motif',
    levels: { pad: L(0.45), bass: L(0.8, 0.88, 0.95), arp: L(0.5, 0.6, 0.7), lead: L(0, 0.3, 0.55), perc: L(0.8, 0.9, 1) },
  },
  boss: {
    bpm: { neutral: 138, foundry: 134, reliquary: 140, steppe: 142, town: 134, crags: 130 },
    root: { neutral: 57, foundry: 50, reliquary: 52, steppe: 55, town: 51, crags: 59 },
    scale: { neutral: 'phrygianDominant', foundry: 'phrygianDominant', reliquary: 'harmonicMinor', steppe: 'dorian', town: 'harmonicMinor', crags: 'aeolian' },
    bars: 4,
    oneShot: false,
    progressions: [[0, 1, 0, 6], [0, 6, 5, 1], [0, 1, 5, 6]],
    bass: ['xxxxxxxxxxxxxxxx', 'x.xxx.xxx.xxx.xo'],
    arp: { rate: 1, density: 0.7 },
    lead: 'motif',
    levels: { pad: L(0.5, 0.5, 0.55), bass: L(0.9, 0.95, 1), arp: L(0.55, 0.65, 0.75), lead: L(0.45, 0.6, 0.8), perc: L(0.9, 1, 1) },
  },
  victory: {
    bpm: { neutral: 96, foundry: 96, reliquary: 96, steppe: 100, town: 92, crags: 88 },
    root: { neutral: 48, foundry: 48, reliquary: 48, steppe: 55, town: 51, crags: 59 },
    scale: { neutral: 'ionian', foundry: 'ionian', reliquary: 'ionian', steppe: 'dorian', town: 'harmonicMinor', crags: 'aeolian' },
    bars: 3,
    oneShot: true,
    progressions: [[3, 4, 0]],
    bass: ['x.......x.......'],
    arp: { rate: 2, density: 0.8 },
    lead: 'cadenceUp',
    levels: { pad: L(0.9), bass: L(0.6), arp: L(0.45), lead: L(0.7), perc: L(0.8) },
  },
  defeat: {
    bpm: { neutral: 66, foundry: 66, reliquary: 66, steppe: 70, town: 62, crags: 58 },
    root: { neutral: 48, foundry: 48, reliquary: 48, steppe: 55, town: 51, crags: 59 },
    scale: { neutral: 'aeolian', foundry: 'aeolian', reliquary: 'aeolian', steppe: 'dorian', town: 'harmonicMinor', crags: 'aeolian' },
    bars: 3,
    oneShot: true,
    progressions: [[5, 3, 0]],
    bass: ['x...............'],
    arp: null,
    lead: 'cadenceDown',
    levels: { pad: L(0.9), bass: L(0.6), arp: L(0), lead: L(0.7), perc: L(0.7) },
  },
};

const INST: Record<Flavour, { pad: InstrumentKey; bass: InstrumentKey; arp: InstrumentKey; lead: InstrumentKey; accent: InstrumentKey }> = {
  steppe: { pad:'pad.warm', bass:'bass.grit', arp:'arp.pluck', lead:'lead.brass', accent:'metal' },
  town: { pad:'pad.dark', bass:'bass.round', arp:'arp.bell', lead:'lead.glass', accent:'metal' },
  crags: { pad:'pad.glass', bass:'bass.cold', arp:'arp.pluck', lead:'lead.glass', accent:'glass' },
  neutral: { pad: 'pad.warm', bass: 'bass.round', arp: 'arp.pluck', lead: 'lead.brass', accent: 'metal' },
  foundry: { pad: 'pad.dark', bass: 'bass.grit', arp: 'arp.pluck', lead: 'lead.brass', accent: 'metal' },
  reliquary: { pad: 'pad.glass', bass: 'bass.cold', arp: 'arp.bell', lead: 'lead.glass', accent: 'glass' },
};

const ECHO: Record<Flavour, Arrangement['echo']> = {
  steppe: {send:.12,steps:3,feedback:.28}, town:{send:.22,steps:2,feedback:.3}, crags:{send:.33,steps:4,feedback:.42},
  neutral: { send: 0.18, steps: 3, feedback: 0.3 },
  foundry: { send: 0.1, steps: 2, feedback: 0.22 },
  reliquary: { send: 0.34, steps: 3, feedback: 0.45 },
};

export function buildArrangement(state: ScoredState, flavour: Flavour): Arrangement {
  const st = STYLES[state];
  const rng = makeRng(hashString('dungeonrush.music/' + state + '/' + flavour));
  const scale = st.scale[flavour];
  const root = st.root[flavour];
  const chords = rng.pick(st.progressions).slice();
  const bars = st.bars;
  const inst = INST[flavour];
  const tracks: Record<Track, NoteEv[]> = { pad: [], bass: [], arp: [], lead: [], perc: [] };

  // pad: one sustained chord per bar (the last bar of a cadence rings longer)
  chords.forEach((deg, bar) => {
    const seventh = state === 'menu' || (flavour === 'reliquary' && state !== 'victory');
    for (const m of chordMidis(scale, root, deg, seventh)) tracks.pad.push({ step: bar * 16, midi: m, len: st.oneShot && bar === bars - 1 ? 24 : 16, vel: 0.55, inst: inst.pad });
  });

  // bass: rhythm template on the chord root; x = root, o = octave, f = fifth
  const bassRoot = root - 24 < 36 ? root - 12 : root - 24;
  const bassPattern = rng.pick(st.bass);
  chords.forEach((deg, bar) => {
    const r = degreeToMidi(scale, bassRoot, deg);
    const pattern = bar === bars - 1 && !st.oneShot && rng.chance(0.6) ? bassPattern.slice(0, 12) + 'f.o.' : bassPattern;
    const hits: number[] = [];
    for (let i = 0; i < 16; i++) if (pattern[i] !== '.') hits.push(i);
    hits.forEach((i, k) => {
      const next = k + 1 < hits.length ? hits[k + 1] : 16;
      const ch = pattern[i];
      const midi = ch === 'o' ? r + 12 : ch === 'f' ? degreeToMidi(scale, bassRoot, deg + 4) : r;
      const vel = i % 4 === 0 ? 0.9 : 0.7;
      tracks.bass.push({ step: bar * 16 + i, midi, len: Math.max(1, Math.min(next - i, 8)), vel, inst: inst.bass });
    });
  });

  if (st.arp) writeArp(tracks.arp, rng, st.arp, chords, scale, root + (flavour === 'reliquary' ? 24 : 12), inst.arp, state);
  writeLead(tracks.lead, rng, st.lead, chords, scale, root + 12, inst.lead, state === 'boss' ? 0 : 1);
  writePerc(tracks.perc, rng, state, flavour, bars, inst.accent);

  for (const t of TRACKS) tracks[t].sort((a, b) => a.step - b.step || a.midi - b.midi);
  return { state, flavour, bpm: st.bpm[flavour], bars, oneShot: st.oneShot, root, scale, chords, tracks, levels: st.levels, echo: ECHO[flavour] };
}

/** arpeggio motif: a random walk over chord tones on a rhythm grid, re-used on every bar's chord, reversed on the last */
function writeArp(out: NoteEv[], rng: Rng, spec: { rate: number; density: number }, chords: number[], scale: ScaleName, base: number, instKey: InstrumentKey, state: ScoredState): void {
  const motif: Array<{ i: number; tone: number; min: 0 | 1 | 2 }> = [];
  let toneIdx = 0;
  for (let i = 0; i < 16; i += spec.rate) {
    const first = i === 0;
    const onBeat = i % 4 === 0;
    if (!first && !rng.chance(onBeat ? Math.min(1, spec.density + 0.2) : spec.density)) continue;
    toneIdx = Math.max(0, Math.min(4, toneIdx + rng.pick([-2, -1, 1, 1, 2])));
    // off-sixteenths only join at higher intensity
    const min: 0 | 1 | 2 = spec.rate === 1 && i % 2 === 1 ? (state === 'boss' ? 1 : 2) : 0;
    motif.push({ i, tone: toneIdx, min });
  }
  chords.forEach((deg, bar) => {
    const seq = bar === chords.length - 1 && chords.length > 2 ? motif.map((m, k) => ({ ...m, tone: motif[motif.length - 1 - k].tone })) : motif;
    for (const m of seq) {
      // tone index walks the chord tones (0, 2, 4 = triad; 7 = octave root; 9 = octave third)
      const step = [0, 2, 4, 7, 9][m.tone];
      out.push({ step: bar * 16 + m.i, midi: degreeToMidi(scale, base, deg + step), len: Math.max(1, spec.rate * 2), vel: m.i % 4 === 0 ? 0.8 : 0.6, inst: instKey, min: m.min });
    }
  });
}

function writeLead(out: NoteEv[], rng: Rng, kind: StateStyle['lead'], chords: number[], scale: ScaleName, base: number, instKey: InstrumentKey, minBase: Level): void {
  if (kind === 'none') return;
  if (kind === 'cadenceUp' || kind === 'cadenceDown') {
    const line: Array<[number, number, number]> =
      kind === 'cadenceUp'
        ? [[0, 2, 4], [4, 3, 4], [8, 4, 8], [16, 4, 4], [20, 6, 4], [24, 5, 8], [32, 7, 16]]
        : [[0, 4, 8], [8, 3, 8], [16, 2, 8], [24, 1, 8], [32, 0, 16]];
    for (const [step, deg, len] of line) out.push({ step, midi: degreeToMidi(scale, base, deg), len, vel: 0.8, inst: instKey });
    return;
  }
  // two-bar call, repeated as the answer with a resolving ending; quarters and eighths around chord tones
  const phrase: Array<{ s: number; d: number; len: number; min: Level }> = [];
  let deg = rng.pick([0, 2, 4]);
  for (let s = 0; s < 32; ) {
    const len = rng.pick([2, 4, 4, 6]);
    if (s % 16 === 0 || rng.chance(0.75)) phrase.push({ s, d: deg, len: Math.min(len, 32 - s), min: s % 4 === 0 ? minBase : 2 });
    deg = Math.max(-2, Math.min(7, deg + rng.pick([-2, -1, -1, 1, 1, 2, 3])));
    s += len;
  }
  for (let half = 0; half < Math.ceil(chords.length / 2); half++) {
    for (const p of phrase) {
      const bar = half * 2 + Math.floor(p.s / 16);
      if (bar >= chords.length) continue;
      const last = half > 0 && p === phrase[phrase.length - 1];
      out.push({ step: half * 32 + p.s, midi: degreeToMidi(scale, base, last ? 0 : p.d), len: p.len, vel: 0.75, inst: instKey, min: p.min });
    }
  }
}

function writePerc(out: NoteEv[], rng: Rng, state: ScoredState, flavour: Flavour, bars: number, accent: InstrumentKey): void {
  const hit = (step: number, inst: InstrumentKey, vel: number, min: 0 | 1 | 2 = 0): void => void out.push({ step, midi: 69, len: 1, vel, inst, min });
  for (let bar = 0; bar < bars; bar++) {
    const b = bar * 16;
    const lastBar = bar === bars - 1;
    switch (state) {
      case 'menu':
        if (flavour === 'reliquary') for (const s of [rng.int(0, 7), rng.int(8, 15)]) hit(b + s, 'glass', 0.35);
        if (flavour === 'foundry' && bar % 2 === 0) hit(b, 'metal', 0.25);
        break;
      case 'explore':
        hit(b, 'kick', 0.6);
        hit(b + 10, 'kick', 0.4);
        hit(b + 4, 'hat', 0.3);
        hit(b + 12, 'hat', 0.3);
        for (const s of [2, 6, 10, 14]) hit(b + s, 'hat', 0.18, 1);
        if (flavour === 'foundry') hit(b + 8, 'metal', 0.35);
        if (flavour === 'reliquary') hit(b + rng.int(1, 15), 'glass', 0.3, 1);
        if (lastBar) hit(b + 14, 'tom', 0.35, 2);
        break;
      case 'combat': {
        for (const s of [0, 8, 10]) hit(b + s, 'kick', s === 0 ? 1 : 0.8);
        if (rng.chance(0.5)) hit(b + 3, 'kick', 0.55, 1);
        hit(b + 4, 'snare', 0.85);
        hit(b + 12, 'snare', 0.85);
        for (let s = 0; s < 16; s += 2) hit(b + s, 'hat', s % 4 === 0 ? 0.3 : 0.2);
        for (let s = 1; s < 16; s += 2) hit(b + s, 'hat', 0.13, 2);
        if (flavour === 'foundry') {
          hit(b + 4, 'metal', 0.4);
          hit(b + 12, 'metal', 0.4);
          hit(b + 14, 'metal', 0.3, 1);
        } else if (flavour === 'reliquary') {
          hit(b + 3, 'glass', 0.3, 1);
          hit(b + 11, 'glass', 0.3, 1);
        } else hit(b + 14, accent, 0.25, 1);
        if (lastBar) for (const s of [13, 14, 15]) hit(b + s, 'snare', 0.5, 1);
        break;
      }
      case 'boss': {
        for (const s of [0, 4, 8, 12, 14]) hit(b + s, 'kick', s % 8 === 0 ? 1 : 0.85);
        hit(b + 6, 'kick', 0.6, 2);
        hit(b + 7, 'kick', 0.5, 2);
        hit(b + 4, 'snare', 0.9);
        hit(b + 12, 'snare', 0.9);
        for (let s = 0; s < 16; s += 2) hit(b + s, 'hat', 0.28);
        for (let s = 1; s < 16; s += 2) hit(b + s, 'hat', 0.14, 1);
        if (bar === 0) hit(b, 'crash', 0.7, 1);
        for (const s of flavour === 'reliquary' ? [3, 9, 11] : [4, 10, 12]) hit(b + s, accent, 0.4, s === 10 || s === 9 ? 1 : 0);
        if (lastBar) for (const s of [12, 13, 14, 15]) hit(b + s, 'tom', 0.5 + (s - 12) * 0.1);
        break;
      }
      case 'victory':
        if (bar === 0) {
          hit(b, 'crash', 0.7);
          hit(b, 'kick', 0.9);
        }
        if (bar === 1) for (const s of [12, 13, 14, 15]) hit(b + s, 'tom', 0.45 + (s - 12) * 0.1);
        if (lastBar) {
          hit(b, 'crash', 0.8);
          hit(b, 'kick', 1);
        }
        break;
      case 'defeat':
        if (bar === 0 || lastBar) hit(b, 'tom', 0.5);
        break;
    }
  }
}
