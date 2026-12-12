import assert from 'node:assert/strict';
import test from 'node:test';
import { specOf } from '../../src/core/specs';
import { CLASS_KEYS, GEAR_SLOTS } from '../../src/core/types';
import { makeRng } from '../../src/core/math';
import { getItemBase, gradedItem } from '../../src/data/items';
import { itemRecord } from '../../src/data/gear/record';
import { SETS } from '../../src/data/gear/powers';
import { meta, newProfile, parseProfile } from '../../src/meta';
import { backpack, gearForRole, INVENTORY_CAP, refineItem, refinementCost, storedLootCount } from '../../src/meta/gear';
import { localGearPlan } from '../../src/meta/gearPlan';
import { readSummary, seatBuild, summaryFromProfile } from '../../src/meta/summary';
import { readMessage } from '../../src/net/validate';

function charm(uid: string, level: number) {
  return gradedItem(uid, getItemBase('chm.keen')!, 'blue', level,
    [{attr:'attunement', q:1}, {attr:'resolve', q:1}]);
}

test('shared gear has one backpack entry, one upgrade cost and one last release across save and reload', () => {
  const p = newProfile();
  const shared = charm('shared', 35);
  p.inventory.push(shared);
  const count = backpack(p).size;
  assert.ok(meta.equip(p, 'mage', shared.uid));
  assert.ok(meta.equip(p, 'tank', shared.uid));
  assert.ok(!meta.equip(p, 'mage', shared.uid));
  assert.equal(backpack(p).size, count);
  assert.strictEqual(p.roles.mage.gear.charm, p.roles.tank.gear.charm);
  assert.equal(meta.salvage(p, shared.uid), 0);
  // A stale loose copy should not grant a second item or allow salvage.
  p.inventory.push(structuredClone(shared));
  assert.equal(meta.salvage(p, shared.uid), 0);
  const loaded = parseProfile(JSON.stringify(p, itemRecord));
  assert.ok(loaded.ok);
  const q = loaded.profile;
  const item = q.roles.mage.gear.charm!;
  assert.strictEqual(q.roles.tank.gear.charm, item);
  assert.equal(q.inventory.some(it => it.uid === shared.uid), false);
  q.shards = 1000;
  const cost = meta.upgradeCost(item);
  assert.ok(meta.upgradeItem(q, item.uid));
  const refine = refinementCost(item, 1)!;
  assert.ok(refineItem(q, item.uid, 1));
  assert.equal(q.shards, 1000 - cost - refine);
  assert.equal(q.roles.tank.gear.charm!.upgrade, 1);
  assert.deepEqual(q.roles.tank.gear.charm!.lines[1], {attr:'resolve', q:1, rank:1});
  assert.ok(meta.unequip(q, 'tank', 'charm'));
  assert.equal(meta.salvage(q, item.uid), 0);
  assert.deepEqual(backpack(q).get(item.uid)!.wearers, [{cls:'mage', role:'dps'}]);
  assert.ok(meta.unequip(q, 'mage', 'charm'));
  assert.equal(q.inventory.filter(it => it.uid === item.uid).length, 1);
  assert.ok(meta.salvage(q, item.uid) > 0);
  assert.equal(meta.salvage(q, item.uid), 0);
});

test('inactive roles retain shared items and replacing one slot preserves every other wearer', () => {
  const p = newProfile();
  const piece = charm('multi', 41);
  p.inventory.push(piece, charm('better', 51));
  assert.ok(meta.equip(p, 'paladin', piece.uid));
  p.roles.paladin.spec = 2;
  assert.ok(meta.equip(p, 'paladin', piece.uid));
  assert.ok(meta.equip(p, 'healer', piece.uid));
  assert.ok(meta.autoEquip(p, 'paladin').includes('charm'));
  assert.equal(gearForRole(p, 'paladin').charm?.uid, 'better');
  assert.equal(meta.salvage(p, piece.uid), 0);
  const saved = parseProfile(JSON.stringify(p, itemRecord));
  assert.ok(saved.ok);
  const q = saved.profile;
  assert.strictEqual(gearForRole(q,'paladin','tank').charm, q.roles.healer.gear.charm);
  assert.equal(gearForRole(q,'paladin').charm?.uid, 'better');
  assert.ok(meta.unequip(q, 'healer', 'charm'));
  assert.equal(meta.salvage(q, piece.uid), 0);
  assert.deepEqual(backpack(q).get(piece.uid)!.wearers, [{cls:'paladin', role:'tank'}]);
  assert.ok(meta.equip(q, 'tank', piece.uid));
});

test('auto-equip chooses the highest wearable level per slot then matches the active specialization', () => {
  const p = newProfile();
  const base = getItemBase('wpn.gloamfangs')!;
  const physical = gradedItem('phys', base, 'white', 60, [{attr:'physAtk',q:1}]);
  const magical = gradedItem('magic', base, 'white', 60, [{attr:'magAtk',q:1}]);
  const heal = gradedItem('heal', getItemBase('wpn.lumenrod')!, 'white', 95, [{attr:'healAtk',q:1}]);
  p.inventory.push(physical, magical, heal, charm('top', 65), charm('weaker', 45));
  assert.ok(!meta.equip(p, 'tank', physical.uid));
  assert.ok(meta.equip(p, 'rogue', magical.uid));
  const size = backpack(p).size;
  for (const [cls, item] of [['mage', magical], ['rogue', physical]] as const) {
    meta.autoEquip(p, cls);
    assert.strictEqual(p.roles[cls].gear.weapon, item);
    assert.equal(p.roles[cls].gear.charm!.uid, 'top');
    assert.ok(readSummary(JSON.parse(JSON.stringify(summaryFromProfile(p, cls), itemRecord)), cls));
    assert.deepEqual(meta.autoEquip(p, cls), []);
    assert.equal(backpack(p).size, size);
    assert.equal(p.shards, 0);
  }
  const original = p.roles.paladin.gear.weapon;
  p.roles.paladin.spec = 1;
  meta.autoEquip(p, 'paladin');
  assert.strictEqual(gearForRole(p, 'paladin').weapon, magical);
  p.roles.paladin.spec = 2;
  meta.autoEquip(p, 'paladin');
  assert.strictEqual(gearForRole(p, 'paladin').weapon, heal);
  assert.strictEqual(p.roles.paladin.gear.weapon, original);
  const plan = localGearPlan(p, 'tank', {...p.companions, dps:'mage', dps2:'rogue'});
  assert.strictEqual(plan.dps!.charm.item, plan.dps2!.charm.item);
  assert.equal(plan.dps!.charm.item.uid, 'top');
});

test('auto-equip respects class locks and favors the current spec set at equal levels', () => {
  const p = newProfile();
  const sets = [0,1] as const;
  for (const index of sets) {
    const spec = specOf({classKey:'mage', spec:index});
    const set = SETS.find(s => s.spec === spec.id)!;
    for (const slot of ['helm','armor'] as const) {
      const item = gradedItem(set.id + slot, getItemBase(p.roles.mage.gear[slot]!.baseId)!, 'green', 50,
        [{attr:'maxHp',q:1},{attr:'resolve',q:1},{attr:'upwell',q:1}]);
      item.cls = 'mage';
      item.setId = set.id;
      p.inventory.push(item);
    }
  }
  for (const index of sets) {
    p.roles.mage.spec = index;
    meta.autoEquip(p, 'mage');
    const spec = specOf({classKey:'mage', spec:index});
    for (const slot of ['helm','armor'] as const) {
      const item = p.roles.mage.gear[slot]!;
      assert.equal(item.setId, SETS.find(s => s.spec === spec.id)!.id);
      assert.ok(!meta.equip(p, 'rogue', item.uid));
    }
  }
  meta.autoEquip(p,'rogue');
  for (const slot of GEAR_SLOTS) assert.ok(!p.roles.rogue.gear[slot]?.setId);
});

test('returned starters cannot overflow a LAN seat or crowd new loot out of the backpack', () => {
  const p = newProfile();
  for (const cls of CLASS_KEYS) {
    if (cls !== 'mage') for (const slot of GEAR_SLOTS) meta.unequip(p, cls, slot);
  }
  assert.ok(p.inventory.length > INVENTORY_CAP);
  assert.equal(storedLootCount(p), 0);
  const reward = meta.applyRunResult(p, {
    dungeonId:'dg.emberfall', depth:1, affixes:[], partyMode:'party', role:'dps', classKey:'mage',
    success:true, timed:true, upgrade:1, elapsed:400, timeLimit:500, finalTime:410,
    deaths:1, deathLimit:8, beats:[], tokens:0, forcesPct:1, members:[], score:1000,
  }, makeRng(22));
  assert.ok(reward.items.length > 0);
  assert.equal(storedLootCount(p), reward.items.length);
  p.inventory.push(charm('high', 50));
  const before = p.inventory.map(i => i.uid);
  const seat = seatBuild(p, 'mage');
  assert.equal(seat.bag.length, INVENTORY_CAP);
  assert.equal(seat.bag[0].uid, 'high');
  assert.ok(readMessage(JSON.parse(JSON.stringify({type:'sit', seat:'dps', classKey:'mage', ...seat}, itemRecord))));
  assert.deepEqual(p.inventory.map(i => i.uid), before);
});
