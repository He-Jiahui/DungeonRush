import { installContent } from '../src/content';
import { createSession } from '../src/game/session';
import { progressedProfile } from '../tests/integration/progress';
import { BLUEPRINTS } from '../src/run/dungeons';
import { authoredPack, authoredWaves } from '../src/run/encounterSites';
import { composeEncounter, carried, costs, nativeException, type Site } from '../src/mechanics/composition';
import { bandOf, patterns } from '../src/mechanics/library';
import { asks, density } from '../src/mechanics/packs';
import { conflict } from '../src/mechanics/conflicts';
import { rollComposition, tableForMode } from '../src/run/encounters';
import { getEnemy } from '../src/core/registry';
import { makeRng } from '../src/core/math';
installContent();
const count = 5000,
  failures: Record<string, number> = {},
  exceptions: Record<string, number> = {},
  witnesses: Record<string, unknown> = {};
// Numeric legality and preservation of the authored kit are independent questions.
const changedKits = new Map<string, { draws: number; seed: number; missing: string[] }>();
// t729s names two live packs. Draw seeds in the matrix do not replay a host's pack history.
const galleryRun = { dungeonId: 'dg.emberfall', depth: 4, seed: 244, role: 'dps', partyMode: 'party' } as const;
const gallery = createSession(galleryRun, progressedProfile('dps', galleryRun.depth, galleryRun.seed));
const galleryPacks = new Map([['gallery@65,81', 1004], ['gallery@79,73', 1005]]);
const crusher = 'mob.ember.crusher';
function maulOnly(kit: readonly string[], missing: readonly string[]) {
  return kit.length === 1 && kit[0] === 'e.crusher.maul' && missing.length === 2 &&
    missing.includes('e.crusher.slam') && missing.includes('e.crusher.quake');
}
const galleryKitChecks = [...galleryPacks].map(([site, pack]) => {
  const crushers = gallery.world.hostiles().filter(e => e.packId === pack && e.custom.room === 'gallery' && e.defId === crusher);
  const kits = crushers.map(e => e.abilities.map(a => a.def.id));
  const missing = getEnemy(crusher).abilities.filter(id => !kits[0]?.includes(id));
  return { decision: 't729s', ...galleryRun, site, pack, species: crusher, kits, missing,
    status: kits.length === 1 && maulOnly(kits[0], missing) ? 'accepted-by-John' : 'unexpected-kit' };
});
const acceptedDraws = new Map<string, { draws: number; seed: number; missing: string[] }>();
let draws = 0;
for (const bp of BLUEPRINTS)
  for (const depth of [1, 4, 8, 12])
    for (const phase of ['Approach', 'Middle', 'Threshold'] as const) {
      const band = bandOf(depth);
      const sites = (solo: boolean) =>
        bp.rooms.flatMap((room, i) => {
          if ((i / 7 < 1 / 3 ? 'Approach' : i / 7 < 2 / 3 ? 'Middle' : 'Threshold') !== phase) return [];
          const arena = bp.arenas.find((a) => a.room === room.id);
          return [
            ...bp.packs
              .filter((p) => p.room === room.id)
              .map((p) => {
                const spec = authoredPack(p, depth, solo ? 'solo' : 'party');
                return {
                  spec,
                  site: `${room.id}@${p.at.x},${p.at.z}`,
                  table: tableForMode(bp.tables[spec.table], solo ? 'solo' : 'party'),
                  exact: undefined as string[] | undefined,
                  recipe: undefined as number | undefined,
                };
              }),
            ...(!arena
              ? []
              : authoredWaves(bp.info.id, i, arena).waves.map((w, n) => ({
                  spec: { ...w, lead: room.id === 'bellows' ? 'mob.ember.acolyte' : w.lead },
                  site: `${room.id}#wave${n + 1}`,
                  table: tableForMode(bp.tables[w.table ?? arena.table], solo ? 'solo' : 'party'),
                  exact: room.id === 'choir' && n < 4 ? ['mob.tide.chanter'] : undefined,
                  recipe: w.elite ? 4 : n === 0 ? 1 : 2,
                }))),
          ];
        });
      const available = [sites(false), sites(true)];
      for (let j = 0; j < count; j++) {
        const solo = !!(j % 2),
          small = j % 4 !== 0,
          rng = makeRng(j + 242),
          pool = available[+solo],
          { spec, site, table, exact, recipe } = pool[Math.floor(j / 2) % pool.length];
        const base = exact ?? rollComposition(table, spec.budget, !!spec.elite, rng, spec.lead);
        const met = new Set([...patterns.keys()].filter((_, k) => j % 3 === 2 || (j % 3 === 1 && k % 3 === 0)));
        const s: Site = {
          seed: j + 242,
          dungeon: bp.info.id,
          site,
          phase,
          depth,
          solo,
          small,
          budget: spec.budget,
          table,
          required: exact ?? [...(spec.elite ? [base[0]] : []), ...(spec.lead ? [spec.lead] : [])],
          elite: spec.elite,
          eliteId: table.elite.id,
          authoredCap: table.maxCount < 7 ? table.maxCount : undefined,
          fixed: !!exact || !!spec.ambush || ('posts' in spec && !!spec.posts),
          court: 'court' in spec && !!spec.court,
          patrol: 'patrol' in spec && !!spec.patrol,
          recipe,
          greatLeft: band - 1,
          met,
        };
        draws++;
        const bad = (code: string, bodies: unknown) => {
          const key = `B${band}:${code}`;
          failures[key] = (failures[key] ?? 0) + 1;
          witnesses[key] ??= { dungeon: s.dungeon, site, depth, solo, seed: s.seed, bodies };
        };
        try {
          const bodies = composeEncounter(base, s, rng),
            rows = carried(bodies),
            limit = bandOf(solo ? [1, 1, 4, 8][band - 1] : depth),
            cost = costs(rows, limit),
            v = nativeException(bodies, s, rows);
          for (const id of new Set(s.required)) {
            for (const body of bodies.filter((body) => body.id === id && body.opts.nativeAbilities)) {
              const missing = getEnemy(id).abilities.filter((ability) => !body.opts.nativeAbilities!.includes(ability));
              if (!missing.length) continue;
              const key = [s.dungeon, site, depth, solo ? 'solo' : 'party', id, ...missing].join('/');
              const accepted = s.dungeon === galleryRun.dungeonId && depth === galleryRun.depth && s.seed === galleryRun.seed &&
                !solo && galleryPacks.has(site) && id === crusher && !body.opts.abilities?.length &&
                maulOnly(body.opts.nativeAbilities!, missing);
              const ledger = accepted ? acceptedDraws : changedKits;
              const witness = ledger.get(key) ?? { draws: 0, seed: s.seed, missing };
              witness.draws++;
              ledger.set(key, witness);
              break;
            }
          }
          if (v) exceptions[v.dungeon + '/' + v.site] = (exceptions[v.dungeon + '/' + v.site] ?? 0) + 1;
          if (cost.ask > (v?.ask ?? asks.perPack[limit - 1])) bad('ask', bodies);
          if (cost.breakers > (v?.breakers ?? asks.breakers[limit - 1])) bad('breakers', bodies);
          const c = conflict(rows, limit, { met });
          if (c && !(v && c === 'C10')) bad(c, bodies);
          if (rows.some((a) => a.row.minBand > band && !(v && a.row.id === 'MP-011'))) bad('minimum-band', bodies);
          if (bodies.length > (small ? density.smallCap : density.packCap)[band - 1]) bad('body-cap', bodies);
          if (s.required.some((id) => !bodies.some((b) => id === b.id))) bad('mandatory', bodies);
        } catch (e) {
          bad(String(e), base);
        }
      }
    }
console.log(
  JSON.stringify(
    {
      draws,
      perCell: count,
      scenario: 'Authored pack and stream sites, empty/partial/full discovery, solo/small/full party',
      failures,
      witnesses,
      galleryKitChecks,
      acceptedByJohnDraws: Object.fromEntries(acceptedDraws),
      changedRequiredKits: Object.fromEntries(changedKits),
      exceptions,
    },
    null,
    2,
  ),
);
if (galleryKitChecks.some(check => check.status !== 'accepted-by-John') || Object.keys(failures).length || (process.argv.includes('--require-native-kits') && changedKits.size))
  process.exitCode = 1;
