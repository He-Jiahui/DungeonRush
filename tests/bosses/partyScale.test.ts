/**
 * Party-shaped boss mechanics scale with the living party: shared blows keep each member's portion, waves of adds
 * shrink for a smaller party, unavoidable pulses last less, and heavy blows aimed at a non-guardian stop tracking.
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import type { Entity, IWorld, Role, SimEvent } from '../../src/core/types';
import { createWorld, registerSimContent } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { registerBosses } from '../../src/bosses';
import { addCount, partyShare, pressureShare, summonsOf } from '../../src/bosses/arena';
import { installRegistries } from './harness';

before(installRegistries);

interface Setup { world: IWorld; boss: Entity; party: Entity[]; events: SimEvent[] }

function setup(bossId: string, roles: Role[], spread = 2): Setup {
  const layout = makeTestLayout(32, 32);
  const world = createWorld({ layout, seed: 21 });
  const c = layout.rooms[0].center;
  const boss = world.spawnEnemy(bossId, { x: c.x, z: c.z });
  const party = roles.map((role, i) => {
    const spec = makeTestMemberSpec(role);
    spec.stats = { ...spec.stats, maxHp: 400000 };
    const e = world.spawnPartyMember(spec, { x: c.x - spread + i * spread, z: c.z - 4 });
    e.hp = e.stats.maxHp;
    return e;
  });
  const events: SimEvent[] = [];
  world.onEvent((ev) => events.push(ev));
  return { world, boss, party, events };
}

function step(world: IWorld, seconds: number, each?: () => boolean): void {
  for (let i = 0; i < Math.round(seconds / SIM_DT); i++) {
    world.step(SIM_DT);
    world.drainEvents();
    if (each && each()) return;
  }
}

test('party share helpers: scaling follows all five living seats and preserves the solo portion', () => {
  const s = setup('boss.vharn', ['dps']);
  assert.equal(partyShare(s.world), 1 / 3);
  assert.equal(addCount(s.world, 2), 1);
  assert.equal(addCount(s.world, 4), 1);
  assert.ok(Math.abs(pressureShare(s.world) - 0.6) < 1e-9);
  for (let n = 1; n <= 5; n++) {
    const {world} = setup('boss.vharn', Array<Role>(n).fill('dps'));
    assert.equal(partyShare(world), n / 3);
    assert.equal(addCount(world, 3), [1,2,3,4,4][n-1]);
    assert.ok(Math.abs(pressureShare(world) - [0.6,0.8,1,1,1][n-1]) < 1e-9);
  }
  const full = setup('boss.vharn', ['tank', 'dps', 'healer', 'dps', 'dps']);
  assert.equal(partyShare(full.world), 5 / 3);
  assert.equal(addCount(full.world, 3), 4);
  assert.equal(pressureShare(full.world), 1);
});

test('phase-three Cinder Lances add two fan lanes without striking the anchor twice', () => {
  const { world, boss, party, events } = setup('boss.vharn', ['tank', 'healer', 'dps'], 6);
  boss.brain = null;
  boss.custom.phase = 3;
  const id = 'boss.vharn.lances';
  world.applyEffects(boss, [{ type: 'custom', id }]);
  assert.equal(world.zones.filter(z => z.abilityId === id).length, party.length + 2);
  step(world, 1.5);
  const hits = events.filter((e): e is Extract<SimEvent, { type: 'damage' }> => e.type === 'damage' && e.abilityId === id);
  assert.deepEqual(hits.map(e => e.targetId).sort((a, b) => a - b), party.map(p => p.id),
    'each player standing in a separate aimed lane takes one hit');
});

test('intermission adds shrink for a lone delver and grow for five living players', () => {
  const counts: number[] = [];
  for (const roles of [['dps'], ['tank', 'dps', 'healer', 'dps', 'dps']] as Role[][]) {
    const s = setup('boss.vharn', roles);
    s.world.alertPack(s.boss, s.party[0].id);
    step(s.world, 1);
    s.world.dealDamage(s.party[0].id, s.boss, s.boss.hp - s.boss.stats.maxHp * 0.6, { raw: true });
    step(s.world, 4, () => summonsOf(s.world, s.boss, true).length > 0);
    counts.push(summonsOf(s.world, s.boss, true).length);
  }
  assert.deepEqual(counts, [2, 7], 'one of each alone; three oathsworn and four mites with five alive');
});

test('a shared blow keeps each member\'s portion: alone you take one share, not the whole', () => {
  const portion = (roles: Role[]): number => {
    const s = setup('boss.vharn', roles, 0.6);
    s.boss.brain = null;
    s.world.applyEffects(s.boss, [{ type: 'custom', id: 'boss.vharn.burden' }]);
    step(s.world, 6);
    const hits = s.events.filter((e): e is Extract<SimEvent, { type: 'damage' }> => e.type === 'damage' && e.abilityId === 'boss.vharn.burden');
    assert.equal(hits.length, roles.length, 'everyone stacked shares the blow');
    return hits[0].amount;
  };
  const alone = portion(['dps']);
  for (let n = 2; n <= 5; n++) {
    const stacked = portion(Array<Role>(n).fill('dps'));
    assert.ok(alone > 0 && Math.abs(alone - stacked) <= 1, 'alone ' + alone + ' vs stacked ' + stacked);
  }
});

test('heavy blows track a guardian but drop where a non-guardian stood', () => {
  const followed = (role: Role): boolean => {
    const s = setup('boss.vharn', [role]);
    const target = s.party[0];
    s.world.teleport(target, { x: s.boss.pos.x, z: s.boss.pos.z - 3 });
    s.world.alertPack(s.boss, target.id);
    let start: { x: number; z: number } | null = null;
    step(s.world, 60, () => {
      const a = s.boss.action;
      if (a && a.abilityId === 'boss.vharn.brand' && a.phase === 'windup' && a.t < 0.2) {
        start = { x: a.aimPoint.x, z: a.aimPoint.z };
        return true;
      }
      return false;
    });
    assert.ok(start, role + ': the boss used its heavy blow');
    s.world.teleport(target, { x: s.boss.pos.x + 4, z: s.boss.pos.z - 2 });
    step(s.world, 0.5);
    const a = s.boss.action;
    assert.ok(a && a.abilityId === 'boss.vharn.brand' && a.phase === 'windup', 'still winding up');
    return Math.hypot(a.aimPoint.x - (start as { x: number; z: number }).x, a.aimPoint.z - (start as { x: number; z: number }).z) > 1;
  };
  assert.equal(followed('tank'), true, 'a guardian is tracked');
  assert.equal(followed('dps'), false, 'anyone else can step out of it');
});

test('registerBosses is safe to call twice', () => {
  assert.doesNotThrow(() => {
    registerSimContent();
    registerBosses();
    registerBosses();
  });
});
