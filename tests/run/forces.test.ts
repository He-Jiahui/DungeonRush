import { msgKey } from '../../src/i18n/messages';
/**
 * The forces requirement must be reachable by the trash a party cannot skip: a struggling party (adaptive at its
 * floor, so waves roll their smallest budgets) that ignores every optional pack still opens the final door.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeRng } from '../../src/core/math';
import { TUNING } from '../../src/core/tuning';
import type { Entity, Vec2 } from '../../src/core/types';
import { getBlueprint, ROADS } from '../../src/run/dungeons';
import { compositionCost, minRolledForces, rollComposition } from '../../src/run/encounters';
import { eventsOf, makeRun, moveParty, type RunFixture } from './helpers';

const DUNGEONS = ['dg.emberfall', 'dg.reliquary', 'dg.moonwake', ...ROADS.map(b => b.info.id)];

test('minRolledForces is a true floor for every table, budget and elite request', () => {
  const rng = makeRng(99);
  for (const id of DUNGEONS) {
    for (const table of Object.values(getBlueprint(id).tables)) {
      for (let budget = 0; budget <= 40; budget += 0.5) {
        for (const elite of [false, true]) {
          const floor = minRolledForces(table, budget, elite);
          for (let k = 0; k < 40; k++) {
            const got = compositionCost(table, rollComposition(table, budget, elite, rng));
            assert.ok(got >= floor, id + ' budget ' + budget + (elite ? ' +elite' : '') + ': rolled ' + got + ' < floor ' + floor);
          }
        }
      }
    }
  }
});

/** pins the adaptive director at its floor: every wave rolls the smallest budget a struggling party can get */
function struggle(f: RunFixture): void {
  const adaptive = (f.director as unknown as { adaptive: { value: number; update(): void } }).adaptive;
  adaptive.value = -TUNING.run.adaptiveRange;
  adaptive.update = () => undefined;
}

function optionalAnchors(dungeonId: string): Vec2[] {
  return getBlueprint(dungeonId).packs.filter((p) => p.optional).map((p) => p.at);
}

const isOptional = (anchors: Vec2[], h: Entity, home: Map<number, Vec2>): boolean => {
  const at = home.get(h.id) ?? h.pos;
  return h.tags.includes('run:pack') && anchors.some((a) => Math.hypot(a.x - at.x, a.z - at.z) < 3.2);
};

for (const dungeonId of DUNGEONS) {
  for (const partyMode of ['party', 'solo'] as const) {
    test(dungeonId + ' (' + partyMode + '): a struggling party that skips every optional pack still has the forces', () => {
      for (const seed of [1, 2, 3, 4]) {
        const f = makeRun(dungeonId, { seed, partyMode });
        const s = f.director.state;
        struggle(f);
        const anchors = optionalAnchors(dungeonId);
        const home = new Map<number, Vec2>();
        for (const h of f.world.hostiles()) home.set(h.id, { x: h.pos.x, z: h.pos.z });
        const engagedAt = new Map<number, number>();
        for (let i = 0; i < 1200 * 60 && s.phase !== 'complete' && s.phase !== 'failed'; i++) {
          for (const h of f.world.hostiles()) if (!home.has(h.id)) home.set(h.id, { x: h.pos.x, z: h.pos.z });
          for (const h of f.world.hostiles()) {
            if (isOptional(anchors, h, home)) continue;
            if (!h.inCombat && Math.hypot(h.pos.x - f.player.pos.x, h.pos.z - f.player.pos.z) <= 12) f.world.alertPack(h, f.player.id);
            if (!h.inCombat) continue;
            const at = engagedAt.get(h.id);
            if (at === undefined) engagedAt.set(h.id, f.world.time);
            else if (f.world.time - at >= 0.5) f.world.kill(h, f.player.id);
          }
          if (s.objectivePos && i % 10 === 0) moveParty(f, s.objectivePos);
          f.tick();
          assert.ok(!(msgKey(s.objective) === 'objective.thin') && !(msgKey(s.objective) === 'objective.slay'),
            'seed ' + seed + ': sent after skipped trash (' + s.forces + '/' + s.forcesRequired + ')');
        }
        assert.equal(s.phase, 'complete', 'seed ' + seed + ' did not finish');
        assert.ok(!eventsOf(f.events, 'announce').some((a) => (msgKey(a.msg) === 'announce.sealHolds')), 'seed ' + seed + ': held at the door');
        assert.ok(s.forces >= s.forcesRequired);
      }
    });
  }
}
