import assert from 'node:assert/strict';
import test from 'node:test';
import { Group } from 'three';
import { installContent } from '../../src/content';
import type { SimEvent } from '../../src/core/types';
import { defaultSettings } from '../../src/meta/profile';
import { makeFx } from '../../src/objects/catalog';
import { impactClip } from '../../src/objects/render';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { World } from '../../src/sim/world';
import type { AxisClip } from '../../src/timeline/axis';
import type { FxDeps } from '../../src/view/fx';
import { LookCache } from '../../src/view/looks';
import { AxisEffects } from '../../src/view/vfx/axisEffects';
import type { ReferenceCasts } from '../../src/view/vfx/referenceCasts';

test('a confirmed hit resolves only its selected event clip and plays its nested source once', () => {
  installContent();
  const w = new World(makeTestLayout(30, 30), 242);
  const actor = w.spawnPartyMember(makeTestMemberSpec('dps'), {x:10,z:10});
  const calls: SimEvent[] = [];
  const source = { handle: (e: SimEvent) => calls.push(e) } as unknown as ReferenceCasts;
  const deps = {
    parent: new Group(), time: {value:0}, settings: defaultSettings,
    actors: {get: () => undefined}, looks: new LookCache(),
  } as unknown as FxDeps;
  const layer = new AxisEffects(deps, source, () => 0);
  const hit: AxisClip = {...impactClip('compound'), key:'contact', trigger:'hit', event:'strike'};
  const clips: AxisClip[] = [
    {...hit, kind:'motion', asset:'motion'},
    {...hit, trigger:'pulse', asset:'pulse'},
    {...hit, event:'later', asset:'other-event'},
    {...hit, key:'other-contact', asset:'other-clip'},
    hit,
  ];
  const effect = makeFx('compound', 'extended/rend');
  const resolved: string[] = [];
  try {
    layer.handle({
      type:'damage', srcId:actor.id, targetId:actor.id, abilityId:'dps.cut1', castId:502,
      amount:1, absorbed:0, crit:false, killed:false, school:'physical', feel:'small',
      timelineKey:'strike', pos:{x:12,z:13},
    }, w, 0, 'contact', clips, asset => {
      resolved.push(asset);
      return asset === effect.id ? effect : undefined;
    });
    assert.deepEqual(resolved, ['compound','extended/rend']);
    layer.update(1/60, w, actor.id);
    layer.update(1/60, w, actor.id);
    assert.equal(calls.length, 1);
    const [event] = calls;
    assert.ok(event.type === 'abilityRelease');
    assert.equal(event.castId, 502);
    assert.deepEqual(event.aimPoint, {x:12,z:13});
  } finally {
    layer.dispose();
  }
});
