/**
 * Music instruments as recipes. Pitched instruments are written at A4 = 440 Hz and played at noteHz / 440 (filters
 * track the pitch); percussion is played at pitch 1. Sustained instruments mark their body layers `stretch` so a
 * note's hold follows its length in steps.
 */
import { env, noise, tone, type Recipe } from '../recipe';

export const INSTRUMENTS = {
  'pad.warm': { layers: [tone('sawtooth', 440, 0.11, env(0.55, 1.1), { detune: 14, lp: 1500, stretch: true }), tone('triangle', 220, 0.12, env(0.6, 1.1), { stretch: true })] },
  'pad.dark': { layers: [tone('sawtooth', 440, 0.11, env(0.5, 1.0), { detune: 22, lp: 900, stretch: true }), tone('square', 220, 0.05, env(0.6, 1.0), { lp: 700, stretch: true })] },
  'pad.glass': { layers: [tone('sine', 440, 0.14, env(0.7, 1.4), { fm: { ratio: 2, index: 0.35, decay: 3 }, stretch: true }), tone('triangle', 880, 0.04, env(0.9, 1.3), { stretch: true })] },
  'bass.round': { layers: [tone('sawtooth', 440, 0.2, env(0.006, 0.22), { lp: 2600, stretch: true }), tone('sine', 440, 0.38, env(0.006, 0.25), { stretch: true })] },
  'bass.grit': { layers: [tone('sawtooth', 440, 0.18, env(0.004, 0.2), { lp: 3600, drive: 3, detune: 9, stretch: true }), tone('sine', 440, 0.36, env(0.004, 0.22), { stretch: true })] },
  'bass.cold': { layers: [tone('triangle', 440, 0.34, env(0.008, 0.24), { stretch: true }), tone('sine', 880, 0.08, env(0.006, 0.12), { fm: { ratio: 1, index: 0.8, decay: 0.08 } })] },
  'arp.soft': { layers: [tone('triangle', 440, 0.16, env(0.01, 0.55)), tone('sine', 880, 0.04, env(0.01, 0.35))] },
  'arp.pluck': { layers: [tone('sawtooth', 440, 0.09, env(0.003, 0.2), { lp: 2400 }), tone('triangle', 440, 0.1, env(0.003, 0.22))] },
  'arp.bell': { layers: [tone('sine', 440, 0.15, env(0.002, 0.7), { fm: { ratio: 3.01, index: 0.9, decay: 0.35 } }), tone('sine', 1760, 0.025, env(0.002, 0.25))] },
  'lead.brass': { layers: [tone('sawtooth', 440, 0.085, env(0.035, 0.22), { detune: 8, lp: 2600, stretch: true }), tone('square', 440, 0.03, env(0.05, 0.2), { lp: 1800, stretch: true })] },
  'lead.glass': { layers: [tone('sine', 440, 0.13, env(0.02, 0.4), { fm: { ratio: 2.01, index: 0.6, decay: 0.5 }, stretch: true }), tone('triangle', 880, 0.035, env(0.03, 0.3), { stretch: true })] },
  kick: { layers: [tone('sine', 150, 0.95, env(0.002, 0.26), { f1: 44, glide: 0.11 }), noise('lowpass', 3000, 0.25, env(0.001, 0.012))] },
  snare: { layers: [noise('bandpass', 1800, 0.55, env(0.001, 0.15), { q: 0.8 }), tone('triangle', 195, 0.35, env(0.001, 0.08), { f1: 160 })] },
  hat: { layers: [noise('highpass', 8200, 0.24, env(0.001, 0.04))] },
  tom: { layers: [tone('sine', 196, 0.7, env(0.002, 0.3), { f1: 98 }), noise('lowpass', 900, 0.2, env(0.001, 0.04))] },
  crash: { layers: [noise('highpass', 4200, 0.28, env(0.002, 1.3), { f1: 6500 }), noise('bandpass', 9000, 0.1, env(0.002, 0.8), { q: 1.5 })] },
  metal: { layers: [tone('square', 523, 0.1, env(0.001, 0.22), { fm: { ratio: 2.76, index: 4, decay: 0.12 }, lp: 6000 }), noise('bandpass', 5200, 0.16, env(0.001, 0.1), { q: 6 })] },
  glass: { layers: [tone('sine', 2637, 0.09, env(0.001, 0.32), { fm: { ratio: 3.7, index: 0.6, decay: 0.2 } }), tone('sine', 5274, 0.02, env(0.001, 0.12))] },
  tick: { layers: [noise('bandpass', 2300, 0.9, env(0.001, 0.03), { q: 12 }), tone('sine', 1760, 0.18, env(0.001, 0.025))] },
  tock: { layers: [noise('bandpass', 1500, 0.9, env(0.001, 0.035), { q: 12 }), tone('sine', 1175, 0.18, env(0.001, 0.03))] },
} satisfies Record<string, Recipe>;

export type InstrumentKey = keyof typeof INSTRUMENTS;
export const PERCUSSION: ReadonlySet<InstrumentKey> = new Set<InstrumentKey>(['kick', 'snare', 'hat', 'tom', 'crash', 'metal', 'glass', 'tick', 'tock']);
