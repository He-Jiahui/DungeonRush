import {src_audio_sample_cues as cues} from '../objects/gameplayResources';
import type { VoiceHandle } from './synth';

const byPreset = new Map(Object.entries(cues).flatMap(([file, keys]) => keys.map(key => [key, file] as const)));

/** A cold cue sounds immediately via its recipe. A completed download only affects future events. */
export class SampleBank {
  private readonly decoded = new Map<string, AudioBuffer | null>();

  constructor(private readonly ctx: BaseAudioContext) {}

  get(key: string): AudioBuffer | null {
    const file = byPreset.get(key);
    if (!file) return null;
    if (!this.decoded.has(file)) {
      this.decoded.set(file, null); // one attempt per file/context, including unsupported codecs
      void fetch(`./sfx/${file}.ogg`).then(async response => {
        if (response.ok) this.decoded.set(file, await this.ctx.decodeAudioData(await response.arrayBuffer()));
      }).catch(() => { /* recipe remains available offline */ });
    }
    return this.decoded.get(file) ?? null;
  }
}

export function playSample(ctx: BaseAudioContext, dest: AudioNode, buffer: AudioBuffer, when: number,
  pitch: number, gain: number, pan: number): VoiceHandle {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = pitch;
  const volume = ctx.createGain();
  volume.gain.value = gain;
  source.connect(volume);
  const panner = Math.abs(pan) > 0.01 ? ctx.createStereoPanner() : null;
  if (panner) {
    panner.pan.value = pan;
    volume.connect(panner);
    panner.connect(dest);
  } else volume.connect(dest);
  source.onended = () => { source.disconnect(); volume.disconnect(); panner?.disconnect(); };
  source.start(when);
  const end = when + buffer.duration / pitch;
  return { end, release(at, fade = 0.05) {
    if (at >= end) return;
    volume.gain.setValueAtTime(gain, at);
    volume.gain.linearRampToValueAtTime(0, at + fade);
    source.stop(Math.min(end, at + fade));
  } };
}
