import { createAudio as createEngine, type SourceAudio } from '../../assets/greywolf/audio.js';
import { yawDir } from '../core/math';
import { strongestContact } from '../game/feel';
import { isHighlight } from '../game/impact';
import { feedbackFor } from '../timeline/axis';
import type { IAudio, ISessionView, SimEvent, Vec2 } from '../core/types';
import { groundY } from '../view/ground';
import { sourceCue } from './greywolfCues';
import { isMusicState, type MusicState } from './music/arrange';
import { MusicDirector } from './music/director';
import { SCORES } from './music/scores';
import { ScorePlayer } from './music/scorePlayer';
import { mergePlays, newSelectState, selectSounds, type PlayAction, type SoundAction, type SoundCtx } from './select';
import { musicInputs, sessionSoundCtx } from './session';

const musicName = (name: MusicState) => name === 'defeat' ? 'death' : name === 'boss' ? 'combat' : name;

const pitchCycle = [1,.956,1.036,.982];
/** The preview auditions the same isolated material voice without starting ambience or cast loops. */
export function contactLayer(hit: Extract<SimEvent,{type:'damage'}>, session: ISessionView,
  highlight: boolean, variation: number): PlayAction | undefined {
  const heavy = highlight || hit.feel === 'large' || hit.crit || hit.killed;
  const sound = hit.srcId === session.playerId ? feedbackFor(hit)?.sound : undefined;
  if (sound === 'off' || (!sound && !heavy && hit.feel !== 'medium')) return;
  const visual = session.world.getEntity(hit.targetId)?.visual;
  const skin = visual?.surface?.skin;
  const material = sound ?? (skin === 'stone' || visual?.archetype === 'golem' ? 'stone'
    : skin?.startsWith('ghost') ? 'spirit' : hit.absorbed > 0 || visual?.weapon?.startsWith('shield') ? 'metal' : 'body');
  return { kind:'play', key:`contact.${material}`, gain:highlight ? .6 : heavy ? .47 : .28,
    pitch:pitchCycle[variation % pitchCycle.length] * (highlight ? .81 : heavy ? .92 : 1),
    pos:hit.targetId===session.playerId ? null : hit.pos, simTick:hit.simTick, simTime:hit.simTime, castId:hit.castId };
}

export function createAudio(engine: SourceAudio = createEngine(),
  observePlay?: (action: PlayAction, source: string, started: boolean) => void): IAudio {
  let previous: ISessionView | null = null;
  let context: SoundCtx | null = null;
  let music: MusicState = 'menu';
  const director = new MusicDirector();
  const score = new ScorePlayer(engine);
  let mapId: string | undefined;
  const actions: SoundAction[] = [];
  let layers = true, variation = 0, duckLeft = 0;
  const charging = new Map<number, ReturnType<SourceAudio['loop']>>();

  function attach(session: ISessionView | null) {
    if (session === previous) return;
    director.reset();
    score.stop();
    for (const handle of charging.values()) handle.stop();
    charging.clear();
    variation = duckLeft = 0;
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
      layers = settings.quality !== 'low' && settings.fxDensity !== 'essential';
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
      let highlight: Extract<(typeof events)[number],{type:'damage'}> | undefined;
      for (const event of events) {
        selectSounds(event, context!, actions);
        if (!highlight && event.type==='damage' && isHighlight(event,session.playerId)) highlight=event;
      }
      const hit = highlight ?? strongestContact(events,session.playerId);
      if (hit) {
        const heavy = !!highlight || hit.feel === 'large' || hit.crit || hit.killed;
        const layer = layers && contactLayer(hit, session, !!highlight, variation);
        if (layer) { actions.push(layer); variation++; }
        if (heavy && !duckLeft && !actions.some(a=>a.kind==='duck')) {
          if (highlight) engine.impactDuck(4.5,.18);
          else engine.impactDuck(3,.11);
          duckLeft = highlight ? .32 : .22;
        }
      }
      for (const action of mergePlays(actions)) {
        if (action.kind === 'duck') {
          engine.impactDuck(-action.spec.db, action.spec.hold);
          duckLeft = Math.max(duckLeft,action.spec.hold);
        }
        else if (action.kind === 'stopCast') stopCast(action.id);
        else {
          const options = { pos: action.pos ? position(action.pos, session) : undefined, gain: action.gain, pitch: action.pitch };
          const source=sourceCue(action.key);
          const started=engine.play(source, options);
          observePlay?.(action, source, started);
          // The optional charge bed takes 300 ms to fade in. Don't synthesize
          // a 1.75 s loop for a short windup; the attack cue still plays above.
          if (action.castOwner !== undefined && action.hold !== undefined && action.hold >= .3) {
            stopCast(action.castOwner);
            const handle = engine.loop('heal_loop', { ...options, gain: options.gain * 0.24 });
            charging.set(action.castOwner, handle);
          }
        }
      }
    },
    update(seconds, session) {
      duckLeft = Math.max(0,duckLeft-seconds);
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
