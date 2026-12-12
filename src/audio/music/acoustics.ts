import type { ScoreLayer } from '../../../assets/greywolf/audio.js';
import type { Atmosphere, Score } from './scores';

// Decay, early reflection, high-frequency damping, wet level, stereo echo interval.
const rooms: Record<Atmosphere, [number, number, number, number, number]> = {
  lava:   [.67, .014, 5500, .19, .075],
  steam:  [.91, .022, 3900, .13, .16],
  cave:   [2.58, .043, 2050, .33, .291],
  surf:   [2.12, .032, 3400, .26, .334],
  wind:   [1.58, .061, 3000, .17, .389],
  rain:   [1.17, .019, 4300, .21, .126],
  embers: [2.81, .036, 2830, .32, .216],
};

/** One stereo room per active map. All sends return through the same music gain and impact duck.
 * Finite taps let the graph retire by itself, including when playback stops during a long echo. */
export function inRoom(layer: ScoreLayer, score: Score): ScoreLayer {
  const out = layer.output, ctx = out.context;
  const chapel = ['tidal', 'hymn', 'ritual'].includes(score.style);
  const [decay, pre, cutoff, wet, delay] = chapel ? [3.45, .048, 5400, .31, .32] : rooms[score.air];
  const input = ctx.createGain(), low = ctx.createBiquadFilter(), high = ctx.createBiquadFilter();
  const body = ctx.createBiquadFilter(), detail = ctx.createBiquadFilter();
  body.type = 'lowshelf';
  body.frequency.value = 270;
  body.gain.value = -3.2;
  detail.type = 'highshelf';
  detail.frequency.value = 2250;
  detail.gain.value = 2.4;
  input.connect(body).connect(detail).connect(out);
  low.type = 'lowpass';
  low.frequency.value = cutoff;
  high.type = 'highpass';
  high.frequency.value = 175;
  input.connect(high).connect(low);
  // Decorrelated channels with an exponential -60 dB tail at the device rate.
  const room = ctx.createConvolver(), returnGain = ctx.createGain();
  const impulse = ctx.createBuffer(2, Math.ceil(ctx.sampleRate * decay), ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    const ratio = Math.exp(-6.91 / data.length);
    let amplitude = 1;
    for (let i = Math.floor((pre + channel * .004) * ctx.sampleRate); i < data.length; i++) {
      data[i] = amplitude * (2 * Math.random() - 1);
      amplitude *= ratio;
    }
  }
  room.buffer = impulse;
  returnGain.gain.value = wet;
  low.connect(room).connect(returnGain).connect(out);
  let source: AudioNode = low;
  for (const side of [-.67, .63, -.36]) {
    const tap = ctx.createDelay(1), send = ctx.createGain(), pan = ctx.createStereoPanner();
    tap.delayTime.value = delay;
    send.gain.value = source === low ? wet * .66 : .47;
    pan.pan.value = side;
    source.connect(tap).connect(send).connect(pan).connect(out);
    source = send;
  }
  return { ...layer, output: input };
}
