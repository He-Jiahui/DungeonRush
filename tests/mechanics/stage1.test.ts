import test from 'node:test';
import assert from 'node:assert/strict';
import index from '../../design/PATTERNS-INDEX.json';
import { installContent } from '../../src/content';
import { pattern, patterns, glyphTokens, bandOf, slipTuning, tellOf } from '../../src/mechanics/library';
import { glyphPath } from '../../src/ui/glyphs/mech';
import { allAbilities, getAbility, getEnemy } from '../../src/core/registry';
import { makeRng } from '../../src/core/math';
import { curve, delay, SlipLedger, type Slip } from '../../src/ai/slips';
import { getSlate, estimateHit } from '../../src/ai/slate';
import { mergeGate } from '../../src/ai/waymaking';
import { arenaWorld, spawnDummy, run, spawnCompanion } from '../ai/harness';
import { createCompanionBrain } from '../../src/ai/party';
import type { RunState } from '../../src/core/types';
import { conflict } from '../../src/mechanics/conflicts';
import { planPack } from '../../src/mechanics/packs';
import { signStrip } from '../../src/mechanics/signs';
import { observeFolio, commitFolio, readFolio } from '../../src/meta/folio';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
installContent();
test('library: contiguous permanent IDs, all 69 glyphs and corrected native answers', () => {
  assert.deepEqual(
    [...patterns.keys()],
    Array.from({ length: 122 }, (_, i) => 'MP-' + String(i + 1).padStart(3, '0')),
  );
  assert.equal(glyphTokens.length, 69);
  for (const id of glyphTokens) assert.match(glyphPath(id), /^M/);
  for (const r of index.patterns) {
    assert.ok(r.answers.length && r.tells.length && r.signs.length);
    for (const id of [...r.signs, ...r.answers.map((v) => 'mech.answer.' + v), ...r.tells.map((v) => 'mech.tell.' + v)])
      assert.ok(glyphTokens.includes(id));
  }
  assert.equal(getAbility('e.crusher.quake').pattern, 'MP-011');
  assert.equal(getAbility('e.thrall.cleave').pattern, 'MP-102');
  assert.equal(getAbility('e.husk.drag').pattern, undefined);
});
test('leads: channels preserve the held window and every depth leaves time to cover', () => {
  for (const id of ['e.chanter.dirge', 'e.cantor.reproach']) assert.ok(tellOf(getAbility(id), 1)!.heldWindow >= 1.6);
  for (let d = 1; d <= 30; d++) assert.ok(0.45 - delay('SD-D1', d) >= 0.14999);
  assert.equal(bandOf(10), 4);
});
test('slip-curve: empirical rates against the authored line at all six checkpoints', () => {
  for (const d of [1, 3, 6, 10, 15, 30])
    for (const [id, r] of Object.entries(slipTuning.rates)) {
      const l = new SlipLedger(242, d);
      let count = 0;
      for (let i = 0; i < 10000; i++)
        if (l.decide(1, String(i), id as Slip, i * 9, 950, false, false) === 'taken') count++;
      assert.ok(Math.abs(count / 10000 - curve(r, d)) <= 0.015, `${d} ${id}: ${count}`);
    }
});
test('fatal-guard: Knell, lethal and party-fail bypass the random stream, including a prior slip becoming lethal', () => {
  for (let depth = 1; depth <= 20; depth++)
    for (let seed = 0; seed < 2000; seed++) {
      const l = new SlipLedger(seed, depth);
      l.decide(1, 'event', 'SL-D1', 0, 950, false, false);
      assert.equal(l.decide(1, 'event', 'SL-D1', 0.2, 950, true, false), 'fatal');
      assert.equal(l.entries.at(-1)?.roll, null);
    }
  assert.deepEqual(
    [...patterns.values()].filter((p) => p.partyFail).map((p) => p.id),
    ['MP-060', 'MP-061', 'MP-068'],
  );
});
test('slip-budget: ground slips have a member cooldown, per-tell cap and damage cap', () => {
  const l = new SlipLedger(10, 6);
  l.rng.next = () => 0;
  assert.equal(l.decide(1, 'a', 'SL-D1', 0, 950, false, false, true), 'taken');
  assert.equal(l.decide(2, 'a', 'SL-D1', 0, 950, false, false, true), 'budget');
  assert.equal(l.decide(1, 'b', 'SL-D1', 7, 950, false, false, true), 'budget');
  l.charge(1, 5, 340);
  assert.equal(l.decide(1, 'c', 'SL-D1', 10, 950, false, false, true), 'budget');
  assert.equal(l.decide(1, 'd', 'SL-D1', 36, 950, false, false, true), 'taken');
});
test('determinism / no-depth-no-slip: Slate and previews leave world RNG, shields, HP and events untouched', () => {
  const a = arenaWorld(42),
    b = arenaWorld(42);
  const m = spawnDummy(a, { x: 16, z: 16 }, 950),
    src = a.spawnEnemy('mob.ember.thrall', { x: 17, z: 16 });
  spawnDummy(b, { x: 16, z: 16 }, 950);
  b.spawnEnemy(src.defId, { x: 17, z: 16 });
  a.addShield(m, 40, 5);
  a.drainEvents();
  const preview = estimateHit(a, src, getAbility('mech.077'), m);
  assert.ok(preview > 0);
  assert.equal(m.shield, 40);
  assert.equal(m.hp, 950);
  assert.deepEqual(a.drainEvents(), []);
  getSlate(a, 6).slips.decide(1, 'x', 'SL-H5', 0, 950, false, false);
  assert.equal(a.rng.next(), b.rng.next());
  assert.equal(delay('SD-R1'), 0.12);
  const l = new SlipLedger(242, undefined);
  for (let i = 0; i < 100; i++) assert.equal(l.decide(1, String(i), 'SL-H4', i, 950, false, false), 'passed');
});
test('merge-gates: each single refusal retains its cause', () => {
  const reasons = [
    'lead',
    'kind',
    'bodies',
    'pressure',
    'mostly-won',
    'load',
    'party',
    'count',
    'conflict',
    'humans',
    'ground',
  ];
  for (let i = 0; i < 11; i++) assert.equal(mergeGate(reasons.map((_, n) => n !== i)), reasons[i]);
  assert.equal(mergeGate(reasons.map(() => true)), null);
});
test('waymaking-pull / leash: real tank Points for the full window then pulls; Follow me does neither', () => {
  for (const follow of [true, false]) {
    const w = arenaWorld(92, 60, 36),
      human = spawnDummy(w, { x: 8, z: 16 });
    human.kind = 'player';
    human.role = 'healer';
    const tank = spawnCompanion(w, 'tank', { x: 10, z: 16 }),
      enemy = w.spawnEnemy('mob.tide.husk', { x: 24, z: 16 }, { packId: 7 });
    enemy.brain = null;
    const rr = {
      objectivePos: enemy.pos,
      phase: 'active',
      rooms: [{ kind: 'pack' }],
      roomIndex: 0,
      options: { partyMode: 'party' },
      forces: 0,
      forcesRequired: 5,
      timeLimit: 500,
      elapsed: 10,
    } as RunState;
    tank.brain = createCompanionBrain('tank', { depth: 1, lead: follow ? 'follow' : 'auto', getRun: () => rr });
    let point = -1,
      pull = -1;
    w.onEvent((ev) => {
      if (ev.type === 'abilityStart' && ev.abilityId === 'ai.point' && point < 0) point = w.time;
      if (ev.type === 'aggro' && ev.id === enemy.id && pull < 0) pull = w.time;
    });
    run(w, 8);
    if (follow) {
      assert.equal(point, -1);
      assert.equal(pull, -1);
    } else {
      assert.ok(point >= 0);
      assert.ok(pull >= point + 0.79, `point ${point}, pull ${pull}`);
    }
  }
});
test('density / recipes: neutral ordinary totals survive rounding; first-meet, room and duplicate control conflicts', () => {
  const base = ['mob.ember.thrall', 'mob.ember.acolyte', 'mob.ember.thrall', 'mob.ember.acolyte'];
  for (let seed = 0; seed < 500; seed++) {
    const pack = planPack(
      base,
      {
        depth: 1,
        small: false,
        solo: false,
        phase: 'Approach',
        recipe: 1,
        eliteId: 'mob.ember.crusher',
        greatLeft: 0,
        met: new Set(),
      },
      makeRng(seed),
    );
    assert.equal(pack.length, 5);
    for (const k of ['maxHp', 'power'] as const) {
      assert.equal(
        pack.reduce((a, b) => a + getEnemy(b.id).stats[k] * (b.opts.hpMult ?? 1), 0),
        base.reduce((a, id) => a + getEnemy(id).stats[k], 0),
      );
    }
    assert.equal(
      pack.reduce((a, b) => a + (b.opts.forces ?? getEnemy(b.id).forces), 0),
      base.reduce((a, id) => a + getEnemy(id).forces, 0),
    );
  }
  const row = (id: string, body: number) => ({ row: pattern(id)!, body });
  assert.equal(conflict([row('MP-096', 1), row('MP-096', 2)], 1), 'C1');
  assert.equal(conflict([row('MP-018', 1), row('MP-029', 2)], 2), 'C3');
  assert.equal(conflict([row('MP-001', 1), row('MP-096', 2)], 2, { met: new Set() }), 'C10');
});
test('control-rules: real marked net roots, can be cleansed, and grace prevents an immediate second control', () => {
  const w = arenaWorld(),
    m = spawnDummy(w, { x: 15, z: 16 }),
    h = w.spawnEnemy('mob.ember.thrall', { x: 15, z: 20 }, { abilities: ['mech.096', 'mech.097'] });
  h.brain = null;
  assert.ok(w.tryUseAbility(h, 'mech.096', { point: m.pos }));
  run(w, 1.15);
  assert.ok(m.rooted);
  w.removeStatus(m, 'st.mech.net');
  assert.ok(w.hasStatus(m, 'st.cc_grace'));
  run(w, 0.6);
  assert.ok(w.tryUseAbility(h, 'mech.097', { targetId: m.id }));
  run(w, 2);
  assert.equal(m.silenced, false);
});
test('overlays / lan-signs: a Great is a slowable elite with replicated rank and moves; the strip reads those facts', () => {
  const w = arenaWorld(),
    m = spawnDummy(w, { x: 15, z: 16 }),
    h = w.spawnEnemy(
      'mob.ember.crusher',
      { x: 18, z: 16 },
      {
        hpMult: 2.5,
        dmgMult: 1.15,
        forces: 14,
        tags: ['rank.great', 'kit.anvilhand', 'pattern.MP-078'],
        abilities: ['mech.078'],
      },
    );
  assert.equal(h.tier, 'elite');
  assert.equal(h.stats.maxHp, 2250);
  assert.equal(h.forces, 14);
  assert.ok(h.knockbackImmune);
  assert.equal(w.applyStatus(h, 'st.mech.net', { srcId: m.id }), null);
  assert.ok(w.applyStatus(h, 'st.mech.web', { srcId: m.id }));
  const expected = signStrip(h, 'dps', 3, 'target', true);
  assert.ok(expected.includes('mech.sign.maul'));
  assert.deepEqual(signStrip({ ...h, custom: {} } as typeof h, 'dps', 3, 'target', true), expected);
});
test('folio-discovery / folio-autoplay: only a visible cast and credited interrupt mark a personal save', () => {
  for (const autoplay of [false, true]) {
    const p = newProfile(),
      s = createSession({ role: 'dps', partyMode: 'solo', dungeonId: 'dg.emberfall', depth: 1, seed: 42, autoplay }, p);
    const e = s.world.spawnEnemy('mob.ember.thrall', s.player.pos, { abilities: ['mech.097'], inCombat: true });
    const id = e.defId + '|MP-097';
    observeFolio(s, [
      {
        type: 'abilityStart',
        id: e.id,
        abilityId: 'mech.097',
        castTime: 1.8,
        telegraph: null,
        interruptible: true,
        yaw: 0,
      },
      { type: 'interrupted', id: e.id, abilityId: 'mech.097', byId: s.playerId },
    ]);
    commitFolio(s, p);
    assert.equal(p.folio!.rows[id], autoplay ? undefined : 2);
    assert.deepEqual(readFolio(p.folio), p.folio);
  }
});

test('fatal-guard / plan-guard: Heavy Peal forecasts actual shielded health loss on every member before release', () => {
  const w = arenaWorld(),
    tank = spawnDummy(w, { x: 15, z: 16 }, 950),
    dps = spawnDummy(w, { x: 23, z: 18 }, 950);
  const e = w.spawnEnemy('mob.ember.crusher', { x: 15, z: 20 }, { inCombat: true, abilities: ['mech.007'] });
  e.brain = null;
  dps.hp = 100;
  w.addShield(tank, 25, 4);
  w.alertPack(e, tank.id);
  assert.ok(w.tryUseAbility(e, 'mech.007', { targetId: tank.id }));
  run(w, 0.25);
  const f = getSlate(w, 1).forecast.filter((x) => x.source === e.id);
  assert.equal(f.length, 2);
  assert.ok(f.find((x) => x.member === dps.id)?.fatal);
  const prediction = f.find((x) => x.member === tank.id)!;
  assert.equal(prediction.avoidable, false);
  const before = tank.hp;
  run(w, 2);
  assert.equal(before - tank.hp, prediction.loss);
});
test('Washing Pool removes a registered Fray and shrinks only for a cleansed bearer', () => {
  const w = arenaWorld(),
    m = spawnDummy(w, { x: 15, z: 16 }),
    e = w.spawnEnemy('mob.ember.crusher', { x: 16, z: 18 }, { abilities: ['mech.067'] });
  e.brain = null;
  w.applyStatus(m, 'st.mech.notch', { srcId: e.id, stacks: 3 });
  assert.ok(w.tryUseAbility(e, 'mech.067', { point: m.pos }));
  run(w, 1.25);
  assert.equal(w.hasStatus(m, 'st.mech.notch'), false);
  const z = w.zones.find((z) => z.abilityId === 'mech.067')!;
  assert.ok(z.shape.radius! < 3);
  const r = z.shape.radius;
  run(w, 0.5);
  assert.equal(z.shape.radius, r);
});

test('a wash pulse spends one radius step per bearer and persists after its caster leaves',()=>{
  const w=arenaWorld(),at={x:16,z:16};
  const member=spawnDummy(w,at), edge=spawnDummy(w,{x:18.8,z:16});
  const mob=w.spawnEnemy('mob.ember.crusher',{x:16,z:20},{abilities:['mech.067']});mob.brain=null;
  for(const m of [member,edge])w.applyStatus(m,'st.mech.notch',{srcId:mob.id});
  w.applyStatus(member,'st.mech.fray',{srcId:mob.id});
  assert.ok(w.tryUseAbility(mob,'mech.067',{point:at}));
  const events=run(w,1.2).events,zone=w.zones.find(z=>z.abilityId==='mech.067')!;
  assert.equal(zone.shape.radius,2.4);
  const cleanses=events.filter(e=>e.type==='cleansed'), pulses=events.filter(e=>e.type==='abilityPulse');
  assert.equal(cleanses.length,2);assert.equal(pulses.length,1);
  for(const e of cleanses)assert.deepEqual([e.targetId,e.zoneId,e.pulseIndex,e.simTick],[member.id,zone.id,1,pulses[0].simTick]);
  assert.ok(w.hasStatus(edge,'st.mech.notch'));
  w.despawn(mob.id);
  w.teleport(edge,at);
  const next=run(w,.5).events.filter(e=>e.type==='cleansed');
  assert.equal(next.length,1);
  assert.deepEqual([next[0].targetId,next[0].srcId,next[0].castId],[edge.id,mob.id,pulses[0].castId]);
  for(let i=0;i<3;i++){
    w.applyStatus(member,'st.mech.fray',{srcId:null});
    run(w,.26);
  }
  assert.ok(!w.zones.includes(zone));
  w.applyStatus(member,'st.mech.fray',{srcId:null});
  assert.ok(!run(w,.6).events.some(e=>e.type==='cleansed'));
});

test('the hunter follows its chosen non-tank around the arena and returns to the threat leader on expiry',()=>{
  const w=arenaWorld(),tank=spawnDummy(w,{x:15,z:16}),prey=spawnDummy(w,{x:20,z:17});
  prey.role='dps';
  const hunter=w.spawnEnemy('mob.ember.thrall',{x:16,z:18},{inCombat:true,abilities:['mech.093']});
  w.addThreat(hunter,tank.id,1000);
  assert.ok(w.tryUseAbility(hunter,'mech.093',{targetId:tank.id}));
  run(w,1.4);
  assert.equal(hunter.targetId,prey.id);
  w.teleport(prey,{x:26,z:18});
  run(w,1.3);
  assert.equal(hunter.targetId,prey.id);
  run(w,7);
  assert.equal(hunter.fixation,null);
  assert.equal(hunter.targetId,tank.id);
});

test('late LAN arrivals recover an active chase; death and natural expiry clear the same cast on both seats',async()=>{
  const {Writer,wireLayout,stringify,parse}=await import('../../src/net/replicate');
  const {NetSession}=await import('../../src/net/netSession');
  const host=createSession({role:'tank',partyMode:'party',dungeonId:'dg.emberfall',depth:1,seed:242},newProfile());
  const w=host.world,tank=host.player;
  for(const h of w.hostiles())w.despawn(h.id);
  const centre=w.layout.rooms.find(r=>r.kind==='boss')!.center;
  const at=(dx:number)=>w.nearestWalkable({x:centre.x+dx,z:centre.z},.65);
  for(const member of w.party()){member.brain=null;w.teleport(member,at(9));}
  const prey=w.party().find(e=>e.role!=='tank')!;
  w.teleport(tank,at(1));w.teleport(prey,at(3));
  const hunter=w.spawnEnemy('mob.ember.crusher',at(0),{abilities:['mech.093']});hunter.brain=null;
  const replicas=[tank,prey].map(seat=>new NetSession(host.options,seat.id,wireLayout(w.layout)));
  const writers=[new Writer(),new Writer()];
  const sync=(i:number,events:ReturnType<typeof w.drainEvents>)=>{
    replicas[i].apply(parse(stringify(writers[i].snap(host,events))));
    assert.deepEqual(replicas[i].drain(),parse(stringify(events)));
    return replicas[i].world.getEntity(hunter.id)?.fixation;
  };
  sync(0,w.drainEvents());
  assert.ok(w.tryUseAbility(hunter,'mech.093',{targetId:tank.id}));
  const first=run(w,1.3).events;
  const started=first.find(e=>e.type==='fixation');
  assert.ok(started?.phase==='start' && started.castId && started.targetId===prey.id);
  assert.deepEqual(sync(0,first),hunter.fixation);
  assert.deepEqual(sync(1,[]),hunter.fixation);
  const end=run(w,8.1).events;
  const expired=end.find(e=>e.type==='fixation');
  assert.ok(expired?.phase==='end' && expired.castId===started.castId);
  assert.ok(Math.abs(expired.simTime!-started.simTime!-8)<1e-6);
  for(const i of [0,1])assert.equal(sync(i,end),null);
  run(w,4);
  assert.ok(w.tryUseAbility(hunter,'mech.093',{targetId:tank.id}));
  const again=run(w,1.3).events;
  for(const i of [0,1])assert.equal(sync(i,again)?.targetId,prey.id);
  w.kill(prey,hunter.id);
  const lost=w.drainEvents();
  assert.equal(lost.filter(e=>e.type==='fixation' && e.phase==='end').length,1);
  for(const i of [0,1])assert.equal(sync(i,lost),null);
  assert.ok(!run(w,8.1).events.some(e=>e.type==='fixation'));
});

test('lan-signs / lan-folio: serialized full frame and delta preserve open, cracked and Answered states', async () => {
  const { Writer, wireLayout, stringify, parse } = await import('../../src/net/replicate');
  const { NetSession } = await import('../../src/net/netSession');
  const { signFrame } = await import('../../src/mechanics/signs');
  const profile = newProfile(),
    other = newProfile();
  const host = createSession(
    { role: 'dps', partyMode: 'solo', dungeonId: 'dg.emberfall', depth: 1, seed: 242 },
    profile,
  );
  const w = host.world,
    m = host.player;
  const carrier = w.spawnEnemy(
    'mob.ember.acolyte',
    { x: m.pos.x + 1, z: m.pos.z },
    { packId: 500, abilities: ['mech.097'], tags: ['rank.duty', 'duty.binder'] },
  );
  carrier.brain = null;
  w.alertPack(carrier, m.id);
  const wire = new Writer(),
    replica = new NetSession(host.options, m.id, wireLayout(w.layout));
  assert.ok(w.tryUseAbility(carrier, 'mech.097', { targetId: m.id }));
  const sync = () => {
    const events = w.drainEvents();
    replica.apply(parse(stringify(wire.snap(host, events))));
    observeFolio(host, events);
    observeFolio(replica, replica.drain());
    return replica.world.getEntity(carrier.id)!;
  };
  const shadow = sync();
  assert.deepEqual(signStrip(shadow, 'dps', 1, 'target', true), signStrip(carrier, 'dps', 1, 'target', true));
  assert.equal(signFrame(shadow, 'mech.sign.cast'), 'open');
  assert.ok(w.interrupt(carrier, { byId: m.id }));
  assert.equal(signFrame(sync(), 'mech.sign.cast'), 'cracked');
  commitFolio(host, profile);
  commitFolio(replica, other);
  assert.equal(other.folio!.rows[carrier.defId + '|MP-097'], 2);
  assert.deepEqual(other.folio, profile.folio);
});

test('soak-spread: companions take distant Many Bowls plates while preserving the near slot to its cover point', async () => {
  const { stationFor } = await import('../../src/ai/stations');
  const w = arenaWorld(),
    human = spawnDummy(w, { x: 10, z: 10 });
  human.kind = 'player';
  const a = spawnDummy(w, { x: 15, z: 10 }),
    b = spawnDummy(w, { x: 23, z: 10 }),
    c = spawnDummy(w, { x: 28, z: 10 });
  const plates = [
      { x: 12, z: 10 },
      { x: 22, z: 10 },
      { x: 28, z: 10 },
    ],
    party = [human, a, b, c];
  assert.deepEqual(stationFor(c, party, plates, 2), plates[2]);
  assert.deepEqual(stationFor(b, party, plates, 2), plates[1]);
  assert.equal(stationFor(a, party, plates, 2), undefined);
  assert.deepEqual(stationFor(a, party, plates, 0.65), plates[0]);
});
test('kick-ownership: a human-targeted lethal wind-up remains theirs until cover, then one companion interrupts', async () => {
  const { makeTestMemberSpec } = await import('../../src/sim/testing');
  const w = arenaWorld(240),
    ability = {
      ...getAbility('tank.bash1'),
      id: 'test.aem.reliable-kick',
      castTime: 0,
      cooldown: 8,
      recovery: 0,
      range: 16,
      targeting: 'enemy' as const,
      hudTags: ['interrupt' as const],
      tags: ['interrupt'],
      effects: [{ type: 'interrupt' as const, shape: { kind: 'target' as const } }],
    };
  const spawn = (human: boolean, x: number) =>
    w.spawnPartyMember(makeTestMemberSpec('dps', { isPlayer: human, abilities: [ability], loadout: {} }), { x, z: 15 });
  const player = spawn(true, 15),
    bot = spawn(false, 16);
  player.hp = 12;
  bot.brain = createCompanionBrain('dps', { depth: 4 });
  const foe = w.spawnEnemy('mob.ember.crusher', { x: 17, z: 16 }, { inCombat: true, abilities: ['mech.034'] });
  foe.brain = null;
  player.targetId = foe.id;
  w.alertPack(foe, player.id);
  w.drainEvents();
  assert.ok(w.tryUseAbility(foe, 'mech.034', { targetId: player.id }));
  w.dealDamage(player.id, foe, foe.stats.maxHp * 0.25, { raw: true, canCrit: false, ignoreArmor: true });
  let t = 0,
    count = 0;
  w.onEvent((e) => {
    if (e.type === 'interrupted' && e.id === foe.id) {
      t = w.time;
      count++;
    }
  });
  run(w, 3);
  assert.equal(count, 1);
  assert.ok(t >= 2.4 - 0.45 && t < 2.4, `interrupt at ${t}`);
});

test('merge-gates: isolated simulation facts veto each gate, and one legal candidate is pulled after Point', async () => {
  const { PartyBB } = await import('../../src/ai/party');
  const { checkMerge } = await import('../../src/ai/waymaking');
  const { makeTestMemberSpec, makeTestAbility } = await import('../../src/sim/testing');
  const cases = [
    'pass',
    'lead',
    'kind',
    'bodies',
    'pressure',
    'mostly-won',
    'load',
    'party',
    'count',
    'conflict',
    'humans',
    'ground',
  ];
  for (const cause of cases) {
    const w = arenaWorld(242, 55, 40),
      self = spawnCompanion(w, 'tank', { x: 15, z: 18 });
    self.brain = null;
    const human = w.spawnPartyMember(makeTestMemberSpec('healer', { isPlayer: true }), { x: 13, z: 18 });
    human.resource = human.stats.maxResource;
    const spawn = (engaged: boolean, i: number) => {
      const e = w.spawnEnemy(
        'mob.ember.thrall',
        { x: engaged ? 16 : 27, z: 17 + i * 0.1 },
        { packId: engaged ? 8 : 9, inCombat: engaged },
      );
      e.brain = null;
      return e;
    };
    const group = [spawn(true, 0)],
      candidate = [spawn(false, 0)];
    const objective = candidate[0].pos;
    const runState = {
      options: { depth: 6, partyMode: 'party' },
      roomIndex: 0,
      rooms: [{ kind: 'pack' }],
      objectivePos: objective,
      phase: 'active',
      elapsed: 5,
      timeLimit: 600,
      forces: 1,
      forcesRequired: 10,
    } as RunState;
    run(w, 3);
    const bb = new PartyBB(self, w, 'tank', 'companion', () => runState);
    bb.slate = getSlate(w, 6);
    bb.depth = 6;
    if (cause === 'lead') bb.leadSetting = 'follow';
    if (cause === 'kind') runState.rooms[0].kind = 'arena';
    if (cause === 'bodies') for (let i = 0; i < 9; i++) candidate.push(spawn(false, i + 1));
    if (cause === 'pressure') bb.slate.pressure = 0.8;
    if (cause === 'mostly-won') for (let i = 0; i < 3; i++) group.push(spawn(true, i + 1));
    if (cause === 'load') {
      group[0].tier = 'elite';
      candidate.push(spawn(false, 1));
      candidate.forEach((e) => (e.tier = 'elite'));
    }
    if (cause === 'party') human.resource = 0;
    if (cause === 'count') bb.slate.extras = 2;
    if (cause === 'conflict')
      for (const e of [group[0], candidate[0]])
        e.abilities.push({ def: getAbility('mech.096'), charges: 1, cooldownLeft: 0, lockout: 0 });
    if (cause === 'humans') w.teleport(human, { x: 39, z: 18 });
    if (cause === 'ground')
      w.spawnZone({
        ownerId: group[0].id,
        team: 'hostile',
        pos: self.pos,
        def: { type: 'zone', at: 'self', shape: { kind: 'circle', radius: 2 }, duration: 9, onTick: [] },
      });
    assert.equal(checkMerge(bb, candidate, group), cause === 'pass' ? null : cause, cause);
    if (cause === 'pass') {
      self.brain = createCompanionBrain('tank', { depth: 6, getRun: () => runState });
      let sign = -1;
      w.onEvent((ev) => {
        if (ev.type === 'abilityRelease' && ev.abilityId === 'ai.point') sign = w.time;
      });
      run(w, 8, () => candidate[0].inCombat);
      assert.ok(sign >= 0 && candidate[0].inCombat);
    }
  }
});

test('t726u: only the complete founding variant at its own site can exceed the Band 1 caps', async () => {
  const { nativeException, legal, carried, costs } = await import('../../src/mechanics/composition');
  const { getBlueprint } = await import('../../src/run/dungeons');
  const table = getBlueprint('dg.emberfall').tables['ember.pack'];
  const s = { dungeon: 'dg.emberfall', site: 'gallery@65,81', seed: 242, table, budget: 11, phase: 'Middle' as const, depth: 1, solo: false, small: false, eliteId: table.elite.id, elite: true, required: [table.elite.id], greatLeft: 0, met: new Set<string>() };
  const bodies = [table.elite.id,'mob.ember.thrall','mob.ember.acolyte','mob.ember.thrall'].map(id=>({id,opts:{}}));
  assert.deepEqual(costs(carried(bodies),1),{ask:8,breakers:3});assert.ok(nativeException(bodies,s));
  assert.ok(!legal(bodies,{...s,site:'gallery@60,62'}));assert.ok(!legal(bodies,{...s,seed:243}));
  assert.ok(!legal([...bodies,bodies[1]],s));assert.ok(!legal([{...bodies[0],opts:{abilities:['mech.007']}},...bodies.slice(1)],s));
  const ordinary=['mob.ember.thrall','mob.ember.hound'].map(id=>({id,opts:{}}));
  assert.ok(!legal(ordinary,s));assert.ok(legal(ordinary,{...s,met:new Set(['MP-102','MP-022'])}));
});

test('Unbridled shows its later rush dim until the second phase',async()=>{
  const {laterBossSigns}=await import('../../src/mechanics/signs');
  const w=arenaWorld(),boss=w.spawnEnemy('boss.unbridled',{x:18,z:18});
  assert.ok(signStrip(boss,'tank',1,'boss',true).includes('mech.sign.rush'));
  assert.ok(laterBossSigns(boss,1).has('mech.sign.rush'));
  assert.ok(!laterBossSigns(boss,1).has('mech.sign.bolt'));
  assert.ok(!laterBossSigns(boss,2).has('mech.sign.rush'));
});

test('founding Causeway keeps its single-pattern opener at the rebalanced escort HP', () => {
  const session = createSession({dungeonId:'dg.emberfall',role:'dps',partyMode:'party',depth:1,seed:242,autoplay:true},newProfile());
  const group=session.world.hostiles().filter(h=>h.packId===1000);
  assert.deepEqual(group.map(h=>h.defId),['mob.ember.thrall','mob.ember.thrall','mob.ember.thrall','mob.ember.bomber']);
  assert.ok(Math.abs(group.reduce((sum,h)=>sum+h.hp,0) - 1666.5 * .92) < .001);
  assert.equal(group.reduce((sum,h)=>sum+h.forces,0),7);
  assert.deepEqual([...new Set(group.flatMap(h=>h.abilities.flatMap(a=>a.def.pattern?[a.def.pattern]:[])))],['MP-045']);
  const casts=new Set<string>();
  for(let i=0;i<60*90&&casts.size<2;i++)for(const ev of session.step())if(ev.type==='abilityStart'&&group.some(h=>h.id===ev.id))casts.add(ev.abilityId);
  assert.ok(casts.has('e.thrall.hack'));assert.ok(casts.has('e.bomber.fuse'));
});

test('party-fail forecast preempts an active companion channel and moves it toward the far soak', async()=>{
  const {makeTestMemberSpec}=await import('../../src/sim/testing');const w=arenaWorld(242);
  spawnDummy(w,{x:10,z:16});
  const bot=w.spawnPartyMember(makeTestMemberSpec('healer',{abilities:[getAbility('priest.ult')]}),{x:15,z:16});
  assert.ok(w.tryUseAbility(bot,'priest.ult',{}));run(w,.8);assert.equal(bot.action?.phase,'channel');
  bot.brain=createCompanionBrain('healer',{depth:4});
  const foe=w.spawnEnemy('mob.ember.thrall',{x:21,z:18},{inCombat:true,abilities:['mech.060']});foe.brain=null;
  assert.ok(w.tryUseAbility(foe,'mech.060',{point:{x:19,z:16}}));
  const events=run(w,.6).events;
  const forecast=getSlate(w,4).forecast.find(f=>f.member===bot.id&&f.patternId==='MP-060');
  assert.ok(forecast?.partyFail&&forecast.fatal);assert.ok(events.some(e=>e.type==='interrupted'&&e.id===bot.id&&e.abilityId==='priest.ult'));
  assert.ok(bot.pos.x>15,'the healer approached the soak after cancelling');
});
