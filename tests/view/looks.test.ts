import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allAbilities, allStatuses, getAbility } from '../../src/core/registry';
import { installContent } from '../../src/content';
import { LookCache, deriveLook, deriveStatusLook } from '../../src/view/looks';
import { CLIPS } from '../../src/view/anim';
import { zoneLook } from '../../src/view/palette';

installContent();

test('every registered ability derives a complete look without throwing', () => {
  const abilities = allAbilities();
  assert.ok(abilities.length > 20, 'content installed');
  for (const def of abilities) {
    const look = deriveLook(def.id, def);
    assert.ok(Number.isFinite(look.color) && look.color >= 0 && look.color <= 0xffffff, def.id + ' colour');
    assert.ok(look.clip in CLIPS, def.id + ' clip ' + look.clip);
    assert.ok(typeof look.release === 'string' && look.release.length > 0, def.id + ' release');
    assert.ok(Number.isFinite(look.castTime) && look.castTime >= 0, def.id + ' castTime');
    if(def.vfx?.release==='none')assert.equal(look.timeline.stages.release,'silent',def.id);
    if(def.vfx?.impact==='none')assert.equal(look.timeline.stages.contact,'silent',def.id);
  }
});

test('a silent launch still resolves flight and contact, and a burning field reports its settled ticks',()=>{
  const dart=getAbility('heal.dart1'),field=getAbility('mage.eq.charline');
  const stages=deriveLook(dart.id,dart).timeline.stages;
  assert.equal(stages.travel,'projectile');
  assert.notEqual(stages.contact,'silent');
  assert.equal(deriveLook(field.id,field).timeline.stages.pulse,'settled field tick');
});

test('unknown ids fall back instead of throwing', () => {
  const cache = new LookCache();
  const a = cache.ability('no.such.ability');
  assert.equal(a.release, 'none');
  assert.ok(a.clip in CLIPS);
  const s = cache.status('no.such.status');
  assert.equal(s.primer, null);
  assert.equal(deriveLook('x', null).projectile, false);
});

test('statuses: primers map to the shared primer statuses', () => {
  const primers = new Map<string, string | null>();
  for (const def of allStatuses()) primers.set(def.id, deriveStatusLook(def).primer);
  for (const id of ['st.sundered', 'st.ignited', 'st.chilled', 'st.marked', 'st.shocked']) {
    if (primers.has(id)) assert.ok(primers.get(id), id + ' should present as a primer');
  }
});

test('zone looks exist for any preset and school, known or not', () => {
  for (const preset of ['fire', 'frost', 'quake', 'void', undefined, 'zz-unknown']) {
    const z = zoneLook(preset, 'shadow', false);
    assert.ok(Number.isFinite(z.color) && Number.isFinite(z.rim) && Number.isFinite(z.pattern));
  }
});
