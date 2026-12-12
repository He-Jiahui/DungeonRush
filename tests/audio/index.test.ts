import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio';
import { createAudio as createEngine } from '../../assets/greywolf/audio.js';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta';
import type { IGameSession, Settings } from '../../src/core/types';

test('createAudio is a silent no-op under node (no AudioContext)', () => {
  const a = createAudio();
  assert.doesNotThrow(() => {
    a.unlock();
    a.unlock();
    a.applySettings({ masterVolume: 0.5, sfxVolume: 0.5, musicVolume: 0.5 } as Settings);
    a.handleEvents([{ type: 'wipe' }], {} as IGameSession);
    a.update(0.016, null);
    a.update(0.016, {} as IGameSession);
    a.ui('click');
    a.ui('not-a-sound');
    a.setMusic('boss');
    a.setMusic('not-a-state');
  });
});

test('short windups keep their onset but only sustained casts start the fading bed', () => {
  const session = createSession({ dungeonId: 'dg.emberfall', depth: 1, classKey: 'mage', role: 'dps', partyMode: 'solo', seed: 242 }, newProfile());
  const cues: string[] = [];
  const audio = createAudio({
    ...createEngine(), ready: true,
    play(name) { cues.push(name); return true; },
    loop(name) { cues.push(name); return { stop() {}, setPos() {} }; },
  });
  const start = (castTime: number) => audio.handleEvents([{
    type: 'abilityStart', id: session.playerId, abilityId: 'mage.bolt1', castTime,
    yaw: 0, telegraph: null, interruptible: false,
  }], session);
  start(.5);
  assert.equal(cues.length, 1);
  start(1);
  assert.deepEqual(cues, [cues[0], cues[0], 'heal_loop']);
});
