import test from 'node:test';
import assert from 'node:assert/strict';
import { buildLayout } from '../../src/run/layout';
import { BLUEPRINTS } from '../../src/run/dungeons';
import { cellIndex, clearAt, floodFrom, reached } from '../../src/run/validate';
import { largestOpenSquare, narrowShare, overlooks, roomArea, stairs, walkableOpen } from './metrics';

const vertical: Record<string, [number, number]> = { citadel: [3, 4], steppe: [3, 3], town: [1, 2], crag: [2, 6] };
for (const bp of BLUEPRINTS.filter((b) => b.info.theme.sky))
  test(`${bp.info.id} offers open, reachable fighting ground`, () => {
    for (const seed of [1, 3, 42]) {
      const layout = buildLayout(bp.info.id, seed);
      const walk = walkableOpen(layout);
      const mask = floodFrom(layout, layout.spawn, 'open');
      const [looks, ramps] = vertical[layout.theme.style!];
      assert.ok(overlooks(layout).filter((o) => o.cells >= 6).length >= looks);
      assert.ok(stairs(layout).filter((s) => s.width >= 6 && s.rise >= 2.5).length >= ramps);
      assert.ok(narrowShare(layout).share <= 0.15);
      for (const door of layout.doors) assert.ok(door.width >= 6);
      const packs = bp.packs.filter((p) => !p.needsFloorAt || layout.tiles[cellIndex(layout, p.at)] === 1);
      for (const p of packs) {
        assert.ok(clearAt(layout, p.at, 6, 'open') && reached(layout, mask, p.at), JSON.stringify(p));
        if (!p.optional) {
          for (const q of packs) if (p !== q) assert.ok(Math.hypot(p.at.x - q.at.x, p.at.z - q.at.z) >= 14);
          for (const r of layout.rooms) assert.ok(Math.hypot(p.at.x - r.entry.x, p.at.z - r.entry.z) >= 16);
        }
      }
      for (const r of layout.rooms) {
        for (const p of [r.center, r.entry, ...r.portals]) assert.ok(reached(layout, mask, p));
        if (!packs.some((p) => p.room === r.id) && !['arena', 'boss', 'miniboss'].includes(r.kind)) continue;
        assert.ok(roomArea(layout, r, walk) >= 700 && largestOpenSquare(layout, r, walk) >= 20, r.id);
        if (r.kind.includes('boss')) assert.ok(clearAt(layout, r.center, 5, 'open'));
      }
      for (const door of layout.doors.filter((d) => !d.open)) {
        const closed = floodFrom(layout, layout.spawn, 'current');
        const next = layout.rooms.findIndex((r) => r.id === door.id.split('>')[1]);
        for (const [i, r] of layout.rooms.entries()) assert.equal(reached(layout, closed, r.center), i < next, r.id);
        for (const cell of door.cells) layout.solid[cell] = 0;
      }
    }
  });
