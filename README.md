# DungeonRush

A playable, browser-based, third-person **timed dungeon-run action game**. Pick a role, take a **Seal** of a chosen
**Depth** into a dungeon instance, pull trash packs, hold locked wave arenas, beat a mini-boss and a three-phase final
boss before the clock runs out — then spend loot, shards and talent points and go deeper.

Built with **three.js + TypeScript + esbuild**. Everything you see and hear is procedural (geometry, shaders, canvas
textures, WebAudio synthesis): there are no third-party art or audio assets. All names, prose, encounters and UI are original;
only design *methods* are borrowed from the timed-instanced-dungeon and action-RPG genres.

## Run it

Requirements: Node.js 20+ (developed on Node 26) and a desktop browser with WebGL 2 (Chrome recommended).

```sh
npm install
npm run dev          # esbuild watch + dev server → http://localhost:5173
```

or a static production build:

```sh
npm run build        # bundles into dist/
npm run serve        # serves dist/ → http://localhost:4173   (any static file server works too)
```

`npm install` may print an "install scripts" notice for esbuild on recent npm versions; the build works without approving it.
Click **Enter the Dungeon**, then **Click to enter** on the intro card (this captures the mouse).

## Controls

| Action | Keyboard / mouse | Gamepad |
|---|---|---|
| Move | W A S D | Left stick |
| Camera / aim | Mouse (pointer lock) · wheel to zoom | Right stick |
| Basic attack chain (hold to keep swinging) | Left mouse | RT |
| Heavy ability | Right mouse | LT |
| Abilities 1 / 2 / 3 | Q / E / R | X / Y / B |
| Ultimate | F | RB |
| Dodge (i-frames, 2 charges) | Space | A |
| Lock / cycle / clear target | Tab | LB / right-stick click |
| Pause (also releases the mouse) | Esc | Start |

Attacks go where the camera aims, with light aim assist toward enemies near the crosshair; Tab hard-locks a target.
Ground-targeted abilities land under the crosshair. Gamepad support is basic and has not been tested on real hardware.

## How a run works

- **Seal & Depth.** A run is a dungeon at a Seal Depth. Each depth multiplies enemy health and damage; **affixes**
  (run modifiers) join at depth 3, 6 and 10. You may start any depth up to your current Seal Depth.
- **The clock.** Each dungeon has a time limit (8:30 / 9:00). It starts when the party leaves the first room or enters combat.
  Finish in time to deepen your Seal: **+1**, **+2** with ≥ 20% of the clock left, **+3** with ≥ 40% left.
  Overtime still completes the dungeon (reduced rewards, no Seal upgrade).
- **Deaths.** Every party-member death costs **10 s** and counts toward the **death limit** (8 at depth 1–4, 6 at 5–9,
  5 at 10+). Exceed it and the run fails. Downed members respawn beside an ally after 8 s (3 s out of combat). If everyone is
  down it is a **wipe**: +15 s, the party returns to the checkpoint and the room resets. A failed run never lowers your Seal.
- **Enemy forces.** Trash kills fill the forces bar; the final boss door needs the bar full. The requirement is at most
  85% of the dungeon's trash and can always be met without the optional packs.
- **Rooms.** Corridor packs (idle until pulled, packs link) → a locked **wave arena** → a pack hall → a **mini-boss** →
  a second arena → the **final boss** (three phases with intermissions, adds, arena denial, interruptible signature casts,
  a stagger "break" bar and a soft enrage).
- **Reading a fight.** Orange-red ground shapes are enemy attacks: what the decal shows is exactly what gets hit. Cast bars
  marked **INTERRUPT** can be stopped with your interrupt. Dodging through an attack avoids it entirely.

### Roles (one class each)

| Role | Class | Kit highlights |
|---|---|---|
| Tank | **Holdfast** | 3-hit mace chain · Rimbreaker Bash (interrupt + primer) · Breakline Rush (gap-closer, detonator) · Iron Bellow (AoE taunt) · Lattice Barrier (party mitigation) · Riftcleave (ultimate) · Guard Roll |
| Damage | **Vesperblade** | 3-hit blade chain · Gloam Lunge (detonator) · Sigil Knife (ranged primer) · Gloamstride (dash-through primer) · Cutting Heel (interrupt) · Gloaming Frenzy (burst ultimate) · Smoke Slip |
| Healer | **Lumenweaver** | 3-shot dart chain (finisher detonates) · Glarebrand (interrupt + primer) · Lantern Touch (smart heal) · Gleaming Ground (heal zone) · Facet Shield (ward + cleanse) · Dawn Chorus (revive + heal ultimate) · Glimmer Hop |

**Skill combos:** *primer* abilities leave a mark on enemies (Cracked, Marked, Shocked, Ignited, Chilled); *detonator*
abilities consume any primer — yours or an ally's — for bonus damage and resource. The HUD calls out each combo.

### Solo, party and dynamic difficulty

- **Party** — you plus two AI companions who fill the other two roles (they tank, heal, interrupt, combo, dodge telegraphs
  and keep pace with your level and gear).
- **Solo** — just you. Enemies are scaled for one player, bosses scale their party-shaped mechanics, and you carry the
  visible **Lone Vigil** passive (sustain, resilience and a "Last Light" death-save) in place of a party.
- **Adaptive director** — the dungeon measures how the run is going (recent deaths, party health, clear speed) and nudges
  wave sizes and enemy attack cadence by up to ±20%. The results screen tells you which way it leaned.

There is **no networked multiplayer**; co-op is with AI companions (see Known gaps).

### Progression

- **Levels & talents** — each role levels separately (cap 20); 1 talent point per level into a 3-branch, 12-node tree.
- **Gear** — 4 slots (weapon, armor, charm, relic), four rarities, perks on epic+ items. Item level follows the depth you
  clear. Spend **shards** to upgrade items; salvage what you do not need.
- **Seal Depth** — only timed clears deepen it. Affixes: *Last Gasp, Groundswell, Blood Kinship, Gnawing Wounds* (from
  depth 3) and *Cornered, Aegis-Bound* (from depth 6).
- Progress is saved in the browser's localStorage (versioned, with a backup and corrupt-save fallback).
  Settings → Reset progress wipes it.

### Dungeons

| Dungeon | Trash | Mini-boss | Final boss |
|---|---|---|---|
| **Emberfall Foundry** (molten forge) | thralls, slingers, acolytes, hounds, crushers, bombers | Kiln-Warden Dross | Vharn the Unquenched |
| **The Drowned Reliquary** (flooded crypt) | husks, spitters, chanters, leeches, sentinels, wisps | The Silt Abbot | Ysolde of the Still Water |

## Feature checklist

| Requirement | Status |
|---|---|
| Skills / ability casting with hit feel and presentation | ✅ wind-up → release → recovery, telegraphs, hit-stop, trauma shake, flashes, knockback/stagger, damage numbers, VFX and synthesized SFX |
| Third-person camera and controls | ✅ orbit camera with wall collision, pointer-lock mouse look, aim assist, target lock |
| Instances / dungeons | ✅ two seeded dungeons, eight rooms each |
| Timed death challenge | ✅ Seal timer, death penalties, death limit, wipes and checkpoints |
| Co-op and/or dynamic difficulty, plus complete solo | ✅ AI-companion party, true Solo mode, adaptive director · ❌ no networked co-op |
| Role assignment: tank / damage / healer | ✅ three classes; companions fill the other roles |
| Increasing key / layer difficulty | ✅ Seal Depth scaling + six affixes |
| Wave-based trash packs | ✅ pulled packs and locked wave arenas |
| Epic phased bosses | ✅ two mini-bosses, two three-phase final bosses |
| Light action feel (dodge, gap-close, combo readability) | ✅ i-frame dodges, gap-closers, 3-step chains with input buffering, primer → detonator combos |
| Talent trees, skill combos, gear upgrades, difficulty scaling | ✅ |

## Verification

```sh
npm run typecheck    # tsc --noEmit
npm test             # node:test suite (headless sim, AI, bosses, director, meta, audio logic, UI helpers, full bot runs)
npm run playtest     # builds, then drives the real game in headless Google Chrome (needs Chrome installed)
npm run check        # typecheck + test + build
```

- The simulation is deterministic and headless (no DOM, no three.js), so **whole dungeon runs are tested in node**: an
  autoplay AI plays every role through both dungeons, in Party and in Solo mode, and must defeat the final boss
  (`tests/integration/botRun.test.ts`).
- `npm run playtest` starts a run by clicking the real UI, moves with real key presses under pointer lock, checks pause,
  the lose path, a bot-played full dungeon through all boss phases to the win screen, the runtime self-tests
  (`window.__omGame.runSelfTests()`) and that there are no console errors. Screenshots land in `playtest-out/`.
- Automated checks are not human play. Feel, audio quality and real-GPU performance have not been judged by a person
  (see Known gaps).

**Automation hook.** `window.__omGame` exposes `getState()`, `getStats()`, `sendAction(name, arg)`,
`runSelfTests()` and `tuning.get/set(path, value)` (live feel/balance knobs from `src/core/tuning.ts`; optional overrides
in `public/tuning.json`). Watch the AI play: `http://localhost:5173/?autostart=dps&autoplay=1` (also `dungeon=dg.reliquary`,
`mode=solo`, `depth=N`). Bot-played, fast-forwarded, debug-assisted, above-Seal or tuning-modified runs are "assisted", and abandoned runs are
unrewarded: none of them write xp, loot, shards or Seal progress to your profile.

## Project layout

```
src/core      shared contract (types), math, registries, tuning
src/sim       deterministic combat simulation (abilities, effects, statuses, threat, projectiles, zones)
src/data      classes, abilities, talents, items        src/meta   profile save, progression, rewards
src/ai        behavior trees, utility AI, grid nav, enemy roster, companion + autoplay brains
src/bosses    the four boss encounters                  src/run    dungeon layouts, encounters, run director, affixes
src/view      three.js renderer, characters, VFX, camera   src/input  keyboard / mouse / gamepad
src/ui        hub, talents, gear, HUD, results           src/audio  WebAudio synth SFX + adaptive music
src/game      session wiring, hit-stop, player control, self-tests     src/main.ts  app shell
design/plan.md  design intent and rules                 tests/     node:test suites        scripts/  build, dev, serve, playtest
```

## Known gaps

- **No networked multiplayer.** Co-op is AI companions only. The sim is deterministic and intent-driven, which is the usual
  basis for adding lockstep or host-authoritative play later, but none exists today.
- **Not yet played or listened to by a person.** All verification is automated (headless sim, headless Chrome with software
  GL). Game feel, difficulty for humans, audio mix, and frame rate on real GPUs are unverified.
- Human pacing is a guess: the bot clears depth 1 in about 5.5–6.5 minutes with a party and 5.5–7.5 minutes solo, of an
  8:30–9:00 clock. Solo falls behind party as depth grows (at depth 10 the solo bot rarely beats the clock).
- Emberfall's orange-red floor makes busy fights visually dense; readability was tuned from screenshots only.
- Navigation is a grid A* with path smoothing rather than a navmesh library (the dungeons are grid-authored).
- Two dungeons, one class per role. Gamepad support is untested. Desktop only (no touch controls).

## Method references and licences

Design methods only — no code, assets, names or text — were studied from: World of Warcraft Mythic+/raid and Diablo design in
general; the MIT-licensed repos `achrefelouafi/*AbilityCasting*ThreeJS`, `StarKnightt/golden-line`, `zalo/LanternTown`,
`MeltTheManual/stonehenge-solstice`, `Leonxlnx/unsung-vale`; `StarKnightt/sky-islands` (no licence → methods only); and a
local single-file reference game (hit feel and enemy AI methods). None of their content is in this repository.

The project was built with the project-local agent skills under `.claude/skills/` —
`gamedev-skills/awesome-gamedev-agent-skills` and `nexu-io/opengame` (both Apache-2.0). See `NOTICE` and `LICENSES/`.
three.js is MIT.
