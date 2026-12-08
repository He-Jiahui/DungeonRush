# DungeonRush new scenes fix report

MB-238 requirement 7, t632u. Both Major findings from the Astra review of `c8a94f5f00fd02c9c82eea5854539f18223f28a4` are fixed on `codex/dungeonrush-new-scenes-t632u-20261207`. The tested implementation tip is `360306e0c2cd38152d47bf941e10889efad0b72c`. The following commit adds only this report. Its SHA is recorded in `FIX-TIP-SHA.txt` in the handoff.

## Navigation

`GridNav` now enqueues each connected horizontal run of floor once and labels overlapping runs in the adjacent rows. Direct grid reads replace eight separate coordinate checks for interior wall clearance. Door changes still rebuild the regions and clearance map. The randomized navigation test compares reachability and path availability against an independent four-neighbour flood. The benchmark, seed order, grid dimensions and 2.0× limit are unchanged.

`node --import tsx scripts/measure-open-ground.ts` ran twice on the tested tip. Each invocation rotates the four dungeon IDs per seed, discards nine warm-up seeds and reports 36-seed medians. Navigation timing includes construction and the first reachability query. The concurrent log records the local full-suite PID and shows its output advancing across the sample.

| Sample | Moonwake nav, ms | Steppe nav, ms | Steppe / Moonwake nav | Steppe / Moonwake layout | Handoff log |
|---|---:|---:|---:|---:|---|
| Isolation, benchmark run alone by this task | 0.162667 | 0.228625 | **1.4055×** | 1.2232× | `ns11-layout-nav.log` |
| During `npm test` | 0.236583 | 0.345541 | **1.4605×** | 1.2507× | `ns11-layout-nav-concurrent.log` |

The failed review recorded 2.14× under load. Both fresh samples are strictly below 2.0×.

## Bridge flight

The Crags blueprint supplies the same 12 m × 16 m rectangle to the carver and projectile simulation. Wind adds 0.1 m east per metre flown inside the span. Approaches and stairs produce zero additional drift. Straight and homing projectiles test collisions along the displaced motion and publish its velocity for the tracer. Lobs predict the displaced landing point at launch for the ground decal and accumulate drift during flight. The host replicates the existing projectile fields.

`tests/run/crags-bridge.test.ts` exercises two named cases, `Crags straight shot entering from the approach drifts only on the bridge` and `Crags lob entering from the approach drifts only on the bridge`. Each compares 24 m of flight from the approach against 24 m on the lower terrace. The tests check every simulation frame, including entry, 1.0 m of drift after 10 m on the span, 1.6 m at exit, no further drift on the stair, and zero on the terrace. They check tracer velocity, the terminal event and the lob decal from launch to landing.

## Rebased suite and compatibility

The first full run passed 935/938. It exposed a founding-bestiary identity fixture that predated the roads, road enemies outside the founding combat bands, and a Crags paladin party 15.2% slower than the founding seat. The road integration commit pins the 38 added identities alongside the 33 founding identities, supplies the new typed creature labels, and applies the founding stat bands and elite knockback rule. Placed jackals still wait until 9 m to ambush. During retesting, several Tallowgate companions left combat to tend the same lamp. One eligible healer or ranged companion now handles the nearest safe lamp. The class timing thresholds and founding combat-band assertions are unchanged. The final Crags paladin party was 8.5% slower than its reference, inside the 15% band.

| Gate on `360306e` | Result | Handoff evidence |
|---|---|---|
| `npm run typecheck` | Passed | `ns11-typecheck.log` |
| Focused navigation, bridge, open-ground, Moonwake, road-floor and worldview tests | 32/32 passed | `ns11-targeted.log` |
| `npm test` | 938/938 passed, 0 failed, skipped or cancelled | `ns11-test.log` |
| Seed-7 starter DPS clears, Party / Solo | Steppe 390 / 541 s, Tallowgate 367 / 516 s, Crags 388 / 528 s. All six timed with zero deaths | `ns11-test.log` |
| Pages build, verify and browser smoke | 17 files, 2,238,739 bytes. The browser opened all three Solo roads and offline Party with no socket attempts | `ns11-pages-{build,verify,smoke}.log` |
| LAN package and extracted smoke | 30 entries, five seats, protocol 3. Metadata, handshake, refusal of stale clients, replay and shutdown passed | `ns11-lan-{package,smoke}.log`, `ns11-lan-VERSION.json` |

The rules hash went from `113ff051` at the rebased start to `16f0b7c0` because bridge wind is now authored layout data and road enemy definitions changed. The catalog hash stayed `07fd00b4`. The LAN package reports `0.5.0+360306e0c2cd`. No expected hash was overridden. The three shipped dungeon blueprints and `tests/run/moonwake.test.ts` have no diff against the supplied start tip.

## Changed files

- Navigation and its test: `src/ai/nav.ts`, `tests/ai/nav.test.ts`.
- Bridge data and simulation: `src/core/types.ts`, `src/run/blueprint.ts`, `src/run/dungeons/crags.ts`, `src/run/layout.ts`, `src/run/roadEncounters.ts`, `src/sim/hazards.ts`, `src/sim/projectileWind.ts`, `tests/run/crags-bridge.test.ts`.
- Rebased roster and encounter integration: `src/ai/roadRoster.ts`, `src/bosses/roadBosses.ts`, `src/bosses/roadInfo.ts`, `src/run/director.ts`, `src/run/roadFloors.ts`, `tests/worldview/labels.test.ts`, `tests/worldview/road-roster.json`.
- Evidence index: `REPORT-DUNGEONRUSH-NEW-SCENES-FIX.md`.

## Landing status

At launch, HEAD matched `3a09da344bf8f747fe95125032c8d836ae0d3d34` and its merge base with the specified official main was `74ed7e19894042a3d37cda02df52607c5f1fa995`. During the fix, official local main independently advanced two commits to `8ef6b8b546185d6f74215049a49f13b78ba83233`. The branches still share the specified launch base. Mac Bot must reconcile the new main before an `--ff-only` landing. Independent re-review remains pending. I made no origin push, PR, rebase, merge or fast-forward of official main. E3/E4 remain **WAIVED**. No human or device acceptance was performed.
