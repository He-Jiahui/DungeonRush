/**
 * Several classes per seat in the profile: version-1 saves, validation of lastClass / companions, per-class progress,
 * starter gear per class and class-scoped gear perks. Runs with whatever classes are registered; a seat with a single
 * registered class gets a test-only stand-in (tests/meta/standin.ts).
 */
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import type { ClassKey, Item, RunResult } from '../../src/core/types';
import { CLASS_KEYS, CLASS_ROLE, GEAR_SLOTS, ROLES } from '../../src/core/types';
import { makeRng } from '../../src/core/math';
import { hasClass } from '../../src/core/registry';
import { getItemBase, getPerk, makeItem, perkActiveFor, registerClassContent } from '../../src/data';
import { PROFILE_KEY, createMemoryStore, meta, newProfile, setStore } from '../../src/meta';
import type { KeyValueStore } from '../../src/meta';
import { secondClass } from './standin';

registerClassContent();
const ALT = { tank: secondClass('tank'), dps: secondClass('dps'), healer: secondClass('healer') };

let store: KeyValueStore;
beforeEach(() => {
  store = createMemoryStore();
  setStore(store);
});

/** a save exactly as a version-1 build (three classes, keyed by role) wrote it */
function v1Save(): Record<string, unknown> {
  const p = JSON.parse(JSON.stringify(newProfile())) as Record<string, unknown> & { roles: Record<string, unknown> };
  for (const k of Object.keys(p.roles)) if (!ROLES.includes(k as never)) delete p.roles[k];
  delete p.lastClass;
  delete p.companions;
  return p;
}

test('a version-1 save loads with fresh progress for every later class and defaulted picks', () => {
  const raw = v1Save() as Record<string, unknown> & { roles: Record<string, { level: number }> };
  raw.roles.healer.level = 6;
  raw.roles.tank.level = 3;
  raw.lastRole = 'healer';
  (raw.roles as Record<string, unknown>).warlock = { level: 20 }; // unknown key: ignored
  store.set(PROFILE_KEY, JSON.stringify(raw));
  const p = meta.loadProfile();
  assert.equal(p.roles.healer.level, 6);
  assert.equal(p.roles.tank.level, 3);
  assert.deepEqual(Object.keys(p.roles).sort(), [...CLASS_KEYS].sort(), 'one entry per known class, unknown keys dropped');
  for (const k of CLASS_KEYS) {
    if (ROLES.includes(k as never)) continue;
    const rp = p.roles[k];
    assert.equal(rp.level, 1, k);
    assert.equal(rp.xp, 0, k);
    assert.deepEqual(rp.talents, {}, k);
    for (const slot of GEAR_SLOTS) {
      const it = rp.gear[slot];
      assert.ok(it && it.rarity === 'common' && it.uid === 'starter-' + k + '-' + slot, k + ' ' + slot + ' starter piece');
      const base = getItemBase(it.baseId)!;
      assert.ok(base.role === undefined || base.role === CLASS_ROLE[k], k + ' wears its seat\'s starter base');
    }
  }
  assert.equal(p.lastClass, 'healer', 'lastClass comes from lastRole');
  assert.equal(p.lastRole, 'healer');
  assert.deepEqual(p.companions, { tank: 'tank', dps: 'dps', dps2: 'mage', dps3: 'rogue', healer: 'healer' });
});

test('every class starts with its own starter uids (no uid is shared between classes)', () => {
  const p = newProfile();
  const uids = CLASS_KEYS.flatMap((k) => GEAR_SLOTS.map((s) => p.roles[k].gear[s]!.uid));
  assert.equal(new Set(uids).size, uids.length);
  assert.equal(p.roles.tank.gear.weapon!.uid, 'starter-tank-weapon', 'founding classes keep their version-1 uids');
});

test('round-trip keeps lastClass, companions and per-class progress', () => {
  const p = newProfile();
  p.lastClass = ALT.dps;
  p.lastRole = 'dps';
  p.companions = { tank: ALT.tank, dps: 'dps', dps2: 'rogue', dps3: 'mage', healer: ALT.healer };
  p.roles[ALT.dps].level = 9;
  p.roles[ALT.dps].xp = 12;
  meta.saveProfile(p);
  const saved = JSON.parse(store.get(PROFILE_KEY)!);
  assert.equal(saved.version, 1, 'still a version-1 save, so a version-1 build can read it');
  assert.ok(saved.roles.tank && saved.roles.dps && saved.roles.healer, 'version-1 keys are still there');
  assert.equal(saved.lastRole, CLASS_ROLE[saved.lastClass as ClassKey], 'lastRole stays the seat of lastClass');
  const back = meta.loadProfile();
  assert.deepEqual(back, p);
});

test('load repairs lastClass and companion picks that are unknown, unregistered or in the wrong seat', () => {
  const raw = JSON.parse(JSON.stringify(newProfile()));
  raw.lastClass = 'warlock';
  raw.lastRole = 'tank';
  raw.companions = { tank: ALT.dps, dps: 'necromancer', healer: ALT.healer };
  store.set(PROFILE_KEY, JSON.stringify(raw));
  const p = meta.loadProfile();
  assert.equal(p.lastClass, 'tank');
  assert.equal(p.lastRole, 'tank');
  assert.deepEqual(p.companions, { tank: 'tank', dps: 'dps', dps2: 'mage', dps3: 'rogue', healer: ALT.healer });

  // a class whose kit this build does not ship is repaired to the founding class of its seat
  const missing = CLASS_KEYS.find((k) => !hasClass(k));
  if (missing) {
    const seat = CLASS_ROLE[missing];
    const raw2 = JSON.parse(JSON.stringify(newProfile()));
    raw2.lastClass = missing;
    raw2.lastRole = seat;
    raw2.companions = { ...raw2.companions, [seat]: missing };
    store.set(PROFILE_KEY, JSON.stringify(raw2));
    const q = meta.loadProfile();
    assert.equal(q.lastClass, seat, missing + ' is not registered');
    assert.equal(q.companions[seat], seat);
  }
});

test('lastRole is kept equal to the seat of lastClass even when a save disagrees', () => {
  const raw = JSON.parse(JSON.stringify(newProfile()));
  raw.lastClass = ALT.healer;
  raw.lastRole = 'tank';
  store.set(PROFILE_KEY, JSON.stringify(raw));
  const p = meta.loadProfile();
  assert.equal(p.lastClass, ALT.healer);
  assert.equal(p.lastRole, 'healer');
});

test('talents, xp and gear are per class: two classes of one seat never share progress', () => {
  const p = newProfile();
  p.roles.dps.level = 20;
  p.roles[ALT.dps].level = 5;
  assert.equal(meta.talentPoints(p, 'dps').total, 20);
  assert.equal(meta.talentPoints(p, ALT.dps).total, 5);
  const alt = meta.getClass(ALT.dps);
  const first = alt.talents.find((t) => t.tier === 0)!;
  assert.ok(meta.allocate(p, ALT.dps, first.id));
  assert.equal(p.roles[ALT.dps].talents[first.id], 1);
  assert.deepEqual(p.roles.dps.talents, {});
  assert.ok(!meta.allocate(p, 'dps', first.id), 'another class\'s talent is unknown to the founding class');
  // gear of the seat can be worn by both classes of the seat, never by another seat
  const blades = makeItem('it-blades', getItemBase('wpn.thornpair')!, 'rare', 20);
  p.inventory.push(blades);
  assert.ok(!meta.equip(p, ALT.tank, blades.uid));
  assert.ok(meta.equip(p, ALT.dps, blades.uid));
  assert.equal(p.roles[ALT.dps].gear.weapon?.uid, blades.uid);
  assert.equal(p.roles.dps.gear.weapon?.uid, 'starter-dps-weapon');
});

test('a class perk works for its own class and is inert on another class of the same seat', () => {
  const perk = getPerk('perk.dps.dash')!;
  assert.equal(perk.cls, 'dps');
  const item: Item = makeItem('it-perk', getItemBase('arm.gloamleathers')!, 'mythic', 30, [], perk);
  assert.equal(perkActiveFor(item, 'dps'), true);
  assert.equal(perkActiveFor(item, ALT.dps), false);
  const shared = makeItem('it-shared', getItemBase('chm.keen')!, 'mythic', 30, [], getPerk('perk.honed'));
  assert.equal(perkActiveFor(shared, ALT.dps), true, 'shared perks work for anyone');

  const p = newProfile();
  p.inventory.push(item);
  assert.ok(meta.equip(p, ALT.dps, item.uid), 'the item is still wearable by the seat');
  const before = meta.buildMemberSpec(newProfile(), ALT.dps, { isPlayer: true });
  const after = meta.buildMemberSpec(p, ALT.dps, { isPlayer: true });
  assert.deepEqual(after.abilities, before.abilities, 'the founding perk changes nothing on another class');
  const q = newProfile();
  q.inventory.push(makeItem('it-perk2', getItemBase('arm.gloamleathers')!, 'mythic', 30, [], perk));
  assert.ok(meta.equip(q, 'dps', 'it-perk2'));
  const own = meta.buildMemberSpec(q, 'dps', { isPlayer: true });
  assert.equal(own.abilities.find((a) => a.id === 'dps.dodge')!.charges, 3, 'and works on its own class');
});

function result(over: Partial<RunResult>): RunResult {
  return {
    dungeonId: 'dg.emberfall', depth: 4, affixes: [], partyMode: 'party', role: 'dps', success: true, timed: true, upgrade: 2,
    elapsed: 400, timeLimit: 500, finalTime: 410, deaths: 0, deathLimit: 8, beats: [], tokens: 0, forcesPct: 100, members: [], score: 1000, ...over,
  };
}

test('xp, loot perks and "last played" go to the class that was played', () => {
  const p = newProfile();
  const r = meta.applyRunResult(p, result({ classKey: ALT.dps }), makeRng(3));
  assert.ok(r.xpGained > 0);
  assert.ok(p.roles[ALT.dps].level > 1 || p.roles[ALT.dps].xp > 0, 'xp on the played class');
  assert.equal(p.roles.dps.level, 1);
  assert.equal(p.roles.dps.xp, 0, 'nothing on the founding class of the seat');
  assert.equal(p.lastClass, ALT.dps);
  assert.equal(p.lastRole, 'dps');

  // over many drops: every class perk on a damage-seat base belongs to the played class
  const rng = makeRng(11);
  let classPerks = 0;
  for (let i = 0; i < 80; i++) {
    const q = newProfile();
    const rr = meta.applyRunResult(q, result({ classKey: ALT.dps, depth: 8, upgrade: 3 }), rng);
    for (const it of rr.items) {
      const cls = it.perk ? getPerk(it.perk.id)?.cls : undefined;
      if (!cls) continue;
      if (getItemBase(it.baseId)!.role === 'dps') {
        classPerks++;
        assert.equal(cls, ALT.dps, it.perk!.id + ' rolled for ' + ALT.dps);
      } else {
        assert.equal(CLASS_ROLE[cls], getItemBase(it.baseId)!.role, 'off-seat items roll perks of their own seat');
      }
    }
  }
  assert.ok(classPerks > 0, 'some class perks dropped');

  // a classKey that does not fill the result's seat is ignored (the seat's founding class gets the xp)
  const s = newProfile();
  meta.applyRunResult(s, result({ role: 'tank', classKey: ALT.dps }), makeRng(4));
  assert.ok(s.roles.tank.level > 1 || s.roles.tank.xp > 0);
  assert.equal(s.lastClass, 'tank');
});

test('companions build from their own class at the player\'s level and gear score', () => {
  const p = newProfile();
  p.roles[ALT.dps].level = 12;
  const tank = meta.buildMemberSpec(p, ALT.tank, { isPlayer: false, playerRole: ALT.dps });
  const cls = meta.getClass(ALT.tank);
  assert.equal(tank.classKey, ALT.tank);
  assert.equal(tank.classId, cls.id);
  assert.equal(tank.role, 'tank');
  assert.deepEqual(tank.loadout, {...cls.loadout,...(cls.specs?.[0].defaultLoadout[3]?{a4:cls.specs[0].defaultLoadout[3]}:{})});
  const fresh = meta.buildMemberSpec(newProfile(), ALT.tank, { isPlayer: false, playerRole: ALT.dps });
  assert.ok(tank.stats.maxHp > fresh.stats.maxHp, 'companion keeps pace with the played class');
});

test('a three-seat save retains its picks, depth and progress and gains two independent DPS preferences', () => {
  const raw = { ...newProfile(), sealDepth: 6, companions: { tank: 'paladin', healer: 'priest', dps: 'rogue' } };
  raw.roles.mage.level = 8;
  store.set(PROFILE_KEY, JSON.stringify(raw));
  const p = meta.loadProfile();
  assert.deepEqual(p.companions, { ...raw.companions, dps2: 'mage', dps3: 'rogue' });
  assert.equal(p.sealDepth, 6);
  assert.equal(p.roles.mage.level, 8);
  store.set(PROFILE_KEY, JSON.stringify({ ...raw, companionSpecs:undefined, companions: { ...raw.companions, dps2: 'tank', dps3: 'mage' } }));
  assert.deepEqual(meta.loadProfile().companions, { ...raw.companions, dps2: 'mage', dps3: 'mage' });
});

test('a newer-build companion key repairs just its seat; saving the repair is stable', () => {
  const p = newProfile();
  p.roles.rogue.level = 7;
  p.sealDepth = 8;
  p.inventory.push(makeItem('saved-loot', getItemBase('arm.gloamleathers')!, 'rare', 7));
  Object.assign(p.companions, {tank:'paladin', healer:'priest', dps:'rogue', dps3:'mage'});
  store.set(PROFILE_KEY, JSON.stringify({...p, companions:{...p.companions,dps2:'hunter'}}));
  const repaired = meta.loadProfile();
  assert.deepEqual(repaired, p);
  meta.saveProfile(repaired);
  const first = store.get(PROFILE_KEY);
  meta.saveProfile(meta.loadProfile());
  assert.equal(store.get(PROFILE_KEY), first);
});
