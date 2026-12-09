import assert from 'node:assert/strict';
import test from 'node:test';
import { buildLayout } from '../../src/run/layout';
import { clearAt, floodFrom, reached } from '../../src/run/validate';
import survey from '../../src/run/dungeons/solstice-survey.json';

test('the Leaning Ring opens into the Stonehenge Avenue and the survey blocks the altar', () => {
  const layout = buildLayout('dg.steppe', 7);
  const reachable = floodFrom(layout,layout.spawn,'open');
  assert.equal(survey.pieces.length,88);
  for(const z of [50,48,46,44]) assert.ok(reached(layout,reachable,{x:130,z}));
  assert.ok(reached(layout,reachable,{x:126,z:34}));
  assert.equal(clearAt(layout,{x:129.5,z:31.5},.35,'open'),false);
});

test('the source fountain occupies the Chandlers route and the party can pass on both sides', () => {
  const layout=buildLayout('dg.tallowgate',7), reachable=floodFrom(layout,layout.spawn,'open');
  assert.equal(clearAt(layout,{x:100,z:57.2},.5,'open'),false);
  for(const x of [95.5,105]) {
    assert.ok(clearAt(layout,{x,z:57.2},.9,'open'));
    assert.ok(reached(layout,reachable,{x,z:57.2}));
  }
});
