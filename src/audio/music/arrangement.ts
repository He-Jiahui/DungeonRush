import type { Cue, Score, Voice } from './scores';

export type ModernVoice = 'clean' | 'drive' | 'glassPad' | 'airPad' | 'whistle' | 'oud' | 'koto'
  | 'sitar' | 'tabla' | 'trumpet' | 'kick' | 'hat' | 'snare' | 'bass808' | 'reese' | 'acid'
  | 'hardKick' | 'sawLead' | 'chop' | 'noiseRise' | 'crash';
export type Part = 'lead' | 'reply' | 'choir' | 'strings' | 'keys' | 'guitar' | 'pad' | 'bass'
  | 'kick' | 'snare' | 'hat' | 'perc' | 'fx' | 'air';
export type Write = (voice: Voice, degree: number, at: number, length: number, gain: number, part?: Part) => void;

type Groove = 'techno' | 'hymn' | 'epic' | 'folk' | 'chill' | 'trap' | 'rock' | 'dubstep' | 'house' | 'breaks' | 'dnb';
type Chart = {
  genre: string; groove: Groove; front: Voice; partner: Voice;
  /** Eight bars. Hex digits are zero-based scale degrees, periods extend a note, dashes breathe. */
  line: string;
  /** Alternative progression for the middle eight, independent of gameplay intensity. */
  bridge: number[];
};

export const CHARTS: Record<Score['style'], Chart> = {
  forge: { genre: '工业 Techno / Hardstyle', groove: 'techno', front: 'acid', partner: 'drive',
    line: '0.-1401- 5.431.0- --024.10 4..-101. 00-14754 3.2-1041 -1.35431 0...-410', bridge: [-2,-1,0,1,3,1,-2,0] },
  tidal: { genre: '圣咏 / 氛围电子', groove: 'hymn', front: 'choir', partner: 'flute',
    line: '-4.78. 9..87. 6.43.1 2...-- 47.89a 9.75.3 -4.6.8 7....-', bridge: [2,3,0,-1,2,-2,3,0] },
  march: { genre: '现代史诗 / 铜管', groove: 'epic', front: 'trumpet', partner: 'viola',
    line: '0.4.7.67 9..8754. -35.7597 6..4.-46 7.479.ab b.987.54 6.8.46.8 7....-40', bridge: [2,-1,0,-3,-2,3,-3,0] },
  gallop: { genre: '凯尔特民谣摇滚', groove: 'folk', front: 'whistle', partner: 'viola',
    line: '424067987 6.31346.8 975357865 42.0240.- 247979ba9 8.6568643 535787653 420.2.0.-', bridge: [3,0,-1,0,5,3,-1,0] },
  nocturne: { genre: '土耳其风格 / 九拍', groove: 'folk', front: 'oud', partner: 'reed',
    line: '01.241.0- 5.43212.- -24542.10 3.1.0.-01 4.57.6542 3453.1.01 24.31.210 0...-4.10', bridge: [1,0,-4,1,0,-2,1,0] },
  hymn: { genre: '教堂合唱 / 钢琴', groove: 'hymn', front: 'choir', partner: 'piano',
    line: '742.4. 5.78.7 9..875 4..-24 78.9ab a.975. 8.6542 0....-', bridge: [5,2,1,4,5,3,4,0] },
  courtyard: { genre: '中式琵琶 / Trap', groove: 'trap', front: 'pipa', partner: 'flute',
    line: '02.4574- 5.7.542. -2478.74 2.-1-0.2 457.9.87 5.424572 1.245.42 0...-210', bridge: [3,0,2,-1,0,-2,3,0] },
  patrol: { genre: '中东旋律 / 沙漠摇滚', groove: 'rock', front: 'oud', partner: 'drive',
    line: '0.124.31 3.531.01 -5.43.10 1..-2.10 4.5.78.7 9.754.32 13.5.431 0..-410.', bridge: [-2,1,0,-4,1,-2,1,0] },
  mine: { genre: '深空 Dubstep', groove: 'dubstep', front: 'chime', partner: 'reese',
    line: '0.-41.. 3.21-0. 4.10.21 3...1.- -054.10 33.1543 1.410.- 0..-1.0', bridge: [1,-2,0,1,-4,1,-1,0] },
  ferry: { genre: '古琴五声 / Chill', groove: 'chill', front: 'qin', partner: 'flute',
    line: '4.67.6 3..2.0 -2.364 2...-- 67.9.7 6.432. 0.2362 0....-', bridge: [-2,-1,0,2,-4,-2,-1,0] },
  judgment: { genre: '锣鼓 / 混合交响', groove: 'epic', front: 'pipa', partner: 'horn',
    line: '4..31.10.- 1.35.3.1.- 7.5410.210 2...10.-01 45.784.31. 3..1521.0. 141.354.31 0.....-410', bridge: [1,-4,0,-2,3,-4,1,0] },
  solstice: { genre: '凯尔特 / 氛围民谣', groove: 'folk', front: 'viola', partner: 'whistle',
    line: '-0457.5.4 681.364.6 5.3578753 424.2.0.- 047.9875. 6.84364.- 357.85432 0...-24.0', bridge: [3,0,2,-1,3,5,-1,0] },
  waltz: { genre: '圆舞曲 / 现代流行', groove: 'house', front: 'marimba', partner: 'clean',
    line: '247.97 86.46. 5.7.98 753.24 789b.9 75.42. 468.64 7...-4', bridge: [5,2,3,4,1,3,4,0] },
  train: { genre: '流行摇滚 / 公路', groove: 'rock', front: 'clean', partner: 'trumpet',
    line: '-0247.42 7.54.245 3.579.87 8..64.-2 4.7.9874 -249b.97 686.4.21 0...-024', bridge: [5,3,0,4,2,5,3,4] },
  pastoral: { genre: '梦幻流行 / Ambient', groove: 'chill', front: 'piano', partner: 'whistle',
    line: '4.79.8.7. b.9.74.27 5..358.75 4....-124 7.9bc.b97 5.7.9.875 4.68.6541 0....-247', bridge: [2,5,1,4,3,2,4,0] },
  watch: { genre: '日式筝 / Lo-fi', groove: 'chill', front: 'koto', partner: 'flute',
    line: '-742.142 5..42.10 20.145.4 1...-014 7.542.14 5.7.5421 -245.421 0....-10', bridge: [-2,0,-4,1,0,3,1,0] },
  runes: { genre: '旋律 House / 合成器', groove: 'house', front: 'chop', partner: 'sawLead',
    line: '0.12-46. 35.8.653 8.6.4246 2..1-0.1 246.79.8 5.8.9.75 4.686.42 0..-246.', bridge: [-2,3,0,-3,1,-2,-3,0] },
  elements: { genre: '中式器乐 / Drum and Bass', groove: 'dnb', front: 'pipa', partner: 'sawLead',
    line: '24-578.7 53.02-42 26.4-324 31.0--02 4579.875 -3.571.2 64-21.42 0..-024.', bridge: [-1,3,0,2,3,5,-1,0] },
  ritual: { genre: '印度西塔琴 / 祭仪电子', groove: 'breaks', front: 'sitar', partner: 'choir',
    line: '4.212.10 0.25.454 31.51.32 4..10.-1 57.87.54 3.12.454 1.324.21 0...-410', bridge: [0,1,-4,0,3,1,-2,0] },
};

export const SECTIONS = ['引子', '主题', '发展', '推进', '间奏', '蓄势', '高潮', '回归'];
const bars = new Map(Object.values(CHARTS).map(chart => [chart, chart.line.split(' ')]));
// Durations in eighths of the bar. The first question leaves air, its sequence
// gains a pickup, and the last answer holds over the snare lift.
const middleRhythm = [[3,1,2,2], [2,2,1,3], [2,1,1,4], [1,2,2,1,2],
  [1,1,2,2,2], [2,1,1,1,1,2], [1,1,1,1,1,1,2], [2,1,5]];

export function arrange(score: Score, cue: Cue, bar: number, inner: number, bass: number, level: number, add: Write) {
  const chart = CHARTS[score.style], { groove, front, partner } = chart;
  const n = score.pulse.length, cycle = bar % 8;
  const bridge = bar >= 16 && bar < 24, last = bar >= 24;
  const calm = cue === 'explore', alert = cue === 'encounter', fight = !calm && !alert, boss = cue === 'boss';
  const church = groove === 'hymn' || score.style === 'ritual' || score.style === 'solstice';
  const dance = ['techno','house','dnb','dubstep','breaks','trap'].includes(groove);
  const rock = groove === 'rock';
  const space = (bridge && cycle < 3) || bar === 31;
  const build = bar === 15 || bar === 23;
  const pad = church ? 'choir' : ['chill','house','folk'].includes(groove) ? 'glassPad' : 'airPad';
  const tune = bars.get(chart)![cycle];
  const answering = (cycle === 3 || cycle === 6 || bar >= 8 && bar < 12);
  const lead = bridge ? partner : boss && dance ? 'sawLead' : answering ? partner : front;
  // A new B phrase, turnarounds, and an octave response. Keep the head identifiable across cues.
  const events: { at: number; length: number; degree: number }[] = [];
  if (bridge) {
    const [a,b,c,d,e,f,g,h] = score.answer;
    const third = inner + 2, fifth = inner + 4;
    const phrase = [
      [a,b,c,d], [e,f,g,h], [third,b,c,fifth], [fifth,e,f,g,third],
      [a,b,c,d,fifth], [third,f,g,h,g,fifth], [fifth,f,g,h,third,b,c], [e,f,inner],
    ][cycle];
    let at = 0;
    for (const [i, units] of middleRhythm[cycle].entries()) {
      const length = units * n / 8;
      events.push({ at, length, degree: phrase[i] });
      at += length;
    }
  } else {
    for (let i = 0; i < tune.length; i++) {
      if (tune[i] === '-' || tune[i] === '.') continue;
      let end = i + 1;
      while (tune[end] === '.') end++;
      events.push({ at: i, degree: parseInt(tune[i], 16), length: end - i });
    }
  }
  for (const [i, event] of events.entries()) {
    const { at, length } = event;
    if (space && i % 2 && i < events.length - 1) continue;
    const degree = alert && i % 3 === 1 ? inner + 4 : event.degree;
    const low = ['drive','oud','reese','horn','choir'].includes(lead);
    // Keep one register per instrument so an ascending phrase can cross the ninth.
    const lift = low ? 0 : 7;
    const vel = (i === 0 ? 1 : .84) * (calm ? .169 : alert ? .127 : .185);
    const ornament = length >= 1.5 && (bar + i) % 3 === 1 && ['whistle','viola','pipa','sitar','oud','koto'].includes(lead);
    if (ornament) add(lead, degree + lift + 1, at, .16, vel * .57, 'lead');
    add(lead, degree + lift, at + (ornament ? .17 : 0), length * (church ? .96 : .85) - (ornament ? .17 : 0), vel, 'lead');
    if (last && fight && length >= 1.5) add(partner, inner + 4, at, length * .81, .069, 'reply');
  }
  if (!space && (cycle % 2 || last || bar >= 8 && !calm)) {
    const answer = score.answer.slice(cycle % 2 * 4, cycle % 2 * 4 + 4);
    const voice = lead === front ? partner : front;
    for (const i of [0, 1, 2]) {
      const at = n - 2.5 + i * .82;
      add(voice, answer[i] + (lead === 'whistle' ? 0 : 7), at, i === 2 ? .78 : .61, .069 + i * .014, 'reply');
    }
  }

  // Voiced upper parts, separated from the bass. Church voices breathe and enter in canon.
  add(pad, inner + 7, .03, n - .07, church ? .099 : .074);
  if (church) {
    add('choir', inner, 0, n * .86, .102);
    add('choir', inner + 4, n / 4, n * .72, .093);
    if (cycle % 2 || boss) add('choir', inner + 9, n / 2, n * .48, .091);
    if (cycle === 7) add('bell', inner + 7, n / 2, 1.66, .094);
  } else if (!space && (bar > 2 || fight)) add(pad, inner + (cycle % 2 ? 9 : 11), n * .33, n * .62, .058);
  if (rock || groove === 'folk' || groove === 'chill') {
    const voice = rock && fight ? 'drive' : 'clean';
    for (const step of (space ? [0, n / 2] : rock ? [0, 1.5, 3, 4, 5.5, 7] : [0, n / 3, n * 2 / 3])) {
      if (step >= n) continue;
      add(voice, inner + (step % 2 ? 4 : 0), step, rock && fight ? .83 : 1.38, .128, 'guitar');
      if (fight && rock && step % 2 === 0) add('drive', inner + 4, step + .055, .94, .092, 'guitar');
    }
  }
  if (score.style === 'ritual') {
    add('sitar', 0, 0, 2.4, .11);
    for (const i of [0, 1.5, 3, 4.5, 6, 6.5]) add('tabla', i % 2 ? 4 : 0, i, .83, i === 0 ? .21 : .164);
  }
  if (bar % 8 === 7 || build) add('noiseRise', 0, n / 2, n / 2, build ? .13 : .072);
  if (bar && cycle === 0 && !space) add('crash', 0, 0, n, bar === 24 ? .142 : .076);
  if (calm && (church || !bar || space || groove === 'epic')) return;
  const energy = (fight ? (boss ? 1 : .87) : alert ? .62 : .38) * (space ? .55 : 1);
  const beat = (voice: Voice, at: number, level: number, len = .74) =>
    add(voice, 0, at, len, level * energy);
  const straight = groove === 'techno' || groove === 'house';
  const half = groove === 'trap' || groove === 'dubstep' || groove === 'chill';
  const kicks = straight ? [0, 2, 4, 6] : groove === 'dnb' ? [0, 3.5, 5] :
    half ? [0, 3, n - 1.5] : n === 9 ? [0, 3, 6] : n === 6 ? [0, 3] : [0, 3, 4.5];
  if (!build) for (const at of kicks) if (at < n && (fight || at === 0 || !space && at === kicks[1]))
    beat(boss && groove === 'techno' ? 'hardKick' : 'kick', at, .32, 1.24);
  if (!space) for (const at of (half ? [n / 2] : n === 9 ? [3, 7] : [2, 6])) {
    if (at < n) beat('snare', at, .249, .96);
  }
  if (build) for (let i = 0; i < 6; i++) beat('snare', n - 3 + i * .5, .073 + i * .023, .46);
  if (!space && (dance || rock || groove === 'chill')) {
    for (let i = 0; i < n; i++) {
      if (i % 2 || groove === 'dnb' && fight) beat('hat', i + (half ? .12 : 0), i % 2 ? .125 : .067, straight ? .9 : .38);
      if ((i === n - 1 || i === 3) && (groove === 'trap' || groove === 'dnb')) beat('hat', i + .5, .082, .3);
    }
  }
  if (space || build) return;
  const bassVoice = groove === 'dubstep' || groove === 'dnb' ? 'reese' : straight ? 'acid' : 'bass808';
  if (dance || rock || groove === 'chill') {
    const points = straight ? [1, 3, 5, 7] : groove === 'dnb' ? [0, 1.5, 3.5, 5.5] : [0, n / 2 + .5];
    for (const [i, at] of points.entries()) {
      if (at >= n) continue;
      add(bassVoice, bass + (i === 2 ? 4 : 0), at, straight ? .89 : points.length > 2 ? 1.32 : n * .4, energy * .142);
    }
  }
  if (dance && fight && (last || level > 0)) {
    for (const i of [1, 3, 5, 7]) if (i < n) add('chop', inner + (i === 5 ? 11 : 7), i, .49, .078);
  }
}
