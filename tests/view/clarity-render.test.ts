import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import * as THREE from 'three';
import { KITS, registerClassContent } from '../../src/data';
import { playerSignature } from '../../src/view/signatureLayer';
import { signatureGeometry, emblemPaths } from '../../src/view/signatureAtlas';
import { SKIN } from '../../src/view/signatureSurfaces';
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
      // Disabling pen marks and motes must leave an actual, non-degenerate FX surface in Essential.
      const skin = g.getAttribute('fxSkin'), idx = g.getIndex()!.array;
      const at = (i: number) => new THREE.Vector3().fromBufferAttribute(v, i);
      let body = false;
      for (let j = 0; j < idx.length && !body; j += 3) {
        const k = idx[j], kind = skin.getZ(k);
        if (kind === SKIN.pen || kind === SKIN.mote) continue;
        const a = at(k);
        body = at(idx[j + 1]).sub(a).cross(at(idx[j + 2]).sub(a)).lengthSq() > 1e-10;
      }
      assert.ok(body, `${k.def.key} ${form} has no surface without outline or particles`);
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

test('fixed pips survive joining between Toll waves, and selected scripted detonators report only payable casts', async () => {
  const { getAbility } = await import('../../src/core/registry');
  const { detonationReady, detonates } = await import('../../src/view/cues');
  const { WaveOrder } = await import('../../src/view/waveOrder');
  const wave = {
    id: 2,
    ownerId: 4,
    abilityId: 'boss.bellwarden.toll',
    team: 'hostile',
    shape: { kind: 'ring', inner: 3, outer: 6, pos: { x: 0, z: 0 }, yaw: 0 },
    delayLeft: 1.4,
    def: { presentationWave: 2 },
  } as import('../../src/core/types').Zone;
  const fixed = new WaveOrder().update(19, [wave]);
  assert.equal(fixed.order.get(2), 2);
  assert.equal(fixed.waiting.has(2), false);
  for (const id of ['dps.kc.recall', 'dps.kc.closing']) {
    assert.ok(detonates(getAbility(id), ['mark']));
    assert.ok(!detonates(getAbility(id), ['ignite']));
  }
  const { createWorld } = await import('../../src/sim');
  const { makeTestLayout, makeTestMemberSpec, registerTestDummy } = await import('../../src/sim/testing');
  const w = createWorld({ layout: makeTestLayout(20, 20), seed: 7 });
  const p = w.spawnPartyMember(makeTestMemberSpec('dps'), { x: 4, z: 4 }),
    t = w.spawnEnemy(registerTestDummy(), { x: 6, z: 4 });
  p.resource = 0;
  const a = { def: getAbility('mage.cinderfall'), charges: 1, cooldownLeft: 4, lockout: 0 };
  assert.equal(detonationReady(p, a, t, ['chill'], w), false);
  p.resource = a.def.cost!;
  assert.ok(detonationReady(p, a, t, ['chill'], w));
});

test('removing a warned band early leaves no spent mark; an impact between snapshots still draws it',async()=>{
  const {WaveOrder}=await import('../../src/view/waveOrder');
  const waves=new WaveOrder();
  const shape={kind:'ring',yaw:0,pos:{x:8,z:8},inner:3,outer:6} as const;
  const zone={id:1,ownerId:4,team:'hostile',abilityId:'boss.bellwarden.toll',shape,delayLeft:.05,
    def:{fieldCue:'wave',presentationWave:2}} as import('../../src/core/types').Zone;
  waves.update(3,[zone]);
  assert.deepEqual(waves.update(3.04,[]).spent,[]);
  waves.settled(shape,4);
  assert.deepEqual(waves.update(4.1,[]).spent.map(m=>m.shape),[shape]);
  assert.equal(waves.update(4.61,[]).spent.length,0);
});

test('equipped slots expose each real chain finisher only during its own window', async () => {
  const {getAbility} = await import('../../src/core/registry');
  const {slotAction,anySlotAction,detonationReady} = await import('../../src/view/cues');
  const {createWorld} = await import('../../src/sim');
  const {makeTestLayout,makeTestMemberSpec,registerTestDummy} = await import('../../src/sim/testing');
  const w = createWorld({layout:makeTestLayout(20,20),seed:5});
  const p = w.spawnPartyMember(makeTestMemberSpec('dps'), {x:4,z:4});
  const t = w.spawnEnemy(registerTestDummy(),{x:6,z:4});
  const state = (id:string) => ({def:getAbility(id),charges:1,cooldownLeft:0,lockout:0});
  for (const ids of [['heal.dart1','heal.dart2','heal.lance'],['priest.psalm1','priest.psalm2','priest.psalm3']]) {
    p.abilities = [...ids,'mage.cinderfall'].map(state); p.loadout = {basic:ids[0]}; p.resource=100;
    for (const [step,time,expected] of [[null,0,false],[ids[1],1,false],[ids[2],1,true],[ids[2],0,false]] as const) {
      p.comboNext=step; p.comboTimer=time;
      const available = (a: ReturnType<typeof state>)=>detonationReady(p,a,t,['chill'],w);
      assert.equal(available(slotAction(p,'basic')!),expected,ids[0]);
      assert.equal(anySlotAction(p,available),expected,ids[0]);
    }
  }
  const a=state('gale.th.overcharge');
  const zone = (id:string,ownerId:number,visual:string)=>({id:1,ownerId,abilityId:id,def:{visual},shape:{kind:'circle',radius:4,pos:{...t.pos}}}) as import('../../src/core/types').Zone;
  w.zones.push(zone('gale.gw.ult',p.id,'storm_post'),zone('gale.ult',t.id,'storm_crown'));
  assert.equal(detonationReady(p,a,t,['shock'],w),false);
  w.zones.push(zone('gale.ult',p.id,'storm_crown'));
  assert.equal(detonationReady(p,a,t,['shock'],w),true);
  assert.equal(detonationReady(p,a,t,['mark'],w),false);
});

test('distant Toll cues change the active station silhouette, even without HUD notes', async () => {
  const {beatMarkers} = await import('../../src/view/beatMarkers');
  const {Disposer} = await import('../../src/view/util');
  const d=new Disposer(), root=new THREE.Group(), render=beatMarkers(root,d,()=>0);
  const actors=[[28,13],[37,19],[46,13],[55,19]].map(([x,z])=>({x,z,kind:'station',done:false}));
  const sample=(cue:number)=>{
    const tiles:number[]=[];
    render({beat:{actors,cue}} as unknown as Parameters<typeof render>[0],{x:28,z:13},
      {add:(_x:number,_y:number,_z:number,_scale:number,tile:number)=>tiles.push(tile)} as unknown as Parameters<typeof render>[2],
      {overlap:()=>0,attention:{state:'calm'}} as unknown as Parameters<typeof render>[3]);
    return tiles.slice(2);
  };
  assert.deepEqual(sample(2),[41,7]); assert.deepEqual(sample(3),[7,41]); d.dispose();
});
