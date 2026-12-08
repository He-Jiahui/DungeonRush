import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { KITS, registerClassContent } from '../../src/data';
import { playerSignature } from '../../src/view/signatureLayer';
import { signatureGeometry, emblemPaths } from '../../src/view/signatureAtlas';
import { SIG_FORMS } from '../../src/data/sigForms';
import { hostileMark, VERBS, clarityOf } from '../../src/view/cues';
import { VERB_PATH } from '../../src/data/verbGlyphs';
import index from '../../src/data/signatureIndex.json';
registerClassContent();
test('the actual release lookup covers all 426, and every spec mark has a physical path', () => {
  for (const k of KITS) for (const a of k.abilities) assert.ok(playerSignature(a.id), a.id);
  for (const [emblem] of Object.values(index.SPECSIG)) assert.ok(emblemPaths(emblem).length, emblem);
});
test('35 real forms × 12 class pens survive silhouette geometry generation without identical meshes', () => {
  const seen = new Set<string>();
  for (const k of KITS) {
    const base = playerSignature(k.abilities[0].id)!;
    for (const form of SIG_FORMS) {
      const g = signatureGeometry({ ...base, form, carrier: null, variant: 1 }, false),
        v = g.getAttribute('position') as THREE.BufferAttribute;
      assert.ok(v.count > 7 && v.array.every(Number.isFinite));
      const key = createHash('sha256')
        .update(Buffer.from(v.array.buffer as ArrayBuffer))
        .digest('hex');
      assert.ok(!seen.has(key), `${k.def.key} ${form}`);
      seen.add(key);
      g.dispose();
    }
  }
  assert.equal(seen.size, 420);
});
test('hostile marks preserve the distinct actions and secondary instruction on compound encounters', () => {
  assert.equal(new Set(Object.values(VERB_PATH)).size, 13);
  for (const [id, verb, sev] of [
    ['boss.vharn.burden', 'stack', 3],
    ['boss.vharn.kindle', 'spread', 2],
    ['boss.bellwarden.knell', 'interrupt', 3],
    ['boss.vharn.turn', 'swap', 2],
    ['e.crusher.quake', 'gap', 2],
    ['affix.groundswell', 'jump', 2],
  ] as const) {
    const m = hostileMark(id, undefined, null);
    assert.equal(m.verb, verb);
    assert.equal(m.severity, sev);
  }
  assert.equal(hostileMark('boss.bellwarden.knell', undefined, null).also, 'hide');
  assert.ok(VERBS.includes('soak'));
  assert.equal(clarityOf(2, 0.8, false), 0);
  assert.equal(clarityOf(2, 0.3, false), 1);
});

test('detonation feedback checks the actual nested carrier and primer', async () => {
  const { detonates, passiveBrace } = await import('../../src/view/cues');
  const { getAbility } = await import('../../src/core/registry');
  const a = getAbility('mage.cinderfall');
  assert.equal(detonates(a, ['ignite']), false);
  assert.equal(detonates(a, ['chill']), true);
  for (const s of ['st.boss.ysolde.deepcold', 'st.boss.vharn.searing', 'st.boss.eclipsed.umbral'])
    assert.ok(passiveBrace(s));
});
test('successive danger bands are ranked by their arm time; spent hatch lasts 600 ms', async () => {
  const { WaveOrder } = await import('../../src/view/waveOrder');
  const w = new WaveOrder();
  const z = (id: number, delayLeft: number) =>
    ({
      id,
      abilityId: 'boss.vharn.turn',
      ownerId: 4,
      team: 'hostile',
      shape: { kind: 'line', pos: { x: id, z: 0 }, yaw: 0, length: 10, width: 2 },
      delayLeft,
    }) as import('../../src/core/types').Zone;
  assert.deepEqual([...w.update(0, [z(1, 0.5), z(2, 0.7)]).order.values()], [1, 2]);
  assert.deepEqual([...w.update(0.4, [z(1, 0.1), z(2, 0.3)]).order.values()], [1, 2]);
  let r = w.update(0.51, [z(2, 0.19)]);
  assert.equal(r.order.get(2), 1);
  assert.equal(r.spent[0].shape.pos.x, 1);
  assert.equal(w.update(1.12, []).spent.length, 0);
});
