import { midiToHz } from './theory';
import type { Note } from './scores';

const noise = new WeakMap<BaseAudioContext, AudioBuffer>();
function texture(ctx: BaseAudioContext) {
  let buffer = noise.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.set(ctx, buffer);
  }
  return buffer;
}

/** Short, damped modes for bars, struck strings and metal. Decay times are seconds to -60 dB.
 * Only the oscillator ratios and envelopes are stored. No external audio files or samplers. */
export function playTimbre(out: AudioNode, t: number, note: Note) {
  const ctx = out.context, { voice, midi, duration: d, gain } = note;
  const f = midiToHz(midi);
  const seat = ctx.createStereoPanner();
  seat.connect(out);
  function mode(hz: number, weight: number, decay: number, startHz = hz, attack = .004, slide = .035) {
    if (Math.max(startHz, hz) >= ctx.sampleRate * .47) return;
    const src = ctx.createOscillator(), amp = ctx.createGain();
    src.frequency.setValueAtTime(startHz, t);
    if (hz !== startHz) src.frequency.exponentialRampToValueAtTime(hz, t + slide);
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(weight * gain, t + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, t + attack + decay);
    src.connect(amp).connect(seat);
    src.start(t);
    src.stop(t + attack + decay + .01);
  }
  function breath(hz: number, endHz: number, q: number, weight: number, attack: number, release: number) {
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), amp = ctx.createGain();
    src.buffer = texture(ctx);
    src.loop = true;
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(hz, t);
    bp.frequency.exponentialRampToValueAtTime(endHz, t + attack + release * .35);
    bp.Q.value = q;
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(gain * weight, t + attack);
    amp.gain.exponentialRampToValueAtTime(.00001, t + attack + release);
    src.connect(bp).connect(amp).connect(seat);
    src.start(t, Math.random());
    src.stop(t + attack + release + .01);
  }
  switch (voice) {
    case 'piano': {
      // Hammer noise, a slightly stretched second string and a quickly darkening upper register.
      const ring = Math.min(3.4, .97 + d * 1.4) * (midi > 73 ? .78 : 1);
      seat.pan.value = Math.max(-.56, Math.min(.46, (midi - 65) / 55));
      mode(f, .78, ring);
      mode(f * 1.0021, .29, ring * .91);
      mode(f * 2.001, .49, ring * .64);
      mode(f * 3.005, .26, ring * .39);
      mode(f * 5.022, .11, .21);
      breath(3100, 1300, .75, .22, .002, .043);
      break;
    }
    case 'pipa':
    case 'pick':
    case 'qin': {
      const slide = voice === 'qin', bright = voice === 'pipa';
      seat.pan.value = bright ? -.38 : .28;
      const bend = slide ? .935 : 1.009, length = slide ? 1.9 : bright ? .56 : .43;
      mode(f, .83, length, f * bend, .004, slide ? .122 : .018);
      mode(f * 2.002, bright ? .69 : .37, length * .69, f * 2 * bend, .003, slide ? .114 : .015);
      mode(f * 3.011, .38, length * .47);
      mode(f * (bright ? 5.03 : 4.02), .23, .18);
      breath(bright ? 6100 : 3300, 1900, 1.1, .52, .001, .049);
      break;
    }
    case 'chime':
      seat.pan.value = -.44;
      mode(f, .8, 2.34); mode(f * 2.74, .45, .71); mode(f * 5.43, .31, .36);
      mode(f * 1.006, .26, 1.65);
      break;
    case 'marimba':
      seat.pan.value = .21;
      mode(f, 1.08, .87); mode(f * 3.98, .28, .25); mode(f * 9.86, .11, .09);
      breath(950, 520, 1.4, .38, .001, .065);
      break;
    case 'spark':
      seat.pan.value = .48;
      mode(f * 2, .58, .49); mode(f * 4.02, .42, .28); mode(f * 5.47, .25, .19);
      breath(7800, 4900, 1.45, .57, .001, .063);
      break;
    case 'anvil':
      seat.pan.value = -.34;
      mode(3800, .32, .45); mode(2021, .29, .51); mode(2250, .19, .34);
      breath(3600, 1470, .85, .59, .001, .065);
      break;
    case 'hammer':
      mode(67, .95, .91, 148); mode(152, .55, .64, 208); mode(319, .28, .43);
      mode(516, .14, .19); breath(1650, 280, .63, 1.57, .002, .26);
      break;
    case 'taiko':
      mode(83, .98, .75, 143); mode(131, .45, .49, 172);
      breath(940, 507, 1.6, 1.7, .002, .15);
      break;
    case 'hoof':
    case 'block': {
      const tone = voice === 'hoof' ? 514 : 2210;
      seat.pan.value = note.at ? .27 : -.27;
      mode(tone, .45, .14); mode(tone * 1.78, .235, .08);
      breath(tone, tone * .72, 1.3, 1.23, .001, .12);
      break;
    }
    case 'jingle':
      mode(6598, .22, .27); mode(7950, .17, .21); mode(9820, .114, .115);
      breath(8900, 4700, 1.08, .55, .002, .23);
      break;
    case 'shaker':
      seat.pan.value = .51;
      breath(6200, 9500, .89, .79, .023, .112);
      break;
    case 'gong':
      seat.pan.value = -.28;
      mode(148, .54, 2.6, 172, .045, .3); mode(296, .38, 1.93, 311, .03, .16);
      mode(434, .3, 1.26); mode(513, .24, 1.4); mode(732, .18, .97);
      breath(670, 1850, .58, .75, .018, .59);
      break;
    case 'drop':
      seat.pan.value = .54;
      mode(1266, .75, .133, 759, .005, .061);
      mode(2684, .23, .078, 1500, .004, .05);
      break;
    case 'reverse':
      mode(f, .51, .29, f * .986, d * .97, d);
      breath(420, 6300, .86, .84, d * .98, .17);
      break;
    case 'lava':
      // Resonant low stream moves independently of the hammer. The second band carries on laptop speakers.
      seat.pan.setValueAtTime(-.37, t);
      seat.pan.linearRampToValueAtTime(.34, t + d);
      breath(91, 247, 1.9, 2.67, d * .48, d * 1.35);
      breath(368, 108, 2.8, 1.76, d * .71, d * .91);
      mode(f, .37, d * 1.32, f * .977, d * .39, d * .74);
      mode(f * 2.01, .24, d * 1.26, f * 2.08, d * .6, d);
      break;
    case 'embers':
      seat.pan.value = -.23;
      breath(760, 440, .84, 1.17, d * .35, d * 1.13);
      breath(3400, 1500, 1.12, .57, .008, .124);
      mode(1438, .18, .093, 1920, d * .61, d * .6);
      break;
    case 'rain': breath(3810, 2310, .66, .52, d * .42, d * 1.3); break;
    case 'surf': breath(470, 1480, .63, .94, d * .56, d * 1.24); break;
    case 'steam': breath(830, 5100, .87, .93, d * .27, d * .88); break;
    case 'wind': breath(347, 810, 1.8, 1.43, d * .5, d * 1.21); break;
    case 'cave': breath(222, 390, 3.5, 1.92, d * .67, d * 1.09); break;
  }
}
