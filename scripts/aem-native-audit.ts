/** Check final bodies, including native moves; do not assume successful overlay selection makes a pack legal. */
import { installContent } from '../src/content';
import { BLUEPRINTS } from '../src/run/dungeons';
import { getAbility, getEnemy } from '../src/core/registry';
import { pattern, severityOf } from '../src/mechanics/library';
import { asks, planPack } from '../src/mechanics/packs';
import { conflict } from '../src/mechanics/conflicts';
import { makeRng } from '../src/core/math';
import { rollComposition } from '../src/run/encounters';
installContent();
const count = 5000,
  failures: Record<string, number> = {},
  witnesses: Record<string, unknown> = {};
let draws = 0;
for (const bp of BLUEPRINTS)
  for (const [index, depth] of [1, 4, 8, 12].entries())
    for (const phase of ['Approach', 'Middle', 'Threshold'] as const) {
      const band = (index + 1) as 1 | 2 | 3 | 4;
      for (let seed = 0; seed < count; seed++) {
        const rng = makeRng(242 + seed);
        const spec = bp.packs[seed % bp.packs.length],
          tab = bp.tables[spec.table];
        const base = rollComposition(tab, spec.budget, !!spec.elite, rng, spec.lead);
        const bodies = planPack(
          base,
          {
            phase,
            depth,
            solo: false,
            small: false,
            patrol: !!spec.patrol,
            court: !!spec.court,
            elite: spec.elite,
            eliteId: tab.elite.id,
            greatLeft: band - 1,
            met: new Set(),
          },
          rng,
        );
        draws++;
        const rows = bodies.flatMap((b, body) =>
          [
            ...new Set(
              [...getEnemy(b.id).abilities, ...(b.opts.abilities ?? [])]
                .map((a) => getAbility(a).pattern)
                .concat(
                  getEnemy(b.id).patterns ?? [],
                  (b.opts.tags ?? []).filter((t) => t.startsWith('pattern.')).map((t) => t.slice(8)),
                ),
            ),
          ].flatMap((id) => {
            const row = pattern(id);
            return row ? [{ body, row }] : [];
          }),
        );
        const distinct = [...new Set(rows.map((r) => r.row))];
        const cost = distinct.reduce((n, r) => n + asks.weight[severityOf(r, band)], 0);
        for (const key of [
          ...(cost > asks.perPack[index] ? ['ask'] : []),
          ...(distinct.filter((r) => severityOf(r, band) === 'breaker').length > asks.breakers[index]
            ? ['breakers']
            : []),
          ...(distinct.some((r) => r.minBand > band) ? ['below-band'] : []),
          conflict(rows, band, { met: new Set() }),
        ].filter((s): s is string => !!s)) {
          failures[key] = (failures[key] ?? 0) + 1;
          witnesses[key] ??= {
            dungeon: bp.info.id,
            phase,
            band,
            seed,
            room: spec.room,
            ids: bodies.map((b) => b.id),
            patterns: distinct.map((r) => r.id),
            cost,
          };
        }
      }
    }
console.log(JSON.stringify({ draws, perCell: count, scenario: 'empty run history', failures, witnesses }, null, 2));
if (Object.keys(failures).length) process.exitCode = 1;
