import type { Level } from './arrange';
import { degreeToMidi, type ScaleName } from './theory';

export type Cue = 'explore' | 'encounter' | 'combat' | 'boss';
type Solo = 'viola' | 'cello' | 'horn' | 'choir' | 'flute' | 'reed';
type Pluck = 'harp' | 'lute' | 'bell' | 'dulcimer';
export type Voice = Solo | Pluck | 'drum' | 'rim' | 'heart' | 'swell';

export interface Score {
  title: string;
  root: number;
  scale: ScaleName;
  /** Quarter-note BPM in the four scenes, including the slower, heavier boss march. */
  tempo: Record<Cue, number>;
  /** Eighths. The three capitals are also the melody's phrase divisions. D = drum, T = rim. */
  pulse: string;
  /** Zero-based scale degrees from the tonic. Two four-bar phrases, with a different closing cadence. */
  chords: number[];
  melody: number[][];
  solo: Solo;
  pluck: Pluck;
  rally: Solo;
  /** Frame drum size, from cavernous to tight. */
  skin: number;
}

function theme(title: string, root: number, scale: ScaleName, [explore, encounter, combat, boss]: number[],
  pulse: string, skin: number, solo: Solo, pluck: Pluck, rally: Solo, chords: number[], melody: number[][]): Score {
  return { title, root, scale, tempo: { explore, encounter, combat, boss }, pulse, skin, solo, pluck, rally, chords, melody };
}

export const SCORES: Readonly<Record<string, Score>> = {
  'dg.emberfall': theme('铁水与灰烬', 52, 'phrygian', [66, 98, 142, 116], 'D.tD..Tt', .82, 'cello', 'dulcimer', 'horn',
    [0, 1, -2, 0, 0, -4, 1, 0], [[0, 1, 4], [5, 2, 1], [3, 2, 0], [4, 1, 0]]),
  'dg.reliquary': theme('潮水下的圣咏', 50, 'dorian', [54, 78, 108, 86], 'D..T.D', .71, 'choir', 'bell', 'viola',
    [0, -4, -1, 0, -2, -4, 4, 0], [[4, 7, 8], [7, 5, 3], [6, 4, 3], [2, 1, 0]]),
  'dg.moonwake': theme('银盾之誓', 50, 'harmonicMinor', [72, 100, 132, 108], 'D.t.TtD.', .96, 'horn', 'harp', 'viola',
    [0, -2, -4, -3, 0, 2, -3, 0], [[0, 4, 7], [9, 7, 5], [7, 5, 3], [4, 6, 7]]),
  'dg.steppe': theme('逐风之蹄', 55, 'dorian', [80, 112, 150, 129], 'D.tD.tT.t', 1.22, 'reed', 'lute', 'horn',
    [0, -1, -4, 0, 2, -1, -4, 0], [[4, 2, 0], [1, 3, 6], [5, 7, 8], [7, 4, 2]]),
  'dg.tallowgate': theme('雨巷守灯人', 53, 'aeolian', [63, 90, 126, 102], 'D..Tt.D', 1.13, 'viola', 'lute', 'reed',
    [0, -2, 2, -1, 0, -4, -3, 0], [[2, 1, 0], [5, 4, 2], [4, 7, 9], [8, 6, 4]]),
  'dg.crags': theme('白垩朝圣路', 48, 'ionian', [65, 89, 120, 100], 'D.T.D.', .89, 'flute', 'harp', 'choir',
    [0, 3, 5, 4, 0, 1, 4, 0], [[7, 4, 2], [3, 5, 7], [9, 8, 5], [4, 6, 8]]),
  'gw.courtyard': theme('演武晨钟', 50, 'dorian', [82, 106, 136, 122], 'D.TtD..t', 1.26, 'viola', 'dulcimer', 'horn',
    [0, 3, -1, 0, 2, 3, -1, 0], [[0, 2, 4], [5, 7, 5], [6, 3, 1], [2, 4, 0]]),
  'gw.outpost': theme('荒原烽火', 48, 'aeolian', [62, 96, 132, 114], 'D..tD.T.', .85, 'cello', 'lute', 'horn',
    [0, -4, -2, -1, 0, 2, -1, 0], [[4, 0, 2], [3, 5, 7], [5, 4, 0], [1, 3, 6]]),
  'gw.sunken_bell_mine': theme('井底第七响', 49, 'phrygian', [56, 85, 118, 94], 'D...T.D', .68, 'cello', 'bell', 'reed',
    [0, 1, 0, -1, -2, 1, -3, 0], [[0, 4, 1], [3, 2, 1], [0, 2, 4], [3, 1, -1]]),
  'gw.huangquan_ferry': theme('彼岸无舟', 57, 'aeolian', [57, 81, 114, 90], 'D..D.T', .78, 'flute', 'lute', 'viola',
    [0, -4, -1, 0, -2, -4, -1, 0], [[4, 6, 7], [5, 3, 2], [3, 1, -1], [0, 2, 0]]),
  'gw.yanluo_hall': theme('十殿判词', 50, 'phrygianDominant', [60, 93, 128, 98], 'D...D.tT..', .72, 'reed', 'bell', 'choir',
    [0, 1, -4, 0, -2, -4, 1, 0], [[4, 3, 1], [1, 3, 5], [7, 5, 3], [2, 1, 0]]),
  'scene.stonehenge-solstice': theme('日轮升起时', 53, 'dorian', [68, 92, 124, 104], 'D..D..T..', .76, 'choir', 'harp', 'horn',
    [0, -1, 3, 0, -4, 2, -1, 0], [[0, 4, 5], [6, 8, 6], [5, 3, 7], [4, 2, 0]]),
  'scene.lanterntown': theme('万盏灯的圆舞', 55, 'ionian', [83, 105, 145, 120], 'D.T.Tt', 1.28, 'reed', 'dulcimer', 'viola',
    [0, 4, 5, 3, 1, 5, 4, 0], [[2, 4, 7], [8, 6, 4], [5, 7, 9], [7, 5, 3]]),
  'scene.golden-line': theme('向落日驶去', 50, 'ionian', [78, 108, 144, 124], 'D.tTD.tt', 1.06, 'horn', 'lute', 'viola',
    [0, 5, 3, 4, 0, 2, 4, 0], [[0, 2, 4], [7, 5, 4], [3, 5, 9], [8, 6, 4]]),
  'scene.unsung-vale': theme('群山的回信', 51, 'ionian', [58, 86, 116, 97], 'D..T..D.t', .94, 'flute', 'harp', 'horn',
    [0, 2, 3, 0, 5, 3, 4, 0], [[4, 7, 9], [11, 9, 7], [5, 3, 5], [4, 1, 0]]),
  'scene.night-watch': theme('落叶巡更', 54, 'harmonicMinor', [61, 91, 127, 107], 'D.T..Dt.', .98, 'viola', 'bell', 'flute',
    [0, -4, -2, -3, 0, 1, -3, 0], [[7, 6, 4], [5, 3, 1], [2, 0, 5], [4, 6, 8]]),
  'scene.rune-court': theme('封印的回文', 52, 'harmonicMinor', [71, 97, 137, 112], 'D.tT.Dt', 1.16, 'choir', 'dulcimer', 'reed',
    [0, 1, -3, 0, 3, 1, -3, 0], [[0, 1, 2], [3, 5, 8], [8, 6, 4], [2, 1, 0]]),
  'scene.bending-yard': theme('四相流转', 53, 'dorian', [76, 110, 152, 128], 'D.tT.tDtt', 1.32, 'flute', 'lute', 'reed',
    [0, 3, 2, -1, 0, -1, 3, 0], [[2, 4, 7], [5, 3, 0], [2, 6, 4], [3, 1, -1]]),
  'scene.ritual-circle': theme('烛影祷文', 48, 'phrygian', [52, 80, 112, 84], 'D..T...D', .66, 'choir', 'bell', 'cello',
    [0, -2, 1, 0, -4, -2, 1, 0], [[4, 2, 1], [0, 2, 5], [3, 1, 5], [4, 1, 0]]),
};

export interface Note {
  voice: Voice;
  midi: number;
  at: number;
  duration: number;
  gain: number;
}

export const LOOP_BARS: Record<Cue, number> = { explore: 32, encounter: 8, combat: 24, boss: 32 };

/** All times are relative to this bar, in seconds. The beat grid belongs to the map, including odd metres. */
export function scoreBar(score: Score, cue: Cue, index: number, level: Level = 0, urgency = 0) {
  const { pulse, chords, melody, solo, pluck, rally, root } = score;
  const n = pulse.length;
  const eighth = 30 / score.tempo[cue];
  const accents = [...pulse.matchAll(/[DT]/g)].map(m => m.index!);
  const bar = index % LOOP_BARS[cue];
  const phrase = Math.floor(bar / 8);
  const calm = cue === 'explore', warning = cue === 'encounter', boss = cue === 'boss';
  const strong = level > 0 || phrase === 2;
  // The bridge starts in the second half of the progression. Bright maps borrow the parallel minor at the gate.
  const position = (bar + (phrase === 1 ? 4 : 0) + (boss ? 4 : 0)) % 8;
  const chord = chords[position];
  const scale = boss && score.scale === 'ionian' ? 'aeolian' : score.scale;
  const pitch = (degree: number) => degreeToMidi(scale, root, degree);
  const notes: Note[] = [];
  function add(voice: Voice, degree: number, step: number, length: number, gain: number) {
    notes.push({ voice, midi: pitch(degree), at: step * eighth, duration: length * eighth, gain });
  }
  // Place the bass around C2 and keep the inner voices within a fifth of the tonic.
  const bass = chord - 7 * Math.floor((pitch(chord) - 35) / 12);
  const inner = chord > 3 ? chord - 7 : chord;
  const motif = melody[bar % 4];
  const shift = chord - chords[bar % 4];
  const nearest = shift > 3 ? shift - 7 : shift < -3 ? shift + 7 : shift;
  const ending = bar % 8 === 7;
  const tune = ending ? [chord + 4, chord + 2, chord] : motif.map(d => d + nearest);
  const reply = phrase === 1 || (phrase === 3 && bar % 8 < 4);

  if (calm) {
    add('cello', bass, 0, n, .095);
    add('viola', inner + 4, .15, n - .2, .048);
    if (phrase > 0) add(phrase === 2 ? 'choir' : 'viola', inner + 2, .3, n - .4, .043);
    add(pluck, inner + 7, 0, 2.6, .077);
    add(pluck, inner + (bar % 2 ? 9 : 4), accents[1], 2, .055);
    if (phrase === 2 || bar % 2) add(pluck, inner + 11, accents[2], 1.7, .045);
    if (bar % 8 !== 6) {
      const lead = reply ? rally : solo;
      for (let i = 0; i < 3; i++) {
        // Leave air for the plucked answer; the third statement opens into the upper register.
        if (i === 2 && bar % 2 && !ending) break;
        const next = accents[i + 1] ?? n;
        const lift = lead === 'cello' ? -7 : lead === 'flute' || phrase === 2 ? 7 : 0;
        const degree = tune[i] + lift;
        add(lead, degree > 15 ? degree - 7 : degree, accents[i] + .05, (next - accents[i]) * .91, i ? .099 : .122);
      }
    }
  } else if (warning) {
    // Suspended pedal and a two-note call over a heartbeat. No full cadence until contact.
    add('cello', -7, 0, n, .102);
    add('viola', bar % 2 ? 1 : 4, 0, n, .062);
    add('heart', 0, 0, 1, .49);
    add(pluck, tune[0] + 7, accents[1], 1.2, .105);
    add(pluck, tune[1] + 7, accents[2], 1, .079);
    add(bar % 2 ? solo : 'horn', tune[0], 0, accents[1] * .92, .118);
    if (bar % 2) add('rim', 0, n - .5, .5, .22);
  } else {
    const lead = boss ? (bar % 4 < 2 ? 'horn' : reply ? rally : 'choir') : (reply ? solo : rally);
    if (boss) {
      add('cello', bass, 0, n, .125);
      add('choir', inner + 4, 0, n, .087);
      if (strong) add('choir', inner + 9, .1, n - .1, .061);
      if (reply) {
        add(pluck, inner + 11, .5, 1, .092);
        add(pluck, inner + 9, 1.5, 1, .07);
      }
      if (bar % 4 === 0) add('drum', 0, .5, 1, .46);
    } else {
      add('viola', inner + 4, 0, n, .063);
    }
    for (let i = 0; i < n; i++) {
      const hit = pulse[i], accent = accents.includes(i);
      if (hit === 'D') add('drum', 0, i, 1, i === 0 ? .64 : .44);
      if (hit === 'T' || hit === 't') add('rim', 0, i, 1, accent ? .43 : .25);
      if (accent || (!boss && (strong || hit === 't')) || (boss && level === 2 && i % 2)) {
        add('cello', bass + (accent ? 0 : (i % 2 ? 4 : 7)), i, boss && accent ? 1.25 : .72, accent ? .182 : .098);
      }
      if (accent || hit === 't' || level === 2) {
        add(pluck, inner + [7, 4, 9, 11][(i + bar) % 4], i + .025, .84, accent ? .088 : .054);
      }
    }
    for (let i = 0; i < 3; i++) {
      // Boss call in augmentation, answered by the map's soloist in the space after it.
      if (boss && i === 1) continue;
      const next = boss && i === 0 ? accents[2] : accents[i + 1] ?? n;
      const degree = tune[i] + (lead === 'cello' ? -7 : lead === 'flute' ? 7 : 0);
      add(lead, degree, accents[i], (next - accents[i]) * .94, boss ? .17 : .143);
    }
    if (boss || strong) {
      const response = boss ? solo : 'horn';
      add(response, tune[1] + (response === 'cello' ? 0 : 7), accents[1], accents[2] - accents[1], .081);
    }
    if (level === 2 || phrase === 2) {
      add('viola', inner + 11, 0, n - .25, .068);
      // Last-phase answer climbs toward the next downbeat.
      if (boss) {
        add(rally, inner + 2, n - 1, .48, .092);
        add(rally, inner + 4, n - .5, .48, .115);
      }
    }
    if (bar % 4 === 3 || urgency === 2) {
      for (const offset of [1.5, 1, .5]) add('rim', 0, n - offset, .5, .32 - offset * .095);
    }
    if (bar % 8 === 0) add('swell', 0, 0, n, boss ? .11 : .075);
  }
  if (bar % 8 === 7 && !warning) add('swell', 0, accents[1], n - accents[1], calm ? .035 : .069);
  return { notes, duration: n * eighth, eighth };
}
