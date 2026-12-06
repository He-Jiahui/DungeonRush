/**
 * The mixing graph: master ← { sfx, ui, music → musicDuck }, then glue compressor → limiter → soft-clip ceiling.
 * Slider gains and bus trims live on separate nodes so ducking never overwrites the player's volume setting.
 * Takes a BaseAudioContext so the offline harness renders through exactly the same chain.
 */
import { BUS_TRIM_DB, DUCK_ATTACK, DUCK_RELEASE, dbToGain, mergeDuck, sliderToGain, softClipCurve, type DuckSpec } from './mix';

export interface MixGraph {
  readonly ctx: BaseAudioContext;
  /** inputs for sounds */
  readonly sfx: AudioNode;
  readonly ui: AudioNode;
  readonly music: AudioNode;
  /** sliders (0..1, squared into gain) */
  setVolumes(master: number, sfx: number, music: number): void;
  /** dip the music bus for a big moment */
  duck(spec: DuckSpec): void;
  dispose(): void;
}

function setSmooth(p: AudioParam, value: number, ctx: BaseAudioContext, tc = 0.04): void {
  const now = ctx.currentTime;
  p.cancelScheduledValues(now);
  p.setTargetAtTime(value, now, tc);
}

export function createMixGraph(ctx: BaseAudioContext, dest: AudioNode = ctx.destination): MixGraph {
  const gain = (v: number): GainNode => {
    const g = ctx.createGain();
    g.gain.value = v;
    return g;
  };
  const sfxIn = gain(dbToGain(BUS_TRIM_DB.sfx));
  const uiIn = gain(dbToGain(BUS_TRIM_DB.ui));
  const musicIn = gain(dbToGain(BUS_TRIM_DB.music));
  const sfxVol = gain(1);
  const uiVol = gain(1);
  const musicVol = gain(1);
  const musicDuck = gain(1);
  const masterVol = gain(dbToGain(BUS_TRIM_DB.master));

  const glue = ctx.createDynamicsCompressor();
  glue.threshold.value = -18;
  glue.knee.value = 8;
  glue.ratio.value = 3;
  glue.attack.value = 0.006;
  glue.release.value = 0.2;

  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -6;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.001;
  limiter.release.value = 0.09;

  // final ceiling: the compressors have makeup gain and finite attack, so a soft clip guarantees |out| < 1
  const preClip = gain(0.5);
  const clip = ctx.createWaveShaper();
  clip.curve = softClipCurve();
  clip.oversample = 'none';

  sfxIn.connect(sfxVol).connect(masterVol);
  uiIn.connect(uiVol).connect(masterVol);
  musicIn.connect(musicVol).connect(musicDuck).connect(masterVol);
  masterVol.connect(glue).connect(limiter).connect(preClip).connect(clip).connect(dest);

  let duckState: { db: number; until: number } | null = null;

  return {
    ctx,
    sfx: sfxIn,
    ui: uiIn,
    music: musicIn,
    setVolumes(master: number, sfx: number, music: number): void {
      setSmooth(masterVol.gain, sliderToGain(master) * dbToGain(BUS_TRIM_DB.master), ctx);
      setSmooth(sfxVol.gain, sliderToGain(sfx), ctx);
      setSmooth(uiVol.gain, sliderToGain(sfx), ctx);
      setSmooth(musicVol.gain, sliderToGain(music), ctx);
    },
    duck(spec: DuckSpec): void {
      const now = ctx.currentTime;
      duckState = mergeDuck(duckState, spec, now);
      const p = musicDuck.gain;
      const target = dbToGain(duckState.db);
      if (typeof p.cancelAndHoldAtTime === 'function') p.cancelAndHoldAtTime(now);
      else {
        p.cancelScheduledValues(now);
        p.setValueAtTime(p.value, now);
      }
      p.linearRampToValueAtTime(target, now + DUCK_ATTACK);
      p.setValueAtTime(target, duckState.until);
      p.linearRampToValueAtTime(1, duckState.until + DUCK_RELEASE);
    },
    dispose(): void {
      for (const n of [sfxIn, uiIn, musicIn, sfxVol, uiVol, musicVol, musicDuck, masterVol, glue, limiter, preClip, clip]) n.disconnect();
    },
  };
}
