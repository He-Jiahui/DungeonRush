/** Scenario measurements for §9.5. A failed gate leaves its rows in the receipt. */
import { installContent } from '../src/content';
import { allEnemies, getAbility, getStatus, hasStatusDef } from '../src/core/registry';
import { CLASS_KEYS, type IWorld } from '../src/core/types';
import { pointInShape } from '../src/core/math';
import { arenaWorld, run, spawnCompanion } from '../tests/ai/harness';
import { createCompanionBrain, PartyBB } from '../src/ai/party';
import { analyzeKit } from '../src/ai/kit';
import { allEffectsOf } from '../src/ai/common';
import { ownsKick } from '../src/ai/ownership';
import { Slate } from '../src/ai/slate';
import { SlipLedger } from '../src/ai/slips';
import { wedgesFor } from '../src/ai/wedges';
import { meta, newProfile } from '../src/meta';
import { makeTestMemberSpec } from '../src/sim/testing';
import { pattern, patterns } from '../src/mechanics/library';
installContent();
const failures: string[] = [];
const kitRows = [];
for (const cls of CLASS_KEYS)
  for (const spec of [0, 1, 2] as const) {
    const w = arenaWorld(),
      e = w.spawnPartyMember(meta.buildMemberSpec(newProfile(), cls, { isPlayer: false, spec }), { x: 16, z: 16 }),
      kit = analyzeKit(e);
    const gaps: string[] = [];
    for (const a of kit.all) {
      const expected = new Set<string>();
      allEffectsOf(a.def, (e) => {
        if (e.type === 'interrupt' || e.type === 'taunt') expected.add(e.type);
        if (e.type === 'displace') expected.add('control');
        if (e.type === 'status' && hasStatusDef(e.status)) {
          const s = getStatus(e.status);
          if (s.stun || s.root || s.silence || s.slow) expected.add('control');
          if (
            e.affects === 'allies' &&
            (s.redirect || s.mods?.some((m) => m.stat === 'damageTakenMult' && (m.mul ?? 1) < 1))
          )
            expected.add('guard');
        }
      });
      for (const [kind, tags, arr] of [
        ['interrupt', ['interrupt'], kit.interrupts],
        ['taunt', ['taunt', 'group_taunt'], kit.taunts],
        ['control', ['crowd_control', 'silence'], kit.controls],
        ['guard', ['group_damage_reduction'], kit.guardsAlly],
      ] as const) {
        const tagged = a.def.hudTags?.some((t) => (tags as readonly string[]).includes(t));
        if (expected.has(kind) && !tagged) gaps.push(a.id + ':missing tag ' + kind);
        if ((expected.has(kind) || tagged) && !arr.includes(a)) gaps.push(a.id + ':missing kit ' + kind);
      }
    }
    kitRows.push({ spec: e.specId, gaps });
    if (gaps.length) failures.push('kit ' + e.specId);
  }
const wedges = [];
for (const def of allEnemies().filter((e) =>
  e.abilities.some((a) => {
    const r = pattern(getAbility(a).pattern);
    return r?.family === 'T' || r?.id === 'MP-079';
  }),
)) {
  const w = arenaWorld(242),
    party = (['tank', 'healer', 'dps', 'dps', 'dps'] as const).map((role, i) => {
      const e = spawnCompanion(w, role, { x: 18 + i, z: 20 });
      e.brain = createCompanionBrain(role, { depth: 4 });
      return e;
    });
  const h = w.spawnEnemy(def.id, { x: 20, z: 19 }, { inCombat: true, hpMult: 100 });
  w.alertPack(h, party[0].id);
  let settled = 0,
    unsafe = 0;
  run(w, 20, undefined, () => {
    if (w.time < 5 || !h.alive || party.some((e) => !e.alive)) return;
    settled++;
    if (party.slice(1).some((e) => wedgesFor(h).some((s) => pointInShape(s, e.pos, e.radius)))) unsafe++;
  });
  const safe = settled ? (settled - unsafe) / settled : 0;
  wedges.push({ id: def.id, settled, unsafe, safe });
  if (safe < 0.95) failures.push('wedge ' + def.id);
}
const coverage = [];
for (const [i, depth] of [1, 4, 8, 12].entries()) {
  const w = arenaWorld(242),
    kick = {
      ...getAbility('tank.bash1'),
      id: 'probe.interrupt',
      range: 16,
      cost: 0,
      targeting: 'enemy' as const,
      hudTags: ['interrupt' as const],
      effects: [{ type: 'interrupt' as const, shape: { kind: 'target' as const } }],
    },
    mk = (human: boolean) =>
      w.spawnPartyMember(makeTestMemberSpec('tank', { isPlayer: human, abilities: [kick], loadout: {} }), {
        x: 16,
        z: 16,
      });
  const player = mk(true),
    bot = mk(false),
    h = w.spawnEnemy('mob.ember.acolyte', { x: 17, z: 16 }, { inCombat: true });
  h.brain = null;
  player.targetId = h.id;
  const bb = new PartyBB(bot, w, 'tank', 'companion', () => null);
  const ab = getAbility('e.acolyte.bolt');
  if (!w.tryUseAbility(h, ab.id, { targetId: player.id })) throw Error('missing cast');
  for (const [kind, id, rate] of [
    ['strike', 'MP-048', [0, 0.35, 0.7, 0.9][i]],
    ['breaker', 'MP-001', [0.5, 0.75, 0.9, 1][i]],
    ['knell', 'MP-008', 1],
  ] as const) {
    const def = { ...ab, pattern: id, severity: kind };
    let before = 0,
      after = 0;
    for (let seed = 0; seed < 5000; seed++) {
      // A frozen combat snapshot, with each seed's real Slate RNG and fresh ownership cache.
      const snap = Object.create(w) as IWorld;
      Object.defineProperties(snap, { seed: { value: seed }, onEvent: { value: () => () => {} } });
      bb.slate = new Slate(snap, depth);
      h.action!.t = 0;
      if (ownsKick(bb, h, def)) before++;
      h.action!.t = h.action!.duration - 0.05;
      if (ownsKick(bb, h, def)) after++;
    }
    coverage.push({ depth, kind, before, after, rate });
    if (before || Math.abs(after / 5000 - rate) > 0.015) failures.push('ownership ' + depth + ' ' + kind);
  }
}
const protectedRows = [...patterns.values()].filter(
  (r) => r.partyFail || r.severity === 'knell' || r.answers.some((a) => ['leave', 'enter', 'interrupt'].includes(a)),
);
let suppressionFailures = 0,
  trials = 0;
for (let depth = 1; depth <= 20; depth++)
  for (let seed = 0; seed < 2000; seed++) {
    const ledger = new SlipLedger(seed, depth);
    for (const row of protectedRows) {
      trials++;
      if (ledger.decide(1, row.id, 'SL-D1', 0, 950, true, false) !== 'fatal' || ledger.entries.at(-1)?.roll !== null)
        suppressionFailures++;
    }
  }
if (suppressionFailures) failures.push('fatal suppression');
console.log(
  JSON.stringify(
    { kitRows, wedges, coverage, ledger: { rows: protectedRows.length, trials, suppressionFailures }, failures },
    null,
    2,
  ),
);
if (failures.length) process.exitCode = 1;
