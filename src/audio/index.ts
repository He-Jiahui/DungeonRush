/**
 * AUDIO module entry point: createAudio(): IAudio. Selected one-shots use decoded samples, with an immediate synth fallback.
 * The AudioContext is created lazily in unlock() (user gesture); before that, and under node, every method is a
 * silent no-op. Hit-stop does not touch audio: impacts are short by design so they never outlast a freeze.
 * Music: while a session exists its state is derived from the run (explore / combat / boss / victory / defeat);
 * setMusic() picks the state used when update() gets no session (hub, menus).
 */
import type { IAudio, ISessionView, Settings, SimEvent, Vec2 } from '../core/types';
import { createMixGraph, type MixGraph } from './graph';
import { isMusicState, type MusicState } from './music/arrange';
import { MusicDirector } from './music/director';
import { MusicSequencer } from './music/sequencer';
import { getPreset } from './presets';
import { recipeDuration } from './recipe';
import { mergePlays, newSelectState, selectSounds, type PlayAction, type SoundAction, type SoundCtx } from './select';
import { musicInputs, sessionSoundCtx } from './session';
import { spatialize, type SpatialOut } from './spatial';
import { playRecipe, type VoiceHandle } from './synth';
import { SampleBank, playSample } from './samples';
import { VoiceGate } from './voices';

/** seconds of music scheduled ahead of the clock (covers frame hitches up to this long) */
const LOOKAHEAD = 0.3;
const UI_NAMES = new Set(['click', 'hover', 'confirm', 'deny', 'equip', 'upgrade', 'talent', 'victory', 'defeat']);
/** spatial gain below which a sound is not worth a voice */
const CULL_GAIN = 0.04;

type AudioCtor = new (opts?: AudioContextOptions) => AudioContext;

function audioContextCtor(): AudioCtor | null {
  const g = globalThis as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return g.AudioContext ?? g.webkitAudioContext ?? null;
}

interface Live {
  ctx: AudioContext;
  graph: MixGraph;
  seq: MusicSequencer;
  samples: SampleBank;
}

export function createAudio(): IAudio {
  let live: Live | null = null;
  let volumes = { master: 1, sfx: 1, music: 1 };
  let quietUntil=-1,lowHpAt=-1;
  let manualMusic: MusicState = 'menu';
  const director = new MusicDirector();
  const gate = new VoiceGate();
  const casts = new Map<number, VoiceHandle>();
  const spatial: SpatialOut = { gain: 1, pan: 0 };
  const actions: SoundAction[] = [];
  let lastSession: ISessionView | null = null;
  let soundCtx: SoundCtx | null = null;

  const onVisibility = (): void => {
    if (!live || typeof document === 'undefined') return;
    if (document.visibilityState === 'hidden') void live.ctx.suspend().catch(() => undefined);
    else void live.ctx.resume().catch(() => undefined);
  };

  function contextFor(session: ISessionView): SoundCtx {
    if (soundCtx && lastSession === session) return soundCtx;
    lastSession = session;
    quietUntil = -1;
    lowHpAt = -1;
    gate.reset();
    casts.clear();
    soundCtx = sessionSoundCtx(session, newSelectState());
    return soundCtx;
  }

  function play(a: PlayAction, listener: Vec2 | null, yaw: number): void {
    if (!live) return;
    const preset = getPreset(a.key);
    if (!preset) return;
    const { ctx, graph } = live;
    if (listener) spatialize(a.pos, listener, yaw, spatial);
    else {
      spatial.gain = 1;
      spatial.pan = 0;
    }
    const gain = a.gain * spatial.gain;
    if (!(gain > CULL_GAIN)) return;
    const now = ctx.currentTime;
    const hold = a.hold ?? 0;
    const priority = a.priority ?? preset.priority;
    const v = preset.vary;
    const pitch = a.pitch * (1 + (Math.random() * 2 - 1) * v);
    // A sustained cast must track the wind-up and remain interruptible until release.
    const buffer = hold > 0 ? null : live.samples.get(preset.key);
    const duration = buffer ? buffer.duration / pitch : recipeDuration(preset.recipe, hold);
    if (!gate.admit(preset.key, preset.gap, priority, now, duration)) return;
    const g = gain * (1 + (Math.random() * 2 - 1) * v * 1.6);
    const dest = preset.kind === 'ui' ? graph.ui : graph.sfx;
    const handle = buffer ? playSample(ctx, dest, buffer, now + 0.005, pitch, g, spatial.pan)
      : playRecipe(ctx, dest, preset.recipe, now + 0.005, { pitch, gain: g, pan: spatial.pan, hold });
    if (a.castOwner !== undefined) {
      const prev = casts.get(a.castOwner);
      if (prev && prev.end > now) prev.release(now, 0.04);
      casts.set(a.castOwner, handle);
    }
  }

  function cutCast(id: number): void {
    const h = casts.get(id);
    if (!h || !live) return;
    casts.delete(id);
    h.release(live.ctx.currentTime, 0.05);
  }

  const audio: IAudio = {
    unlock(): void {
      if (live) {
        if (live.ctx.state === 'suspended') void live.ctx.resume().catch(() => undefined);
        return;
      }
      const Ctor = audioContextCtor();
      if (!Ctor) return;
      let ctx: AudioContext;
      try {
        ctx = new Ctor({ latencyHint: 'interactive' });
      } catch {
        return;
      }
      const graph = createMixGraph(ctx);
      graph.setVolumes(volumes.master, volumes.sfx, volumes.music);
      live = { ctx, graph, samples: new SampleBank(ctx), seq: new MusicSequencer(ctx, graph.music) };
      live.samples.get('ui.confirm');
      if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
      if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);
    },

    applySettings(settings: Settings): void {
      volumes = { master: settings.masterVolume, sfx: settings.sfxVolume, music: settings.musicVolume };
      live?.graph.setVolumes(volumes.master, volumes.sfx, volumes.music);
    },

    handleEvents(events: SimEvent[], session: ISessionView): void {
      if (!live || events.length === 0) return;
      const sctx = contextFor(session);
      const w = session.world;
      if (
        session.player.hp < 0.3 * session.player.stats.maxHp ||
        w.zones.some(
          (z) =>
            z.team === 'hostile' &&
            Math.hypot(z.shape.pos.x - session.player.pos.x, z.shape.pos.z - session.player.pos.z) < 25 &&
            (z.abilityId?.includes('signature') || (z.delayLeft > 0 && z.delayLeft < 0.2 * z.delay)),
        ) ||
        w.entities.some(
          (e) =>
            e.team === 'hostile' &&
            e.action?.phase === 'windup' &&
            e.abilities
              .find((a) => a.def.id === e.action?.abilityId)
              ?.def.tags?.some((t) => t === 'signature' || t === 'tankbuster'),
        )
      )
        quietUntil = w.time + 0.8;
      sctx.hush = w.time < quietUntil;
      actions.length = 0;
      for (const ev of events) selectSounds(ev, sctx, actions);
      if (actions.length === 0) return;
      const player = session.world.getEntity(session.playerId);
      const listener = player ? player.pos : null;
      const yaw = player ? session.player.intent.aimYaw : 0;
      for (const a of mergePlays(actions)) {
        if (a.kind === 'play') play(a, listener, yaw);
        else if (a.kind === 'duck') live.graph.duck(a.spec);
        else cutCast(a.id);
      }
    },

    update(realDt: number, session: ISessionView | null): void {
      if (!live) return;
      if (session) {
        contextFor(session);
        const p = session.player,
          now = session.world.time;
        if (p.alive && p.hp < 0.3 * p.stats.maxHp) {
          if (now >= lowHpAt) {
            play({ kind: 'play', key: 'warn.windup', pos: null, gain: 0.65, pitch: 1, priority: 2 }, p.pos, 0);
            lowHpAt = now + 3;
          }
        } else lowHpAt = -1;
      }
      live.seq.setTarget(director.update(realDt, musicInputs(session, manualMusic)));
      live.seq.scheduleUntil(live.ctx.currentTime + LOOKAHEAD);
    },

    ui(name: string): void {
      if (!live) return;
      const key = UI_NAMES.has(name) ? 'ui.' + name : 'ui.click';
      play({ kind: 'play', key, gain: 1, pitch: 1, pos: null }, null, 0);
    },

    setMusic(state: string): void {
      if (isMusicState(state)) manualMusic = state;
    },
  };
  return audio;
}
