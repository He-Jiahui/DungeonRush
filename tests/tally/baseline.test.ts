import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { combatBaseline, wireBaseline } from './baseline';

// The two parent fixtures describe different starter builds and enemy decks. The integrated
// capture and the controls used to validate it are documented in baseline-provenance.md.
const integrated = JSON.parse(readFileSync(new URL('./gear-v2-aem-goldens.json', import.meta.url), 'utf8'));
for (const mode of ['solo', 'party'] as const) {
  test(`I7: ${mode} runs the gear-v2 starter against the MB-242 opening deck`, () => {
    const session = createSession({ role: 'dps', partyMode: mode, dungeonId: 'dg.emberfall', depth: 1, seed: 422, autoplay: true }, newProfile());
    assert.equal(session.player.stats.power, 90);
    assert.equal(session.player.stats.maxHp, 1085);
    const hounds = session.world.hostiles().filter(e => e.packId === 1000 && e.defId === 'mob.ember.hound');
    assert.deepEqual(hounds.map(e => e.abilities.map(a => a.def.id)), [['e.hound.bite'], ['e.hound.bite']]);
  });
  test(`I7: ${mode} integrated combat matches the full trace with and without the observer`, () => {
    assert.deepEqual(combatBaseline(mode), integrated[mode]);
    assert.deepEqual(combatBaseline(mode, false), integrated[mode]);
  });
}
test('serialized protocol 11 lobby matches the integrated run', () => {
  assert.deepEqual(wireBaseline(), integrated.wire);
});
