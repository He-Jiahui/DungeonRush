/**
 * Scripted fights against every boss with the real simulation: a sturdy three-member dummy party moves like
 * players while scripted damage drives the boss through its phases. Checks phase order and thresholds,
 * one bossPhase event per phase, summon tagging, telegraph honesty, reset after a wipe and a clean death.
 */
import { before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import type { Entity } from '../../src/core/types';
import { getEnemy } from '../../src/core/registry';
import { renderMsg } from '../../src/i18n/messages';
import { bossScript as dross } from '../../src/bosses/dross';
import { bossScript as abbot } from '../../src/bosses/abbot';
import { bossScript as vharn } from '../../src/bosses/vharn';
import { bossScript as ysolde } from '../../src/bosses/ysolde';
import { bossScript as bellwarden } from '../../src/bosses/bellwarden';
import { bossScript as eclipsed } from '../../src/bosses/eclipsed';
import { BOSS_INFO } from '../../src/bosses';
import { ST_QUICKEN, ST_WARD } from '../../src/bosses/mechanics';
import { bossZones, drive, installRegistries, livingSummons, phaseEvents, startFight, type Fight } from './harness';

interface Case { id: string; room: number; thresholds: number[]; bossDps: number }
const CASES: Case[] = [
  { id: 'boss.dross', room: 24, thresholds: [0.5], bossDps: 180 },
  { id: 'boss.abbot', room: 24, thresholds: [0.5], bossDps: 180 },
  { id: 'boss.vharn', room: 30, thresholds: [0.66, 0.33], bossDps: 320 },
  { id: 'boss.ysolde', room: 30, thresholds: [0.66, 0.33], bossDps: 320 },
  { id: 'boss.bellwarden', room: 24, thresholds: [0.5], bossDps: 180 },
  { id: 'boss.eclipsed', room: 30, thresholds: [0.66, 0.33], bossDps: 320 },
];

function waitFor(f: Fight, seconds: number): void {
  const until = f.world.time + seconds;
  drive(f, { bossDps: 0, addDps: 0, until: (x) => x.world.time >= until, maxSeconds: seconds + 1, move: false });
}

function farthestCorner(f: Fight): { x: number; z: number } {
  const r = f.world.layout.rooms[0];
  const corners = [
    { x: r.minX + 1.5, z: r.minZ + 1.5 }, { x: r.maxX - 1.5, z: r.minZ + 1.5 },
    { x: r.minX + 1.5, z: r.maxZ - 1.5 }, { x: r.maxX - 1.5, z: r.maxZ - 1.5 },
  ];
  corners.sort((a, b) => Math.hypot(b.x - f.boss.pos.x, b.z - f.boss.pos.z) - Math.hypot(a.x - f.boss.pos.x, a.z - f.boss.pos.z));
  return corners[0];
}

for (const c of CASES) {
  describe(c.id, () => {
    before(installRegistries);

    test('phases advance in order at their thresholds and the boss dies cleanly', () => {
      const f = startFight(c.id, c.room);
      const hpAtPhase: number[] = [];
      f.world.onEvent((ev) => {
        if (ev.type === 'bossPhase' && ev.id === f.boss.id) hpAtPhase.push(f.boss.hp / f.boss.stats.maxHp);
      });
      const spawned: Entity[] = [];
      f.world.onEvent((ev) => {
        if (ev.type !== 'spawn') return;
        const e = f.world.getEntity(ev.id);
        if (e && e.team === 'hostile' && e.id !== f.boss.id) spawned.push(e);
      });
      drive(f, { bossDps: c.bossDps, addDps: 450, until: (x) => !x.boss.alive, maxSeconds: 600 });
      const fightSeconds = f.world.time;

      const phases = phaseEvents(f);
      assert.deepEqual(phases.map((p) => p.phase), c.thresholds.map((_, i) => i + 2), 'phase order');
      const script = [dross, abbot, vharn, ysolde, bellwarden, eclipsed].find(b => b.id === c.id)!;
      const expected = script.phases.slice(1).flatMap(p => [p.announce, p.intermission?.announce].filter(Boolean));
      const spoken = f.events.filter(e => e.type === 'announce' && (e.style === 'boss' || e.style === 'warning'));
      assert.deepEqual(spoken.map(e => e.type === 'announce' ? renderMsg(e.msg, 'en') : null), expected);
      const info = BOSS_INFO[c.id];
      for (const p of phases) {
        assert.equal(p.of, info.phases);
        assert.equal(p.defId, c.id, 'phase identifies its boss');
      }
      // a wind-up already in flight resolves before the transition: allow the longest cast plus one damage step
      const slack = (c.bossDps * 3.3) / f.boss.stats.maxHp;
      c.thresholds.forEach((thr, i) => {
        assert.ok(hpAtPhase[i] <= thr + 1e-9, 'phase ' + (i + 2) + ' fired above its threshold: ' + hpAtPhase[i]);
        assert.ok(hpAtPhase[i] > thr - slack, 'phase ' + (i + 2) + ' fired late: ' + hpAtPhase[i]);
      });
      assert.equal(f.boss.custom.phase, info.phases);

      assert.ok(spawned.length > 0, 'the boss summoned adds');
      for (const e of spawned) {
        assert.equal(e.tags.filter((t) => t === 'summoner:' + f.boss.id).length, 1, e.defId + ' is tagged exactly once');
        assert.equal(e.forces, 0);
      }

      const used = new Set(f.events.filter((e) => e.type === 'abilityStart' && e.id === f.boss.id).map((e) => (e as { abilityId: string }).abilityId));
      const all = getEnemy(c.id).abilities;
      const missing = all.filter((a) => !used.has(a));
      assert.ok(used.size >= Math.ceil(all.length * 0.75), 'ability coverage ' + used.size + '/' + all.length + ', missing ' + missing.join(', '));
      assert.ok(f.honesty.releasesChecked.size >= 1, 'telegraph-vs-release checks ran');
      assert.ok(f.honesty.damageChecked > 0, 'damage-inside-telegraph checks ran');

      waitFor(f, 1.5);
      assert.equal(livingSummons(f).length, 0, 'no summons outlive the boss');
      assert.equal(bossZones(f), 0, 'no zones outlive the boss');
      for (const p of f.party) assert.ok(!f.world.hasStatus(p, 'st.boss.spread') && !f.world.hasStatus(p, 'st.boss.stack'), 'markers cleared');
      console.log(c.id + ': fight ' + fightSeconds.toFixed(1) + ' s, abilities used ' + used.size + '/' + all.length
        + (missing.length ? ' (unused: ' + missing.join(', ') + ')' : '') + ', release checks ' + [...f.honesty.releasesChecked.keys()].join(', ')
        + ', hit checks ' + f.honesty.damageChecked);
    });

    test('a wipe reset returns to phase 1 and clears summons, zones and buffs', () => {
      const f = startFight(c.id, c.room, 99);
      drive(f, { bossDps: c.bossDps, addDps: 0, until: (x) => x.boss.custom.phase === 2 && livingSummons(x).length > 0, maxSeconds: 300 });
      // let a few patterns and casts start so there is something to clean up
      drive(f, { bossDps: 0, addDps: 0, until: (x) => bossZones(x) > 0 || x.boss.action !== null, maxSeconds: 30 });
      const corner = farthestCorner(f);
      for (const p of f.party) f.world.teleport(p, corner);
      f.world.resetHostile(f.boss, true);
      waitFor(f, 1);
      const boss = f.boss;
      assert.equal(boss.custom.phase, 1);
      assert.equal(boss.inCombat, false);
      assert.equal(livingSummons(f).length, 0, 'summons despawned');
      assert.equal(bossZones(f), 0, 'zones removed');
      assert.ok(!f.world.hasStatus(boss, ST_WARD) && !f.world.hasStatus(boss, ST_QUICKEN), 'phase buffs removed');
      assert.equal(boss.hp, boss.stats.maxHp);

      // the boss walks home and can be engaged again from scratch: phase 2 fires once more
      waitFor(f, 4);
      for (const p of f.party) f.world.teleport(p, { x: boss.pos.x, z: boss.pos.z - 6 });
      drive(f, { bossDps: c.bossDps, addDps: 450, until: (x) => x.boss.custom.phase === 2, maxSeconds: 300 });
      const twos = phaseEvents(f).filter((p) => p.phase === 2);
      assert.equal(twos.length, 2, 'phase 2 announced once per engagement');
    });
  });
}
