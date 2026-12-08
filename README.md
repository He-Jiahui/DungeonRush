# DungeonRush

A playable, browser-based, third-person **timed dungeon-run action game**. Pick a class, take a **Seal** of a chosen
**Depth** into a dungeon instance, pull trash packs, hold locked wave arenas, beat a mini-boss and a three-phase final
boss before the clock runs out — then spend loot, shards and talent points and go deeper.

Built with **three.js + TypeScript + esbuild**. Combat pairs procedural geometry and shaders with selected MIT casting and hit effects.
Short earshot samples play through WebAudio alongside synthesized effects and music (see NOTICE). All names, prose, encounters and UI are original;
only design *methods* are borrowed from the timed-instanced-dungeon and action-RPG genres.

## Run it

Requirements: Node.js 22+ (developed on Node 26) and a desktop browser with WebGL 2 (Chrome recommended).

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


### Local Pages build

```sh
npm run build:pages   # creates dist/ without sourcemaps
npm run verify:pages  # checks the files in dist/
npm run smoke:pages   # rebuilds and boots /DungeonRush/ in locally installed Chrome
```

Use `BASE=/ npm run smoke:pages` to test the same build at the site root.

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
- **Deaths.** Every party-member death costs **10 s** and counts toward the **death limit** (13 / 10 / 8 for Party and 8 / 6 / 5 for Solo
  at depths 1–4 / 5–9 / 10+). Exceed it and the run fails. Downed members respawn beside an ally after 8 s (3 s out of combat). If everyone is
  down it is a **wipe**: +15 s, the party returns to the checkpoint and the room resets. A failed run never lowers your Seal.
- **Enemy forces.** Trash kills fill the forces bar; the final boss door needs the bar full. The requirement is at most
  85% of the dungeon's trash and can always be met without the optional packs.
- **Rooms.** Corridor packs (idle until pulled, packs link) → a locked **wave arena** → a pack hall → a **mini-boss** →
  a second arena → the **final boss** (three phases with intermissions, adds, arena denial, interruptible signature casts,
  a stagger "break" bar and a soft enrage).
- **Reading a fight.** Orange-red ground shapes are enemy attacks: what the decal shows is exactly what gets hit. Cast bars
  marked **INTERRUPT** can be stopped with your interrupt. Dodging through an attack avoids it entirely.

### Classes (ten, across three roles)

A five-person party has one tank, one healer and three damage dealers. Pick any of the ten classes for your seat.

| Role | Class | Kit highlights |
|---|---|---|
| Tank | **Holdfast** | 3-hit mace chain · Rimbreaker Bash (interrupt + primer) · Breakline Rush (gap-closer, detonator) · Iron Bellow (AoE taunt) · Lattice Barrier (party mitigation) · Riftcleave (ultimate) · Guard Roll |
| Tank | **Paladin** | shield-and-hammer chain that stacks Ringing Guard and self-heals · Overrule (interrupt + stun + primer) · Writ of Summons (thrown-hammer ranged taunt, detonator) · Sworn Ground (ground that taunts, burns and heals allies) · Unbowed (active mitigation) · Last Rampart (party-save ultimate) · Shieldstep |
| Damage | **Vesperblade** | 3-hit blade chain · Gloam Lunge (detonator) · Sigil Knife (ranged primer) · Gloamstride (dash-through primer) · Cutting Heel (interrupt) · Gloaming Frenzy (burst ultimate) · Smoke Slip |
| Damage | **Rogue** | melee build-and-spend: fast chain builds Tally notches and Venom stacks · Settle the Tally (finisher, stronger from behind) · Turncloak (step behind the target, detonator) · Shinsplitter (kick interrupt + stun + primer) · Gutter Smoke (weakening cloud) · Call In Every Debt (flurry ultimate) · Fade Roll (drops threat) |
| Damage | **Mage** | ranged caster, 16–22 m: 3-bolt chain · Lodestar Bolt (charged detonator) · Rime Seal (ground-targeted frost, root + primer) · Hushing Arc (line interrupt + primer) · Cinderfall (marked, delayed falling star) · Glyphstorm (channelled ultimate) · Fold Step (blink) |
| Damage | **Ashbinder** | ranged fiend-binder and flame, 18–22 m, resource Kindling: 3-cinder chain · Cinderheart (charged detonator) · Call Gnawling (a bound fiend latches onto one enemy and Ignites what stands near it) · Choking Brand (line interrupt + primer) · Brimstone Gate (delayed rift that detonates Ignite, then smoulders) · Call the Ruinmaw (a great fiend mauls an area for 6 s) · Cinder Slip (blink) |
| Damage | **Snarewright** | bow and snares, 22–26 m, resource Tension: 3-arrow chain ending in a Marking broadhead · Longdraw (0.75 s draw, piercing detonator) · Gripjaw Snare (trap that waits for prey, roots + Marks) · Recoil Shot (line interrupt that springs you back) · Blastcask Snare (powder-cask trap, detonates Marks + Ignites) · Thousandfletch (arrow rain ultimate) · Briar Tumble |
| Damage | **Galecarver** | storm posts and lightning, 18–22 m, resource Static, not a healer: 3-spark chain ending in an instant Thunderlash · Stormnail (charged sky strike, detonator) · Carve Stormpost (a post that pulses lightning and Shocks for 10 s) · Snapgale (cone interrupt + push) · Ridgeleap (crack the ground, leap back behind a self-shield) · Stormcrown Post (great post ultimate) · Static Drift (blink) |
| Healer | **Lumenweaver** | 3-shot dart chain (finisher detonates) · Glarebrand (interrupt + primer) · Lantern Touch (smart heal) · Gleaming Ground (heal zone) · Facet Shield (ward + cleanse) · Dawn Chorus (revive + heal ultimate) · Glimmer Hop |
| Healer | **Priest** | holy bolt chain whose finisher mends the most wounded ally · Word of Stillness (interrupt + silence + primer) · Graven Prayer (cast-time big heal) · Tending Rite (heal over time + cleanse) · Votive Mantle (absorb shield, 2 charges) · Undying Canticle (revive + song ultimate) · Drifting Step |

**Action bar:** The chips below each skill show its combat jobs. AoE means area damage; DR means damage reduction. The basic slot shows the next chain step.

**Skill combos:** *primer* abilities leave a mark on enemies (Cracked, Marked, Shocked, Ignited, Chilled); *detonator*
abilities consume any primer — yours or an ally's — for bonus damage and resource. The HUD calls out each combo.

### Solo, party and dynamic difficulty

- **Party** — you plus four AI companions who fill the remaining seats (they tank, heal, interrupt, combo, dodge telegraphs
  and keep pace with your level and gear). In the hub you choose which class each companion plays; any of the ten
  classes can be an AI companion. Each damage seat has its own pick. A damage player takes DPS 1; DPS 2 and 3 default to Mage and Rogue. Repeated classes are allowed.
- **Solo** — just you. Enemies are scaled for one player, bosses scale their party-shaped mechanics, and you carry the
  visible **Lone Vigil** passive (sustain, resilience and a "Last Light" death-save) in place of a party.
- **Adaptive director** — the dungeon measures how the run is going (recent deaths, party health, clear speed) and nudges
  wave sizes and enemy attack cadence by up to ±20%. The results screen tells you which way it leaned.

There is **no networked multiplayer**; co-op is with AI companions (see Known gaps).

### Progression

- **Levels & talents** — each class levels separately (cap 20); 1 talent point per level into a 3-branch, 12-node tree.
- **Gear** — 4 slots (weapon, armor, charm, relic), four rarities, perks on epic+ items. Every class has its own
  equipped gear; which items it can wear is decided by its seat, so a tank weapon fits both tanks. A perk that rewrites
  one class's kit does nothing when the other class of the seat wears it, and the gear screen says so. Item level follows the depth you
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
| **Moonwake Citadel** (open-air abbey-fortress) | vigilants, bowmen, cantors, stalkers, thurible novices, templars | Bell-Warden Ostric | Saint Ilvane the Eclipsed |

**Moonwake Citadel** is laid out as an instance, not a corridor crawl: an arrival terrace, a 3,600 m² bailey around a
colossus, a raised cloister garth with a moonwell, a library hall with a gallery, the belfry court, a rampart bastion, a
processional stair and a roofless nave with a great window — five named wings on levels from −3 m to +11.5 m, joined by
stairs 8–20 m wide. The garth and the rampart look back down into the bailey. Trash packs stand in open floor, and the
HUD names each wing as you cross into it. Height is drawn, not simulated: combat stays on flat terraces and a parapet
blocks movement and sight like a wall.

## Environment look

The three dungeons share one look stack in `src/view`, driven by small per-theme records, so a dungeon's whole mood is
a handful of numbers rather than scattered constants:

| Layer | Module | What it does |
|---|---|---|
| Atmosphere | `atmosphere.ts` | one fog model for every material: distance haze that drifts to the horizon colour, a height mist pooled below the floor with slow drifting noise, a glow in the haze toward the moon, a clear zone around the camera so fights stay readable |
| Sky | `sky.ts` | cloud dome with a soft moon, corona and stars; a sea of clouds under the citadel; five hazed ridge lines and distant lit towers for scale |
| Light | `lightrig.ts`, `lampfx.ts`, `citadel.ts` | a cold moon key with soft shadows over a darker fill, warm baked lantern pools with a wash at the wall feet, a procedural sky environment map for stone and armour sheen, wet paving, lantern glare, mist cones under lamp posts and moon shafts through arches |
| Vegetation | `vegplan.ts`, `vegetation.ts` | a deterministic planting plan (lawn in the cloister garth, verges at wall feet, tufts in paving joints, ferns, flower drifts, ivy, leaf-card tree crowns, conifer silhouettes beyond the walls) drawn instanced with gust-and-flutter wind |
| Post | `post.ts` | Neutral tone curve (keeps the danger orange-red on hue), soft-knee bloom, one grade pass (contrast, saturation, hue-preserving split tone, vignette, grain, dither), light shafts from the visible moon |

**Moonwake Citadel** is the showcase: amber lamps on a navy night above a sea of clouds. **Emberfall Foundry** gets a
low warm smoke, ember-brown far haze and forge bounce in its environment light; **The Drowned Reliquary** a cold floor
mist, teal haze and wet stone. Nothing grows on stairs, door cells, roofed halls or boss floors, and the paved walks
keep only a hand's width of verge against a wall or prop. Open combat floor (further than 1.2 m from a wall or prop)
only carries blades under 0.2 m, and everything under 0.26 m is drawn *under* telegraphs, target rings and the
objective beacon. Tall verge, ferns and flower spikes stand only against walls, kerbs, tree rings and planters; a
free-standing lamp post keeps just a low ring of tufts.

Quality tiers: **low** renders straight to the canvas (no bloom, no grade and no screen-space shafts from the moon; the
fog, sky, lighting, a thinned planting and the lamp glare, mist cones and arch shafts at half strength stay), **medium**
and **high** run the full stack.

Screenshots of the look (gitignored, never committed):

```sh
node scripts/shots-view.mjs --set envlook --out playtest-out/env-look/after     # 12 Moonwake + 2 Emberfall + 2 Reliquary frames
node scripts/shots-view.mjs --set moonwake --quality low                        # the citadel art-direction angles on another tier
```

## Feature checklist

| Requirement | Status |
|---|---|
| Skills / ability casting with hit feel and presentation | ✅ wind-up → release → recovery, telegraphs, hit-stop, trauma shake, flashes, knockback/stagger, damage numbers, VFX and sampled/synthesized SFX |
| Third-person camera and controls | ✅ orbit camera with wall collision, pointer-lock mouse look, aim assist, target lock |
| Instances / dungeons | ✅ three seeded dungeons, eight spaces each; one is an open-air, multi-level instance |
| Timed death challenge | ✅ Seal timer, death penalties, death limit, wipes and checkpoints |
| Co-op and/or dynamic difficulty, plus complete solo | ✅ AI-companion party, true Solo mode, adaptive director · optional five-seat co-op with the local LAN server |
| Role assignment: tank / damage / healer | ✅ ten classes over five seats; companions fill the other four seats with the classes you pick |
| Increasing key / layer difficulty | ✅ Seal Depth scaling + six affixes |
| Wave-based trash packs | ✅ pulled packs and locked wave arenas |
| Epic phased bosses | ✅ three mini-bosses, three three-phase final bosses |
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
  autoplay AI plays every founding class through all three dungeons, in Party and in Solo mode, and must defeat the
  final boss (`tests/integration/botRun.test.ts`); the seven added classes get the same full runs as the player and as
  AI companions (`tests/integration/classRuns.test.ts`; `DR_CLASSRUN_SEED=<n>` re-runs that table on another seed).
- `npm run playtest` starts a run by clicking the real UI, moves with real key presses under pointer lock, checks pause,
  the lose path, a bot-played full dungeon through all boss phases to the win screen, the runtime self-tests
  (`window.__omGame.runSelfTests()`, including an `environmentLook` check that fog, height mist, environment light,
  tone curve, sky and vegetation are in effect for the dungeon on screen) and that there are no console errors. It then picks each added class and its
  companions with real clicks in the hub, starts from the UI, sends real inputs and lets the bot fight the opening rooms;
  and it selects Moonwake Citadel in the hub, walks the arrival terrace and has the bot clear the whole instance through
  every wing. Screenshots land in `playtest-out/`.
- Automated checks are not human play. Feel, audio quality and real-GPU performance have not been judged by a person
  (see Known gaps).

**Automation hook.** `window.__omGame` exposes `getState()`, `getStats()`, `sendAction(name, arg)`,
`runSelfTests()` and `tuning.get/set(path, value)` (live feel/balance knobs from `src/core/tuning.ts`; optional overrides
in `public/tuning.json`). Watch the AI play: `http://localhost:5173/?autostart=dps&autoplay=1` (also `dungeon=dg.reliquary`
or `dg.moonwake`, `mode=solo`, `depth=N`; `autostart` takes a seat or a class, and `tank=`, `healer=`, `dps=`, `dps2=`, `dps3=` pick companion
classes, e.g. `?autostart=mage&tank=paladin&healer=priest&dungeon=dg.moonwake&autoplay=1`). Bot-played, fast-forwarded, debug-assisted, above-Seal or tuning-modified runs are "assisted", and abandoned runs are
unrewarded: none of them write xp, loot, shards or Seal progress to your profile.

## Project layout

```
src/core      shared contract (types), math, registries, tuning
src/sim       deterministic combat simulation (abilities, effects, statuses, threat, projectiles, zones)
src/data      classes, abilities, talents, items        src/meta   profile save, progression, rewards
src/ai        behavior trees, utility AI, grid nav, enemy roster, companion + autoplay brains
src/bosses    the six boss encounters                   src/run    dungeon layouts, encounters, run director, affixes
src/view      three.js renderer, characters, VFX, camera   src/input  keyboard / mouse / gamepad
src/ui        hub, talents, gear, HUD, results           src/audio  sample bank, synth SFX + adaptive music
src/game      session wiring, hit-stop, player control, self-tests     src/main.ts  app shell
design/plan.md  design intent and rules                 tests/     node:test suites        scripts/  build, dev, serve, playtest
```

## Known gaps

- **No networked multiplayer.** Co-op is AI companions only. The sim is deterministic and intent-driven, which is the usual
  basis for adding lockstep or host-authoritative play later, but none exists today.
- **Not yet played or listened to by a person.** All verification is automated (headless sim, headless Chrome with software
  GL). Game feel, difficulty for humans, audio mix, and frame rate on real GPUs are unverified.
- Human pacing is a guess: the bot clears depth 1 in about 5–6 minutes with a party and 5.5–7.5 minutes solo, of an
  8:30–9:00 clock (Moonwake Citadel: about 6–7 minutes with a party and 6.5–8.5 solo, of a 10:00 clock). Solo falls behind party as depth grows (at depth 10 the solo bot rarely beats the clock).
- Emberfall's orange-red floor makes busy fights visually dense; readability was tuned from screenshots only.
- The environment look was art-directed from fixed-angle screenshots rendered by headless Chrome with software GL. It
  has not been judged by a person on a real display, and its cost on real GPUs is unmeasured (the lawn writes a custom
  depth, which gives up early depth rejection). Grass does not receive live shadows; its moon shadow and lantern warmth
  are baked per blade. The moon and clouds are painted on a dome, not simulated.
- Navigation is a grid A* with path smoothing rather than a navmesh library (the dungeons are grid-authored).
- Height in Moonwake Citadel is drawn, not simulated: there is no jumping, falling or high-ground rule, a parapet is a
  wall to the simulation. Ground effects follow the floor over steps, stairs and the dais (within 0.15 m on flat floor and
  one riser on a stair flight); where one spans a parapet's drop the simulation hits both levels, and the drawn shape hangs
  down the wall as a skirt.
- Enemies no longer reset by distance while they are inside their own room (a 45 m leash still applies once they are
  dragged out of it): the citadel's courts are wider than the leash, and a wave that reset mid-fight could never be
  cleared. In the two older dungeons the only hostiles this reaches are the adds Vharn summons at one end of the Ember
  Gallery: dragged to the far corner (47–48 m) they now keep fighting instead of resetting. No pack there can get 45 m
  from home inside its room.
- A save written by this build still opens in an older build, but that build drops what it does not know (the newer
  classes' progress and gear, their perks, the class and companion picks). Going back is not supported.
- The ranged kits use existing combat rules. Their fiends, snares and storm posts are ground zones, not bodies: enemies cannot attack
  them, and there is no pet command bar.
- The four added classes are balanced against the bot only. As the bot plays them, a party with a new class clears within
  15% of the founding class of the same seat; solo, the Mage and the Priest run 10–19% slower on the older dungeons.
  The solo Priest bot rarely needs its cast-time heal. Bot runs at Seal depth 3–4 are measured with a profile progressed
  to that depth; an ungeared level-1 profile at those depths wipes repeatedly on the final bosses for most solo damage
  dealers (founding and new), and the solo Mage is the weakest of them on Emberfall.
- Items are wearable by seat, so a class perk can end up on the other class of that seat, where it is inert (the gear
  screen marks it).
- Three dungeons. Gamepad support is untested. Desktop only (no touch controls).

## Method references and licences

Design methods only — no code, assets, names or text — were studied from: World of Warcraft Mythic+/raid and Diablo design in
general; the MIT-licensed repos `StarKnightt/golden-line`, `zalo/LanternTown`,
`MeltTheManual/stonehenge-solstice`, `Leonxlnx/unsung-vale`; `StarKnightt/sky-islands` (no licence → methods only); and a
local single-file reference game (hit feel and enemy AI methods). None of their content is in this repository.

For the environment look (see "Environment look" above), the four MIT scenes were studied again for their recipes and
are credited in `NOTICE` section 4: `zalo/LanternTown` (amber lanterns on navy, a halo on every fitting, wet paving,
moonlit cloud), `StarKnightt/golden-line` (layered hazed ridges, land fading into the sky colour, restrained bloom),
`MeltTheManual/stonehenge-solstice` (instanced grass with gusts, haze tinted by the light) and `Leonxlnx/unsung-vale`
(leaf-cluster crowns, flower spikes, height haze, light shafts, split-tone grade). All four are fully procedural and
carry no reusable third-party art, so the look here is new procedural code written for this renderer; nothing was
copied. `StarKnightt/sky-islands` and `yisky/rainy-night-webgpu` have no licence: ideas only (a sea of clouds below
the play space, backlit haze, warm pools in cold fog).

For the original implementation of Moonwake Citadel, the four added classes and the three ranged damage classes, only those repositories' READMEs, design notes and source comment headers were read, for
methods: building architecture from a small parametric kit at three scales of detail, far silhouettes and fog that keep
distant wings readable, cool key light with warm lamp pools, a fixed-angle screenshot loop for art direction, and staging
an ability as arm → wind-up → release → travel → impact → decay with a ground indicator that shows the space it will take.
The instance's spatial language (wings, courtyards, overlooks, staged boss rooms) follows how instanced dungeons and raids
are laid out in the genre in general; no map, room, name or encounter of any game was reproduced.

The combat renderer now uses portions of `LinearAbiltyCastingThreeJS` and `SamuraiThirdPersonTemplateThreeJS`.
The audio bank uses one-shots generated with earshot. `NOTICE` section 5 records the source revisions and licenses.

The project was built with the project-local agent skills under `.claude/skills/` —
`gamedev-skills/awesome-gamedev-agent-skills` and `nexu-io/opengame` (both Apache-2.0). See `NOTICE` and `LICENSES/`.
three.js is MIT.

### Local network co-op

Run `npm run server` to host the five-seat Party on a private network, or `npm run package:lan` to build its portable Node 24+ zip. Players open the address printed by the server. See [the host and player guide](packaging/README-LAN.txt) for seats, reconnects, progression, and firewall setup. Ordinary static builds and Pages keep solo and offline Party available.

The Burgrave’s Toll adds three roads to the Play screen after Moonwake Citadel. Ashwind Steppe (recommended Depth 1) crosses herd country under a storm. Tallowgate (Depth 3) follows the shard trade through lamp-lit streets to the Burgrave’s hall. The Shriven Crags (Depth 6) climb from the pilgrim shrine to the Scale Gate. Recommendations are labels. Each road supports Solo, offline Party and the five-seat LAN host at every unlocked Seal Depth.

Watch the wind and leave the marked herd lane on the Steppe. Stand by a dark lamp to relight it in Tallowgate. On the Crags, draw the Wayworn onto silver ground and bring a warded opponent across the chalk-and-ink seam. Weather, terrain, architecture and the three music arrangements are generated locally. Simplified Chinese remains a preview.
