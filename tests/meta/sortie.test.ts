import { test } from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { newProfile, parseProfile } from '../../src/meta/profile';
import { createSession } from '../../src/game/session';
import { getClass } from '../../src/core/registry';
import {
  recommended,
  presetKey,
  savePreset,
  usePreset,
  resolvePreset,
  deletePreset,
} from '../../src/meta/presets';
import { localGearPlan } from '../../src/meta/gearPlan';
installContent();

test('named four-skill picks survive storage and reach the spawned player', () => {
  const p = newProfile(),
    c = getClass('mage'),
    ids = recommended(c);
  [ids[0], ids[2]] = [ids[2], ids[0]];
  const a = savePreset(p, c, '  Test  ', ids)!;
  assert.equal(a.name, 'Test');
  assert.ok(usePreset(p, c, a.id));
  const run = createSession(
    { dungeonId: 'dg.emberfall', depth: 1, role: 'dps', classKey: 'mage', partyMode: 'solo' },
    p,
  );
  assert.deepEqual([run.player.loadout.a1, run.player.loadout.a2, run.player.loadout.a3], ids.slice(0, 3));
  assert.deepEqual(run.options.loadout, ids);
  for (let i = 1; i < 6; i++) assert.ok(savePreset(p, c, 'Copy', ids));
  assert.equal(savePreset(p, c, 'Excess', ids), null);
  assert.equal(savePreset(p, c, 'Broken', [ids[0], ids[0], ids[2], ids[3]]), null);
  a.skills[0] = 'removed';
  const loaded = parseProfile(JSON.stringify(p));
  assert.ok(loaded.ok);
  assert.equal(loaded.profile.skillPresets[presetKey(c)][0].skills[0], null);
  assert.deepEqual(resolvePreset(loaded.profile, c).skills, recommended(c));
  deletePreset(p, c, a.id);
  assert.equal(p.sortiePreset[presetKey(c)], undefined);
});

test('same-class seats reserve human gear, release passed-over pieces and claim each bag item once', () => {
  const p = newProfile(),
    picks = { ...p.companions, dps: 'mage', dps2: 'mage', dps3: 'mage' } as const;
  const item = p.roles.mage.gear.weapon!;
  item.ilvl = 22;
  p.inventory.push({ ...item, uid: 'spare', ilvl: 32 });
  const before = JSON.stringify(p),
    plan = localGearPlan(p, 'tank', picks);
  assert.equal(plan.dps!.weapon.item.uid, 'spare');
  assert.equal(plan.dps2!.weapon.item.uid, item.uid);
  assert.equal(plan.dps3!.weapon.source, 'standard');
  const shared = localGearPlan(p, 'mage', picks);
  assert.equal(shared.dps2!.weapon.item.uid, 'spare');
  assert.equal(shared.dps3!.weapon.source, 'standard');
  assert.equal(JSON.stringify(p), before);
  assert.deepEqual(localGearPlan(p, 'tank', picks), plan);
});

test('all local loan floors, greedy role-less picks and spawn stats agree with preview after salvage', async () => {
  const { meta } = await import('../../src/meta');
  const { GEAR_SLOTS } = await import('../../src/core/types');
  const { plannedItems } = await import('../../src/meta/gearPlan');
  const p = newProfile(),
    cls = 'mage',
    picks = p.companions;
  const opts = { role: 'dps', classKey: cls, dungeonId: 'dg.emberfall', depth: 1, partyMode: 'party' } as const;
  const baseline = localGearPlan(p, cls, picks);
  for (const [seat, gear] of Object.entries(baseline)) {
    const who = picks[seat as keyof typeof picks];
    const stats = (loan?: typeof p.inventory) =>
      meta.buildMemberSpec(p, who, { isPlayer: false, playerRole: cls, loan }).stats;
    assert.deepEqual(stats(plannedItems(gear)), stats());
  }
  const charm = {
    ...p.roles.mage.gear.charm!,
    uid: 'loan',
    ilvl: 50,
    stats: [{ stat: 'power' as const, add: 173 }],
  };
  p.inventory.push(charm);
  const plan = localGearPlan(p, cls, picks);
  assert.equal(plan.tank!.charm.item.uid, 'loan');
  for (const [seat, gear] of Object.entries(plan))
    for (const slot of GEAR_SLOTS)
      assert.ok(gear[slot].item.ilvl >= baseline[seat as keyof typeof plan]![slot].item.ilvl);
  const before = JSON.stringify(p),
    run = createSession(opts, p);
  for (const entity of run.world.party(true)) {
    const gear = plan[entity.partySeat!];
    const spec = meta.buildMemberSpec(p, entity.classKey!, {
      isPlayer: entity.id === run.playerId,
      playerRole: cls,
      loan: gear && plannedItems(gear),
    });
    assert.equal(entity.stats.power, spec.stats.power);
  }
  assert.equal(JSON.stringify(p), before);
  meta.salvage(p, 'loan');
  assert.deepEqual(localGearPlan(p, cls, picks), baseline);
});

test('loan tiebreaks use rarity, upgrade, active perk, source, lender seat and peer, then code-unit uid', async () => {
  const { comparePieces } = await import('../../src/meta/gearPlan');
  const p = newProfile(),
    item = p.roles.tank.gear.weapon!;
  type Piece = import('../../src/meta/gearPlan').LoanPiece;
  const base: Piece = { item, source: 'bag', peerId: 2, ownerSeat: 'healer' };
  const first = (a: Piece, b: Piece) => {
    assert.ok(comparePieces(a, b, 'tank') < 0);
    assert.ok(comparePieces(b, a, 'tank') > 0);
  };
  first({ ...base, item: { ...item, ilvl: 30 } }, { ...base, item: { ...item, grade: 'yellow' } });
  first({ ...base, item: { ...item, grade: 'purple' } }, { ...base, item: { ...item, upgrade: 3 } });
  first({ ...base, item: { ...item, upgrade: 1 } }, base);
  first(
    { ...base, item: { ...item, perk: { id: 'shared', name: 'Shared', description: 'Shared', mods: [] } } },
    base,
  );
  first({ ...base, source: 'equipped' }, base);
  first(base, { ...base, source: 'standard' });
  first({ ...base, ownerSeat: 'tank' }, base);
  first({ ...base, peerId: 1 }, base);
  first({ ...base, item: { ...item, uid: 'Z' } }, { ...base, item: { ...item, uid: 'a' } });
});

test('a Sanctum sortie keeps its named mixed-pool kit, role gear and companion loans after reload', async () => {
  const {chooseKit} = await import('../../src/meta/specPick');
  const {specOf} = await import('../../src/core/specs');
  const {seatBuild} = await import('../../src/meta/summary');
  const p = newProfile(), cls = getClass('paladin');
  const sanctum = specOf({classKey:'paladin',spec:2});
  const skills = [...sanctum.defaultLoadout.slice(0,3),'pal.ba.knellwave'];
  assert.ok(chooseKit(p,cls,2).ok);
  const preset = savePreset(p,cls,'Bell and lamp',skills)!;
  assert.ok(usePreset(p,cls,preset.id));
  p.inventory.push({...p.roles.tank.gear.weapon!,uid:'borrowed-maul',dropIlvl:50,ilvl:50});
  const loaded = parseProfile(JSON.stringify(p));
  assert.ok(loaded.ok);
  const profile = loaded.profile;
  assert.equal(resolvePreset(profile,cls).id,preset.id);
  const seat = seatBuild(profile,'paladin');
  assert.deepEqual(seat.loadout,skills);
  assert.equal(seat.summary.gear.weapon!.baseId,'wpn.lumenrod');
  const plan = localGearPlan(profile,'paladin',profile.companions);
  assert.equal(plan.healer,undefined);
  assert.equal(plan.tank!.weapon.item.uid,'borrowed-maul');
  const run = createSession({dungeonId:'dg.emberfall',role:'healer',spec:2,classKey:'paladin',depth:1,partyMode:'party'},profile);
  assert.equal(run.player.specId,sanctum.id);
  assert.equal(run.player.loadout.a4,skills[3]);
  assert.deepEqual(run.options.loadout,skills);
  assert.ok(chooseKit(profile,cls,2,sanctum.defaultLoadout).ok);
  assert.equal(profile.sortiePreset[presetKey(cls,2)],undefined);
  assert.ok(usePreset(profile,cls,preset.id));
});
