import { createAudio as createEngine, type SourceAudio } from '../../assets/greywolf/audio.js';
import { yawDir } from '../core/math';
import type { IAudio, ISessionView, Vec2 } from '../core/types';
import { groundY } from '../view/ground';
import { sourceCue } from './greywolfCues';
import { isMusicState, type MusicState } from './music/arrange';
import { MusicDirector } from './music/director';
import { SCORES } from './music/scores';
import { ScorePlayer } from './music/scorePlayer';
import { mergePlays, newSelectState, selectSounds, type PlayAction, type SoundAction, type SoundCtx } from './select';
import { musicInputs, sessionSoundCtx } from './session';

const musicName = (name: MusicState) => name === 'defeat' ? 'death' : name === 'boss' ? 'combat' : name;

export function createAudio(engine: SourceAudio = createEngine(),
  observePlay?: (action: PlayAction, source: string, started: boolean) => void): IAudio {
  let previous: ISessionView | null = null;
  let context: SoundCtx | null = null;
  let music: MusicState = 'menu';
  const director = new MusicDirector();
  const score = new ScorePlayer(engine);
  let mapId: string | undefined;
  const actions: SoundAction[] = [];
  const charging = new Map<number, ReturnType<SourceAudio['loop']>>();

  function attach(session: ISessionView | null) {
    if (session === previous) return;
    director.reset();
    score.stop();
    for (const handle of charging.values()) handle.stop();
    charging.clear();
    previous = session;
    context = session && sessionSoundCtx(session, newSelectState());
    const id = session?.options.dungeonId;
    const wet = id === 'gw.outpost' || id === 'dg.steppe';
    engine.setAmbience({ rain: wet ? 0.85 : 0, wind: wet ? 0.62 : session ? 0.38 : 0, shelter: 0 });
  }
  function position(point: Vec2, session: ISessionView) {
    return { x: point.x, y: groundY(session.world.layout, point.x, point.z) + 1.35, z: point.z };
  }
  function stopCast(id: number) {
    charging.get(id)?.stop();
    charging.delete(id);
  }
  return {
    unlock() { engine.unlock(); },
    applySettings(settings) {
      engine.setVolume({ master: settings.masterVolume, sfx: settings.sfxVolume, music: settings.musicVolume });
    },
    setMusic(name) {
      if (isMusicState(name)) {
        music = name;
        engine.setMusic(musicName(music));
      }
    },
    ui(name) { engine.play(sourceCue(`ui.${name}`)); },
    handleEvents(events, session) {
      if (!engine.ready || !events.length) return;
      attach(session);
      actions.length = 0;
      for (const event of events) selectSounds(event, context!, actions);
      for (const action of mergePlays(actions)) {
        if (action.kind === 'duck') engine.impactDuck(-action.spec.db, action.spec.hold);
        else if (action.kind === 'stopCast') stopCast(action.id);
        else {
          const options = { pos: action.pos ? position(action.pos, session) : undefined, gain: action.gain, pitch: action.pitch };
          const source=sourceCue(action.key);
          const started=engine.play(source, options);
          observePlay?.(action, source, started);
          if (action.castOwner !== undefined && action.hold && action.hold > 0) {
            stopCast(action.castOwner);
            const handle = engine.loop('heal_loop', { ...options, gain: options.gain * 0.24 });
            charging.set(action.castOwner, handle);
          }
        }
      }
    },
    update(seconds, session) {
      if (!engine.ready) return;
      attach(session);
      if (session) {
        const player = session.player;
        engine.setListener(position(player.pos, session), { ...yawDir(player.intent.aimYaw), y: 0 });
        for (const [id, handle] of charging) {
          const entity = session.world.getEntity(id);
          if (entity?.alive && entity.action?.phase === 'windup') handle.setPos(position(entity.pos, session));
          else stopCast(id);
        }
      }
      const id = session?.world.layout.dungeonId;
      if (mapId !== id) { director.reset(); mapId = id; }
      const target = director.update(seconds, musicInputs(session, music));
      const theme = id && SCORES[id];
      const { state } = target;
      if (theme && (state === 'explore' || state === 'combat' || state === 'boss')) {
        engine.setMusic('none');
        score.update(theme, target.encounter ? 'encounter' : state, target.level, target.urgency);
      } else {
        score.stop();
        engine.setMusic(musicName(state));
      }
      engine.update(seconds);
    },
  };
}
