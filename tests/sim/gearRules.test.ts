import assert from 'node:assert/strict';
import test from 'node:test';
import { GearClocks, hookBudget } from '../../src/sim/gearRules';
import { World } from '../../src/sim/world';
import { makeTestLayout } from '../../src/sim/testing';
import { resetContent, member, dummy, ability } from './helpers';
test('gear handler contention reserves a set seat; proc events never recurse and only successful effects spend their ICD', () => {
  const core = { kind: 'onDodge', level: 77, slot: 'armor' as const, source: 'special' as const };
  const order = hookBudget([
    { ...core, id: 'A' },
    { ...core, id: 'B', slot: 'weapon' },
    { ...core, id: 'C', level: 78 },
    { ...core, id: 'D', source: 'set' },
  ]);
  assert.deepEqual(
    order.active.map((h) => h.id),
    ['C', 'B', 'D'],
  );
  assert.deepEqual(
    order.inactive.map((h) => h.id),
    ['A'],
  );
  const c = new GearClocks();
  assert.equal(
    c.tryFire('A', 0, 6, () => false),
    false,
  );
  assert.ok(c.tryFire('A', 0, 6, () => !c.tryFire('B', 0, 6, () => true)));
  assert.ok(!c.tryFire('A', 5, 6, () => true));
  assert.ok(c.tryFire('A', 6, 6, () => true));
  assert.equal(c.shieldFraction(0, 0.2), 0.2);
  assert.ok(Math.abs(c.shieldFraction(9, 0.2) - 0.05) < 1e-10);
  assert.equal(c.shieldFraction(10, 0.2), 0.2);
});
test('school defense and Pierce use the live strike formula; mechanical hits bypass gear avoidance', () => {
  resetContent();
  const w = new World(makeTestLayout(16, 16), 1, 5);
  const normal = ability('test.touch', { telegraph: 'none', castTime: 0 });
  const src = member(w, 'dps', [normal], 2, 2),
    t = dummy(w, 2, 3);
  t.stats.maxHp = t.hp = 10000;
  t.stats.armor = 0;
  t.stats.physDef = 600;
  const hit = (opts: Parameters<World['damageInternal']>[3]) =>
    w.damageInternal(src, t, 100, { abilityId: normal.id, canCrit: false, ...opts });
  assert.equal(hit({ school: 'physical' }).dealt, 50);
  assert.equal(hit({ school: 'fire' }).dealt, 100);
  src.stats.pierce = 600;
  assert.equal(hit({ school: 'physical' }).dealt, 60);
  t.stats.sidestep = 1;
  assert.ok(hit({ direct: true }).dodged);
  assert.ok(!hit({ direct: false }).dodged);
  normal.tags = ['tankbuster'];
  assert.ok(!hit({ direct: true }).dodged);
  normal.tags = [];
  src.tier = 'boss';
  assert.ok(!hit({ direct: true }).dodged);
});
test('an Echo cannot echo or splash again; worn magic and healing power do not raise physical hits',()=>{
 resetContent();const w=new World(makeTestLayout(16,16),8),src=member(w,'dps',[],2,2),t=dummy(w,2,3),other=dummy(w,3,3);
 src.stats.power=100;src.stats.magAtk=30;src.stats.healAtk=20;
 assert.deepEqual((['physical','arcane','heal'] as const).map(s=>w.evalScaling({power:1},src,t,s)),[100,130,120]);
 src.stats.echo=1;src.stats.sweep=1;t.stats.armor=other.stats.armor=0;t.stats.maxHp=t.hp=other.stats.maxHp=other.hp=1000;
 w.damageInternal(src,t,100,{school:'arcane',canCrit:false,direct:true,single:true});assert.equal(t.hp,870);assert.equal(other.hp,965);
});
