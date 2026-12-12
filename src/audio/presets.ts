/**
 * The synthesized SFX library: every game sound as recipe data (no audio files). Impact sounds are generated per
 * school × feel tier from a school timbre (transient + body + tail) plus tier scaling (more body, longer decay, a
 * sub layer at the large tier). Stingers are short original note figures.
 */
import {bindGameplay} from '../objects/gameplayData';
import type { School } from '../core/types';
import { env, noise, PRI, tone, type Layer, type Preset, type Priority, type Recipe, type SoundKind } from './recipe';

export const SCHOOLS: readonly School[] = ['physical', 'fire', 'frost', 'storm', 'shadow', 'holy', 'nature', 'arcane'];
export const HIT_TIERS = ['small', 'medium', 'large'] as const;
export type HitTier = (typeof HIT_TIERS)[number];

interface Timbre {
  transient: Layer;
  body: Layer;
  tail: Layer;
}

/** the three layers that give each school its own colour on impact */
const TIMBRES: Record<School, Timbre> = {
  physical: {
    transient: noise('highpass', 2600, 0.55, env(0.001, 0.03), { f1: 1200 }),
    body: tone('triangle', 190, 0.85, env(0.002, 0.12), { f1: 55, drive: 2 }),
    tail: noise('lowpass', 1500, 0.4, env(0.002, 0.1), { f1: 280 }),
  },
  fire: {
    transient: noise('bandpass', 3200, 0.75, env(0.001, 0.04), { f1: 1500, q: 1 }),
    body: tone('sawtooth', 230, 0.45, env(0.002, 0.14), { f1: 70, lp: 1300, drive: 3 }),
    tail: noise('bandpass', 950, 0.5, env(0.012, 0.24), { f1: 380, q: 0.8 }),
  },
  frost: {
    transient: noise('highpass', 6200, 0.45, env(0.001, 0.025)),
    body: tone('sine', 170, 0.7, env(0.002, 0.09), { f1: 70 }),
    tail: tone('sine', 1760, 0.22, env(0.002, 0.26), { f1: 1680, fm: { ratio: 3.5, index: 1.1, decay: 0.12 }, at: 0.004 }),
  },
  storm: {
    transient: noise('highpass', 4200, 0.55, env(0.001, 0.02)),
    body: tone('square', 1500, 0.32, env(0.001, 0.1), { f1: 170, glide: 0.08, fm: { ratio: 0.51, index: 3, decay: 0.08 }, lp: 3200 }),
    tail: noise('bandpass', 2600, 0.45, env(0.004, 0.13), { f1: 1800, q: 4 }),
  },
  shadow: {
    transient: noise('lowpass', 950, 0.6, env(0.001, 0.04)),
    body: tone('sawtooth', 150, 0.5, env(0.003, 0.18), { f1: 46, detune: 28, lp: 650 }),
    tail: noise('bandpass', 520, 0.4, env(0.02, 0.22), { f1: 240, q: 3 }),
  },
  holy: {
    transient: tone('triangle', 210, 0.55, env(0.001, 0.07), { f1: 90 }),
    body: tone('sine', 880, 0.3, env(0.002, 0.2), { fm: { ratio: 2, index: 0.6, decay: 0.1 } }),
    tail: tone('sine', 1320, 0.2, env(0.004, 0.3), { at: 0.012 }),
  },
  nature: {
    transient: noise('bandpass', 1900, 0.55, env(0.001, 0.02), { q: 2 }),
    body: noise('bandpass', 540, 1.4, env(0.001, 0.09), { f1: 380, q: 9 }),
    tail: tone('triangle', 310, 0.4, env(0.002, 0.13), { f1: 160 }),
  },
  arcane: {
    transient: noise('highpass', 3600, 0.4, env(0.001, 0.02)),
    body: tone('sine', 520, 0.42, env(0.002, 0.16), { f1: 1040, fm: { ratio: 1.5, index: 2, decay: 0.12 } }),
    tail: tone('triangle', 2080, 0.14, env(0.004, 0.2), { f1: 2240, at: 0.02 }),
  },
};

/** centre frequency, oscillator and pitch colour of each school for casts and spell releases */
const SCHOOL_VOICE: Record<School, { centre: number; wave: OscillatorType; f: number; fm?: { ratio: number; index: number } }> = {
  physical: { centre: 900, wave: 'triangle', f: 160 },
  fire: { centre: 1100, wave: 'sawtooth', f: 140 },
  frost: { centre: 3200, wave: 'sine', f: 880, fm: { ratio: 3.5, index: 0.5 } },
  storm: { centre: 2400, wave: 'square', f: 330, fm: { ratio: 0.5, index: 2.5 } },
  shadow: { centre: 500, wave: 'sawtooth', f: 98 },
  holy: { centre: 2600, wave: 'sine', f: 660, fm: { ratio: 2, index: 0.4 } },
  nature: { centre: 700, wave: 'triangle', f: 220 },
  arcane: { centre: 1800, wave: 'sine', f: 440, fm: { ratio: 1.5, index: 1.5 } },
};

/** gain scales the body / tail layers; loudness is the recipe-level output gain of the tier */
const TIER_SCALE: Record<HitTier, { gain: number; loudness: number; decay: number; pitch: number }> = {
  small: { gain: 0.55, loudness: 1.3, decay: 0.7, pitch: 1.08 },
  medium: { gain: 0.8, loudness: 1.45, decay: 1, pitch: 1 },
  large: { gain: 1, loudness: 1.3, decay: 1.5, pitch: 0.86 },
};

function scaleLayer(l: Layer, gain: number, decay: number, pitch: number): Layer {
  const out = { ...l, gain: l.gain * gain, env: { ...l.env, d: l.env.d * decay }, f0: l.f0 * pitch } as Layer;
  if (l.f1 !== undefined) out.f1 = l.f1 * pitch;
  if (l.kind === 'tone' && l.lp !== undefined) (out as typeof l).lp = l.lp * pitch;
  return out;
}

export function hitRecipe(school: School, tier: HitTier): Recipe {
  const t = TIMBRES[school];
  const s = TIER_SCALE[tier];
  const layers: Layer[] = [
    scaleLayer(t.transient, tier === 'small' ? 0.8 : 1, 1, 1),
    scaleLayer(t.body, s.gain, s.decay, s.pitch),
  ];
  // the tail carries the school colour; at the small tier it is shortened rather than dropped
  layers.push(scaleLayer(t.tail, s.gain * (tier === 'small' ? 0.7 : 1), tier === 'small' ? 0.6 : s.decay, s.pitch));
  if (tier === 'large') layers.push(tone('sine', 88, 0.75, env(0.002, 0.3), { f1: 36 }));
  return { layers, gain: s.loudness };
}

const P = (key: string, kind: SoundKind, recipe: Recipe, gap: number, priority: Priority, vary = 0.05): Preset => ({ key, kind, recipe, gap, priority, vary });

function castRecipe(school: School): Recipe {
  const v = SCHOOL_VOICE[school];
  return {
    layers: [
      noise('bandpass', v.centre * 0.6, 0.35, env(0.12, 0.18, 0.1), { f1: v.centre * 1.6, q: 2.2, stretch: true }),
      tone(v.wave, v.f, 0.16, env(0.15, 0.2, 0.08), { f1: v.f * 2, fm: v.fm, lp: v.wave === 'sawtooth' || v.wave === 'square' ? 1600 : undefined, stretch: true }),
    ],
  };
}

function spellReleaseRecipe(school: School): Recipe {
  const v = SCHOOL_VOICE[school];
  return {
    layers: [
      noise('bandpass', v.centre, 0.5, env(0.005, 0.12), { f1: v.centre * 1.8, q: 1.6 }),
      tone(v.wave, v.f * 2, 0.22, env(0.003, 0.12), { f1: v.f, fm: v.fm, lp: v.wave === 'sawtooth' || v.wave === 'square' ? 2400 : undefined }),
      noise('lowpass', 600, 0.3, env(0.002, 0.06)),
    ],
  };
}

/** a note figure: [Hz, start offset, decay] with a given voice */
function figure(wave: OscillatorType, notes: Array<[number, number, number]>, gain: number, extra: Parameters<typeof tone>[4] = {}): Layer[] {
  return notes.map(([f, at, d]) => tone(wave, f, gain, env(0.012, d, 0.04), { at, ...extra }));
}

const COMBO_TINT: Record<string, { root: number; colour: Layer }> = {
  sunder: { root: 392, colour: tone('square', 310, 0.16, env(0.001, 0.4), { fm: { ratio: 2.76, index: 3.5, decay: 0.25 }, lp: 5000 }) },
  ignite: { root: 440, colour: noise('bandpass', 1400, 0.6, env(0.01, 0.45), { f1: 380, q: 0.9 }) },
  chill: { root: 523.25, colour: tone('sine', 2093, 0.2, env(0.001, 0.6), { fm: { ratio: 3.5, index: 1.2, decay: 0.3 } }) },
  mark: { root: 587.33, colour: tone('sine', 1174.7, 0.22, env(0.001, 0.7), { fm: { ratio: 2, index: 0.8, decay: 0.4 } }) },
  shock: { root: 659.26, colour: tone('square', 2400, 0.12, env(0.001, 0.2), { f1: 300, glide: 0.18, fm: { ratio: 0.49, index: 4, decay: 0.15 }, lp: 4000 }) },
  any: { root: 493.88, colour: tone('triangle', 1975.5, 0.18, env(0.001, 0.5)) },
};

function comboRecipe(primer: keyof typeof COMBO_TINT): Recipe {
  const { root, colour } = COMBO_TINT[primer];
  return {
    layers: [
      noise('highpass', 4200, 0.6, env(0.001, 0.06), { f1: 2000 }),
      tone('sine', 82, 0.8, env(0.002, 0.32), { f1: 38 }),
      // bright rising burst: root, fifth, octave struck in quick succession
      tone('triangle', root, 0.26, env(0.002, 0.42), { at: 0.0 }),
      tone('triangle', root * 1.5, 0.22, env(0.002, 0.42), { at: 0.035 }),
      tone('sine', root * 2, 0.24, env(0.002, 0.55), { at: 0.07, fm: { ratio: 2, index: 0.5, decay: 0.2 } }),
      colour,
    ],
    gain: 0.9,
  };
}

function hurtRecipe(heavy: boolean): Recipe {
  const k = heavy ? 1.35 : 1;
  return {
    layers: [
      noise('lowpass', 1300, 0.7, env(0.001, 0.07 * k)),
      // minor-second buzz: dissonant on purpose so taking damage never reads like dealing it
      tone('sawtooth', heavy ? 196 : 233, 0.24, env(0.002, 0.17 * k), { detune: 100, lp: 1900 }),
      tone('sine', 95, 0.7, env(0.002, 0.16 * k), { f1: 42 }),
    ],
    gain: heavy ? 1.4 : 1.2,
  };
}

function build(): Map<string, Preset> {
  const m = new Map<string, Preset>();
  const add = (p: Preset): void => void m.set(p.key,bindGameplay('audio',p.key,p));
  const { LOW, NORMAL, HIGH, CRITICAL } = PRI;

  for (const s of SCHOOLS) {
    for (const t of HIT_TIERS) add(P(`hit.${s}.${t}`, 'sfx', hitRecipe(s, t), t === 'large' ? 0.09 : 0.062, t === 'large' ? HIGH : NORMAL));
    add(P(`cast.${s}`, 'sfx', castRecipe(s), 0.08, NORMAL, 0.03));
    add(P(`rel.cast.${s}`, 'sfx', spellReleaseRecipe(s), 0.07, NORMAL));
  }

  add(P('hit.crit', 'sfx', { layers: [tone('sine', 2400, 0.3, env(0.001, 0.12), { f1: 2300, fm: { ratio: 4, index: 0.5 } }), noise('highpass', 7000, 0.3, env(0.001, 0.05))] }, 0.06, HIGH));
  add(P('hit.kill', 'sfx', { layers: [tone('sine', 125, 0.75, env(0.002, 0.2), { f1: 40 }), noise('lowpass', 2200, 0.45, env(0.002, 0.15), { f1: 200 }), tone('triangle', 660, 0.16, env(0.002, 0.12), { f1: 330, at: 0.02 })] }, 0.07, NORMAL));
  add(P('hit.absorb', 'sfx', { layers: [tone('sine', 1250, 0.28, env(0.001, 0.16), { fm: { ratio: 1.41, index: 0.8, decay: 0.1 } }), noise('highpass', 4200, 0.25, env(0.001, 0.035))] }, 0.07, NORMAL));
  add(P('hit.block', 'sfx', { layers: [noise('lowpass', 1150, .6, env(.002, .052)),
    tone('triangle', 176, .5, env(.002, .12), { f1: 85 }), tone('sine', 960, .18, env(.001, .14))] }, .07, HIGH));
  add(P('coin.drop','sfx',{layers:[tone('sine',1770,.2,env(.001,.12),{f1:1660}),tone('triangle',2650,.09,env(.001,.09),{at:.036})]},.09,NORMAL));
  add(P('weapon.gather', 'sfx', { layers: [noise('bandpass', 620, .48, env(.014, .048), { f1: 2200, q: 1.6 }),
    tone('triangle', 300, .12, env(.008, .04), { f1: 510 })] }, .08, NORMAL));
  add(P('miss.air', 'sfx', { layers: [noise('bandpass', 1950, .38, env(.006, .075), { f1: 530, q: 1.25 }),
    noise('highpass', 3600, .12, env(.003, .025))] }, .10, NORMAL));
  add(P('shield.gain','sfx',{layers:[tone('sine',440,.18,env(.012,.21),{f1:660}),tone('sine',880,.075,env(.018,.14),{at:.035})]},.08,NORMAL));
  add(P('shield.break','sfx',{layers:[noise('highpass',2800,.35,env(.002,.14)),tone('triangle',870,.21,env(.002,.24),{f1:330})]},.08,NORMAL));
  add(P('shield.expire','sfx',{layers:[noise('lowpass',900,.13,env(.04,.16)),tone('sine',330,.055,env(.035,.14),{f1:230})]},.09,LOW));
  add(P('shield.dispel','sfx',{layers:[tone('sine',710,.21,env(.008,.18),{f1:210}),noise('highpass',2150,.10,env(.002,.045))]},.08,NORMAL));
  add(P('status.freeze','sfx',{layers:[noise('highpass',2800,.24,env(.002,.12)),tone('triangle',1060,.15,env(.002,.16),{f1:520})]},.08,NORMAL));
  add(P('drain.return','sfx',{layers:[tone('sine',450,.18,env(.006,.15),{f1:230}),tone('sine',215,.09,env(.02,.11),{at:.05})]},.08,NORMAL));
  add(P('status.spread','sfx',{layers:[tone('triangle',460,.18,env(.004,.12),{f1:720}),tone('sine',920,.065,env(.009,.08),{at:.035})]},.07,NORMAL));
  add(P('field.blast','sfx',{layers:[noise('lowpass',1200,.44,env(.003,.24)),tone('sine',124,.6,env(.002,.26),{f1:42})]},.08,HIGH));
  add(P('wave.toll','sfx',{layers:[tone('sine',180,.32,env(.003,.45)),tone('triangle',346,.18,env(.003,.27))]},.08,NORMAL));
  add(P('wave.rope','sfx',{layers:[noise('bandpass',540,.24,env(.01,.19)),tone('triangle',175,.10,env(.005,.11),{f1:125})]},.08,NORMAL));
  add(P('hurt.player', 'sfx', hurtRecipe(false), 0.075, HIGH, 0.04));
  add(P('hurt.player.heavy', 'sfx', hurtRecipe(true), 0.1, CRITICAL, 0.03));

  add(P('heal.tick', 'sfx', { layers: [tone('sine', 1046.5, 0.12, env(0.01, 0.12)), tone('triangle', 1568, 0.07, env(0.01, 0.12), { at: 0.03 })] }, 0.11, LOW, 0.03));
  add(P('heal.big', 'sfx', { layers: [...figure('sine', [[784, 0, 0.3], [987.8, 0.045, 0.3], [1174.7, 0.09, 0.4]], 0.18), noise('highpass', 5000, 0.12, env(0.05, 0.3))] }, 0.1, NORMAL, 0.02));
  add(P('dodge.perfect', 'sfx', { layers: [noise('bandpass', 600, 0.55, env(0.03, 0.13), { f1: 2600, q: 1.5 }), tone('sine', 1568, 0.22, env(0.002, 0.38), { at: 0.05, fm: { ratio: 3, index: 0.3 } }), tone('sine', 2093, 0.15, env(0.002, 0.32), { at: 0.085 })] }, 0.1, HIGH, 0.02));
  add(P('move.dash', 'sfx', { layers: [noise('bandpass', 420, 0.55, env(0.02, 0.13, 0.02), { f1: 1900, q: 1.2 }), tone('sine', 120, 0.22, env(0.005, 0.1), { f1: 210 })] }, 0.09, NORMAL));
  add(P('move.blink', 'sfx', { layers: [tone('sine', 600, 0.25, env(0.002, 0.13), { f1: 2400, fm: { ratio: 1.5, index: 1 } }), noise('highpass', 3200, 0.3, env(0.01, 0.1))] }, 0.09, NORMAL));

  add(P('rel.swing', 'sfx', { layers: [noise('bandpass', 900, 1, env(0.015, 0.09), { f1: 2700, q: 1.8 }), tone('triangle', 320, 0.1, env(0.004, 0.05), { f1: 180 })] }, 0.06, NORMAL));
  add(P('rel.thrust', 'sfx', { layers: [noise('bandpass', 1500, 0.5, env(0.005, 0.06), { f1: 3600, q: 2 }), tone('triangle', 420, 0.1, env(0.002, 0.04), { f1: 260 })] }, 0.06, NORMAL));
  add(P('rel.heavy', 'sfx', { layers: [noise('bandpass', 480, 0.6, env(0.04, 0.17), { f1: 1500, q: 1.4 }), tone('sawtooth', 110, 0.2, env(0.02, 0.15), { f1: 70, lp: 420 }), noise('lowpass', 300, 0.3, env(0.03, 0.1))] }, 0.08, NORMAL));
  add(P('rel.spin', 'sfx', { layers: [noise('bandpass', 700, 0.5, env(0.06, 0.24, 0.05), { f1: 2200, q: 1.6 }), tone('triangle', 240, 0.1, env(0.05, 0.2), { f1: 360 })] }, 0.1, NORMAL));
  add(P('rel.slam', 'sfx', { layers: [tone('sine', 112, 0.95, env(0.002, 0.36), { f1: 34 }), noise('lowpass', 950, 0.75, env(0.002, 0.3), { f1: 120 }), noise('highpass', 2100, 0.35, env(0.001, 0.04))] }, 0.095, HIGH));
  add(P('rel.nova', 'sfx', { layers: [noise('bandpass', 320, 0.55, env(0.005, 0.3), { f1: 3200, q: 0.8 }), tone('sine', 220, 0.25, env(0.005, 0.25), { f1: 880 }), tone('sine', 72, 0.55, env(0.002, 0.26), { f1: 40 })] }, 0.09, NORMAL));
  add(P('rel.shot', 'sfx', { layers: [noise('highpass', 1600, 0.45, env(0.002, 0.05), { f1: 800 }), tone('triangle', 540, 0.25, env(0.001, 0.07), { f1: 300 })] }, 0.06, NORMAL));
  add(P('rel.healcast', 'sfx', { layers: [...figure('sine', [[659.3, 0, 0.25], [987.8, 0.05, 0.3]], 0.16), noise('highpass', 4200, 0.14, env(0.04, 0.25))] }, 0.08, NORMAL, 0.02));
  add(P('rel.buff', 'sfx', { layers: [tone('sine', 440, 0.22, env(0.06, 0.3), { f1: 880, fm: { ratio: 2, index: 0.4 } }), noise('highpass', 3500, 0.2, env(0.1, 0.28), { f1: 6000 })] }, 0.1, NORMAL, 0.02));
  add(P('rel.roar', 'sfx', { layers: [noise('bandpass', 320, 0.6, env(0.05, 0.32, 0.2), { f1: 220, q: 2 }), tone('sawtooth', 92, 0.32, env(0.05, 0.32, 0.2), { f1: 68, fm: { ratio: 0.5, index: 2 }, lp: 900 }), tone('sine', 55, 0.5, env(0.04, 0.35, 0.15))] }, 0.12, HIGH, 0.04));
  add(P('rel.bash', 'sfx', { layers: [tone('square', 300, 0.2, env(0.001, 0.15), { fm: { ratio: 2.76, index: 3, decay: 0.1 }, lp: 4000 }), noise('lowpass', 1800, 0.6, env(0.001, 0.08), { f1: 300 }), tone('sine', 120, 0.5, env(0.002, 0.12), { f1: 50 })] }, 0.08, NORMAL));
  add(P('rel.beam', 'sfx', { layers: [tone('sawtooth', 300, 0.18, env(0.05, 0.22, 0.12), { f1: 340, lp: 1600, detune: 12 }), noise('bandpass', 2100, 0.3, env(0.05, 0.24, 0.12), { q: 3 })] }, 0.1, NORMAL));
  add(P('rel.summon', 'sfx', { layers: [tone('sine', 220, 0.3, env(0.08, 0.35), { f1: 110, fm: { ratio: 0.03, index: 0.08 } }), noise('bandpass', 400, 0.4, env(0.1, 0.3), { f1: 900, q: 2 }), tone('sine', 60, 0.4, env(0.05, 0.3))] }, 0.12, NORMAL));

  add(P('warn.interrupt', 'sfx', { layers: [tone('triangle', 880, 0.34, env(0.003, 0.07, 0.03)), tone('triangle', 1174.7, 0.34, env(0.003, 0.1, 0.04), { at: 0.1 }), noise('highpass', 5000, 0.15, env(0.001, 0.02))] }, 0.12, HIGH, 0));
  add(P('warn.windup', 'sfx', { layers: [tone('sawtooth', 70, 0.3, env(0.3, 0.22, 0.1), { f1: 145, lp: 520, stretch: true }), tone('sine', 140, 0.16, env(0.3, 0.22, 0.1), { f1: 290, stretch: true })], gain: 0.7 }, 0.12, HIGH, 0));

  add(P('interrupt', 'sfx', { layers: [noise('highpass', 3200, 0.85, env(0.001, 0.045)), tone('square', 1300, 0.22, env(0.001, 0.08), { f1: 280, glide: 0.06, lp: 4200 }), tone('sine', 1568, 0.26, env(0.002, 0.28), { at: 0.02, fm: { ratio: 2.4, index: 0.9, decay: 0.15 } })], gain: 1.5 }, 0.08, HIGH, 0.02));
  add(P('stagger', 'sfx', { layers: [tone('sine', 145, 0.65, env(0.002, 0.26), { f1: 48 }), noise('lowpass', 650, 0.5, env(0.002, 0.2)), tone('triangle', 420, 0.18, env(0.01, 0.34), { f1: 220, fm: { ratio: 0.02, index: 0.06 } })] }, 0.1, HIGH, 0.03));
  for (const primer of Object.keys(COMBO_TINT) as Array<keyof typeof COMBO_TINT>) add(P(primer === 'any' ? 'combo' : `combo.${primer}`, 'sfx', comboRecipe(primer), 0.07, CRITICAL, 0.015));

  add(P('proj.impact', 'sfx', { layers: [noise('bandpass', 1250, 0.45, env(0.001, 0.045), { q: 1 }), tone('triangle', 410, 0.2, env(0.001, 0.045), { f1: 200 })] }, 0.07, LOW));
  add(P('proj.terrain', 'sfx', { layers: [noise('highpass', 1600, .45, env(.001,.09)), tone('square',180,.11,env(.001,.04),{f1:80})] }, .08, LOW));
  add(P('proj.fade', 'sfx', { layers: [noise('bandpass', 900,.19,env(.012,.09),{q:.8}), tone('sine',210,.06,env(.008,.07),{f1:120})] }, .1, LOW));
  add(P('cast.pulse', 'sfx', { layers: [tone('sine',240,.42,env(.004,.16),{f1:90}),tone('triangle',450,.17,env(.002,.075))] }, .065, NORMAL));
  add(P('zone.armed.hostile', 'sfx', { layers: [noise('lowpass', 420, 0.75, env(0.01, 0.26), { f1: 140 }), tone('sine', 92, 0.5, env(0.005, 0.26), { f1: 54 }), noise('bandpass', 1200, 0.22, env(0.002, 0.1), { q: 3 })] }, 0.1, NORMAL));
  add(P('zone.armed.friendly', 'sfx', { layers: [tone('sine', 660, 0.16, env(0.05, 0.35)), tone('sine', 990, 0.11, env(0.06, 0.35)), noise('highpass', 4500, 0.1, env(0.06, 0.28))] }, 0.12, LOW, 0.02));
  add(P('door.open', 'sfx', { layers: [noise('lowpass', 300, 0.55, env(0.2, 0.3, 0.45), { f1: 650 }), tone('sawtooth', 55, 0.18, env(0.2, 0.3, 0.45), { lp: 220 }), noise('lowpass', 1600, 0.6, env(0.002, 0.15), { at: 0.95 }), tone('sine', 82, 0.5, env(0.002, 0.2), { f1: 48, at: 0.95 })] }, 0.3, NORMAL, 0.03));
  add(P('door.close', 'sfx', { layers: [noise('lowpass', 600, 0.5, env(0.12, 0.2, 0.25), { f1: 280 }), noise('lowpass', 1800, 0.7, env(0.002, 0.16), { at: 0.5 }), tone('sine', 78, 0.65, env(0.002, 0.25), { f1: 42, at: 0.5 })] }, 0.3, NORMAL, 0.03));
  add(P('proj.whiff', 'sfx', { layers: [noise('bandpass', 2200, 0.25, env(0.002, 0.05), { q: 2 }), tone('sine', 300, 0.12, env(0.002, 0.04), { f1: 160 })] }, 0.08, LOW));
  add(P('revive', 'sfx', { layers: [tone('sine', 392, 0.24, env(0.1, 0.5), { f1: 784 }), noise('highpass', 4000, 0.14, env(0.15, 0.4)), tone('triangle', 1174.7, 0.12, env(0.02, 0.4), { at: 0.22 })] }, 0.2, HIGH, 0.01));
  add(P('taunt', 'sfx', { layers: [noise('bandpass', 380, 0.5, env(0.02, 0.2), { q: 2 }), tone('sawtooth', 130, 0.22, env(0.02, 0.22), { f1: 98, lp: 900 })] }, 0.15, NORMAL));
  add(P('deny.soft', 'ui', { layers: [tone('square', 220, 0.12, env(0.002, 0.08), { detune: 70, lp: 1200 }), noise('lowpass', 800, 0.15, env(0.001, 0.03))] }, 0.4, LOW, 0));
  add(P('forces.complete', 'sting', { layers: figure('triangle', [[587.3, 0, 0.25], [880, 0.09, 0.4]], 0.22) }, 1, CRITICAL, 0));

  add(P('death.minion', 'sfx', { layers: [noise('bandpass', 820, 0.5, env(0.002, 0.12), { f1: 300, q: 1.2 }), tone('triangle', 300, 0.25, env(0.002, 0.1), { f1: 120 })] }, 0.07, LOW));
  add(P('death.normal', 'sfx', { layers: [noise('lowpass', 1500, 0.55, env(0.002, 0.26), { f1: 200 }), tone('sawtooth', 165, 0.24, env(0.003, 0.26), { f1: 50, lp: 700 }), tone('sine', 90, 0.5, env(0.002, 0.18), { f1: 45 })] }, 0.08, NORMAL));
  add(P('death.elite', 'sfx', { layers: [noise('lowpass', 1200, 0.7, env(0.003, 0.5), { f1: 120 }), tone('sawtooth', 120, 0.3, env(0.005, 0.5), { f1: 38, lp: 600, detune: 20 }), tone('sine', 70, 0.8, env(0.002, 0.45), { f1: 30 })] }, 0.1, HIGH));
  add(P('death.boss', 'sting', { layers: [tone('sine', 58, 1, env(0.002, 1.8), { f1: 24 }), noise('lowpass', 900, 0.7, env(0.005, 1.5), { f1: 70 }), tone('sawtooth', 146.8, 0.24, env(0.01, 1.4), { f1: 55, lp: 800, detune: 30 }), noise('highpass', 2500, 0.5, env(0.001, 0.07))] }, 0.5, CRITICAL, 0));
  add(P('death.party', 'sting', { layers: [tone('sine', 220, 0.32, env(0.005, 1), { fm: { ratio: 1.19, index: 0.7, decay: 0.6 } }), tone('triangle', 261.6, 0.2, env(0.01, 0.8), { at: 0.06 }), noise('lowpass', 700, 0.5, env(0.002, 0.15))] }, 0.25, CRITICAL, 0));
  add(P('death.player', 'sting', { layers: [tone('sine', 196, 0.38, env(0.005, 1.4), { fm: { ratio: 1.19, index: 0.9, decay: 0.8 } }), tone('triangle', 233.1, 0.24, env(0.01, 1.2), { at: 0.08 }), tone('sine', 49, 0.7, env(0.01, 1.2)), noise('lowpass', 800, 0.6, env(0.002, 0.2))] }, 0.5, CRITICAL, 0));

  add(P('wave.start', 'sting', { layers: [tone('sawtooth', 110, 0.2, env(0.15, 0.55, 0.35), { detune: 9, lp: 900 }), tone('sawtooth', 164.8, 0.14, env(0.18, 0.55, 0.3), { lp: 900 }), noise('lowpass', 260, 0.4, env(0.2, 0.5, 0.2))] }, 1, CRITICAL, 0));
  add(P('wave.cleared', 'sting', { layers: [...figure('triangle', [[523.3, 0, 0.25], [659.3, 0.08, 0.25], [784, 0.16, 0.45]], 0.2)] }, 0.8, CRITICAL, 0));
  add(P('room.cleared', 'sting', { layers: [...figure('triangle', [[523.3, 0, 0.3], [659.3, 0.08, 0.3], [784, 0.16, 0.3], [1046.5, 0.24, 0.7]], 0.2), tone('sine', 261.6, 0.18, env(0.06, 0.9, 0.2), { at: 0.2 })] }, 1, CRITICAL, 0));
  add(P('checkpoint', 'sting', { layers: [tone('sine', 784, 0.2, env(0.003, 0.6), { fm: { ratio: 2, index: 0.5, decay: 0.3 } }), tone('sine', 1174.7, 0.14, env(0.003, 0.6), { at: 0.1 })] }, 1, CRITICAL, 0));
  add(P('clock.start', 'sting', { layers: [tone('sine', 196, 0.35, env(0.002, 1.6), { fm: { ratio: 1.41, index: 1.2, decay: 1 } }), noise('lowpass', 1500, 0.4, env(0.001, 0.1))] }, 1, CRITICAL, 0));
  add(P('clock.penalty', 'sting', { layers: [noise('bandpass', 900, 1.2, env(0.001, 0.07), { q: 9 }), tone('sine', 185, 0.6, env(0.002, 0.13), { f1: 118 }), tone('sine', 660, 0.2, env(0.004, 0.22), { f1: 440, at: 0.08 })] }, 0.3, CRITICAL, 0));
  add(P('alert.warning', 'sting', { layers: [tone('triangle', 660, 0.26, env(0.003, 0.12, 0.03)), tone('triangle', 880, 0.26, env(0.003, 0.14, 0.03), { at: 0.11 })] }, 0.5, CRITICAL, 0));
  add(P('alert.danger', 'sting', { layers: [tone('square', 740, 0.14, env(0.003, 0.09, 0.03), { lp: 2600 }), tone('square', 554.4, 0.14, env(0.003, 0.09, 0.03), { lp: 2600, at: 0.13 }), tone('square', 740, 0.14, env(0.003, 0.12, 0.03), { lp: 2600, at: 0.26 }), tone('sine', 70, 0.35, env(0.01, 0.35))] }, 0.6, CRITICAL, 0));
  add(P('sting.boss', 'sting', { layers: [tone('sine', 60, 1, env(0.002, 1.3), { f1: 30 }), noise('lowpass', 1500, 0.6, env(0.002, 1.1), { f1: 90 }), tone('sawtooth', 73.4, 0.24, env(0.05, 0.9, 0.6), { detune: 16, lp: 800 }), tone('sawtooth', 77.8, 0.18, env(0.05, 0.9, 0.6), { lp: 800 }), tone('square', 293.7, 0.1, env(0.001, 1), { fm: { ratio: 2.76, index: 3, decay: 0.6 }, lp: 3500 })] }, 1.5, CRITICAL, 0));
  add(P('sting.phase', 'sting', { layers: [tone('sawtooth', 110, 0.2, env(0.1, 0.35, 0.55), { f1: 220, glide: 0.65, lp: 1200, detune: 10 }), noise('bandpass', 300, 0.45, env(0.6, 0.15), { f1: 3200, q: 1.2 }), tone('sine', 70, 0.9, env(0.002, 0.45), { f1: 34, at: 0.72 }), noise('highpass', 2400, 0.5, env(0.001, 0.06), { at: 0.72 })] }, 1.5, CRITICAL, 0));
  add(P('sting.bossDefeated', 'sting', { layers: [...figure('sawtooth', [[130.8, 0, 1.3], [164.8, 0.06, 1.3], [196, 0.12, 1.3], [261.6, 0.18, 1.5]], 0.12, { lp: 2200, detune: 7 }), tone('sine', 65.4, 0.8, env(0.002, 1), { f1: 50 }), noise('highpass', 5000, 0.18, env(0.2, 1.2))] }, 2, CRITICAL, 0));
  add(P('sting.wipe', 'sting', { layers: [tone('sawtooth', 220, 0.2, env(0.05, 0.85, 0.4), { f1: 110, glide: 1.2, lp: 900, detune: 15 }), tone('sine', 55, 0.6, env(0.01, 1.1), { f1: 40 }), noise('lowpass', 500, 0.35, env(0.05, 0.9))] }, 2, CRITICAL, 0));
  add(P('sting.victory', 'sting', { layers: [...figure('sawtooth', [[261.6, 0, 0.22], [329.6, 0.14, 0.22], [392, 0.28, 0.22], [523.3, 0.46, 1.4]], 0.11, { lp: 2400, detune: 6 }), ...figure('triangle', [[523.3, 0.46, 1.4], [659.3, 0.5, 1.3]], 0.1), tone('sine', 65.4, 0.6, env(0.002, 0.9), { at: 0.46 })] }, 2, CRITICAL, 0));
  add(P('sting.defeat', 'sting', { layers: [...figure('sawtooth', [[261.6, 0, 0.5], [207.7, 0.35, 0.5], [174.6, 0.7, 1.6]], 0.11, { lp: 1400, detune: 9 }), tone('sine', 87.3, 0.45, env(0.2, 1.5, 0.6), { at: 0.7 }), noise('lowpass', 400, 0.3, env(0.3, 1.2), { at: 0.6 })] }, 2, CRITICAL, 0));

  add(P('ui.click', 'ui', { layers: [tone('sine', 1250, 0.4, env(0.001, 0.035)), noise('highpass', 6000, 0.12, env(0.001, 0.012))] }, 0.04, CRITICAL, 0.02));
  add(P('ui.hover', 'ui', { layers: [tone('sine', 1900, 0.08, env(0.001, 0.025)), noise('highpass', 8000, 0.04, env(0.001, 0.01))] }, 0.06, CRITICAL, 0.02));
  add(P('ui.confirm', 'ui', { layers: figure('triangle', [[880, 0, 0.09], [1318.5, 0.06, 0.16]], 0.2) }, 0.08, CRITICAL, 0));
  add(P('ui.deny', 'ui', { layers: [tone('square', 220, 0.14, env(0.002, 0.13), { detune: 80, lp: 1300 }), tone('sine', 110, 0.2, env(0.002, 0.1))] }, 0.12, CRITICAL, 0));
  add(P('ui.equip', 'ui', { layers: [noise('bandpass', 2600, 0.35, env(0.001, 0.05), { q: 3 }), tone('sine', 1568, 0.14, env(0.002, 0.2), { fm: { ratio: 2.76, index: 1.2, decay: 0.1 } }), noise('lowpass', 900, 0.25, env(0.002, 0.05))] }, 0.08, CRITICAL, 0.02));
  add(P('ui.upgrade', 'ui', { layers: [...figure('triangle', [[659.3, 0, 0.14], [880, 0.06, 0.14], [1318.5, 0.12, 0.3]], 0.17), noise('highpass', 6000, 0.1, env(0.04, 0.3))] }, 0.12, CRITICAL, 0));
  add(P('ui.talent', 'ui', { layers: [tone('sine', 587.3, 0.18, env(0.003, 0.5), { fm: { ratio: 2, index: 0.6, decay: 0.3 } }), tone('sine', 880, 0.14, env(0.003, 0.5), { at: 0.05 }), tone('sine', 1174.7, 0.1, env(0.003, 0.5), { at: 0.1 })] }, 0.12, CRITICAL, 0));
  add(P('ui.victory', 'ui', { layers: figure('triangle', [[523.3, 0, 0.15], [659.3, 0.1, 0.15], [784, 0.2, 0.15], [1046.5, 0.3, 0.6]], 0.17) }, 0.5, CRITICAL, 0));
  add(P('ui.defeat', 'ui', { layers: figure('triangle', [[392, 0, 0.25], [311.1, 0.18, 0.25], [261.6, 0.36, 0.7]], 0.17) }, 0.5, CRITICAL, 0));
  return m;
}

export const PRESETS: ReadonlyMap<string, Preset> = build();

export const hasPreset = (key: string): boolean => PRESETS.has(key);
export function getPreset(key: string): Preset | undefined {
  return PRESETS.get(key);
}
