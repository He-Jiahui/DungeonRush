import type { Level } from './arrange';
import { degreeToMidi, type ScaleName } from './theory';

export type Cue = 'explore' | 'encounter' | 'combat' | 'boss';
type Solo = 'viola' | 'cello' | 'horn' | 'choir' | 'flute' | 'reed';
type Pluck = 'harp' | 'lute' | 'bell' | 'dulcimer';
type Keys = 'pipa' | 'qin' | 'piano' | 'pick' | 'chime' | 'marimba';
type Kit = 'block' | 'anvil' | 'shaker' | 'jingle' | 'taiko' | 'gong';
type Style = 'forge' | 'tidal' | 'march' | 'gallop' | 'nocturne' | 'hymn' | 'courtyard'
  | 'patrol' | 'mine' | 'ferry' | 'judgment' | 'solstice' | 'waltz' | 'train' | 'pastoral'
  | 'watch' | 'runes' | 'elements' | 'ritual';
export type Atmosphere = 'lava' | 'surf' | 'embers' | 'wind' | 'rain' | 'steam' | 'cave';
export type Voice = 'hammer' | 'spark' | 'hoof' | Keys | Kit | Atmosphere | 'drop' | 'reverse' | Solo | Pluck | 'drum' | 'rim' | 'heart' | 'swell';

export interface Score {
  style: Style;
  title: string;
  root: number;
  scale: ScaleName;
  /** Quarter-note BPM in the four scenes, with half-time accents in the boss march. */
  tempo: Record<Cue, number>;
  /** Eighths. The three capitals are also the melody's phrase divisions. D = drum, T = rim. */
  pulse: string;
  /** Zero-based scale degrees from the tonic. Two four-bar phrases, with a different closing cadence. */
  chords: number[];
  melody: number[][];
  keys: Keys;
  kit: Kit;
  air: Atmosphere;
  /** Two-bar answering line for the bridge and pickups. */
  answer: number[];
  solo: Solo;
  pluck: Pluck;
  rally: Solo;
  /** Frame drum size, from cavernous to tight. */
  skin: number;
}

function theme(style: Style, title: string, root: number, scale: ScaleName, [explore, encounter, combat, boss]: number[],
  pulse: string, skin: number, solo: Solo, pluck: Pluck, rally: Solo, chords: number[], melody: number[][],
  keys: Keys, kit: Kit, air: Atmosphere, answer: number[]): Score {
  return { style, title, keys, kit, air, answer, root, scale, tempo: { explore, encounter, combat, boss }, pulse, skin, solo, pluck, rally, chords, melody };
}

export const SCORES: Readonly<Record<string, Score>> = {
  'dg.emberfall': theme('forge', '铁水与灰烬', 52, 'phrygian', [66, 98, 142, 151], 'D.tD..Tt', .82, 'cello', 'dulcimer', 'horn',
    [0, 1, -2, 0, 0, -4, 1, 0], [[0, 1, 4], [5, 2, 1], [3, 2, 0], [4, 1, 0]],
    'pick', 'anvil', 'lava', [4, 5, 4, 1, 2, 3, 1, 0]),
  'dg.reliquary': theme('tidal', '潮水下的圣咏', 50, 'dorian', [54, 78, 108, 119], 'D..T.D', .71, 'choir', 'bell', 'viola',
    [0, -4, -1, 0, -2, -4, 4, 0], [[4, 7, 8], [7, 5, 3], [6, 4, 3], [2, 1, 0]],
    'piano', 'jingle', 'surf', [7, 8, 9, 7, 5, 3, 2, 4]),
  'dg.moonwake': theme('march', '银盾之誓', 50, 'harmonicMinor', [72, 100, 132, 144], 'D.t.TtD.', .96, 'horn', 'harp', 'viola',
    [0, -2, -4, -3, 0, 2, -3, 0], [[0, 4, 7], [9, 7, 5], [7, 5, 3], [4, 6, 7]],
    'piano', 'taiko', 'wind', [4, 6, 7, 9, 8, 7, 6, 4]),
  'dg.steppe': theme('gallop', '逐风之蹄', 55, 'mixolydian', [80, 112, 150, 159], 'D.tD.tT.t', 1.22, 'reed', 'lute', 'horn',
    [0, -1, -4, 0, 2, -1, -4, 0], [[4, 2, 0], [1, 3, 6], [5, 7, 8], [7, 4, 2]],
    'pick', 'shaker', 'wind', [7, 9, 8, 5, 4, 2, 1, 0]),
  'dg.tallowgate': theme('nocturne', '雨巷守灯人', 53, 'aeolian', [63, 90, 126, 136], 'D..Tt.D', 1.13, 'viola', 'lute', 'reed',
    [0, -2, 2, -1, 0, -4, -3, 0], [[2, 1, 0], [5, 4, 2], [4, 7, 9], [8, 6, 4]],
    'piano', 'block', 'rain', [2, 3, 5, 4, 2, 1, -1, 0]),
  'dg.crags': theme('hymn', '白垩朝圣路', 48, 'lydian', [65, 89, 120, 132], 'D.T.D.', .89, 'flute', 'harp', 'choir',
    [0, 3, 5, 4, 0, 1, 4, 0], [[7, 4, 2], [3, 5, 7], [9, 8, 5], [4, 6, 8]],
    'chime', 'jingle', 'wind', [9, 7, 5, 4, 5, 8, 7, 4]),
  'gw.courtyard': theme('courtyard', '演武晨钟', 50, 'dorian', [82, 106, 136, 148], 'D.TtD..t', 1.26, 'viola', 'dulcimer', 'horn',
    [0, 3, -1, 0, 2, 3, -1, 0], [[0, 2, 4], [5, 7, 5], [6, 3, 1], [2, 4, 0]],
    'pipa', 'block', 'wind', [4, 5, 7, 8, 7, 4, 2, 1]),
  'gw.outpost': theme('patrol', '荒原烽火', 48, 'aeolian', [62, 96, 132, 140], 'D..tD.T.', .85, 'cello', 'lute', 'horn',
    [0, -4, -2, -1, 0, 2, -1, 0], [[4, 0, 2], [3, 5, 7], [5, 4, 0], [1, 3, 6]],
    'pick', 'taiko', 'rain', [0, 2, 3, 5, 7, 6, 4, 2]),
  'gw.sunken_bell_mine': theme('mine', '井底第七响', 49, 'phrygian', [56, 85, 118, 128], 'D...T.D', .68, 'cello', 'bell', 'reed',
    [0, 1, 0, -1, -2, 1, -3, 0], [[0, 4, 1], [3, 2, 1], [0, 2, 4], [3, 1, -1]],
    'chime', 'anvil', 'cave', [1, 0, -1, 0, 3, 4, 3, 1]),
  'gw.huangquan_ferry': theme('ferry', '彼岸无舟', 57, 'aeolian', [57, 81, 114, 125], 'D..D.T', .78, 'flute', 'lute', 'viola',
    [0, -4, -1, 0, -2, -4, -1, 0], [[4, 6, 7], [5, 3, 2], [3, 1, -1], [0, 2, 0]],
    'qin', 'block', 'surf', [7, 6, 4, 2, 3, 2, 0, -1]),
  'gw.yanluo_hall': theme('judgment', '十殿判词', 50, 'phrygianDominant', [60, 93, 128, 137], 'D...D.tT..', .72, 'reed', 'bell', 'choir',
    [0, 1, -4, 0, -2, -4, 1, 0], [[4, 3, 1], [1, 3, 5], [7, 5, 3], [2, 1, 0]],
    'pipa', 'gong', 'embers', [0, 1, 3, 4, 5, 3, 1, 0]),
  'scene.stonehenge-solstice': theme('solstice', '日轮升起时', 53, 'dorian', [68, 92, 124, 134], 'D..D..T..', .76, 'choir', 'harp', 'horn',
    [0, -1, 3, 0, -4, 2, -1, 0], [[0, 4, 5], [6, 8, 6], [5, 3, 7], [4, 2, 0]],
    'chime', 'taiko', 'wind', [4, 5, 6, 8, 7, 5, 3, 0]),
  'scene.lanterntown': theme('waltz', '万盏灯的圆舞', 55, 'ionian', [83, 105, 145, 154], 'D.T.Tt', 1.28, 'reed', 'dulcimer', 'viola',
    [0, 4, 5, 3, 1, 5, 4, 0], [[2, 4, 7], [8, 6, 4], [5, 7, 9], [7, 5, 3]],
    'marimba', 'jingle', 'rain', [7, 9, 11, 8, 6, 4, 5, 7]),
  'scene.golden-line': theme('train', '向落日驶去', 50, 'mixolydian', [78, 108, 144, 156], 'D.tTD.tt', 1.06, 'horn', 'lute', 'viola',
    [0, 5, 3, 4, 0, 2, 4, 0], [[0, 2, 4], [7, 5, 4], [3, 5, 9], [8, 6, 4]],
    'piano', 'shaker', 'steam', [4, 5, 7, 9, 8, 7, 4, 2]),
  'scene.unsung-vale': theme('pastoral', '群山的回信', 51, 'lydian', [58, 86, 116, 128], 'D..T..D.t', .94, 'flute', 'harp', 'horn',
    [0, 2, 3, 0, 5, 3, 4, 0], [[4, 7, 9], [11, 9, 7], [5, 3, 5], [4, 1, 0]],
    'piano', 'shaker', 'surf', [7, 9, 11, 12, 11, 9, 7, 5]),
  'scene.night-watch': theme('watch', '落叶巡更', 54, 'melodicMinor', [61, 91, 127, 141], 'D.T..Dt.', .98, 'viola', 'bell', 'flute',
    [0, -4, -2, -3, 0, 1, -3, 0], [[7, 6, 4], [5, 3, 1], [2, 0, 5], [4, 6, 8]],
    'pick', 'block', 'rain', [7, 4, 2, 1, 0, -1, 1, 2]),
  'scene.rune-court': theme('runes', '封印的回文', 52, 'harmonicMinor', [71, 97, 137, 146], 'D.tT.Dt', 1.16, 'choir', 'dulcimer', 'reed',
    [0, 1, -3, 0, 3, 1, -3, 0], [[0, 1, 2], [3, 5, 8], [8, 6, 4], [2, 1, 0]],
    'marimba', 'anvil', 'cave', [2, 4, 6, 7, 9, 7, 4, 2]),
  'scene.bending-yard': theme('elements', '四相流转', 53, 'dorian', [76, 110, 152, 164], 'D.tT.tDtt', 1.32, 'flute', 'lute', 'reed',
    [0, 3, 2, -1, 0, -1, 3, 0], [[2, 4, 7], [5, 3, 0], [2, 6, 4], [3, 1, -1]],
    'pipa', 'shaker', 'wind', [2, 4, 6, 7, 8, 6, 4, 3]),
  'scene.ritual-circle': theme('ritual', '烛影祷文', 48, 'phrygian', [52, 80, 112, 121], 'D..T...D', .66, 'choir', 'bell', 'cello',
    [0, -2, 1, 0, -4, -2, 1, 0], [[4, 2, 1], [0, 2, 5], [3, 1, 5], [4, 1, 0]],
    'chime', 'gong', 'embers', [4, 5, 4, 3, 1, 0, -1, 0]),
};

export interface Note {
  voice: Voice;
  midi: number;
  at: number;
  duration: number;
  gain: number;
}

export const LOOP_BARS: Record<Cue, number> = { explore: 32, encounter: 32, combat: 32, boss: 32 };

/** Parallel arrangements share the same harmony and melodic landmarks at every bar.
 * The transport can interpolate them at any eighth, including in the middle of a phrase. */
export function scoreBar(score: Score, cue: Cue, index: number, level: Level = 0, urgency = 0) {
  const { pulse, chords, melody, solo, pluck, rally, keys, kit, air, root, scale, style } = score;
  const n = pulse.length;
  const eighth = 30 / score.tempo[cue];
  const accents = [...pulse.matchAll(/[DT]/g)].map(m => m.index!);
  const bar = index % LOOP_BARS[cue];
  const phrase = Math.floor(bar / 8);
  const calm = cue === 'explore', warning = cue === 'encounter', boss = cue === 'boss';
  const quiet = calm || warning;
  const strong = level > 0 || phrase === 2;
  const position = (bar + (phrase === 1 ? 4 : 0)) % 8;
  const chord = chords[position];
  // Borrow the minor subdominant for the last answer of a major theme.
  const borrow = (scale === 'ionian' || scale === 'mixolydian') && phrase === 3 && chord === 3;
  const pitch = (degree: number) => degreeToMidi(borrow ? 'aeolian' : scale, root, degree);
  const notes: Note[] = [];
  function add(voice: Voice, degree: number, step: number, length: number, gain: number) {
    // Constrain the plucked melody to a pentatonic collection over seven-note accompaniment.
    if (voice === 'qin' || voice === 'pipa') {
      const steps = voice === 'qin' ? [0, 0, 2, 3, 4, 4, 6] : [0, 1, 2, 2, 4, 5, 5];
      degree = Math.floor(degree / 7) * 7 + steps[(degree % 7 + 7) % 7];
    }
    notes.push({ voice, midi: pitch(degree), at: step * eighth, duration: length * eighth, gain });
  }
  const bass = chord - 7 * Math.floor((pitch(chord) - 35) / 12);
  const inner = chord > 3 ? chord - 7 : chord;
  const shift = chord - chords[bar % 4];
  const nearest = shift > 3 ? shift - 7 : shift < -3 ? shift + 7 : shift;
  const ending = bar % 8 === 7;
  const tune = ending ? [inner + 4, inner + 2, inner] : melody[bar % 4].map(d => d + nearest);
  const reply = phrase === 1 || (phrase === 3 && bar % 8 < 4);
  const answer = score.answer.slice(bar % 2 * 4, bar % 2 * 4 + 4);
  const [a, b, c] = accents;
  const picked = keys === 'pick' ? 'marimba' : 'pick';

  // Spread the piano voicing across the two hands. Resolve suspensions inside the bar,
  // keep the ninth away from a minor second and let the tonic settle at the cadence.
  const suspension = bar % 4 === 3 && !ending;
  const open = ['hymn', 'solstice', 'ritual', 'tidal', 'march', 'judgment', 'mine'].includes(style);
  const extension = (open ? [7, 4, 8, 7, 4, 8, 6, 4] : [8, 6, 5, 6, 8, 5, 6, 4])[bar % 8];
  const color = extension === 8 && pitch(inner + 8) - pitch(inner) === 13 ? 6 : extension;
  const inversion = bar % 4 === 2;
  add('piano', inversion ? bass + 2 : bass, 0, n * .83, quiet ? .134 : .103);
  add('piano', inner + (suspension ? 3 : open ? 4 : 2), style === 'waltz' ? b : .055, suspension ? b - .08 : n * .64, .081);
  add(open ? pluck : 'piano', inner + color, style === 'waltz' ? c : .105, n * .59, quiet ? .074 : .06);
  if (suspension) add('piano', inner + 2, b, n - b, .092);
  if (calm || strong) add('piano', inner + 4, b + .12, n - b, .071);

  // A sung line passes between the keyboard, the map soloist and the answering section.
  // The bridge has its own melody. Approach notes, pickups and held cadences break up the pulse.
  const lead = quiet ? (bar % 4 < 2 ? keys : solo) : boss ? (bar % 4 < 2 ? 'horn' : keys) : (reply ? keys : rally);
  const line = reply && !ending ? answer.slice(0, 3) : [...tune];
  // Keep the head of the phrase. The middle contracts under threat, then reaches up
  // through a chord tone in combat. The boss answers from the upper register.
  if (!ending) {
    if (warning) line[1] = line[0] + (line[1] > line[0] ? 1 : -1);
    if (!quiet && bar % 2) line[1] = inner + (boss ? 7 : 4);
    if (boss && bar % 2 === 0) line[2] = inner + 7;
  }
  const path: [number, number][] = [[a, line[0]], [b, line[1]], [c, line[2]]];
  if (b >= 2 && !ending) {
    const direction = Math.sign(line[1] - line[0]) || 1;
    path.splice(1, 0, [b - (bar % 2 ? .5 : 1), line[1] - direction]);
  }
  if (c - b >= 2 && bar % 4 === 2) path.splice(-1, 0, [c - .5, line[2] + 1]);
  if (!ending && (bar % 2 || reply)) path.push([n - .5, reply ? answer[3] : melody[(bar + 1) % 4][0] - 1]);
  for (let i = 0; i < path.length; i++) {
    const [step, degree] = path[i];
    const span = (path[i + 1]?.[0] ?? n) - step;
    const lift = lead === 'cello' || lead === 'horn' || lead === 'choir' ? 0 : 7;
    const high = degree + lift;
    const voiced = pitch(high) > 82 ? high - 7 : high;
    const vel = (accents.includes(step) ? 1 : .68) * (warning ? .101 : lead === keys ? .186 : .133);
    add(lead, voiced, step, span * (ending ? .99 : .88), vel);
    if (boss && strong && step === c) add('choir', degree + 7, step, span, .067);
  }
  // These sounds remain part of the rhythm at every intensity. The foundry's slow
  // mechanical stroke throws a high, pitched answer across the stereo field.
  if (style === 'forge') {
    add('lava', bass, 0, n, quiet ? .189 : .151);
    for (const at of (bar % 2 ? [1.5, 5] : [0, 3.5])) {
      add('hammer', bass, at, 1.5, calm ? .19 : .255);
      add('spark', inner + 11, at + .18, .86, calm ? .135 : .15);
      add('anvil', inner, at + .68, .38, calm ? .071 : .116);
    }
    if (bar % 2) add('spark', inner + 14, 7.5, .42, .085);
  } else if (style === 'train') {
    for (const at of [0, 2.5, 4, 6.5]) add('block', inner, at, .64, at % 2 ? .071 : .11);
  } else if (style === 'gallop') {
    for (const at of [0, 2, 3, 5, 6]) add('hoof', bass, at, .65, at % 3 ? .086 : .145);
    if (bar % 2 === 0) add('viola', 4, .09, n, .059);
  } else if (style === 'judgment') {
    add('gong', inner, b, n - b, quiet ? .145 : .095);
    add('block', inner, c + .5, .45, .12);
  } else if (keys === 'pipa' && bar % 2 === 0) {
    for (const at of [c, c + .24, c + .48]) add('pipa', inner + 7, at, .37, .072);
  } else if (style === 'ferry') {
    add('qin', inner + 4, c - .5, 1.6, .132);
    if (bar % 2 === 0) add('block', inner, 0, .8, .106);
  } else if (style === 'tidal' || style === 'pastoral') {
    for (const [i, interval] of [0, 4, 7, 11].entries()) add('harp', inner + interval, i * .52, 1.57, .067);
  } else if (style === 'ritual' || style === 'solstice') {
    add('choir', -3, 0, n, .067);
    add(style === 'ritual' ? 'gong' : 'taiko', 0, b, n - b, .125);
  } else if (style === 'mine' || style === 'hymn') {
    add('bell', style === 'mine' ? inner : inner + 7, .36, n * .8, .098);
  } else if (style === 'march' || style === 'patrol') {
    add('taiko', 0, 0, 1, .164);
    add('rim', 0, c, .9, .18);
  } else if (style === 'nocturne' || style === 'watch') {
    add('piano', inner + 9, b + .5, 1.4, .072);
    add('piano', inner + 7, c - .25, 1.2, .083);
  } else if (style === 'runes') {
    add('reverse', inner + 7, .2, b - .2, .067);
    add('chime', inner + 11, b, 1.7, .069);
  }
  if (quiet) {
    // Air and tiny foreground events are part of the score, routed through the music bus.
    if (air !== 'lava') add(air, inner, 0, n, calm ? .085 : .061);
    if ((air === 'surf' || air === 'cave' || air === 'rain') && bar % 2 === 0)
      add('drop', inner + 11, b + .48, 1, .054);
    if (air === 'steam' || air === 'embers') add('shaker', 0, c, .84, .062);
    add('cello', bass, 0, n, calm ? .051 : .073);
    add(pluck, inner + 7, b, 1.65, .07);
    add(bar % 2 ? 'chime' : picked, inner + 9, c, 1.4, .064);
    if (calm) {
      add(solo, inner + 4, .18, n * .72, .056);
      if (bar % 2 === 0) add('chime', inner + 11, n - .66, 1.3, .052);
    } else {
      add('heart', 0, 0, 1, .51);
      add(kit, inner, b, .95, .165);
      add('viola', inner + 4, .1, n - .2, .047);
      add('reverse', inner + 7, b, n - b, .085);
    }
  } else {
    if (boss) {
      add('cello', bass, 0, n, .095);
      add('choir', inner + 4, 0, n, .092);
      if (strong) add('choir', inner + 9, .12, n - .12, .054);
      if (bar % 4 === 0) add('gong', bass, .5, n - .5, .166);
    }
    for (let i = 0; i < n; i++) {
      const hit = pulse[i], accent = accents.includes(i);
      if (hit === 'D') add('drum', 0, i, 1, i === 0 ? .62 : .43);
      if (hit === 'T' || hit === 't') add(kit, inner, i, 1, accent ? .21 : .121);
      if (accent || (!boss && strong && hit === 't')) {
        add(boss || i === 0 ? 'cello' : 'pick', bass + (accent ? 0 : 4), i, boss ? 1.15 : .71, accent ? .152 : .11);
      }
      if (accent || hit === 't' || level === 2 && i % 2) {
        add(i % 2 ? 'pick' : pluck, inner + [7, 4, 9, 11][(i + bar) % 4], i + .025, .85, accent ? .093 : .07);
      }
    }
    // The counterline returns to the solo instrument during the brass statements.
    if (boss || strong) {
      add(boss ? solo : keys, answer[0], b, c - b, .076);
      add('piano', answer[1] + 7, c, 1.1, .1);
    }
    if (level === 2 || phrase === 2) {
      add('viola', inner + 11, 0, n - .25, .053);
      add('taiko', 0, n - 1, .65, .17);
      add('jingle', 0, n - .5, .5, .12);
    }
    if (bar % 4 === 3 || urgency === 2) {
      for (const offset of [1.5, 1, .5]) add('rim', 0, n - offset, .5, .29 - offset * .095);
    }
    if (bar % 8 === 0) add('swell', 0, 0, n, boss ? .097 : .064);
  }
  if (bar % 4 === 3) add('reverse', inner + 4, b, n - b, calm ? .048 : .088);
  return { notes, duration: n * eighth, eighth };
}
