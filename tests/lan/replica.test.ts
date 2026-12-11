import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLanSession, createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { Writer, wireLayout, stringify, parse } from '../../src/net/replicate';
import { NetSession } from '../../src/net/netSession';
import { PROTOCOL } from '../../src/net/protocol';
import { readMessage, validatedIntent } from '../../src/net/validate';
import { SEAT_DEFAULTS } from '../../src/core/party';
import { PARTY_SEATS, replicatedKeys } from '../../src/core/types';
import {seatBuild, summaryFromProfile } from '../../src/meta/summary';
import { contentHash } from '../../src/net/contentHash';
// Optional properties explicitly set to undefined and absent JSON keys read identically.
// Resolved ability definitions are immutable; check each received definition once.
const defs = new WeakMap<object, object>();
function equal(a: unknown, b: unknown, field = ''): void {
  if (a === b || (typeof a === 'number' && a === 0 && b === 0)) return;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    if (field === 'def' && defs.get(a) === b) return;
    const x = a as Record<string, unknown>,
      y = b as Record<string, unknown>;
    for (const k of Object.keys(x)) equal(x[k], y[k], k);
    for (const k of Object.keys(y)) if (!(k in x)) assert.equal(y[k], undefined, k);
    if (field === 'def') defs.set(a, b);
    return;
  }
  assert.equal(a, b, field);
}
for (const dungeonId of ['dg.emberfall', 'dg.reliquary', 'dg.moonwake', 'dg.steppe', 'dg.tallowgate', 'dg.crags'])
  for (const n of [1, 5])
    test(`${n} humans: delta fidelity, ordered events, recovery and traffic: ${dungeonId}`, () => {
      const s = createLanSession(
        { role: 'dps', partyMode: 'party', depth: 1, autoplay: true, seed: 422, dungeonId },
        PARTY_SEATS.slice(0, n).map((seat) => ({
          seat,
          classKey: SEAT_DEFAULTS[seat],
          summary: summaryFromProfile(newProfile(), SEAT_DEFAULTS[seat]),
        })),
      );
      const net = new NetSession(s.options, s.playerId, wireLayout(s.world.layout));
      const writer = new Writer();
      let bytes = 0;
      const seen = new Set<number>();
      while (!s.run.result && s.world.tick < 60000) {
        const events = [...s.step(), ...s.step()];
        const raw = stringify(writer.snap(s, events, s.world.tick === 1500));
        bytes += Buffer.byteLength(raw);
        const snap = parse(raw);
        net.apply(snap);
        assert.equal(net.world.tick, s.world.tick);
        assert.equal(net.world.entities.length, s.world.entities.length);
        for (const e of s.world.entities) {
          seen.add(e.id);
          const r = net.world.getEntity(e.id)!;
          for (const k of replicatedKeys) equal(r[k], e[k], k);
        }
        equal(net.run, s.run);
        equal(net.world.zones, s.world.zones);
        equal(net.world.projectiles, s.world.projectiles);
        equal(net.drain(), events);
        for (const ev of events)
          if (ev.type === 'damage' || ev.type === 'abilityStart')
            assert.ok(seen.has('targetId' in ev ? ev.targetId : ev.id));
      }
      assert.ok(s.run.result?.success);
      console.log(`${n} humans ${dungeonId}: ${Math.round(bytes / s.world.time)} bytes/client/s`);
      assert.ok(bytes / s.world.time <= 200000);
    });
test('closed message schemas and contextual input limits', () => {
  const s = createSession({ role: 'dps', partyMode: 'party', dungeonId: 'dg.emberfall', depth: 1 }, newProfile());
  const p = s.player;
  const summary = summaryFromProfile(newProfile(), 'tank');
  const specimens: Record<string, unknown>[] = [
    { type: 'hello', protocol: PROTOCOL, catalogHash: 'b', contentHash: 'a', name: 'One', code: 'ABCDEF' },
    { type: 'sit', seat: 'tank', classKey: 'tank', ...seatBuild(newProfile(),'tank') },
    { type: 'swap', seat: 'tank', classKey: 'tank', ...seatBuild(newProfile(),'tank') },
    { type: 'answer', accept: true, classKey: 'tank', ...seatBuild(newProfile(),'tank') },
    { type: 'aiPicks',specs:{}, picks: { dps: 'rogue' }, prefill: true },
    { type: 'aiClass',spec:0, seat: 'dps2', classKey: 'mage' },
    { type: 'moveWaiting', id: 2 },
    { type: 'ready', ready: true },
    { type: 'settings', depth: 1, dungeonId: 'dg.emberfall' },
    { type: 'input', seq: 1, intent: p.intent },
    { type: 'leader', id: 1 },
    { type: 'idle', seq: 1 },
    ...['stand', 'start', 'leave', 'ack', 'abandon', 'assist', 'autoplay', 'bots'].map((type) => ({ type })),
  ];
  let seed = 43;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (const good of specimens) {
    assert.ok(readMessage(good, 'tank'));
    const keys = Object.keys(good).filter((k) => k !== 'type');
    for (let i = 0; i < 10000; i++) {
      const k = keys[Math.floor(rand() * keys.length)] ?? 'unexpected';
      let bad: unknown = [NaN, Infinity, [], {}, false, null][Math.floor(rand() * 6)];
      if (k === 'picks'||k==='specs') bad = { bad: 1 };
      if (k === 'prefill') bad = 1;
      if (k === 'ready' || k === 'accept') bad = [];
      if (k === 'intent') bad = { ...p.intent, aimYaw: bad === false ? NaN : bad };
      if (k === 'bag' && Array.isArray(bad)) bad = [null];
      if (k === 'summary') bad = { ...summary, level: bad };
      assert.equal(readMessage({ ...good, [k]: bad }, 'tank'), null);
    }
  }
  assert.equal(readMessage(JSON.parse('{"type":"start","__proto__":{}}')), null);
  assert.equal(validatedIntent({ ...p.intent, use: ['other-kit'] }, p, s.world), null);
  assert.equal(validatedIntent({ ...p.intent, aimYaw: NaN }, p, s.world), null);
  const valid = validatedIntent(
    { ...p.intent, move: { x: 4, z: 3 }, aimPoint: { x: 1e4, z: 0 }, targetId: 99999 },
    p,
    s.world,
  )!;
  assert.ok(Math.hypot(valid.move.x, valid.move.z) <= 1);
  assert.equal(valid.targetId, null);
  assert.equal(valid.aimPoint, null);
  assert.match(contentHash(), /^[a-f0-9]+$/);
});
test('remote actors use delayed samples, own seat uses latest, and essential events survive tab stalls in order', () => {
  const s = createSession({ role: 'tank', partyMode: 'party', dungeonId: 'dg.emberfall', depth: 1 }, newProfile());
  const net = new NetSession(s.options, s.playerId, wireLayout(s.world.layout));
  const w = new Writer();
  const other = s.world.party(true)[1];
  const start = other.pos.x;
  const phases: import('../../src/core/types').SimEvent[] = [
    { type: 'bossPhase', id: other.id, phase: 2, of: 3, defId: 'two' },
    { type: 'wipe' },
    { type: 'bossPhase', id: other.id, phase: 3, of: 3, defId: 'three' },
  ];
  for (let i = 0; i < 5; i++) {
    other.pos.x = start + i;
    s.player.pos.x = i;
    const snap = w.snap(s, i === 0 ? phases : []);
    snap.tick = i === 4 ? 200 : i;
    net.apply(parse(stringify(snap)), (i * 1000) / 30);
  }
  assert.equal(net.world.renderPosition(other.id, 3500 / 30)?.x, start + 1.5);
  assert.equal(net.world.renderPosition(s.playerId, 3500 / 30)?.x, 4);
  assert.deepEqual(net.drain(), phases);
});
test('an actor born and removed between snapshots is known when its events arrive', () => {
  const s = createSession({ role: 'tank', partyMode: 'party', depth: 1, dungeonId: 'dg.emberfall' }, newProfile());
  const sub = new Writer(),
    net = new NetSession(s.options, s.playerId, wireLayout(s.world.layout));
  net.apply(parse(stringify(sub.snap(s, []))));
  const id = s.world.spawnEnemy(s.world.hostiles()[0].defId, s.player.pos).id;
  s.world.despawn(id);
  net.apply(parse(stringify(sub.snap(s, s.world.drainEvents()))));
  assert.ok(net.world.getEntity(id));
  assert.ok(!net.world.entities.some((e) => e.id === id));
  assert.ok(net.drain().some((ev) => ev.type === 'spawn' && ev.id === id));
});
test('fingerprints distinguish rules and shipped copy from presentation tuning', async () => {
  const { rulesFingerprint, catalogFingerprint } = await import('../../src/net/contentHash');
  const { TUNING } = await import('../../src/core/tuning');
  const { COMPANION_NAMES } = await import('../../src/data');
  const original = rulesFingerprint();
  for (const [obj, key, value] of [
    [TUNING.run, 'partyHpMult', 99],
    [SEAT_DEFAULTS, 'dps3', 'mage'],
    [COMPANION_NAMES, 'mage', 'Changed'],
  ] as const) {
    const before = Reflect.get(obj, key);
    try {
      Reflect.set(obj, key, value);
      assert.notEqual(rulesFingerprint(), original);
    } finally {
      Reflect.set(obj, key, before);
    }
  }
  const before = TUNING.feel.hitStopScale;
  try {
    TUNING.feel.hitStopScale = 0.123;
    assert.equal(rulesFingerprint(), original);
  } finally {
    TUNING.feel.hitStopScale = before;
  }
  assert.notEqual(rulesFingerprint(99), original);
  assert.notEqual(catalogFingerprint({ changed: true }), catalogFingerprint());
});
test('takeover and cover replicate driver and name with no change of seat or build', () => {
  const s = createSession({ role: 'tank', partyMode: 'party', depth: 1, dungeonId: 'dg.moonwake' }, newProfile());
  const w = new Writer(),
    net = new NetSession(s.options, s.playerId, wireLayout(s.world.layout));
  const e = s.world.party(true).find((e) => e.partySeat === 'dps3')!;
  for (const [kind, name] of [
    ['companion', 'Tamsk'],
    ['player', 'Alex'],
    ['companion', 'Tamsk'],
  ] as const) {
    e.kind = kind;
    e.name = name;
    net.apply(parse(stringify(w.snap(s, []))));
    const r = net.world.getEntity(e.id)!;
    for (const k of replicatedKeys) equal(r[k], e[k], k);
  }
});

test('a retired trap carries its outcome across the wire even without a final zone row', () => {
  const s = createSession({ role: 'dps', classKey: 'snarewright', partyMode: 'solo', depth: 1, dungeonId: 'dg.emberfall' }, newProfile());
  const net = new NetSession(s.options, s.playerId, wireLayout(s.world.layout));
  const w = new Writer();
  for (const trigger of [true, false]) {
    const pos = trigger ? s.world.hostiles()[0].pos : s.player.pos;
    const z = s.world.spawnZone({ ownerId: s.playerId, team: 'party', pos, def: {
      type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 1 }, duration: .05, trap: true, visual: 'snare_cask', onTick: [],
    } });
    net.apply(parse(stringify(w.snap(s, s.world.drainEvents()))));
    assert.ok(net.world.zones.some(v => v.id === z.id && !v.triggered));
    net.drain();
    for (let i = 0; i < 8; i++) s.world.step(1 / 60);
    const authoritative = s.world.drainEvents();
    const snap = parse(stringify(w.snap(s, authoritative)));
    assert.ok(snap.zones.remove.includes(z.id));
    net.apply(snap);
    assert.ok(!net.world.zones.some(v => v.id === z.id));
    const ends = net.drain().filter(e => e.type === 'zoneEnd' && e.id === z.id);
    assert.equal(ends.length, 1);
    assert.deepEqual(ends, parse(stringify(authoritative.filter(e => e.type === 'zoneEnd' && e.id === z.id))));
    assert.ok(ends[0].type === 'zoneEnd');
    assert.equal(ends[0].triggered, trigger ? true : undefined);
  }
});

test('atomic seat updates sanitize, deduplicate and bound a full bag',()=>{
  const p=newProfile(), summary=summaryFromProfile(p,'tank'), item={...p.roles.mage.gear.weapon!,uid:'shared',name:'forged'};
  for (const request of [{type:'sit',seat:'tank'},{type:'swap',seat:'tank'},{type:'answer',accept:true}]) {
    const read=(bag:unknown)=>readMessage({...request,classKey:'tank',...seatBuild(p,'tank'),summary,bag},'tank');
    assert.equal(read(undefined),null);assert.equal(read([{}]),null);
    const bag=Array.from({length:60},(_,i)=>({...item,uid:String(i)}));
    assert.ok(read(bag));assert.equal(read([...bag,item]),null);
    const accepted=read([item,item,p.roles.tank.gear.weapon]);
    assert.ok(accepted && 'bag' in accepted);assert.equal(accepted.bag.length,1);
    assert.notEqual(accepted.bag[0].name,item.name);
  }
});

test('in-place kit replacement sends current clocks even when the replacement matches the opening frame',()=>{
  const s=createSession({role:'tank',partyMode:'party',depth:1,dungeonId:'dg.emberfall'},newProfile());
  const writer=new Writer(), net=new NetSession(s.options,s.playerId,wireLayout(s.world.layout));
  const sync=()=>net.apply(parse(stringify(writer.snap(s,[]))));
  const slot=s.player.abilities[0], initial=slot.cooldownLeft;
  sync();slot.cooldownLeft=initial+1;sync();assert.equal(net.player.abilities[0].cooldownLeft,initial+1);
  slot.def={...slot.def};slot.cooldownLeft=initial;sync();assert.equal(net.player.abilities[0].cooldownLeft,initial);
});
