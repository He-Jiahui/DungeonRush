# DungeonRush new scenes: level-design artifacts

**Design-only.** Everything under `design/levels/` belongs to
`design/DESIGN-DUNGEONRUSH-NEW-SCENES.md`. Nothing here is product code, a product test or a build input: no file
in `src/`, `tests/`, `scripts/` or `package.json` refers to this folder, and the folder adds no
dependency. The implementer turns each stub into a real `Blueprint` in `src/run/dungeons/`; from then on the
shipped tests are the authority and these files are history.

## 1. What is here

| Path | What |
|---|---|
| `README.md` | This file: conventions, the stub format, how to run the checker, the blockout checklist |
| `LOOK-METHODS.md` | Which licensed look method goes to which scene, the reuse tiers, the attribution text to add |
| `steppe/LEVEL-ashwind-steppe.md`, `steppe/steppe.level.json` | Ashwind Steppe (`dg.steppe`) |
| `tallowgate/LEVEL-tallowgate.md`, `tallowgate/tallowgate.level.json` | Tallowgate (`dg.tallowgate`) |
| `crags/LEVEL-shriven-crags.md`, `crags/crags.level.json` | The Shriven Crags (`dg.crags`) |
| `tools/validate-levels.mjs` | A design-side checker for the stubs. Plain Node, no dependency |

Each `LEVEL-*.md` holds the overview map, blocking, height, biome placement, pack regions, solid pieces and
landmarks, ambient placement, sightlines, the light plan, procedural against hand-authored pieces, the teach-develop-test
table, the room graph, pacing, and notes for the implementer. Its tables were generated from the stub beside it; the
stub wins if they ever differ.

## 2. Conventions (the game's own, from `src/run/layout.ts` on tip `0e6c670`)

1. The grid is 1 m cells. `x` grows east, `z` grows north. Maps are drawn north up.
2. A rectangle is `x0, z0, x1, z1` and is half-open: it covers cells `x0 <= x < x1`, `z0 <= z < z1`.
3. Tiles are void, floor, wall and ledge. A ledge blocks movement, sight and projectiles exactly like a wall and is
   drawn waist-high, so the player sees over it.
4. Height is visual only. A room has one floor height; a ramp changes height by at most 0.5 m per cell; where two
   heights meet without a ramp there must be a ledge or a wall. Nobody jumps or falls.
5. The first shape that carves a cell owns it. Doors are floor cells owned by no room and are solid while closed.
6. A run is eight rooms in order: start, pack, arena, pack, miniboss, arena, corridor, boss. Six doors, the first open.

## 3. The stub format (`dungeonrush-level-stub/1`)

A stub is a JSON picture of the `Blueprint` the implementer will write, kept to what a blockout needs. Every stub
carries `"designOnly": true`.

| Field | Meaning |
|---|---|
| `id`, `name`, `theme`, `style`, `cols`, `rows`, `spawn`, `parTime` | The instance: id, English name, proposed theme id and view style, grid size, spawn cell, par time in seconds |
| `rooms[]` | In route order: `id`, `kind`, `name`, `zone` (the wing), `floor` (height in metres), optional `ceiling: "hall"`, `center`, `entry` (the checkpoint), `portals[]`, `expectedClear` (seconds), and `carve[]` |
| `carve[]` | Shapes in order. `rect` `[x0,z0,x1,z1]`; `chamferRect` `[x0,z0,x1,z1,chamfer]`; `circle` `[cx,cz,r]`; `ramp` `[x0,z0,x1,z1]` with `axis` and `from` / `to`, where `from` is the height at the low-coordinate end. An optional `h` overrides the room's floor height for that shape |
| `doors[]` | `id` (`from>to`), `kind` (gate, arena, boss), `a` (cells), `open`, and `skin` (a PROPOSED visual hint) |
| `ledges[]`, `openEdges[]` | Ledge cells between two heights, and regions whose boundaries are drawn as see-through lips |
| `optional[]`, `groups` | Seeded pockets: cells, the room they open off, the pack anchor inside, and how many of each group a seed picks |
| `solids[]` | Solid props with a radius: megaliths, vats, pillars, boulders |
| `packs[]` | `room`, `at`, `budget`, `table`, `elite`, `optional`, and the PROPOSED `lead` (one enemy bought first) |
| `arenas[]` | `room`, `table`, `waves[]` with `budget`, `elite`, and the PROPOSED per-wave `table` and `lead` |
| `tables`, `roster` | Spawn tables in the shape of `SpawnTable` (id, cost, weight, max, group; one elite), and the enemy ids the scene owns |
| `bosses` | The mini-boss and the final boss: `room`, `enemyId`, `final`. A boss stands at its room's `center` |
| `beats[]` | Pacing: room, type, intensity 0 to 1 |
| `ambient[]` | Ambient encounters and overlays (DESIGN 5.4, 5.5): id, kind, room, rule, and where it applies |
| `landmarks[]` | Named places and far scenery with a position and a note |

Enemy and boss ids, names and numbers in the stubs are PROVISIONAL where DESIGN section 12 says so.

## 4. Running the checker

```bash
node design/levels/tools/validate-levels.mjs            # all three stubs; exit code 1 if any rule fails
node design/levels/tools/validate-levels.mjs --map steppe   # also prints the overview map of one stub
```

It needs only Node and writes nothing.

What it checks, with the shipped rule each check mirrors:

| Check | Mirrors |
|---|---|
| Eight rooms of the right kinds; six doors named `from>to` in route order; only the first open; every door at least 6 m wide and on no ledge cell | `tests/run/layout.test.ts` (4 m), `tests/run/moonwake.test.ts` (6 m for open-air rooms); `canvas.door` rejects a door on a ledge |
| With all doors open every room, anchor, portal and boss cell is reachable; with doors closed the first three rooms are reachable and each door opens exactly one more; a room's entry and centre are always on the same side of a closed door | `tests/run/layout.test.ts` |
| Combat rooms have a 20 m open square and 700 m² of floor; boss rooms fit inside their own bounds | `tests/run/moonwake.test.ts` |
| Pack anchors have 6 m clear, stand 14 m from each other and 16 m from every room entry and the spawn; boss cells have 5 m clear | `tests/run/moonwake.test.ts`, `tests/run/metrics.ts` |
| At most 15% of walkable floor is under 10 m clear width | `tests/run/moonwake.test.ts` |
| No floor step over 0.5 m between neighbouring floor cells; overlooks across ledges are listed, not required | `MAX_FLOOR_STEP` in `src/core/types.ts`, enforced by `src/run/canvas.ts` |
| Arenas are 3 waves then 4 waves ending on an elite; room 4 has three required packs and an elite | `tests/run/encounters.test.ts` |
| Every table entry is in the roster and every roster id is in a table | `tests/run/encounters.test.ts` |
| Over 200 seeds the trash count has a mean of 55 to 70 and stays inside 50 to 76; in every seed the forces of required packs and waves are at least 85% of all trash forces, so the gate never needs an optional pocket | `tests/run/encounters.test.ts`; `FORCES_SHARE` and the clamp in `src/run/director.ts` |
| Pacing opens on a teach beat, never has more than two beats of 0.7 or more in a row, and rests before the climax | `tests/run/layout.test.ts`; the `level-design` skill's pacing check |
| The sum of `expectedClear` plus the route length at 6 m/s is at most 92% of the par time | Nothing shipped: this margin is the checker's own rule of thumb |
| Par time between 480 and 720 s | The par bands of `tests/run/layout.test.ts` (8 to 12 minutes for open-air instances) |

Limits, stated plainly:

1. The checker re-implements those rules from reading them. It does not import the game and it is not a product test.
   A PASS here is evidence about the blockout, not about a build.
2. Its composition roll copies the rule of `rollComposition` (elite first, then weighted picks under a budget, group
   sizes and caps) with its own random stream, so its body counts are a distribution estimate, not the game's numbers
   for a given seed.
3. `expectedClear` values are estimates. Par times are set from bot runs, as Moonwake's was.
4. It does not check what only a running build can show: readability, camera, frame time, bot behaviour, feel.

## 5. Map legend

Legend: digits 1 to 8 = floor of that room, `/` = ramp, `+` = door, `~` = ledge between two levels, `:` = seeded optional pocket, `#` = solid landmark or prop, `S` = spawn, `P` = required pack, `E` = required pack with an elite, `o` = optional pack, `*` = wave portal, `B` = boss spawn, `.` = partly floor. One character is 2 m wide and 4 m tall; north (+Z) is up.

## 6. Blockout checklist used for these three scenes

From the `level-design` skill, adapted to a game with no jump and no keys:

1. **Metrics from the game.** Party speed 6 m/s, leash 45 m, enemy tiers and forces, door width, floor step: read from
   `design/plan.md`, `src/core/tuning.ts`, `src/ai/enemyBrain.ts` (`LEASH_DIST`) and the Moonwake tests, not from memory.
2. **Whole level blocked out at true scale** as primitives in the stub before any dressing was described.
3. **Room graph written down** in each level document. There are no keys and no one-way moves, so the soft-lock check
   reduces to door order plus reachability, which the checker runs.
4. **Critical path first.** The eight-room route is fixed; optional pockets open off rooms 2 and 4 and return the same
   way.
5. **Pace and teach.** Beats are data in the stub; each scene's new idea is shown where it cannot hurt, then met
   alone, then tested by a boss (the teach-develop-test table in each level document).
6. **Guide with sight, light and landmark.** Each scene's final room is a landmark in view from its start room, and a
   later room looks down into an earlier one.
7. **Checks run** after every change to a stub. The last run is quoted at the top of each level document.
8. **Dress last.** Dressing, planting and light are described after the blockout passed, and none of them is solid
   unless the stub lists it under `solids`.

A playtest was not possible (nothing is implemented). The questions to ask of the first playable build are in each
level document's notes and in DESIGN 14.2.
