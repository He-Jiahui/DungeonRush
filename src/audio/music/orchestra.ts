import type { ScoreLayer } from '../../../assets/greywolf/audio.js';
import { midiToHz } from './theory';
import type { Cue, Note, Score } from './scores';
import { playTimbre } from './timbres';
import { playSample } from './sampler';
import { playSynth } from './modern';

// Harmonic amplitudes, in order above the fundamental. Each section has its own attack,
// release, stereo seat and upper partials. Inharmonic strikes are added separately.
const colors = {
  horn:      { partials: [1, .87, .63, .47, .31, .19, .11, .06], attack: .13, release: .42, pan: -.23 },
  choir:     { partials: [1, .33, .42, .16, .05, .08, .16, .09], attack: .52, release: 1.25, pan: .28 },
  flute:     { partials: [1, .22, .12, .03], attack: .076, release: .29, pan: .19 },
  reed:      { partials: [1, .27, .49, .18, .24, .06, .11], attack: .058, release: .26, pan: -.16 },
  harp:      { partials: [1, .39, .17, .06, .03], attack: .009, release: .85, pan: -.44 },
  lute:      { partials: [1, .71, .31, .42, .095, .16, .08], attack: .006, release: .39, pan: .4 },
  bell:      { partials: [1, .31, .035], attack: .012, release: 1.45, pan: -.33 },
  dulcimer:  { partials: [1, .48, .56, .22, .11, .14], attack: .004, release: .51, pan: .38 },
};
type Color = keyof typeof colors;
const tables = new WeakMap<BaseAudioContext, Partial<Record<Color, PeriodicWave>>>();
const noise = new WeakMap<BaseAudioContext, AudioBuffer>();

function wave(ctx: BaseAudioContext, voice: Color) {
  let bank = tables.get(ctx);
  if (!bank) tables.set(ctx, bank = {});
  const partials = colors[voice].partials;
  return bank[voice] ??= ctx.createPeriodicWave(new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
}

function swell(out: AudioNode, t: number, note: Note) {
  const ctx = out.context;
  let buffer = noise.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.set(ctx, buffer);
  }
  const src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), env = ctx.createGain();
  src.buffer = buffer;
  src.loop = true;
  hp.type = 'highpass';
  hp.frequency.value = 4800;
  const rise = note.at > 0;
  const d = rise ? note.duration : Math.min(note.duration, 2);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(note.gain * .39, t + (rise ? d * .94 : .015));
  env.gain.exponentialRampToValueAtTime(.00001, t + d + .18);
  src.connect(hp).connect(env).connect(out);
  src.start(t);
  src.stop(t + d + .2);
}

function solo(out: AudioNode, voice: Color, t: number, { midi, duration, gain }: Note) {
  const ctx = out.context;
  const color = colors[voice];
  const struck = color.attack < .02;
  const f = midiToHz(midi);
  const atk = Math.min(color.attack, duration * .42);
  const end = t + duration + color.release;
  const env = ctx.createGain(), seat = ctx.createStereoPanner(), filter = ctx.createBiquadFilter();
  seat.pan.value = color.pan;
  filter.type = 'lowpass';
  filter.Q.value = .55;
  const cutoff = Math.min(6500, f * (voice === 'choir' ? 4 : 8));
  filter.frequency.setValueAtTime(struck ? cutoff : f * 1.8, t);
  filter.frequency.exponentialRampToValueAtTime(cutoff, t + atk);
  filter.frequency.exponentialRampToValueAtTime(f * (struck ? 1.3 : 3.4), t + duration);
  filter.connect(env).connect(seat).connect(out);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + atk);
  if (struck) {
    env.gain.exponentialRampToValueAtTime(gain * .19, t + duration * .69);
  } else {
    env.gain.linearRampToValueAtTime(gain * .78, t + duration);
  }
  env.gain.exponentialRampToValueAtTime(.00001, end);

  function partial(ratio: number, cents: number, weight: number, overtone = false) {
    const osc = ctx.createOscillator(), amp = ctx.createGain();
    if (!overtone) osc.setPeriodicWave(wave(ctx, voice));
    osc.frequency.value = f * ratio;
    osc.detune.setValueAtTime(cents + (struck ? 6 : -14), t);
    osc.detune.linearRampToValueAtTime(cents, t + atk);
    amp.gain.setValueAtTime(weight, t);
    if (overtone) amp.gain.exponentialRampToValueAtTime(.0001, t + .38);
    if (!struck && duration > .36) {
      const vibrato = ctx.createOscillator(), depth = ctx.createGain();
      vibrato.frequency.value = voice === 'choir' ? 4.3 : 5.2;
      depth.gain.setValueAtTime(0, t + atk);
      depth.gain.linearRampToValueAtTime(voice === 'horn' ? 4 : 12, t + atk + .23);
      vibrato.connect(depth).connect(osc.detune);
      vibrato.start(t);
      vibrato.stop(end);
    }
    osc.connect(amp).connect(filter);
    osc.start(t);
    osc.stop(overtone ? Math.min(end, t + .39) : end);
  }
  if (voice === 'horn' || voice === 'choir') {
    partial(1, -6, .74);
    partial(1, 7, .64);
    if (voice === 'choir') partial(2, 3, .19);
  } else {
    partial(1, 0, .96);
    if (voice === 'bell') {
      partial(2.71, 0, .45, true);
      partial(4.14, 0, .18, true);
    } else if (voice === 'dulcimer') partial(1, 12, .45);
    else if (struck) partial(3.02, 0, .27, true);
  }
}

/** New colors share the original string bodies, room, ducking and music volume. */
export function playBar(layer: ScoreLayer, score: Score, cue: Cue, start: number, notes: Note[]) {
  for (const note of notes) {
    const { voice, midi, gain, duration } = note;
    const t = start + note.at;
    if (playSample(layer.output, t, note)) {
      // Keep the hammer and soundboard underneath the sampled electric piano.
      if (voice === 'piano') playTimbre(layer.output, t, { ...note, gain: gain * .61 });
      continue;
    }
    switch (voice) {
      case 'hardKick': case 'bass808': case 'reese': case 'acid': case 'chop': case 'sawLead':
        playSynth(layer.output, t, note); break;
      case 'snare': case 'tabla': layer.hit('mus_tek', t, gain, 1.18); break;
      case 'kick': layer.hit('mus_drum', t, gain, .84); break;
      case 'crash': case 'noiseRise':
        swell(layer.output, t, { ...note, at: voice === 'crash' ? 0 : 1 }); break;
      case 'hat': playTimbre(layer.output, t, { ...note, voice: 'shaker' }); break;
      case 'drive': case 'clean': case 'oud': case 'koto': case 'sitar':
        playTimbre(layer.output, t, { ...note, voice: 'pick' }); break;
      case 'glassPad': case 'airPad': case 'trumpet': case 'whistle':
        solo(layer.output, voice === 'trumpet' ? 'horn' : voice === 'whistle' ? 'flute' : 'choir', t, note); break;
      case 'cello':
      case 'viola': {
        const short = duration < .42 && cue !== 'explore';
        layer.bow(voice, midi, t, duration, gain, short
          ? { atk: .014, rel: .1, bright: 7, sus: .48 }
          : { atk: cue === 'explore' ? .19 : .1, rel: cue === 'explore' ? .76 : .34, bright: 8,
            vib: voice === 'viola' ? 13 : 6, trem: cue === 'encounter' && voice === 'viola' ? 9 : 0 });
        break;
      }
      case 'drum': layer.hit('mus_drum', t, gain, score.skin * (cue === 'boss' ? .81 : 1)); break;
      case 'rim': layer.hit('mus_tek', t, gain, score.skin * 1.09); break;
      case 'heart': layer.hit('mus_heart', t, gain, 1); break;
      case 'swell': swell(layer.output, t, note); break;
      default:
        if (voice in colors) solo(layer.output, voice as Color, t, note);
        else playTimbre(layer.output, t, note);
    }
  }
}
