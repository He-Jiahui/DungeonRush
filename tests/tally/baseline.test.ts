import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { combatBaseline, wireBaseline } from './baseline';

const expected = JSON.parse(readFileSync(new URL('./gear-v2-goldens.json', import.meta.url), 'utf8'));
for(const mode of ['solo','party'] as const)test('I7: '+mode+' combat matches the gear-v2 fixture, attached and detached',()=>{
  assert.deepEqual(combatBaseline(mode),expected[mode]);assert.deepEqual(combatBaseline(mode,false),expected[mode]);
});
test('serialized lobby wire matches its protocol 11 fixture',()=>assert.deepEqual(wireBaseline(),expected.wire));
