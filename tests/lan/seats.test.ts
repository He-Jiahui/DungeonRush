import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createLanSession, createSession } from '../../src/game/session';
import { readSummary, summaryFromProfile } from '../../src/meta/summary';
import { newProfile } from '../../src/meta/profile';
import { chooseAnchor } from '../../src/ai/party';
import { listDungeons } from '../../src/run';
import { PARTY_SEATS, seatRole, type IGameSession, type PartySeat } from '../../src/core/types';
import { SEAT_DEFAULTS } from '../../src/core/party';
import { installContent } from '../../src/content';
installContent();
const p = newProfile();
const spec = (seat: PartySeat) => ({
  seat,
  classKey: SEAT_DEFAULTS[seat],
  summary: summaryFromProfile(p, SEAT_DEFAULTS[seat]),
});
const opts = {
  role: 'dps' as const,
  partyMode: 'party' as const,
  dungeonId: 'dg.emberfall',
  depth: 1,
  autoplay: true,
  seed: 726,
};
function finish(s: IGameSession) {
  for (let i = 0; i < 80000 && !s.run.result; i++) s.step();
  assert.ok(s.run.result?.success);
  return s.run.result;
}
for (const dg of listDungeons()) {
  for (const role of ['tank', 'dps', 'healer'] as const)
    test(`golden ${role} ${dg.id}`, () => {
      const o = { ...opts, role, dungeonId: dg.id };
      const { lan, ...r } = finish(createLanSession(o, [spec(role)], p.companions));
      assert.deepEqual({ ...r, members: r.members.map(({ human, seatName, ...m }) => m) }, finish(createSession(o, p)));
    });
  for (const seats of [PARTY_SEATS, ['dps', 'dps2', 'dps3'] as const, ['dps3'] as const])
    test(`${seats.join('+')} clears ${dg.id}`, () => {
      const r = finish(
        createLanSession(
          { ...opts, seat: seats[0], role: seatRole(seats[0]), dungeonId: dg.id },
          seats.map(spec),
          p.companions,
        ),
      );
      assert.equal(r.deathLimit, 13);
      assert.equal(r.members.filter((m) => m.human).length, seats.length);
    });
}
test('human excluded from collision numbering; resolve wrong-role AI picks', () => {
  const r = createLanSession({ ...opts, seat: 'dps3' }, [spec('dps3')], {
    dps: 'rogue',
    dps2: 'rogue',
    tank: 'healer',
  });
  const members = r.world.party(true);
  assert.deepEqual(
    members.filter((e) => e.companionOrdinal).map((e) => e.companionOrdinal),
    [1, 2],
  );
  assert.equal(members.find((e) => e.partySeat === 'tank')?.classKey, 'tank');
  assert.throws(() => createLanSession(opts, [{ ...spec('dps'), classKey: 'healer' }], {}));
});
test('class summary validation and sticky nearest living anchor', () => {
  const r = createLanSession(opts, [spec('dps'), spec('tank')], {});
  const [a, b, ai] = [
    r.player,
    r.world.party(true).find((e) => e.partySeat === 'tank')!,
    r.world.party(true).find((e) => e.partySeat === 'dps3')!,
  ];
  ai.pos = { x: 0, z: 0 };
  a.pos = { x: 5, z: 0 };
  b.pos = { x: 4.9, z: 0 };
  assert.equal(chooseAnchor(ai, [a, b], a), a);
  b.pos.x = 1;
  assert.equal(chooseAnchor(ai, [a, b], a), b);
  assert.equal(readSummary({ ...spec('tank').summary, talents: { unknown: 1 } }, 'mage'), null);
});
test('duplicate non-default picks keep offline builds and ordinals', () => {
  const picks = { ...p.companions, dps2: 'rogue', dps3: 'rogue' } as const;
  const o = { ...opts, classKey: 'rogue' as const, companions: picks };
  const { lan, ...r } = finish(
    createLanSession(o, [{ ...spec('dps'), classKey: 'rogue', summary: summaryFromProfile(p, 'rogue') }], picks),
  );
  assert.deepEqual({ ...r, members: r.members.map(({ human, seatName, ...m }) => m) }, finish(createSession(o, p)));
});
test('Party limits and scaling do not depend on the number of humans', () => {
  for (const depth of [1, 7, 20]) {
    const offline = createSession({ ...opts, depth }, p);
    for (const n of [1, 3, 5]) {
      const s = createLanSession({ ...opts, depth }, PARTY_SEATS.slice(0, n).map(spec), {});
      assert.equal(s.run.deathLimit, offline.run.deathLimit);
      assert.deepEqual(s.run.scaling, offline.run.scaling);
    }
  }
});
test('AI uses rounded average human level and gear for its own class', () => {
  const a = newProfile(),
    b = newProfile(),
    mean = newProfile();
  a.roles.rogue.level = 4;
  b.roles.priest.level = 10;
  mean.roles.rogue.level = 7;
  for (const [profile, cls, ilvl] of [
    [a, 'rogue', 12],
    [b, 'priest', 24],
    [mean, 'rogue', 18],
  ] as const)
    for (const it of Object.values(profile.roles[cls].gear)) if (it) it.ilvl = it.dropIlvl = ilvl;
  const picks = { ...p.companions, tank: 'paladin' } as const;
  const lan = createLanSession(
    opts,
    [
      { seat: 'dps', classKey: 'rogue', summary: summaryFromProfile(a, 'rogue') },
      { seat: 'healer', classKey: 'priest', summary: summaryFromProfile(b, 'priest') },
    ],
    picks,
  );
  const baseline = createSession({ ...opts, classKey: 'rogue', companions: picks }, mean);
  assert.deepEqual(
    lan.world.party().find((e) => e.partySeat === 'tank')!.stats,
    baseline.world.party().find((e) => e.partySeat === 'tank')!.stats,
  );
});

test('all three ranged AI seats use their signature tools in the same hosted run', () => {
  const session = createLanSession({ ...opts, role: 'tank' }, [spec('tank')], {
    dps: 'ashbinder', dps2: 'snarewright', dps3: 'galecarver',
  });
  const expected = new Map([['dps', 'ash.gnawling'], ['dps2', 'snare.gripjaw'], ['dps3', 'gale.post']]);
  session.world.onEvent(e => {
    if (e.type !== 'abilityRelease') return;
    const actor = session.world.getEntity(e.id);
    if (actor?.kind === 'companion' && actor.partySeat && expected.get(actor.partySeat) === e.abilityId) expected.delete(actor.partySeat);
  });
  finish(session);
  assert.deepEqual([...expected.values()], [], 'each AI released its signature ability');
});
