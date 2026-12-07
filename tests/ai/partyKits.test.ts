/**
 * Party brains on the newer kits: focused arena scenarios for how the AI reads kit structure — area taunts that burn
 * and heal, held pick-up taunts, cleanses before shields, party-save ultimates, ranged interrupt reach, gap-closer
 * detonations, spare-dodge answers to swings aimed at a melee damage dealer, build-and-spend pools that start empty,
 * and an autoplay driver that fetches a straying hostile its room is waiting on. Real sim, real class content.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { vdist } from '../../src/core/math';
import { CLASS_ROLE, SIM_DT } from '../../src/core/types';
import type { ClassKey, Entity, IWorld, RunState, SimEvent, SimEventOf } from '../../src/core/types';
import { createAutoplayBrain, createCompanionBrain } from '../../src/ai';
import { analyzeKit } from '../../src/ai/kit';
import { meta, newProfile } from '../../src/meta';
import { arenaWorld, run, spawnDummy } from './harness';

type Drive = 'companion' | 'autoplay' | 'none';

/** a real class member (level-1 profile build) of the given class, driven as asked */
function member(world: IWorld, cls: ClassKey, pos: { x: number; z: number }, drive: Drive = 'companion', getRun: () => RunState | null = () => null): Entity {
  const e = world.spawnPartyMember(meta.buildMemberSpec(newProfile(), cls, { isPlayer: drive === 'autoplay' }), pos, 0);
  if (drive === 'companion') e.brain = createCompanionBrain(CLASS_ROLE[cls]);
  else if (drive === 'autoplay') e.brain = createAutoplayBrain(CLASS_ROLE[cls], getRun);
  return e;
}

const starts = (events: readonly SimEvent[], id: number, abilityId: string): SimEventOf<'abilityStart'>[] =>
  events.filter((ev): ev is SimEventOf<'abilityStart'> => ev.type === 'abilityStart' && ev.id === id && ev.abilityId === abilityId);

test('build-and-spend pools start empty, drain-only pools full, seats keep their old rule', () => {
  const world = arenaWorld(1);
  const at = (cls: ClassKey, i: number): Entity => member(world, cls, { x: 6 + i * 4, z: 6 }, 'none');
  const full = (e: Entity): boolean => e.resource === e.stats.maxResource && e.resource > 0;
  assert.equal(at('rogue', 0).resource, 0, 'rogue Tally');
  assert.equal(at('tank', 1).resource, 0, 'Holdfast Grit (tank seat)');
  assert.equal(at('paladin', 2).resource, 0, 'Paladin Fervor (tank seat)');
  for (const [i, cls] of (['dps', 'healer', 'mage', 'priest', 'ashbinder', 'snarewright', 'galecarver'] as ClassKey[]).entries()) assert.ok(full(at(cls, 3 + i)), cls + ' starts full');
});

test('ultimates are never routine area heals; the kit still finds them as revives', () => {
  const world = arenaWorld(2);
  for (const cls of ['priest', 'healer'] as ClassKey[]) {
    const k = analyzeKit(member(world, cls, { x: 10, z: 10 }, 'none'));
    assert.ok(k.ult && k.ult.revive, cls + ' ult raises');
    assert.ok(!k.healsAoe.some((a) => a.ult), cls + ' healsAoe excludes the ult: ' + k.healsAoe.map((a) => a.id).join(','));
    assert.ok(k.revives.some((a) => a.ult), cls + ' ult listed as a revive');
  }
});

test('a self-centred taunt that burns is laid in the rotation when it covers a pack (nothing loose to pick up)', () => {
  const world = arenaWorld(3, 50, 50);
  const pal = member(world, 'paladin', { x: 25, z: 20 });
  spawnDummy(world, { x: 5, z: 5 });
  const pack = [0, 1, 2].map((i) => world.spawnEnemy('mob.ember.thrall', { x: 23 + i * 2, z: 26 }, { packId: 1 }));
  world.alertPack(pack[0], pal.id);
  const log = run(world, 10);
  const stands = starts(log.events, pal.id, 'pal.stand');
  assert.ok(stands.length >= 1, 'Sworn Ground laid on the pack: ' + JSON.stringify(log.events.filter((e) => e.type === 'abilityStart' && e.id === pal.id).map((e) => (e as SimEventOf<'abilityStart'>).abilityId)));
  // every hostile stayed on the paladin, so it was not cast as a pick-up
  assert.ok(pack.every((h) => !h.alive || world.topThreat(h)?.id === pal.id));
});

test('alone, a burning self-centred taunt is plain damage: an autoplay paladin lays it on a single foe', () => {
  const world = arenaWorld(4, 40, 40);
  const pal = member(world, 'paladin', { x: 20, z: 14 }, 'autoplay');
  world.spawnEnemy('mob.ember.thrall', { x: 20, z: 19 }, { hpMult: 3 });
  const log = run(world, 12);
  assert.ok(starts(log.events, pal.id, 'pal.stand').length >= 1, 'Sworn Ground used solo');
});

test('a ranged single-target taunt is held for pick-ups in a party and spent on the hostile that turns on an ally', () => {
  const world = arenaWorld(5, 60, 40);
  const pal = member(world, 'paladin', { x: 20, z: 20 });
  const ally = spawnDummy(world, { x: 36, z: 20 });
  const held = world.spawnEnemy('mob.ember.thrall', { x: 20, z: 23 }, { packId: 1, hpMult: 20 });
  world.alertPack(held, pal.id);
  // phase 1: the paladin's own target is primed and the hammer is ready, but nothing needs picking up
  const p1 = run(world, 3, undefined, () => {
    if (!world.hasStatus(held, 'st.marked')) world.applyStatus(held, 'st.marked', { srcId: ally.id, duration: 8 });
  });
  assert.equal(starts(p1.events, pal.id, 'pal.writ').length, 0, 'Writ of Summons held while the primer is fresh and nothing is loose');
  // phase 2: a hostile goes for the ally 16 m away: the hammer drags it back
  const loose = world.spawnEnemy('mob.ember.thrall', { x: 37, z: 23 }, { packId: 2, hpMult: 20 });
  world.alertPack(loose, ally.id);
  const p2 = run(world, 5, () => world.topThreat(loose)?.id === pal.id);
  assert.ok(starts(p2.events, pal.id, 'pal.writ').length >= 1, 'Writ thrown at the loose hostile');
  assert.equal(world.topThreat(loose)?.id, pal.id, 'pulled off the ally');
});

test('alone, the ranged taunt is a detonator like any other: a solo paladin cashes a primed target with it', () => {
  const world = arenaWorld(6, 40, 40);
  const pal = member(world, 'paladin', { x: 20, z: 10 }, 'autoplay');
  const foe = world.spawnEnemy('mob.ember.thrall', { x: 20, z: 13 }, { hpMult: 20 });
  world.applyStatus(foe, 'st.marked', { srcId: pal.id });
  const log = run(world, 2.5);
  assert.ok(starts(log.events, pal.id, 'pal.writ').length >= 1, 'writ used solo');
  assert.ok(log.events.some((ev) => ev.type === 'combo' && ev.srcId === pal.id), 'detonated');
});

test('a ward target with a cleansable debuff gets the cleanse before a shield', () => {
  const world = arenaWorld(7, 50, 50);
  const pr = member(world, 'priest', { x: 25, z: 12 });
  const tank = spawnDummy(world, { x: 25, z: 22 });
  const foe = world.spawnEnemy('mob.ember.thrall', { x: 25, z: 25 }, { hpMult: 20, dmgMult: 0.2 });
  world.alertPack(foe, tank.id);
  run(world, 0.5);
  world.applyStatus(tank, 'st.chilled', { srcId: foe.id, duration: 20 });
  const log = run(world, 6, () => !world.hasStatus(tank, 'st.chilled'));
  const cleansed = log.events.findIndex((ev) => ev.type === 'statusRemoved' && ev.id === tank.id && ev.statusId === 'st.chilled' && !ev.expired);
  const mantled = log.events.findIndex((ev) => ev.type === 'statusApplied' && ev.id === tank.id && ev.statusId === 'st.priest.mantle');
  assert.ok(cleansed >= 0, 'the chill was cleansed');
  assert.ok(mantled < 0 || cleansed < mantled, 'cleanse came first (cleanse #' + cleansed + ', mantle #' + mantled + ')');
});

for (const [cls, ultId] of [['priest', 'priest.ult'], ['paladin', 'pal.ult']] as const) {
  test(cls + ': a party-save ultimate fires when the party is in danger, without waiting for a boss', () => {
    const world = arenaWorld(8, 50, 50);
    const me = member(world, cls, { x: 25, z: 18 });
    const a = spawnDummy(world, { x: 23, z: 22 });
    const b = spawnDummy(world, { x: 27, z: 22 });
    const foe = world.spawnEnemy('mob.ember.thrall', { x: 25, z: 25 }, { hpMult: 20, dmgMult: 0.1 });
    world.alertPack(foe, a.id);
    run(world, 1);
    const quiet = run(world, 2);
    assert.equal(starts(quiet.events, me.id, ultId).length, 0, 'held while nobody is in danger');
    a.hp = a.stats.maxHp * 0.3;
    b.hp = b.stats.maxHp * 0.3;
    const log = run(world, 3);
    assert.ok(starts(log.events, me.id, ultId).length >= 1, ultId + ' fired for two allies at 30%');
  });
}

test('a ranged damage dealer keeps a back-row caster inside its interrupt and stops the cast', () => {
  const world = arenaWorld(9, 50, 60);
  const lead = world.spawnPartyMember(meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: true }), { x: 25, z: 20 }, 0);
  const mage = member(world, 'mage', { x: 25, z: 6 });
  const front = world.spawnEnemy('mob.ember.thrall', { x: 25, z: 24 }, { packId: 1, hpMult: 30, dmgMult: 0.1 });
  const caster = world.spawnEnemy('mob.ember.acolyte', { x: 25, z: 40 }, { packId: 1, hpMult: 30, dmgMult: 0.1 });
  world.alertPack(front, lead.id);
  let closest = Infinity;
  const log = run(world, 12, undefined, () => {
    lead.targetId = front.id;
    lead.intent.move = { x: 0, z: 0 };
    // the tank holds both hostiles hard, so neither turns on the mage and walks into its reach by itself
    front.threat[lead.id] = 1e7;
    caster.threat[lead.id] = 1e7;
    closest = Math.min(closest, vdist(mage.pos, caster.pos));
  });
  const byMage = log.events.filter((ev) => ev.type === 'interrupted' && ev.byId === mage.id && ev.id === caster.id).length;
  assert.ok(byMage >= 1, 'the mage interrupted the back-row caster ' + byMage + ' times (distance now ' + vdist(mage.pos, caster.pos).toFixed(1) + ' m)');
  assert.ok(closest > 8, 'stepped in without running into the caster: closest ' + closest.toFixed(1) + ' m');
});

test('a gap closer that lands on its target detonates a primed target from melee range', () => {
  const world = arenaWorld(10, 50, 50);
  const tank = spawnDummy(world, { x: 25, z: 22 });
  const rog = member(world, 'rogue', { x: 25, z: 26.5 });
  const foe = world.spawnEnemy('mob.ember.thrall', { x: 25, z: 24.5 }, { hpMult: 30, dmgMult: 0.1 });
  world.alertPack(foe, tank.id);
  world.applyStatus(foe, 'st.marked', { srcId: tank.id });
  // distance before each step, so the dash's own movement does not count
  let castFrom = Infinity;
  let combo = false;
  for (let i = 0; i < Math.round(3 / SIM_DT) && !(castFrom < Infinity && combo); i++) {
    const before = vdist(rog.pos, foe.pos);
    world.step(SIM_DT);
    for (const ev of world.drainEvents()) {
      if (ev.type === 'abilityStart' && ev.id === rog.id && ev.abilityId === 'rog.turncloak' && castFrom === Infinity) castFrom = before;
      if (ev.type === 'combo' && ev.srcId === rog.id && ev.targetId === foe.id && castFrom < Infinity) combo = true;
    }
  }
  assert.ok(castFrom < 4, 'Turncloak spent from melee range (cast from ' + castFrom.toFixed(1) + ' m)');
  assert.ok(combo, 'and it detonated a primer');
});

test('a melee damage dealer answers swings wound up at it with a spare dodge charge, without dodge spam', () => {
  const world = arenaWorld(11, 50, 50);
  spawnDummy(world, { x: 5, z: 5 });
  const rog = member(world, 'rogue', { x: 25, z: 20 });
  const foe = world.spawnEnemy('mob.ember.thrall', { x: 25, z: 23 }, { hpMult: 60, dmgMult: 0.3 });
  world.alertPack(foe, rog.id);
  const seconds = 30;
  const log = run(world, seconds);
  const swings = log.events.filter((ev) => ev.type === 'abilityRelease' && ev.id === foe.id && ev.abilityId === 'e.thrall.hack').length;
  const hits = log.events.filter((ev) => ev.type === 'damage' && ev.srcId === foe.id && ev.targetId === rog.id && ev.abilityId === 'e.thrall.hack').length;
  const rolls = starts(log.events, rog.id, 'rog.roll').length;
  console.log('  rogue vs thrall swings: ' + swings + ' released, ' + hits + ' landed, ' + rolls + ' rolls');
  assert.ok(rolls >= 2, 'rolled out of swings: ' + rolls);
  assert.ok(hits < swings, 'some swings missed: ' + hits + ' of ' + swings);
  // one spare charge per recharge (5 s, 2 charges): never more than about one roll every 4 s
  assert.ok(rolls <= seconds / 4 + 1, 'no dodge spam: ' + rolls + ' rolls in ' + seconds + ' s');
});

test('autoplay at the objective fetches an idle hostile its room is still waiting on', () => {
  const world = arenaWorld(12, 60, 40);
  const objective = { x: 10, z: 20 };
  const fakeRun = { objectivePos: objective, checkpoint: { x: 5, z: 20 }, rooms: [{ id: 'room.test' }], roomIndex: 0 } as unknown as RunState;
  const p = member(world, 'dps', { x: 10, z: 18 }, 'autoplay', () => fakeRun);
  const straggler = world.spawnEnemy('mob.ember.thrall', { x: 50, z: 20 });
  const log = run(world, 40, () => !straggler.alive);
  assert.equal(straggler.alive, false, 'went and killed the idle hostile (bot at ' + p.pos.x.toFixed(0) + ',' + p.pos.z.toFixed(0) + ')');
  assert.ok(!log.events.some((ev) => ev.type === 'death' && ev.id === p.id));
});
