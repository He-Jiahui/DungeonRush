import type { Note } from './scores';
import { midiToHz } from './theory';

const curves = new WeakMap<BaseAudioContext, Float32Array<ArrayBuffer>>();
function drive(ctx: BaseAudioContext) {
  let curve = curves.get(ctx);
  if (!curve) {
    curve = new Float32Array(1025);
    for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(3.6 * (i / 512 - 1));
    curves.set(ctx, curve);
  }
  return curve;
}

/** Short filtered patches, generated at the device rate. The bass envelope leaves the kick transient free. */
export function playSynth(out: AudioNode, t: number, note: Note) {
  const { voice, duration: d } = note, ctx = out.context;
  const bass = voice === 'bass808', hard = voice === 'hardKick';
  const reese = voice === 'reese', stab = voice === 'chop';
  const f = hard ? 53 : midiToHz(note.midi);
  const env = ctx.createGain(), filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.Q.value = voice === 'acid' ? 6 : 1.2;
  const open = Math.min(10400, Math.max(740, f * (reese ? 19 : 13)));
  filter.frequency.setValueAtTime(hard ? 3500 : open, t);
  if (reese) {
    for (let i = 1; i <= 4; i++) filter.frequency.exponentialRampToValueAtTime(i % 2 ? 235 : open, t + d * i / 4);
  } else filter.frequency.exponentialRampToValueAtTime(Math.max(143, f * (stab ? 1.9 : 3.3)), t + d);
  const gain = note.gain * (hard ? .73 : bass ? .87 : reese ? .69 : .71);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + (bass ? .029 : .004));
  env.gain.linearRampToValueAtTime(gain * (stab ? .12 : .66), t + d);
  env.gain.exponentialRampToValueAtTime(.00001, t + d + .126);
  filter.connect(env).connect(out);
  const shaper = ctx.createWaveShaper();
  shaper.curve = drive(ctx);
  shaper.connect(filter);
  for (const cents of (hard || bass ? [0] : reese ? [-17, 17] : [-6, 6])) {
    const src = ctx.createOscillator();
    src.type = bass || hard ? 'sine' : 'sawtooth';
    src.detune.value = cents;
    src.frequency.setValueAtTime(hard ? 226 : bass ? f * 1.48 : f, t);
    src.frequency.exponentialRampToValueAtTime(f, t + (hard ? .06 : .025));
    src.connect(shaper);
    src.start(t);
    src.stop(t + d + .13);
  }
}
