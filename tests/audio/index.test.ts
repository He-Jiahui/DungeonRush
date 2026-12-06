import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio';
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
