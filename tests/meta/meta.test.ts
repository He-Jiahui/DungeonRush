import { renderMsg } from '../../src/i18n/messages';
import {setLocale} from '../../src/i18n';
/**
 * Meta-progression behaviour: persistence (round-trip, migration, corrupt/newer-save fallback), talents, gear math,
 * member specs (mods applied without touching the registry) and run rewards.
 */
import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AbilityDef, EffectDef, Item, Profile, Role, RunResult } from '../../src/core/types';
import { GEAR_SLOTS } from '../../src/core/types';
import { makeRng } from '../../src/core/math';
import { getAbility } from '../../src/core/registry';
import { getItemBase, getPerk, makeItem, registerClassContent } from '../../src/data';
import {
  BACKUP_KEY, LEVEL_CAP, PROFILE_KEY, PROFILE_VERSION, UNREADABLE_KEY, createMemoryStore, kitAbilityIds, meta, newProfile, setStore,
} from '../../src/meta';
import type { KeyValueStore } from '../../src/meta';

registerClassContent();

let store: KeyValueStore;
beforeEach(() => {
  store = createMemoryStore();
  setStore(store);
});

const ROLES: Role[] = ['tank', 'dps', 'healer'];
const BASELINE: Record<Role, { maxHp: number; armor: number }> = {
  tank: { maxHp: 1755.25, armor: 0.285 }, dps: { maxHp: 1105.25, armor: 0.1 }, healer: { maxHp: 1005.25, armor: 0.08 },
};

function runResult(over: Partial<RunResult> = {}): RunResult {
  return {
    dungeonId: 'dg.emberfall', depth: 1, affixes: [], partyMode: 'party', role: 'dps', success: true, timed: true, upgrade: 1,
    elapsed: 400, timeLimit: 500, finalTime: 410, deaths: 1, deathLimit: 8, beats: [], tokens: 0, forcesPct: 1, members: [], score: 1000, ...over,
  };
}
/** put a hand-made item into the inventory */
function loot(p: Profile, baseId: string, rarity: import('../../src/core/types').Rarity, ilvl: number, uid: string, perkId?: string): Item {
  const base = getItemBase(baseId)!;
  const it = makeItem(uid, base, rarity, ilvl, base.secondaries.slice(0, 1), perkId ? getPerk(perkId) : undefined);
  p.inventory.push(it);
  return it;
}
function powerSum(effs: EffectDef[] | undefined): number {
  let n = 0;
  for (const e of effs ?? []) {
    if (e.type === 'damage') n += e.amount.power ?? 0;
    if (e.type === 'damage') n += powerSum(e.onHit);
    if (e.type === 'projectile') n += powerSum(e.onHit) + powerSum(e.onExpire);
    if (e.type === 'zone') n += powerSum(e.onTick);
    if (e.type === 'dash') n += powerSum(e.onArrive);
    if (e.type === 'detonate') n += powerSum(e.bonus);
  }
  return n;
}
const abilityIn = (list: AbilityDef[], id: string): AbilityDef => list.find((a) => a.id === id)!;

// ───────── profile & persistence ─────────

test('a new profile has starter gear on every role and stats at the depth-1 baselines', () => {
  const p = meta.loadProfile();
  assert.equal(p.version, PROFILE_VERSION);
  assert.equal(p.sealDepth, 6);
  for (const role of ROLES) {
    const rp = p.roles[role];
    assert.equal(rp.level, 1);
    for (const slot of GEAR_SLOTS) assert.equal(rp.gear[slot]?.grade, 'white', role + ' ' + slot);
    const s = meta.computeStats(p, role);
    assert.ok(s.power === 90 && ((role==='healer'?s.healAtk:Math.max(s.physAtk??0,s.magAtk??0))??0)>=10, role + ' power ' + s.power);
    assert.ok(Math.abs(s.maxHp - BASELINE[role].maxHp) <= 1, role + ' hp ' + s.maxHp);
    assert.ok(Math.abs(s.armor - BASELINE[role].armor) < 0.001, role + ' armor ' + s.armor);
    assert.equal(s.moveSpeed, 6);
    assert.equal(meta.gearScore(p, role), 10);
  }
  assert.equal(meta.computeStats(p, 'tank').threatMult, 4);
});

test('save → load round-trips the whole profile', () => {
  const p = newProfile();
  p.shards = 321;
  p.roles.tank.level = 7;
  p.roles.tank.xp = 55;
  p.roles.tank.talents = { 'tank.t.hide': 2, 'tank.t.drills': 1 };
  p.bestDepth['dg.emberfall'] = 4;
  p.sealDepth = 6;
  p.settings.fov = 75;
  loot(p, 'wpn.thornpair', 'epic', 29, 'it-a', 'perk.dps.dash');
  meta.saveProfile(p);
  const back = meta.loadProfile();
  assert.deepEqual(back, p);
});

test('an unversioned save migrates to the current version and keeps its data', () => {
  store.set(PROFILE_KEY, JSON.stringify({ shards: 40, sealDepth: 3, roles: { healer: { level: 4, xp: 10 } }, lastRole: 'healer' }));
  const p = meta.loadProfile();
  assert.equal(p.version, PROFILE_VERSION);
  assert.equal(p.shards, 40);
  assert.equal(p.sealDepth, 6);
  assert.equal(p.roles.healer.level, 4);
  assert.equal(p.roles.healer.gear.weapon?.baseId, 'wpn.lumenrod', 'missing gear is filled with starters');
  assert.equal(p.lastRole, 'healer');
  assert.deepEqual(p.settings, meta.defaultSettings());
});

test('a corrupt primary save falls back to the backup and is preserved, never throwing', () => {
  const good = newProfile();
  good.shards = 77;
  meta.saveProfile(good);
  const newer = newProfile();
  newer.shards = 99;
  meta.saveProfile(newer); // the 77-shard save is now the backup
  assert.ok(store.get(BACKUP_KEY));
  store.set(PROFILE_KEY, '{"version":1,"shards":12,"rol'); // truncated write
  const p = meta.loadProfile();
  assert.equal(p.shards, 77);
  assert.equal(store.get(UNREADABLE_KEY), '{"version":1,"shards":12,"rol');
});

test('garbage with no backup yields a fresh profile; a newer-version save is refused but kept', () => {
  store.set(PROFILE_KEY, 'not json at all');
  assert.equal(meta.loadProfile().shards, 0);
  const future = JSON.stringify({ ...newProfile(), version: PROFILE_VERSION + 1, shards: 5000 });
  store.set(PROFILE_KEY, future);
  const p = meta.loadProfile();
  assert.equal(p.shards, 0);
  assert.equal(store.get(UNREADABLE_KEY), future);
});

test('load repairs out-of-range and tampered fields', () => {
  const raw = JSON.parse(JSON.stringify(newProfile()));
  raw.shards = -50;
  raw.sealDepth = 'deep';
  raw.roles.dps.level = 999;
  raw.roles.dps.talents = { 'dps.t.eclipse': 1 }; // capstone without its gate: illegal
  raw.roles.tank.gear.weapon.stats = [{ stat: 'power', add: 99999 }];
  raw.inventory = [{ uid: 'x', baseId: 'no.such.base', rarity: 'rare' }, null, 42];
  raw.settings.masterVolume = 7;
  store.set(PROFILE_KEY, JSON.stringify(raw));
  const p = meta.loadProfile();
  assert.equal(p.shards, 0);
  assert.equal(p.sealDepth, 6);
  assert.equal(p.roles.dps.level, LEVEL_CAP);
  assert.deepEqual(p.roles.dps.talents, {});
  assert.equal(p.roles.tank.gear.weapon?.stats[0].add, 11.5, 'stats are re-derived from the item tables');
  assert.equal(p.inventory.length, 0);
  assert.equal(p.settings.masterVolume, 1);
});

test('resetProfile wipes progress but keeps settings', () => {
  const p = newProfile();
  p.shards = 500;
  p.settings.shake = 0.25;
  meta.saveProfile(p);
  const fresh = meta.resetProfile();
  assert.equal(fresh.shards, 0);
  assert.equal(fresh.settings.shake, 0.25);
  assert.equal(meta.loadProfile().shards, 0);
});

// ───────── levels & talents ─────────

test('xp curve rises and talent points follow level', () => {
  for (let l = 1; l < LEVEL_CAP; l++) assert.ok(meta.xpToNext(l + 1) > meta.xpToNext(l));
  const p = newProfile();
  assert.deepEqual(meta.talentPoints(p, 'tank'), { total: 1, spent: 0, free: 1 });
  p.roles.tank.level = 20;
  assert.equal(meta.talentPoints(p, 'tank').total, 20);
});

test('talent allocation rules give readable reasons', () => {
  setLocale('en');
  const p = newProfile();
  const r1 = meta.canAllocate(p, 'tank', 'tank.t.drills');
  assert.equal(r1.ok, false);
  assert.match(renderMsg(r1.reason!), /Spend 2 more points in Endure/);
  assert.equal(meta.allocate(p, 'tank', 'tank.t.hide'), true);
  const r2 = meta.canAllocate(p, 'tank', 'tank.t.hide');
  assert.equal(r2.ok, false);
  assert.match(renderMsg(r2.reason!), /No talent points left/);
  p.roles.tank.level = 10;
  assert.ok(meta.allocate(p, 'tank', 'tank.t.hide'));
  assert.ok(meta.allocate(p, 'tank', 'tank.t.drills'), 'tier 1 opens after 2 points');
  assert.match(renderMsg(meta.canAllocate(p, 'tank', 'tank.t.bracing').reason!), /Spend 1 more point in Endure/);
  assert.equal(meta.canAllocate(p, 'tank', 'nope').ok, false);
  for (let i = 0; i < 3; i++) meta.allocate(p, 'tank', 'tank.t.hide');
  assert.match(renderMsg(meta.canAllocate(p, 'tank', 'tank.t.hide').reason!), /max rank/);
  assert.equal(meta.canAllocate(p, 'tank', 'dps.t.keen').ok, false, 'other class talents are unknown here');
  meta.refundTalents(p, 'tank');
  assert.deepEqual(meta.talentPoints(p, 'tank'), { total: 10, spent: 0, free: 10 });
});

test('talent stat mods change the sheet', () => {
  const p = newProfile();
  p.roles.tank.level = 5;
  const before = meta.computeStats(p, 'tank').maxHp;
  meta.allocate(p, 'tank', 'tank.t.hide');
  meta.allocate(p, 'tank', 'tank.t.hide');
  const after = meta.computeStats(p, 'tank').maxHp;
  assert.ok(Math.abs(after / before - 1.03 ** 2) < 1e-6);
});

// ───────── gear ─────────

test('equip swaps with the inventory and respects role restrictions', () => {
  const p = newProfile();
  const blades = loot(p, 'wpn.gloamfangs', 'rare', 17, 'it-blades');
  assert.equal(meta.equip(p, 'tank', 'it-blades'), false, 'tank cannot wield dps blades');
  assert.equal(meta.equip(p, 'dps', 'it-blades'), true);
  assert.equal(p.roles.dps.gear.weapon?.uid, blades.uid);
  assert.ok(p.inventory.some((i) => i.uid === 'starter-dps-weapon'));
  assert.equal(meta.equip(p, 'dps', 'missing'), false);
  const charm = loot(p, 'chm.keen', 'common', 15, 'it-charm');
  assert.equal(meta.equip(p, 'tank', charm.uid), true, 'shared charms fit any role');
  assert.equal(meta.unequip(p, 'tank', 'charm'), true);
  assert.equal(p.roles.tank.gear.charm, null);
  assert.equal(meta.unequip(p, 'tank', 'charm'), false);
  assert.equal(meta.gearScore(p, 'tank'), 43 / 4.8);
  assert.ok(meta.computeStats(p, 'dps').power > 100);
});

test('upgrades cost rising shards, add item level up to the cap and re-derive stats', () => {
  const p = newProfile();
  const it = loot(p, 'wpn.gloamfangs', 'common', 15, 'it-up');
  const costs: number[] = [];
  p.shards = 10_000;
  const cap = meta.upgradeCap(it);
  assert.equal(cap, 3);
  for (let i = 0; i < cap; i++) {
    costs.push(meta.upgradeCost(it));
    const shards = p.shards;
    assert.ok(meta.upgradeItem(p, it.uid));
    assert.equal(p.shards, shards - costs[i]);
  }
  assert.ok(costs[1] > costs[0] && costs[2] > costs[1], 'rising costs ' + costs.join(','));
  assert.equal(it.ilvl, 21);
  assert.equal(it.upgrade, 3);
  assert.equal(it.stats[0].add, 24);
  assert.equal(meta.upgradeItem(p, it.uid), false, 'capped');
  assert.equal(meta.upgradeCost(it), 0);
  const poor = newProfile();
  const it2 = loot(poor, 'wpn.gloamfangs', 'common', 15, 'it-poor');
  assert.equal(meta.upgradeItem(poor, it2.uid), false, 'not enough shards');
  assert.ok(meta.upgradeItem({ ...p, shards: 1000 }, 'starter-tank-weapon'), 'equipped items can be upgraded');
});

test('salvage refunds shards, more for rarer and upgraded items, and never touches equipped gear', () => {
  const p = newProfile();
  const c = loot(p, 'wpn.gloamfangs', 'common', 15, 'it-c');
  const m = loot(p, 'wpn.gloamfangs', 'mythic', 21, 'it-m');
  assert.ok(meta.salvageValue(m) > meta.salvageValue(c));
  const v0 = meta.salvageValue(c);
  p.shards = 1000;
  meta.upgradeItem(p, c.uid);
  assert.ok(meta.salvageValue(c) > v0);
  const shards = p.shards;
  const got = meta.salvage(p, c.uid);
  assert.equal(p.shards, shards + got);
  assert.ok(!p.inventory.includes(c));
  assert.equal(meta.salvage(p, 'starter-dps-weapon'), 0);
  assert.ok(p.roles.dps.gear.weapon);
});

// ───────── member specs ─────────

test('buildMemberSpec resolves the full kit with talent and perk mods, never mutating registry defs', () => {
  const snapshot = JSON.stringify(['tank.aegis', 'tank.slam', 'tank.bash3', 'tank.ult', 'tank.dodge'].map(getAbility));
  const p = newProfile();
  p.roles.tank.level = 20;
  for (const id of ['tank.t.hide', 'tank.t.hide', 'tank.t.drills', 'tank.t.drills', 'tank.t.bracing', 'tank.t.hide', 'tank.t.drills', 'tank.t.immovable',
    'tank.t.heavyhand', 'tank.t.heavyhand', 'tank.t.momentum', 'tank.t.momentum', 'tank.t.seismic', 'tank.t.heavyhand', 'tank.t.momentum', 'tank.t.aftershock']) {
    assert.ok(meta.allocate(p, 'tank', id), id);
  }
  const perkItem = loot(p, 'arm.bulwarkplate', 'mythic', 30, 'it-perk', 'perk.tank.roll');
  assert.ok(meta.equip(p, 'tank', perkItem.uid));
  const spec = meta.buildMemberSpec(p, 'tank', { isPlayer: true });
  assert.equal(spec.abilities.length, 10, 'eight equipped slots plus both chain steps');
  assert.equal(spec.loadout.a4, 'tank.bw.chain');
  assert.deepEqual(spec.abilities.map((a) => a.id), kitAbilityIds(meta.getClass('tank'), spec.loadout));
  assert.equal(abilityIn(spec.abilities, 'tank.aegis').cooldown, 21);
  const shield = abilityIn(spec.abilities, 'tank.aegis').effects.find((e) => e.type === 'shield');
  assert.ok(shield && shield.type === 'shield' && Math.abs((shield.amount.casterMaxHpPct ?? 0) - 0.08 * 1.1 ** 3) < 1e-9);
  assert.equal(abilityIn(spec.abilities, 'tank.slam').effects.length, getAbility('tank.slam').effects.length + 1, 'Braced Bash adds a shield');
  assert.ok(Math.abs(powerSum(abilityIn(spec.abilities, 'tank.bash3').effects) - 0.24 * 1.12 ** 3) < 1e-9);
  const charge = abilityIn(spec.abilities, 'tank.charge');
  assert.equal(charge.range, 11.5);
  const dash = charge.effects[0];
  assert.ok(dash.type === 'dash' && dash.distance === 11.5, 'range moves the dash distance');
  assert.ok(dash.type === 'dash' && dash.onArrive?.[0].type === 'damage' && dash.onArrive[0].shape.kind === 'circle' && Math.abs(dash.onArrive[0].shape.radius - 2.6 * 1.2) < 1e-9);
  assert.equal(abilityIn(spec.abilities, 'tank.ult').effects.length, getAbility('tank.ult').effects.length + 1);
  assert.equal(abilityIn(spec.abilities, 'tank.dodge').charges, 3, 'perk adds a dodge charge');
  assert.ok(spec.passives.includes('st.steadfast') && spec.passives.includes('st.immovable'));
  assert.equal(spec.isPlayer, true);
  assert.equal(spec.loadout.basic, 'tank.bash1');
  assert.equal(spec.stats.power, meta.computeStats(p, 'tank').power);
  assert.equal(JSON.stringify(['tank.aegis', 'tank.slam', 'tank.bash3', 'tank.ult', 'tank.dodge'].map(getAbility)), snapshot, 'registry defs untouched');
  spec.abilities[0].cooldown = 99;
  assert.equal(getAbility(spec.abilities[0].id).cooldown, 0, 'spec abilities are independent copies');
});

test('duration and radius mods reach nested statuses and zones', () => {
  const p = newProfile();
  p.roles.healer.level = 20;
  for (const id of ['heal.t.hands', 'heal.t.hands', 'heal.t.swift', 'heal.t.swift', 'heal.t.linger', 'heal.t.linger']) assert.ok(meta.allocate(p, 'healer', id), id);
  const spec = meta.buildMemberSpec(p, 'healer', { isPlayer: true });
  const zone = abilityIn(spec.abilities, 'heal.sanctuary').effects[0];
  assert.ok(zone.type === 'zone' && Math.abs(zone.duration - 6 * 1.44) < 1e-9);
  assert.ok(Math.abs(abilityIn(spec.abilities, 'heal.mend').castTime - 0.44) < 1e-9);
});

test('companions keep pace with the player: level, ~90% gear score, auto talents', () => {
  const p = newProfile();
  p.roles.dps.level = 12;
  for (const slot of GEAR_SLOTS) p.roles.dps.gear[slot]!.ilvl = 40;
  const tank = meta.buildMemberSpec(p, 'tank', { isPlayer: false, playerRole: 'dps' });
  const fresh = meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: false, playerRole: 'dps' });
  assert.equal(tank.isPlayer, false);
  assert.ok(tank.stats.maxHp > fresh.stats.maxHp * 1.5, 'companion hp grows with player progress');
  assert.ok((tank.stats.power+(tank.stats.physAtk??0)) > (fresh.stats.power+(fresh.stats.physAtk??0)) * 1.4, 'companion power grows with player progress');
  assert.ok(tank.passives.includes('st.immovable'), 'level-12 auto build reaches the Bulwark capstone');
  assert.ok(fresh.stats.power+(fresh.stats.physAtk??0)>=100, 'a fresh companion matches starter stats');
  assert.equal(abilityIn(tank.abilities, 'tank.aegis').cooldown < 30, true, 'auto talents modify abilities');
});

// ───────── run rewards ─────────

test('a timed clear grants xp, shards, loot and deepens the seal', () => {
  const p = newProfile();
  const r = meta.applyRunResult(p, runResult({ depth: 3, upgrade: 2 }), makeRng(1));
  assert.equal(p.sealDepth, 6);
  assert.equal(r.sealDelta, 0);
  assert.equal(r.sealDepth, 6);
  assert.ok(r.newBest);
  assert.equal(p.bestDepth['dg.emberfall'], 3);
  assert.equal(r.items.length, 4);
  assert.ok(r.items.some((i) => !['white','green'].includes(i.grade)), 'timed clears guarantee a rare or better');
  for (const it of r.items) assert.ok(it.grade !== 'white' && it.ilvl >= 10, 'depth-3 loot ' + it.ilvl);
  assert.equal(p.inventory.length, 4);
  assert.equal(p.shards, r.shards);
  assert.equal(r.xpGained, Math.round((100 + 120) * 1.55));
  assert.equal(p.roles.dps.level, 2);
  assert.equal(r.levelsGained, 1);
  assert.equal(p.runsCompleted, 1);
  assert.equal(p.lastDungeon, 'dg.emberfall');
});

test('the seal never lowers; overtime and failures do not deepen it', () => {
  const p = newProfile();
  p.sealDepth = 8;
  const r1 = meta.applyRunResult(p, runResult({ depth: 2, upgrade: 3 }), makeRng(2));
  assert.equal(p.sealDepth, 8);
  assert.equal(r1.sealDelta, 0);
  const r2 = meta.applyRunResult(p, runResult({ depth: 8, timed: false, upgrade: 0 }), makeRng(3));
  assert.equal(r2.sealDelta, 0);
  assert.equal(r2.items.length, 3, 'overtime awards the base, depth-three and depth-five drops');
  const r3 = meta.applyRunResult(p, runResult({ depth: 8, success: false, timed: false, upgrade: 0, failReason: 'deaths' }), makeRng(4));
  assert.equal(p.sealDepth, 8);
  assert.equal(r3.items.length, 1);
  assert.ok(r3.xpGained < r2.xpGained);
  const r4 = meta.applyRunResult(p, runResult({ success: false, timed: false, upgrade: 0, failReason: 'abandoned' }), makeRng(5));
  assert.equal(r4.items.length, 0);
  assert.equal(p.timedClears, 1);
  assert.equal(p.records['dg.emberfall'].depth, 2);
  assert.equal(p.runsCompleted, 2, 'both boss kills count, failures do not');
});

test('loot is deterministic for a seed and mostly for the played role', () => {
  const a = meta.applyRunResult(newProfile(), runResult({ depth: 6, upgrade: 3 }), makeRng(42));
  const b = meta.applyRunResult(newProfile(), runResult({ depth: 6, upgrade: 3 }), makeRng(42));
  assert.deepEqual(a.items, b.items);
  let forRole = 0;
  let total = 0;
  const p = newProfile();
  const rng = makeRng(9);
  for (let i = 0; i < 60; i++) {
    const r = meta.applyRunResult(p, runResult({ role: 'healer', depth: 4 }), rng);
    for (const it of r.items) {
      total++;
      const base = getItemBase(it.baseId)!;
      if (base.role === undefined || base.role === 'healer') forRole++;
    }
    p.inventory.length = 0;
  }
  assert.ok(forRole / total > 0.65, 'played-role share ' + (forRole / total).toFixed(2));
});

test('levelling stops at the cap and loot beyond the inventory cap is salvaged', () => {
  const p = newProfile();
  for (let i = 0; i < 400; i++) meta.applyRunResult(p, runResult({ depth: 10, upgrade: 3 }), makeRng(i));
  assert.equal(p.roles.dps.level, LEVEL_CAP);
  assert.equal(p.roles.dps.xp, 0);
  assert.ok(p.inventory.length <= 60);
  assert.ok(Number.isFinite(p.shards) && p.shards > 0);
});

test('records respect legacy depth, timed clear order and malformed metadata', () => {
  const p = newProfile();
  const id = 'dg.emberfall';
  p.bestDepth[id] = 6;
  const clear = (depth: number, upgrade: number, finalTime: number) => meta.applyRunResult(p, runResult({ depth, upgrade, finalTime }), makeRng(3));
  clear(5, 3, 20);
  assert.equal(Object.hasOwn(p.records,id), false);
  clear(6, 1, 40); clear(6, 2, 50); clear(6, 2, 45); clear(6, 1, 10);
  assert.equal(p.records[id].finalTime, 45);
  assert.equal(p.timedClears, 5);
  clear(7, 1, 60);
  assert.equal(p.records[id].depth, p.bestDepth[id]);
  store.set(PROFILE_KEY, JSON.stringify({...p, records:{[id]:{...p.records[id], depth:8}}}));
  const loaded = meta.loadProfile();
  assert.equal(loaded.bestDepth[id], 7);
  assert.deepEqual(loaded.records, {});
});
