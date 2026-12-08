import assert from 'node:assert/strict';
import test from 'node:test';
import { bindingsFor, type CustomBinds } from '../../src/core/bindSettings';
import { loadProfile, newProfile, parseProfile, saveProfile } from '../../src/meta/profile';

// Persisted pre-Tally layout, including multiple aliases and the player's Jump remap.
const legacy: CustomBinds = {
  forward: ['KeyW','ArrowUp'], back: ['KeyS','ArrowDown'], left: ['KeyA','ArrowLeft'], right: ['KeyD','ArrowRight'],
  a1: ['KeyQ'], a2: ['KeyE'], a3: ['KeyR'], a4: ['KeyX'], ult: ['KeyF'], dodge: ['ShiftLeft'],
  basic: ['Mouse0'], heavy: ['Mouse2'], jump: ['KeyJ'], pause: ['Escape'], lockTarget: ['Tab'], interact: ['KeyG','Enter','NumpadEnter'],
};

for (const [name, overrides] of Object.entries({
  'free defaults': {}, 'occupied N': {a1:['KeyN']}, 'all defaults occupied': {a1:['KeyM','KeyN'], a2:['KeyB','KeyV']},
  'first Tally release': {tallyView:['KeyM'], tallyMode:['KeyL'], tallySpan:['KeyB'], a2:['KeyV']},
})) test(`custom controls survive profile upgrade and save/reload: ${name}`, () => {
  const old = {...legacy, ...overrides};
  const profile = newProfile();
  const parsed = parseProfile(JSON.stringify({...profile, settings:{...profile.settings, bindMode:'custom', customBinds:old}}));
  assert.ok(parsed.ok);
  const settings = parsed.profile.settings;
  assert.equal(settings.bindMode, 'custom');
  const map = bindingsFor(settings);
  for (const [action, codes] of Object.entries(old)) {
    assert.deepEqual(settings.customBinds?.[action as keyof CustomBinds], codes);
    for (const code of codes) assert.equal(map[code], action);
  }
  for (const [action, preferred] of Object.entries({tallyView:'KeyM', tallyMode:'KeyN', tallySpan:'KeyB', tallyPrevious:'KeyV'}) as [keyof CustomBinds, string][]) {
    const code = settings.customBinds?.[action]?.[0];
    assert.ok(code && map[code] === action);
    if (!Object.hasOwn(old, action) && !Object.values(old).flat().includes(preferred)) assert.equal(code, preferred);
  }
  assert.equal(map.Space, undefined);
  saveProfile(parsed.profile);
  assert.deepEqual(loadProfile().settings, settings);
});

test('a corrupt legacy map still falls back to Classic', () => {
  for (const invalid of [{dodge:['KeyJ']}, {jump:[]}, {pause:['KeyP']}, {tallyView:['KeyM']}]) {
    const parsed = parseProfile(JSON.stringify({...newProfile(), settings:{bindMode:'custom', customBinds:{...legacy,...invalid}}}));
    assert.ok(parsed.ok);
    assert.equal(parsed.profile.settings.bindMode, 'classic');
  }
});
