import type { Note, Voice } from './scores';

// The composite bank is one stereo MP3 with no seek header. Times are in seconds before
// encoder priming. Sustains have a baked overlap between the loop end and the 250 ms mark.
// Each zone is [recorded MIDI pitch, offset, usable length, gain, pan, looped].
type Zone = readonly [number, number, number, number, number, boolean];
const zones = {
  lowStrings: [48, 0, 1.50, 1.68, -.17, true],
  strings: [60, 1.8, 1.50, 1.85, .18, true],
  choir: [60, 3.6, 1.50, 1.86, -.24, true],
  choirHigh: [72, 5.4, 1.50, 1.85, .32, true],
  glassPad: [60, 7.2, 1.50, 1.75, -.21, true],
  airPad: [60, 9, 1.50, 2.19, .18, true],
  whistle: [79, 10.8, .78, 1.32, -.16, true],
  flute: [77, 11.88, 1.50, 1.72, .11, true],
  horn: [60, 13.68, 1.50, 1.68, -.12, true],
  clean: [60, 15.48, 1.19, 2.18, -.38, false],
  drive: [46, 16.72, 1.12, 1.96, .32, false],
  keys: [60, 17.89, 1.86, 2.46, .17, false],
  pipa: [62, 19.8, 1.10, 2.27, -.23, false],
  koto: [62, 20.95, .96, 2.34, .24, false],
  sitar: [64, 21.96, 1.32, 1.84, -.19, false],
  oud: [49, 23.33, .87, 1.81, -.32, false],
  tabla: [60, 24.25, .31, 1.42, -.25, false],
  kick: [60, 24.61, .39, 1.14, 0, false],
  snare: [60, 25.05, .40, 1.31, .09, false],
  hat: [60, 25.50, .34, 1.82, .27, false],
  metal: [60, 25.89, .43, 1.21, -.36, false],
  taiko: [60, 26.37, .96, 1.42, -.08, false],
} satisfies Record<string, Zone>;

const banks = new WeakMap<BaseAudioContext, AudioBuffer>();
const pending = new WeakMap<BaseAudioContext, Promise<boolean>>();
export const BANK = 'assets/audio/dungeon-ensemble.mp3';

/** Stream once per audio context. The score can run immediately using its procedural voices. */
export function prepareEnsemble(ctx: BaseAudioContext, source = BANK): Promise<boolean> {
  const started = pending.get(ctx);
  if (started) return started;
  const load = (async () => {
    const response = await fetch(source);
    if (!response.ok) return false;
    const bank = await ctx.decodeAudioData(await response.arrayBuffer());
    if (bank.duration < 27.33 || bank.numberOfChannels !== 2) return false;
    banks.set(ctx, bank);
    return true;
  })().catch(() => false);
  pending.set(ctx, load);
  return load;
}

function zoneFor(voice: Voice, midi: number): Zone | undefined {
  if (voice === 'viola' || voice === 'cello') return midi < 54 ? zones.lowStrings : zones.strings;
  if (voice === 'choir') return midi >= 66 ? zones.choirHigh : zones.choir;
  if (voice === 'piano') return midi >= 48 ? zones.keys : undefined;
  if (voice === 'anvil') return zones.metal;
  if (voice === 'trumpet') return zones.horn;
  return zones[voice as keyof typeof zones];
}

export function playSample(out: AudioNode, time: number, note: Note): boolean {
  const ctx = out.context, bank = banks.get(ctx);
  if (!bank) return false;
  const { voice, midi, duration, gain } = note;
  const zone = zoneFor(voice, midi);
  if (!zone) return false;
  const [root, offset, seconds, volume, pan, loop] = zone;
  const src = ctx.createBufferSource(), env = ctx.createGain(), seat = ctx.createStereoPanner();
  const slow = voice === 'choir' || voice === 'airPad' || voice === 'glassPad';
  const drum = offset >= 24.25;
  const rate = drum ? (voice === 'tabla' ? 2 ** ((midi - 60) / 12) : 1) : 2 ** ((midi - root) / 12);
  const attack = Math.min(duration * .36, slow ? .29 : loop ? .061 : .001);
  const release = slow ? .96 : loop ? .33 : voice === 'piano' ? .62 : .14;
  const end = time + (loop ? duration + release : Math.min(seconds / rate, duration + release));
  const off = offset + 1105 / 32000;
  src.buffer = bank;
  src.playbackRate.value = rate;
  if (loop) {
    src.loop = true;
    src.loopStart = off + .25;
    src.loopEnd = off + seconds;
  }
  seat.pan.value = pan;
  const peak = volume * gain;
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(peak, time + attack);
  env.gain.linearRampToValueAtTime(peak * (loop ? .87 : 1), Math.min(end - .006, time + duration));
  env.gain.exponentialRampToValueAtTime(.00001, end);
  src.connect(env).connect(seat).connect(out);
  src.start(time, off);
  src.stop(end);
  return true;
}
