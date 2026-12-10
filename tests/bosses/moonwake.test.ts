/**
 * Moonwake Citadel bosses: the mechanics that make Bell-Warden Ostric and Saint Ilvane the Eclipsed their own fights.
 * Tolls alternate rung / silent rings and fill the silent ones once cracked; rope lanes leave gaps that the second set
 * fills; the knell spares whoever is out of the warden's sight; the two half-moons strike opposite halves back to
 * back; the procession crosses the whole arena with no gap; the eclipse's moonlit pool drifts with a safe overlap and
 * hands over without a dark gap; the squires hunt the farthest player; everything party-shaped scales for a lone delver.
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import type { Entity, IWorld, ResolvedShape, Role, SimEvent, Zone } from '../../src/core/types';
import { pointInShape } from '../../src/core/math';
import { createWorld } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec, type TestLayoutOpts } from '../../src/sim/testing';
import { arenaOf, summonsOf } from '../../src/bosses/arena';
import { bossScript as eclipsed } from '../../src/bosses/eclipsed';
import { drive, installRegistries, livingSummons, startFight } from './harness';

before(installRegistries);

interface Setup { world: IWorld; boss: Entity; party: Entity[]; events: SimEvent[] }

function setup(bossId: string, roles: Role[], size = 32, opts: TestLayoutOpts = {}, at?: { x: number; z: number }[]): Setup {
  const layout = makeTestLayout(size, size, opts);
  const world = createWorld({ layout, seed: 31 });
  const c = layout.rooms[0].center;
  const boss = world.spawnEnemy(bossId, { x: c.x, z: c.z });
  const party = roles.map((role, i) => {
    const spec = makeTestMemberSpec(role);
    spec.stats = { ...spec.stats, maxHp: 400000 };
    const e = world.spawnPartyMember(spec, at?.[i] ?? { x: c.x - 2 + i * 2, z: c.z - 4 });
    e.hp = e.stats.maxHp;
    return e;
  });
  const events: SimEvent[] = [];
  world.onEvent((ev) => events.push(ev));
  return { world, boss, party, events };
}

/** a scripted boss: no brain, in combat (so its scheduled follow-ups run), in the given phase */
function scripted(s: Setup, phase: number): void {
  s.boss.brain = null;
  s.world.alertPack(s.boss, s.party[0].id);
  s.boss.custom.phase = phase;
}

function step(world: IWorld, seconds: number, each?: () => boolean): void {
  for (let i = 0; i < Math.round(seconds / SIM_DT); i++) {
    world.step(SIM_DT);
    world.drainEvents();
    if (each && each()) return;
  }
}

const zonesOf = (world: IWorld, abilityId: string): Zone[] => world.zones.filter((z) => z.abilityId === abilityId);
const covered = (shapes: readonly ResolvedShape[], p: { x: number; z: number }): boolean => shapes.some((s) => pointInShape(s, p, 0));

test('tolls ring every other 3 m ring, alternate between tolls, and once cracked fill the silent rings as the first set lands', () => {
  const s = setup('boss.bellwarden', ['tank', 'dps', 'healer']);
  scripted(s, 1);
  const ringsNow = (): number[] => zonesOf(s.world, 'boss.bellwarden.toll').map((z) => z.shape.inner ?? -1).sort((a, b) => a - b);
  s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.bellwarden.toll' }]);
  const first = ringsNow();
  assert.deepEqual(first, [0, 6, 12], 'first toll rings the even rings');
  step(s.world, 2.5);
  assert.equal(ringsNow().length, 0, 'phase 1: a single toll');
  s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.bellwarden.toll' }]);
  assert.deepEqual(ringsNow(), [3, 9, 15], 'the next toll rings the other rings');
  step(s.world, 2.5);

  s.boss.custom.phase = 2;
  s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.bellwarden.toll' }]);
  const firstSet = zonesOf(s.world, 'boss.bellwarden.toll');
  assert.ok(firstSet.every(z=>z.def.presentationWave===1));
  assert.deepEqual(firstSet.map((z) => z.shape.inner).sort((a, b) => (a ?? 0) - (b ?? 0)), [0, 6, 12]);
  let secondAt = -1;
  let firstArmedAt = -1;
  const t0 = s.world.time;
  step(s.world, 3, () => {
    if (firstArmedAt < 0 && firstSet.every((z) => z.delayLeft <= 0)) firstArmedAt = s.world.time - t0;
    const second = zonesOf(s.world, 'boss.bellwarden.toll').filter((z) => z.shape.inner === 3);
    if (second.length > 0 && secondAt < 0) secondAt = s.world.time - t0;
    return secondAt >= 0 && firstArmedAt >= 0;
  });
  assert.ok(secondAt > 0, 'cracked: a second toll follows');
  assert.ok(Math.abs(secondAt - 1.4) < 0.05, 'it is shown as the first lands (' + secondAt.toFixed(2) + ' s)');
  const second = zonesOf(s.world, 'boss.bellwarden.toll').filter((z) => z.delayLeft > 0);
  assert.ok(second.length&&second.every(z=>z.def.presentationWave===2));
  assert.deepEqual(second.map((z) => z.shape.inner).sort((a, b) => (a ?? 0) - (b ?? 0)), [3, 9, 15], 'the silent rings ring second');
  assert.ok(second.every((z) => z.delay >= 1.0), 'with a full warning of its own');
});

test('rope lanes are parallel with standing room between them; once cracked the second set fills those gaps', () => {
  const s = setup('boss.bellwarden', ['tank', 'dps', 'healer']);
  scripted(s, 1);
  s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.bellwarden.ropes' }]);
  const lanes = zonesOf(s.world, 'boss.bellwarden.ropes');
  assert.ok(lanes.length >= 4, 'lanes across the court: ' + lanes.length);
  const yaw = lanes[0].shape.yaw;
  assert.ok(lanes.every((z) => Math.abs(Math.sin(z.shape.yaw - yaw)) < 1e-9), 'all parallel');
  // walk across the lanes through the centre and measure the free stretches
  const c = s.world.layout.rooms[0].center;
  const px = Math.cos(yaw);
  const pz = -Math.sin(yaw);
  const freeRuns = (shapes: ResolvedShape[]): number[] => {
    const runs: number[] = [];
    let run = 0;
    for (let o = -12; o <= 12; o += 0.1) {
      if (covered(shapes, { x: c.x + px * o, z: c.z + pz * o })) {
        if (run > 0) runs.push(run);
        run = 0;
      } else run += 0.1;
    }
    return runs;
  };
  const gaps = freeRuns(lanes.map((z) => z.shape)).filter((g) => g < 10);
  assert.ok(gaps.length >= 2 && gaps.every((g) => g > 3.5), 'gaps of about 4 m: ' + gaps.map((g) => g.toFixed(1)).join(', '));
  step(s.world, 2);

  s.boss.custom.phase = 2;
  s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.bellwarden.ropes' }]);
  const firstSet = zonesOf(s.world, 'boss.bellwarden.ropes').map((z) => z.shape);
  step(s.world, 1.45);
  assert.ok(zonesOf(s.world,'boss.bellwarden.ropes').filter(z=>z.delayLeft>0).every(z=>z.def.presentationWave===2));
  const secondSet = zonesOf(s.world, 'boss.bellwarden.ropes').filter((z) => z.delayLeft > 0).map((z) => z.shape);
  assert.ok(secondSet.length >= 4, 'the second set followed');
  const left = freeRuns([...firstSet, ...secondSet]).filter((g) => g < 10);
  assert.ok(left.every((g) => g < 1.0), 'together the two sets leave no room to stand: ' + left.map((g) => g.toFixed(1)).join(', '));
});

test('the great knell spares whoever the warden cannot see', () => {
  // a pillar of wall east of the warden hides the dps; the tank stands in plain sight
  const s = setup('boss.bellwarden', ['tank', 'dps'], 32, { walls: [{ c0: 19, r0: 13, c1: 20, r1: 19 }] }, [{ x: 16, z: 11 }, { x: 23, z: 16 }]);
  scripted(s, 1);
  const [tank, hidden] = s.party;
  assert.ok(s.world.lineOfSight(s.boss.pos, tank.pos) && !s.world.lineOfSight(s.boss.pos, hidden.pos), 'test geometry');
  assert.ok(s.world.tryUseAbility(s.boss, 'boss.bellwarden.knell', { targetId: tank.id }));
  assert.deepEqual(s.boss.action!.warnedIds, [tank.id, hidden.id]);
  const lead = s.boss.action!.duration;
  step(s.world, lead - 0.1);
  assert.equal(tank.hp, tank.stats.maxHp, 'the visible player has time to prepare');
  step(s.world, 0.15);
  assert.ok(tank.hp < tank.stats.maxHp, 'the tank in sight is struck');
  assert.equal(hidden.hp, hidden.stats.maxHp, 'the hidden player is spared');
  assert.ok(s.world.hasStatus(tank, 'st.boss.bellwarden.deafened') && !s.world.hasStatus(hidden, 'st.boss.bellwarden.deafened'));
  assert.ok(s.world.hasStatus(s.boss, 'st.boss.bellwarden.resonant'), 'the warden resonates when it is not interrupted');
  const shelter=s.events.filter(e=>e.type==='dodged').find(e=>e.targetId===hidden.id);
  assert.equal(shelter?.how,'cover');
  assert.ok(shelter?.castId && shelter.abilityId==='boss.bellwarden.knell');
  const exposedHit=s.events.filter(e=>e.type==='damage').find(e=>e.targetId===tank.id);
  assert.deepEqual([shelter.simTick,shelter.castId],[exposedHit?.simTick,exposedHit?.castId]);
  step(s.world, 0.5);
  assert.ok(!s.world.hasStatus(hidden, 'st.boss.bellwarden.sheltered'), 'shelter lasts only the instant of the knell');
});

test('a late LAN snapshot carries the settled rope footprints after the lanes leave the court',async()=>{
  const {createSession}=await import('../../src/game/session'),{newProfile}=await import('../../src/meta/profile');
  const {Writer,wireLayout,parse,stringify}=await import('../../src/net/replicate');
  const {NetSession}=await import('../../src/net/netSession');
  const host=createSession({role:'tank',depth:1,dungeonId:'dg.moonwake',partyMode:'solo',seed:242},newProfile());
  const w=host.world, p=host.player;
  for(const h of w.hostiles())w.despawn(h.id);
  const room=w.layout.rooms.find(r=>r.kind==='miniboss')!;
  const boss=w.spawnEnemy('boss.bellwarden',room.center,{inCombat:true});boss.brain=null;
  const id='boss.bellwarden.ropes';boss.custom.phase=1;
  w.teleport(p,w.nearestWalkable({x:room.center.x+2,z:room.center.z},p.radius));
  assert.ok(w.tryUseAbility(boss,id,{targetId:p.id}));
  step(w,boss.action!.duration+.1);
  const zones=w.zones.filter(z=>z.abilityId===id);
  assert.ok(zones.length>=3);
  const expected=zones.map(z=>[z.id,structuredClone(z.shape)]);
  const writer=new Writer(),guest=new NetSession(host.options,p.id,wireLayout(w.layout));
  guest.apply(parse(stringify(writer.snap(host,[]))));
  guest.drain();
  const events:SimEvent[]=[];
  const off=w.onEvent(e=>events.push(e));
  step(w,1.5);off();
  guest.apply(parse(stringify(writer.snap(host,events))));
  assert.ok(!guest.world.zones.some(z=>z.abilityId===id));
  const settled=guest.drain().filter(e=>e.type==='zoneArmed').filter(e=>e.field?.abilityId===id);
  assert.deepEqual(settled.map(e=>[e.id,e.field?.shape]),parse(stringify(expected)));
  assert.ok(settled.every(e=>e.field?.wave===1 && e.castId && e.simTick===settled[0].simTick));
});

test('wax and wane strikes one half of the ground around her, then the opposite half as the first lands', () => {
  const s = setup('boss.eclipsed', ['tank', 'dps', 'healer']);
  scripted(s, 1);
  s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.eclipsed.wax' }]);
  const first = zonesOf(s.world, 'boss.eclipsed.wax');
  assert.equal(first.length, 1);
  assert.equal(first[0].shape.kind, 'cone');
  assert.equal(first[0].shape.arcDeg, 180);
  const yaw0 = first[0].shape.yaw;
  let second: Zone | undefined;
  step(s.world, 2, () => {
    second = zonesOf(s.world, 'boss.eclipsed.wax').find((z) => z.delayLeft > 0 && z !== first[0]);
    return !!second;
  });
  assert.ok(second, 'the other half follows');
  assert.ok(Math.abs(Math.cos(second.shape.yaw - yaw0) + 1) < 1e-9, 'it faces the opposite way');
  assert.ok(first[0].delayLeft <= SIM_DT + 1e-9, 'shown as the first half lands');
});

test('the procession crosses the whole arena band by band, with no gap and each band shown before it burns', () => {
  const s = setup('boss.eclipsed', ['tank', 'dps', 'healer'], 30);
  scripted(s, 1);
  s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.eclipsed.procession' }]);
  const seen = new Map<number, { shape: ResolvedShape; at: number; delay: number }>();
  step(s.world, 12, () => {
    for (const z of zonesOf(s.world, 'boss.eclipsed.procession')) if (!seen.has(z.id)) seen.set(z.id, { shape: z.shape, at: s.world.time, delay: z.delay });
    return false;
  });
  const bands = [...seen.values()];
  const room = s.world.layout.rooms[0];
  assert.equal(bands.length, Math.ceil((room.maxX - room.minX) / 3.2));
  assert.ok(bands.every((b) => b.delay >= 1.0), 'each band is shown for at least 1 s');
  for (let i = 1; i < bands.length; i++) assert.ok(Math.abs(bands[i].at - bands[i - 1].at - 0.7) < 0.03, 'one band every 0.7 s');
  // every point of the room is burned by some band: there is no standing still through it
  for (let x = room.minX + 0.5; x < room.maxX; x += 1) {
    for (let z = room.minZ + 0.5; z < room.maxZ; z += 3) assert.ok(covered(bands.map((b) => b.shape), { x, z }), 'band coverage at ' + x + ',' + z);
  }
});

test('the eclipse leaves one drifting pool of moonlight that overlaps its last position and hands over without a dark gap', () => {
  const f = startFight('boss.eclipsed', 30, 17);
  drive(f, { bossDps: 320, addDps: 900, until: (x) => x.boss.custom.phase === 3, maxSeconds: 300 });
  const pools: { center: { x: number; z: number }; inner: number; armedAt: number; endsAt: number }[] = [];
  const seen = new Set<number>();
  drive(f, {
    bossDps: 0, addDps: 900, maxSeconds: 40, until: (x) => {
      for (const z of zonesOf(x.world, 'boss.eclipsed.dark')) {
        if (seen.has(z.id)) continue;
        seen.add(z.id);
        pools.push({ center: { ...z.shape.pos }, inner: z.shape.inner ?? 0, armedAt: x.world.time + z.delayLeft, endsAt: x.world.time + z.delayLeft + z.duration });
      }
      return pools.length >= 5;
    },
  });
  assert.ok(f.world.hasStatus(f.party[0], 'st.boss.eclipsed.umbral'), 'the creeping chill ticks during the eclipse');
  for (const p of pools) assert.ok(p.inner >= 8, 'the pool stays at least 8 m wide in radius: ' + p.inner);
  for (let i = 1; i < pools.length; i++) {
    const a = pools[i - 1];
    const b = pools[i];
    const d = Math.hypot(a.center.x - b.center.x, a.center.z - b.center.z);
    assert.ok(d > 0.5 && d <= 5.01, 'the pool drifts a few metres: ' + d.toFixed(2));
    assert.ok(d + 3 < Math.min(a.inner, b.inner) * 2, 'consecutive pools overlap with room to stand');
    assert.ok(b.armedAt <= a.endsAt + 0.05, 'the next pool is lit before the last one goes dark');
  }
});

test('the umbral squires go for whoever stands farthest from her', () => {
  const s = setup('boss.eclipsed', ['tank', 'dps', 'healer'], 40, {}, [{ x: 20, z: 17 }, { x: 24, z: 20 }, { x: 20, z: 34 }]);
  const [tank, , healer] = s.party;
  s.world.alertPack(s.boss, tank.id);
  step(s.world, 1);
  s.world.dealDamage(tank.id, s.boss, s.boss.hp - s.boss.stats.maxHp * 0.6, { raw: true });
  step(s.world, 4, () => summonsOf(s.world, s.boss, true).length > 0);
  const squires = summonsOf(s.world, s.boss, true).filter((e) => e.defId === 'boss.eclipsed.add.squire');
  assert.equal(squires.length, 2);
  for (const sq of squires) assert.equal(s.world.topThreat(sq)?.id, healer.id, 'a squire hunts the farthest player until the tank takes it');
});

test('Moonwake mechanics scale for a lone delver: fewer adds, the same share of a shared blow, a shorter chill', () => {
  const adds = (bossId: string, roles: Role[], at: number): number => {
    const s = setup(bossId, roles);
    s.world.alertPack(s.boss, s.party[0].id);
    step(s.world, 1);
    s.world.dealDamage(s.party[0].id, s.boss, s.boss.hp - s.boss.stats.maxHp * at, { raw: true });
    step(s.world, 4, () => summonsOf(s.world, s.boss, true).length > 0);
    return summonsOf(s.world, s.boss, true).length;
  };
  // armor still applies to raw damage, so aim well past the 50% threshold
  assert.deepEqual([adds('boss.bellwarden', ['dps'], 0.35), adds('boss.bellwarden', ['tank', 'dps', 'healer'], 0.35)], [1, 2], 'sextons');
  assert.deepEqual([adds('boss.eclipsed', ['dps'], 0.6), adds('boss.eclipsed', ['tank', 'dps', 'healer'], 0.6)], [2, 5], 'squires + motes');

  const portion = (roles: Role[]): number => {
    const s = setup('boss.eclipsed', roles);
    for (const p of s.party) s.world.teleport(p, { x: s.boss.pos.x, z: s.boss.pos.z - 4 });
    s.boss.brain = null;
    s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.eclipsed.vigil' }]);
    step(s.world, 6);
    const hits = s.events.filter((e): e is Extract<SimEvent, { type: 'damage' }> => e.type === 'damage' && e.abilityId === 'boss.eclipsed.vigil');
    assert.equal(hits.length, roles.length, 'everyone stacked shares the vigil');
    return hits[0].amount;
  };
  const alone = portion(['dps']);
  const stacked = portion(['dps', 'dps', 'dps']);
  assert.ok(alone > 0 && Math.abs(alone - stacked) <= 1, 'alone ' + alone + ' vs stacked ' + stacked);

  const phaseDurations = [3.2, 4.2, 4.8];
  for (const roles of [['tank'], ['tank','dps','healer']] as Role[][]) {
    const share = roles.length===1 ? 0.6 : 1;
    for (const [index, duration] of phaseDurations.entries()) {
      const s = setup('boss.eclipsed',roles);
      scripted(s,index+1);
      eclipsed.phases[index].passive!.run(s.world,s.boss,arenaOf(s.world,s.boss),0);
      for(const member of s.party)assert.ok(Math.abs(s.world.getStatus(member,'st.boss.eclipsed.umbral')!.duration-duration*share)<1e-6);
    }
  }
});

test('out of sight behind cover, the Moonwake bosses walk round to their target before they act', () => {
  for (const id of ['boss.bellwarden', 'boss.eclipsed']) {
    // a block of wall north of the boss; the lone player stands behind it, out of sight but inside aggro range
    const s = setup(id, ['dps'], 32, { walls: [{ c0: 12, r0: 19, c1: 20, r1: 21 }] }, [{ x: 16, z: 25 }]);
    const [p] = s.party;
    assert.ok(!s.world.lineOfSight(s.boss.pos, p.pos), 'test geometry');
    s.world.alertPack(s.boss, p.id);
    let firstCastSighted: boolean | null = null;
    let sightAt = -1;
    step(s.world, 12, () => {
      const sees = s.world.lineOfSight(s.boss.pos, p.pos);
      if (sees && sightAt < 0) sightAt = s.world.time;
      if (firstCastSighted === null && s.boss.action) firstCastSighted = sees;
      return firstCastSighted !== null;
    });
    assert.ok(sightAt > 0 && sightAt < 6, id + ' came round the cover (' + sightAt.toFixed(1) + ' s)');
    assert.equal(firstCastSighted, true, id + ' did not play a card at someone it could not see');
  }
});

test('a wipe in the middle of a toll, a lash, a procession or the half-moons cancels every follow-up', () => {
  const cases = [
    ['boss.bellwarden', 'boss.bellwarden.toll', 2],
    ['boss.bellwarden', 'boss.bellwarden.ropes', 2],
    ['boss.eclipsed', 'boss.eclipsed.procession', 1],
    ['boss.eclipsed', 'boss.eclipsed.wax', 1],
  ] as const;
  for (const [id, pattern, phase] of cases) {
    const f = startFight(id, 30, 8);
    drive(f, { bossDps: 0, addDps: 0, until: (x) => x.boss.inCombat, maxSeconds: 5 });
    // a few ticks so the brain registers the engagement before the pattern starts
    const engagedBy = f.world.time + 0.3;
    drive(f, { bossDps: 0, addDps: 0, until: (x) => x.world.time >= engagedBy, maxSeconds: 1 });
    f.boss.custom.phase = phase;
    f.world.applyEffects(f.boss, [{ type: 'custom', id: pattern }]);
    drive(f, { bossDps: 0, addDps: 0, move: false, until: (x) => zonesOf(x.world, pattern).length > 0, maxSeconds: 1 });
    const r = f.world.layout.rooms[0];
    for (const p of f.party) {
      f.world.teleport(p, { x: r.minX + 1.5, z: r.minZ + 1.5 });
      p.intent.move = { x: 0, z: 0 };
    }
    f.world.resetHostile(f.boss, true);
    const until = f.world.time + 8;
    let worst = 0;
    drive(f, {
      bossDps: 0, addDps: 0, move: false, maxSeconds: 9, until: (x) => {
        if (x.world.time > until - 7.5) worst = Math.max(worst, x.world.zones.filter((z) => z.ownerId === x.boss.id).length);
        return x.world.time >= until;
      },
    });
    assert.equal(worst, 0, pattern + ': nothing of it survives the reset');
    assert.equal(livingSummons(f).length, 0);
    assert.equal(f.boss.custom.phase, 1);
  }
});
