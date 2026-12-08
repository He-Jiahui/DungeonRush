# DESIGN-DUNGEONRUSH-NEW-SCENES

Storyline, scene flow and level design for three new DungeonRush instances: a grassland wilderness, a human town and a
cliff landscape.

| | |
|---|---|
| Authority | John t632u (Mac Bot). Design and level design only. Astra implements later, on a side branch, after this settles. |
| Author | Official Claude Fable 5.2, design session `claude-dungeonrush-new-scenes-t632u-20261207`, 2026-12-07 |
| Base | `main` at `0e6c67040b21b0fddd488ba1842d88ad7a984e2d` (confirmed at session start in both the worktree and `/Volumes/Ext/git/DungeonRush`). Official main moved to `77dec2e` during the session; this design was not rebased (section 2.1) |
| Branch | `claude/dungeonrush-new-scenes-t632u-20261207` (docs and design-only level data; no product code) |
| Companions | `design/levels/README.md`, `design/levels/LOOK-METHODS.md`, one folder per scene under `design/levels/`, `REPORT-DUNGEONRUSH-NEW-SCENES.md`, `REVIEW-DUNGEONRUSH-NEW-SCENES.md` |
| Status words | **DECIDED** = settled by this design. **PROPOSED** = an interface or number the implementer may adjust and must confirm with tests. **PROVISIONAL** = depends on the monster / worldview design (John t631u), which was committed while this was being written and awaits John's acceptance (section 12). |

Nothing here is implemented. Nothing here claims a product gate. Every number that the game would have to prove (par
times, trash volume, pacing) is marked PROPOSED and is a starting point for bot runs, not a result.

---

## 1. Summary

1. Three new instances are added beside the three on main. None of the three on main changes.

   | Id | Name | One line | Par (PROPOSED) | Recommended Seal Depth |
   |---|---|---|---|---|
   | `dg.steppe` | **Ashwind Steppe** | Storm-lit plain of herd roads and standing-stone rings, downwind of the Foundry | 11:00 | 1 and up |
   | `dg.tallowgate` | **Tallowgate** | A lamp-lit toll-town at night whose lord takes Seals at the gate | 10:30 | 3 and up |
   | `dg.crags` | **The Shriven Crags** | The pilgrim road up the gorge below the mountain abbey, shut at its highest gate | 11:30 | 6 and up |

2. One original storyline, **The Burgrave's Toll**, ties them to the Seal, to shards and to the three dungeons: the new
   scenes are the three *roads* that lead to the three dungeons, and somebody is being paid to keep delvers and their
   Seals off those roads (section 4).
3. Each scene keeps the shipped **run contract** exactly (eight rooms, the same door order, two wave arenas, a
   mini-boss, a rest beat, a three-phase final boss, the 85% forces gate, the same clock and death rules), so the
   director, the results screen, Solo, Party and LAN all work without a new mode. What changes is the *space*: open
   ground bounded by things you can see over, streets and squares, stacked terraces (section 5).
4. Each scene has one or two **ambient systems** that the three dungeons do not have and that carry its character:
   wind, grassfire, a stampede lane and lightning on the steppe; street lamps that can be put out and relit in the
   town; rockfall, the Worn Way and the Scale in the crags (section 5.4 and 5.5).
5. Blocked-out layouts with coordinates exist for all three as design-only data, and a design-side checker applies the
   rules of the shipped Moonwake layout tests to them. All three pass (section 5.7, `design/levels/`).
6. The four MIT look references are re-checked and stay usable with attribution. `StarKnightt/sky-islands` still has no
   licence: ideas only, no file copied (section 3).

---

## 2. Grounding: what is on main today

Read on tip `0e6c670` before writing; later sections rely on these facts.

| Fact | Source on tip |
|---|---|
| Dungeons are `BLUEPRINTS = [EMBERFALL, RELIQUARY, MOONWAKE]`, ids `dg.emberfall`, `dg.reliquary`, `dg.moonwake`; names Emberfall Foundry, The Drowned Reliquary, Moonwake Citadel | `src/run/dungeons/index.ts`, `emberfall.ts`, `reliquary.ts`, `moonwake.ts` |
| A dungeon is a `Blueprint`: `info`, eight `rooms` in route order, `carve(canvas, rng)`, spawn `tables`, `packs`, `arenas`, `bosses`, `beats` | `src/run/blueprint.ts` |
| The grid is 1 m cells; the sim is planar. Elevation is visual only, at most 0.5 m between neighbouring floor cells; a ledge blocks movement, sight and projectiles like a wall but is drawn waist-high | `src/core/types.ts` (`DungeonLayout`, `MAX_FLOOR_STEP`) |
| Doors are named `from>to` in route order. At the start only the first three rooms are reachable; each later door opens exactly one more room | `tests/run/layout.test.ts` |
| Moonwake's open-air rules: every combat room has a 20 m open square and 700 m² of floor; at most 15% of floor is under 10 m clear width; a pack anchor has 6 m of clear floor, is 14 m from other packs and 16 m from entries | `tests/run/moonwake.test.ts`, `tests/run/metrics.ts` |
| Encounter shape: first arena 3 waves, second arena 4 waves ending on an elite; the fourth room has 3 required packs with an elite; mean trash 55 to 70 bodies; the final door needs 85% of trash forces | `tests/run/encounters.test.ts`, `src/run/director.ts` (`FORCES_SHARE`) |
| Pacing: teach first, at most two beats of intensity 0.7 or more in a row, a rest before the climax | `tests/run/layout.test.ts` |
| Par time is 8 to 9 minutes for the two enclosed dungeons and 8 to 12 minutes for an open-air one; `roomCount` is 8 | `tests/run/layout.test.ts` |
| `ThemeDef.style` is `'dungeon'` or `'citadel'`; `particles` hints are embers, drips, motes, snow, spores, petals, fireflies | `src/core/types.ts` |
| Enemy baselines: minion 110 hp, normal 300 hp, elite 900 hp; forces 1 / 2 / 3 (caster) / 6; mini-boss about 12 000 hp in two phases, final boss about 30 000 hp in three | `design/plan.md`, `src/bosses/info.ts` |
| Content strings are keyed from the data: `dungeon:<id>.name`, `room:<dungeon>/<room>.name`, `boss:<id>.intro`, `enemy:<id>.name` and so on; zh-CN is a preview locale | `src/i18n/content.ts`, `src/i18n/locales/zh-CN.ts` |
| Seal fiction already in the UI: a run is "sealed in time", a dungeon never cleared is "not yet sealed", the forces gate reads "the seal holds", a failed run reads "the seal has broken"; shards upgrade gear | `src/i18n/locales/en.ts` |
| There are no dungeon unlocks: every dungeon is offered at every depth up to the profile's Seal Depth; `bestDepth` is a map keyed by dungeon id | `src/ui/screens/play.ts`, `src/meta/profile.ts` |
| Pages builds are solo and offline Party with no sockets; LAN is a five-seat private server, and clients match on a content hash | `README.md`, `scripts/build.mjs`, `src/net/contentHash.ts` |
| The look stack is procedural and driven by small per-theme records: `atmosphere.ts`, `sky.ts`, `lightrig.ts`, `lampfx.ts`, `citadel.ts`, `vegplan.ts`, `vegetation.ts`, `post.ts` | `README.md` "Environment look" |

### 2.1 Drift: official main moved during the session

Every statement in section 2 was read at `0e6c670`, the instructed base and still the base of this branch. On
2026-12-07 the official checkout's `main` advanced to `77dec2e9f96808095427e282eb31e5c38fa51a81`, thirteen commits
ahead, by other sessions (observed read-only; this session never wrote there). This design was not rebased. What the
newer tip changes for it:

1. **Three ranged classes were added** (Ashbinder, Snarewright, Galecarver): ten classes, not seven. Companion habits
   in 5.6 must cover whatever classes exist at the tip the implementer builds on.
2. **No dungeon blueprint, layout code, canvas, director, spawn table, roster, boss, tuning constant or theme changed**
   between the two tips (`git diff --stat` touches `src/data`, `src/view` class effects, `src/sim/hazards.ts` for class
   trap zones, i18n and tests). Sections 2, 5.2 and 5.3 hold on both.
3. **`src/sim/hazards.ts` and `src/view/decals.ts` changed** (trap zones for the new classes). The neutral hazards of
   5.4 should be built on whatever zone machinery is there, not beside it.
4. **Names were re-checked against the new tip**, and five were changed so that nothing here sits next to a player
   class term: Galecaller became Frontcaller and Galekin became Scarpkin (class "Galecarver", ids `gale.*`);
   Thunderhead Rise became Shelfcloud Rise ("Thunderhead" is a Galecarver talent branch); Gloam Bat became Rafter Bat
   ("Gloam" belongs to the Vesperblade kit and an armour item); Kindler became Torchrunner (the Ashbinder's resource
   and a creature of the monster / worldview design are both "Kindling"). The remaining nouns of this design return
   no match in `src/` at `77dec2e` other than ordinary words.
5. Two clashes with tip itself, present at `0e6c670` too, were found by the independent review and fixed: the halves
   of the Scale were "hallowed" and "profaned", but `st.e.hallowed` is a shipped enemy status and the paladin's zone
   visual; they are now **chalk** and **ink**. The overlay first called "the Veil" clashed with the shipped stealth
   statuses (`st.veiled`, `st.rog.veil`); it is now **the Worn Way**.

---

## 3. Licence re-check (2026-12-07)

Checked three ways: the `LICENSE` file in the local clone under `/Volumes/Ext/worktrees/_ref`, the GitHub API
(`gh api repos/<owner>/<repo>`), and for sky-islands the raw file URLs. The local clones were not updated and no new
clone was made.

| Repository | Local clone commit (the one studied) | Remote tip today | Licence found | Conclusion |
|---|---|---|---|---|
| `StarKnightt/golden-line` | `279ad16b35cb5518c3bb581a433df336e0761625` | `956bb2fe3ecdc2c5c2d46644913e257ebe75f526` (newer than the clone) | `LICENSE` = MIT, Copyright (c) 2026 Prasenjit (StarKnightt); API `spdx_id: MIT` | **MIT.** Methods and code reusable with attribution. The README's reference photographs (Wikimedia; CC BY, CC BY-SA and one CC0) are not in the repository and are not used |
| `MeltTheManual/stonehenge-solstice` | `fa8720e58d437c9aee07043b21b7658d536e669e` | same | `LICENSE` = MIT, Copyright (c) 2026 MeltTheManual; API `MIT` | **MIT.** |
| `zalo/LanternTown` | `35caee91a7f8f2bbebe07b7da8265c80dc333ca6` | same | `LICENSE` = MIT, Copyright (c) 2026 Johnathon Selstad; API `MIT`. `THIRD_PARTY_NOTICES.md` lists vendored three.js files and a bloom adapted from an MIT Unity effect | **MIT** for the project's own code. Anything listed in its third-party notices keeps its own notice if it were ever ported |
| `Leonxlnx/unsung-vale` | `9f61b0d80b18c6cf661f72372545b3f9214fb455` | same | `LICENSE` = MIT, Copyright (c) 2026 The Unsung Vale contributors; README states the code is MIT. API reports `NOASSERTION` ("Other") because the licence file carries an extra paragraph about audio | **MIT for code** (trusting the file and the README, as instructed). **The audio in `public/audio` is third-party CC BY 4.0 / CC0 and is not MIT: never used** |
| `StarKnightt/sky-islands` | `5777f17de24e984319c322337a0c6182664c2bd5` | `2ba13f9930718dcaf728725a088de9202d433e3c` (newer) | **No licence.** No `LICENSE` in the clone; API `license: null`; the remote file list has no licence file; raw `LICENSE` and `LICENSE.md` return 404; the README has no licence statement | **Ideas only.** No file, shader text, constant table, texture or prose from it may enter this repository. If a licence appears later, record its exact SPDX id and commit before anything else changes |

This matches the existing `NOTICE` section "Environment-look references" (tip numbers two sections 4; this document
always means that one) and `LICENSES/MIT-look-references.txt` on tip, which already credit the
four MIT scenes for the environment look and state that sky-islands gave ideas only.

---

## 4. Storyline: The Burgrave's Toll

### 4.1 What is already true (not changed here)

Only what tip says is treated as fixed. A delver takes a Seal of some Depth into an instance and seals it by finishing in
time; a Seal can deepen, hold or break; shards are what a run pays out and what gear is upgraded with. There are three
places to seal: a forge that never cooled, where something on the throne keeps the fires fed; a crypt the sea
reclaimed, whose choir still sings under the water; and an abbey-fortress on the mountain whose vigil for the moon
never ended. Their bosses and rooms are as on tip.

This design does not explain *why* those three places are what they are, who made Seals, or what shards are made of.
That belongs to the worldview design (section 12).

### 4.2 The idea

The three dungeons are destinations. The three new scenes are **the roads that lead to them**, and the country that
lives beside each road: downwind of the Foundry, on the trade road from the Reliquary, downhill of the Citadel.

| Road | Leads to | What reaches the road from the dungeon | New scene |
|---|---|---|---|
| The drove road across the plain | Emberfall Foundry | Ash on the wind, and iron that never cools | **Ashwind Steppe** |
| The toll road through the river town | The Drowned Reliquary | Salvage and shards, bought and taxed | **Tallowgate** |
| The pilgrim road up the gorge | Moonwake Citadel | The abbey's dead, and those who meant to reach it | **The Shriven Crags** |

Shards leave the three dungeons in delvers' hands, and nobody delves without a Seal. Every shard that comes down
those roads passes one gate: Tallowgate, where **Burgrave Anselm Vasse** weighs it, taxes it and buys it. He has
worked out that whoever holds the Seals holds the trade: a delver without one sells to him, delves for him, or does
not delve. So he takes Seals off the roads, by toll law at his own gate and by hired hands on the two roads he does
not own. The three scenes are the three places a free delver undoes it.

This uses only what the game already says about Seals (4.1). It does not say what a Seal is or what sealing does to a
dungeon; whatever the worldview design settles, a man who hoards them stays a villain.

### 4.3 The three chapters

The chapters can be played in any order and at any Depth; each scene's own card tells enough to stand alone. Read in
this order they make one story.

**Chapter one: Ashwind Steppe.** The plain below the Foundry belongs to the **Drovekin**, clans who follow the grey
bison along the herd roads and winter by the old stone rings. The Drovekin say the rings are the oldest seals there
are, raised by the first drovers over places where the ground would not stay shut, and that shards lie under every
stone. That is a thing the clans say; this design does not make it true or false. What is certain is that the rings
are coming down. **Ringbreakers**, drovers cast out of their clans, pry the stones over for what is underneath, and
the drove road is shut to anyone carrying a Seal. The
muscle is the **Cindershod**: the horse-bodied people of the plain, who rode beside the herds for longer than the
clans remember, until their warband took shoes of Foundry iron. The iron never cools. Where a Cindershod gallops, the
grass smoulders, and the wind off the Foundry carries the fire on. Their warlord, **Orrun the Unbridled**, has one ring
left to break, the largest, the **Unbroken Ring**. The party sets out from a Drovekin wagon camp, crosses the long
grass, holds a half-fallen ring against the warband, fords the dry wash where the herd runs, kills the branded bull
the Cindershod drive ahead of them, climbs under the storm, and meets Orrun inside the last ring. On the carts the
Ringbreakers load, and on a token round Orrun's neck, is a gilt toll-mark.

**Chapter two: Tallowgate.** The toll-mark is the Burgrave's. Tallowgate is a walled town at the river crossing, lit
by ten thousand tallow lamps, where shards are assayed on a balance three storeys tall. By toll law every Seal that
passes the gate is "held for assay", and none has ever come back. What the law cannot take by day, the **Wickless**
take by night: the thieves' guild of the unlit wards, who put the lamps out and work in what is left. The **Gilt
Watch** in brass cuirasses hold the upper town, and the **Tallymen**, the Burgrave's assayers, count what comes in.
The party comes in by the river gate after curfew, fights down Chandlers' Row and through a Watch checkpoint, is
ambushed in Assay Square as the lamps go out, cuts through the Snuffed Quarter to the tallow works where **the
Wickless Queen** keeps her court, breaks the Watch on the parade above the square, and climbs the Gilded Stair to the
Counting Hall. Behind the Burgrave's chair the confiscated Seals are racked like coin. When he is losing he starts to
break them. His ledger has a third column of payments, sent up the pilgrim road.

**Chapter three: The Shriven Crags.** The pilgrim road to the mountain abbey climbs a gorge of flower terraces,
waterfalls and hermits' cloisters, and ends at the **Scale Gate**, where pilgrims were weighed before they were let up
to the abbey's landing. The gate is shut. A road is a channel: shut the top and everything that used to pass through
piles up below it. The wind in the gorge has thickened into things that move by themselves, and so have the scree and
the falling water. Pilgrims who could not go up and would not go down still climb, worn thin: the **Wayworn**. The
**Scarpkin**, the winged people of the cliff roosts who once carried offerings up for pilgrims too weak to climb, now
drive everything off their ledges. In the roofless guesthall where the abbey fed travellers, **the Pale Hosteller** still
sets the table, feeds on whoever sits, and takes the Burgrave's coin to see the gate stays shut. And at the gate the
**Weighers** are of two minds. Their servants come in a pale kind and a dark kind, **Lauds** and **Lapses**, and the
last Weigher, **Meridane the Half-Lit**, carries one wing of each. The party climbs the meadows, holds the shelf under
the Veilwater, crosses the hanging bridge, ends the Hosteller, is weighed on the Weighing Floor, and opens the gate.
Above it the road goes on to Pilgrim's Landing, which is where Moonwake Citadel begins.

### 4.4 How each scene touches the Seal, shards and the three dungeons

| Scene | The Seal | Shards | The dungeon at the end of the road |
|---|---|---|---|
| Ashwind Steppe | The rings are called seals by the people who live among them (their word, not a ruling on what Seals are) | Dug from under toppled stones and carted east | Foundry ash on the wind; Foundry iron on Cindershod hooves; the Foundry's glow is on the horizon from Shelfcloud Rise |
| Tallowgate | Confiscated at the gate and hoarded; the final boss breaks them; the party's own Seal is the one that got through | The town's whole trade; the assay balance is the landmark of the first arena | Salvage from the drowned crypt is what the market sells; the toll road runs on from the far gate toward the drowned coast |
| The Shriven Crags | The scene's boss door stays shut while "the seal holds", as in every run. The Scale Gate itself, the shut gate of the road, stands on the far side of the boss's court and opens when Meridane falls: the run ends with a door opening | The Burgrave's payments to the Hosteller are made in them | The gate is the foot of Moonwake's own road; the citadel is lit on the mountain above the Last Flight; the scene's dead are that abbey's dead |

In play the Seal works exactly as it does today in all three: same Depth, same clock, same upgrade rule.

### 4.5 How the story is told in a timed instance

DungeonRush has no cutscenes, quest log or dialogue trees, and none is added. The story is carried by what the game
already shows:

1. The scene card on the Play screen: name, a two-sentence blurb, boss names.
2. Room names and wing names on the HUD as the party crosses into them.
3. One intro line per boss, phase names and phase announcements, one enrage line.
4. Enemy names and one-line descriptions.
5. Landmarks placed so the next chapter's link is *seen*: the gilt toll-mark on the Ringbreakers' carts, the racked
   Seals behind the Burgrave, the lit citadel above the Last Flight.

Proposed English text (final wording belongs to the implementer's content pass; zh-CN stays a preview):

| Key | Text |
|---|---|
| `dungeon:dg.steppe.blurb` | Ash from the Foundry rides the wind across the herd roads. The Cindershod are pulling down the old stone rings one by one, and their warlord means to break the last. |
| `dungeon:dg.tallowgate.blurb` | A toll-town grown fat on shards. Its lord takes every Seal at the gate, and the thieves who serve him put the lamps out behind you. |
| `dungeon:dg.crags.blurb` | The pilgrim road to the mountain abbey, shut at its highest gate. Wind, water and the dead have piled up in the gorge below, and the one who weighs them is of two minds. |
| `boss:boss.cinderhorn.intro` | Branded, shod and driven mad, the lead bull lowers its iron horns. |
| `boss:boss.unbridled.intro` | No fence, no ring, no bridle. The grass was ours before your stones stood on it. |
| `boss:boss.wickless.intro` | Lamps out, my loves. What you cannot see, you never owned. |
| `boss:boss.burgrave.intro` | Everything that passes my gate is weighed. You have come up short. |
| `boss:boss.hosteller.intro` | A place is laid for you. Sit. I have fed pilgrims here a very long time. |
| `boss:boss.halflit.intro` | One of my wings would let you pass. The other would not. Stand still while I decide. |

### 4.6 What is invented and what is never copied

| Source | What was learned (method) | What is not taken |
|---|---|---|
| Timed instanced dungeons and action RPGs in general, including World of Warcraft and Diablo | Outdoor instances bounded by terrain rather than walls; faction districts inside one instance; a boss that uses the arena's cover; neutral hazards that hit both sides | Any zone, town, faction, creature, boss or affix name; any map; any quest or story; any UI. No horse-people title, clan name or centaur lore from another game is used: the Cindershod, Drovekin and Ringbreakers are new |
| `stonehenge-solstice` | How to build believable megaliths, turf, grass and solstice light | The real monument's plan and stone names; the two rings here are a six-stone and a ten-pier ring of our own |
| `golden-line` | Layered haze, a keyed time-of-day track, far ridges, flocks, station-town silhouettes | The train, the line, its set pieces and its cameras |
| `LanternTown` | A parametric kit, rule-based layout with route keep-outs, baked lamp light, a halo on every fitting | Its name, its square (gate, fountain and clock-tower axis), its asset list as a composition. The working title "Lanternward" was dropped for that reason (D2) |
| `unsung-vale` | Cliff rock, vines, waterfalls, mist and shafts, a kit for ruins | Its story (a silent valley woken by tuning spires), its hero, its courts and their names, its construct names, anything about song or sound as a theme, its audio. The working title "Unspoken Vale" was dropped, and no enemy here shares a name with one of its constructs (D2, D18) |
| `sky-islands` (no licence) | Ideas: a cloud sea below the play space, detached rock stacks, falls that tear into veils, an undercut turf lip | Every file |
| `esc.html` | Nothing new in this design | Everything |

---

## 5. Scene flow: what all three share

### 5.1 Enter, traverse, fight, exit

A new scene is entered and left exactly like a dungeon today, so the fourth 3C invariant (every run state reachable
and leavable) needs no new state.

| Step | What happens | Where it is already implemented |
|---|---|---|
| Enter | Hub, Play screen: pick the scene card and a Depth up to the profile's Seal Depth; the intro card shows name, blurb, boss names and room count; click to enter | `src/ui/screens/play.ts`, intro card |
| Arrive | The party stands in the start room, a safe place with no hostiles that teaches the scene's one new idea by showing it | start room, beat type `teach` |
| Clock | Starts when the party leaves the start room or first enters combat | director |
| Traverse | Eight rooms in a fixed order. The seed changes dressing, which optional pockets exist and the wind; never the route | `buildLayout` |
| Fight | Idle packs that are pulled; two locked wave fights; a mini-boss; a final boss behind the forces gate | director, spawn tables |
| Ambient | Neutral hazards and overlays owned by the scene (5.4, 5.5) | new, PROPOSED |
| Exit | The final boss dies: run complete, results screen, hub. Death limit or abandon: failed, results, hub | director, results |

### 5.2 The run contract is kept (DECIDED, D4)

| Rule | Value in every new scene |
|---|---|
| Rooms | 8, kinds in order: start, pack, arena, pack, miniboss, arena, corridor (rest), boss |
| Doors | 6, named `from>to`; the first (into the first arena) starts open and locks during the fight; the last is the boss door and needs forces |
| Packs | 3 required in room 2 (one elite), 3 required in room 4 (two elite), plus seeded optional pockets |
| Arenas | 3 waves, then 4 waves ending on an elite, 5 portals each |
| Trash volume | Mean 55 to 70 bodies per run; the stubs give 59 to 67 |
| Forces gate | 85% of all trash forces, never more than the required content provides |
| Pacing | Intensities 0.1, about 0.45, 0.7, 0.6, 0.8, 0.85 to 0.9, 0.1 to 0.15, 1.0 |
| Clock, deaths, wipes, Seal upgrade, Solo scaling, adaptive director | Unchanged |

Keeping the contract is what makes the scenes additive: no change to the director's state machine, to results, to the
LAN protocol's run messages or to the bots' route logic.

### 5.3 Layout grammar for open ground (DECIDED, D5)

A "room" in these scenes is a **ground**: a piece of open country, a street-and-square, or a terrace. The rules:

1. **Bound with things you can see over or past.** A boundary is a ledge cell wherever the fiction allows (thorn
   brake, gully lip, drystone row, retaining lip, balustrade, cliff edge), so the next ground and the far landmark are
   visible. Solid walls are kept for what really is one: rock, a house, a rampart. The sim treats both alike.
2. **Height is drawn, not simulated**, exactly as in Moonwake Citadel: flat fighting floors, ramps of at most 0.5 m
   per cell between them, a ledge wherever two levels meet. No jumping, falling or high-ground rule is added. A
   rooftop or a balcony is scenery; an enemy "drops from the eaves" as a spawn animation at a portal on the street.
3. **Adopt Moonwake's open-air metrics** for every combat ground: a 20 m open square, 700 m² of floor, pack anchors
   with 6 m clear and 14 m / 16 m spacing, boss spawn with 5 m clear, at most 15% of floor under 10 m clear width.
   Streets that hold a pack are therefore at least 13 m wide; nothing walkable is under 6 m.
4. **A door is a place where the country closes**, not a slab in a frame. The door's cells and kind are as today; a
   new visual field `DoorDef.skin` (PROPOSED) says what the view draws: a firebreak of burning grass, a thorn brake
   being cut, a drove gate, a pair of stones, a market chain, an alley gate, a portcullis, a rockfall, a wall of mist.
5. **Landmark first.** Each scene has one landmark that is in view from the start room and is the final room: the
   Unbroken Ring across the long grass; the Burgrave's Lamp on the Counting Hall, whose light on the low cloud is seen
   from the gate and whose tower is seen from Assay Square on; the Scale Gate on the rim. The route
   bends away from it and comes back, and a later ground looks down into an earlier one at least once.
6. **Three scales of pocket.** The fixed route; seeded optional pockets off rooms 2 and 4 that hold optional packs
   (same mechanism as Emberfall's alcoves and Moonwake's bays); seeded dressing.

### 5.4 Ambient encounters (PROPOSED interface, D8)

An ambient encounter is something in the scene that is not a pack, wave or boss. There are two kinds, and they are
kept apart so that nothing "ambient" can break the forces count.

| Kind | Examples | Rules |
|---|---|---|
| **Scenery life** | Grazing herds beyond the lip, flocks, shuttered windows with faces, rams on a far ledge | Never targetable, never in the sim, forces 0, drawn instanced beyond or above the play space |
| **Neutral hazard** | The stampede lane, lightning, creeping grassfire, rockfall | Owned by the director, not by an enemy, and worth no forces itself. Data-driven: shape, warning time, period, room. Honest telegraph like any hostile ability (what the decal shows is what is hit). Hits heroes and **engaged** enemies alike; it never damages an idle pack, so it cannot thin or pull a pack nobody has touched. An enemy that dies to a hazard is credited to the party like any other kill (forces, results), so the forces gate cannot be starved. Deterministic from the run seed. Never fires in the first 6 s of a pull and never during a boss phase transition |

Proposed data shape, mirrored in the level stubs' `ambient` lists (the implementer owns the final names):

```ts
interface AmbientSpec {
  id: string;                                   // 'herd.stampede'
  room: string | '*';
  kind: 'scenery' | 'hazard' | 'modifier' | 'overlay' | 'spawn-style';
  shape?: Shape; lane?: [x0: number, z0: number, x1: number, z1: number];
  warn?: number; period?: number; firstAt?: number;
  effects?: EffectDef[];                        // the same effect vocabulary hostile abilities use
}
// Blueprint.ambient?: AmbientSpec[]            // absent on the three shipped dungeons
```

Scaling: a neutral hazard's damage follows Depth like enemy damage, uses the Solo damage multiplier in Solo, and is
capped so that one hit never exceeds 35% of the squishiest hero's health at that Depth. It is avoidable by design, so
it does not count toward the unavoidable-pressure budget in `design/plan.md`.

### 5.5 Overlays (PROPOSED interface, D9)

An overlay is a named state of a piece of floor that changes a rule for whoever stands on it and changes how that
floor is drawn. Three are used.

| Overlay | Scene | Rule | How it is drawn |
|---|---|---|---|
| **Unlit** | Tallowgate | Within 9 m of a street lamp that has been put out, Wickless take 20% less damage. Relight by standing at the post for 2 s | The lamp's baked pool is removed; a dim green edge marks the pool's rim; telegraphs keep full brightness |
| **The Worn Way** | The Shriven Crags | On marked ruin floor the Wayworn are solid; off it they are faint and take 60% less damage | Desaturated, silvered floor with slow rising motes; a hard, readable edge |
| **The Scale** | The Shriven Crags | The floor is split into a chalk half and an ink half. Lauds are warded on chalk floor, Lapses on ink floor; each is exposed on the other. The halves swap on a timer with a 3 s sweep | Chalk-silver half and ink-indigo half; the dividing line is a bright seam |

Readability rules for every overlay (DECIDED): it never dims or recolours a danger telegraph, a friendly ground
effect, a target ring or the objective beacon; its edge is a line, not a gradient; its colours stay out of the reserved
hues (danger orange-red, friendly teal and gold, the three role colours); it has a HUD chip while the player stands in
it. On the low quality tier the overlay is a flat tint and an edge line.

### 5.6 Depth bands, unlocks, Solo, Party, Pages, LAN (DECIDED, D13, D20, D21)

1. **No hard unlocks.** All six instances are offered at every Depth the profile has, as the three are today. Reason:
   Seal Depth is one number for the whole profile, a save from this build must still open in an older one, and the
   Pages build should not hide half its content behind progress a visitor does not have.
2. **Recommended Depth is a label, not a lock.** The Play card shows "Recommended from Depth N" (PROPOSED string
   `play.recommendedFrom`): 1 for Ashwind Steppe (the widest and most forgiving spaces), 3 for Tallowgate (the lamp
   rule arrives with the first affix), 6 for The Shriven Crags (two overlays and the longest climb). At every Depth
   the hp and damage multipliers are the same as in the three dungeons.
3. **Story order is a soft nudge.** The three new cards are listed after the three dungeons in chapter order. An
   optional later touch (PROPOSED, off by default): a small "chapter" numeral on the card once the previous chapter
   has a best Depth.
4. **Solo and offline Party.** Every mechanic here works with AI companions and alone. Companion brains need three new
   habits, all local: leave a marked lane or circle (already done for hostile telegraphs, so neutral hazards reuse
   it); a healer or ranged companion relights a lamp when no enemy is within 8 m of the post; companions prefer the
   half of the Scale on which their current target is exposed. In Solo the Weighing asks one mark instead of five and
   lamp relighting takes 1 s.
5. **Pages.** Solo and offline only, no sockets, no downloads at run time, no new npm dependency, no art or audio
   files for the environment: every place in these scenes is procedural like the rest of the game. (Creature models
   are the monster / worldview design's question and carry their own Pages budget there.) Budgets the implementer must hold on the
   medium tier (PROPOSED): the grids here are 46 080 to 52 432 cells (the Crags, 232 by 226, is the largest) against Moonwake's 28 864 (176 by 164), so layout build and
   nav-grid time are to be measured and kept under twice Moonwake's; instanced grass, herd and flock counts follow the
   existing quality tiers; the low tier keeps every gameplay-relevant signal (telegraphs, overlays, lamp state).
6. **LAN.** Five seats, host-authoritative, as today. Adding dungeons changes the content hash, so a server and its
   clients must be the same build: the next LAN package bumps its version. Ambient hazards and overlays are sim state
   driven by the run seed, so they need no new message type as long as they live in the director and the world.

### 5.7 The blockouts and their check

Each scene has a design-only stub, `design/levels/<scene>/<scene>.level.json`, with every rectangle, circle, ramp,
ledge, door, pack anchor, portal, landmark, spawn table and beat. `design/levels/tools/validate-levels.mjs` rasterises
a stub the way `LayoutCanvas` does and applies the rules listed in section 2. It is a design tool: nothing in `src/` or
`tests/` imports it and it is not in `package.json`. Its output on the committed stubs:

| | Ashwind Steppe | Tallowgate | The Shriven Crags |
|---|---|---|---|
| Result | PASS | PASS | PASS |
| Grid (cells) | 240 by 192 | 204 by 234 | 232 by 226 |
| Walkable floor | 21 041 m² | 14 702 m² | 19 968 m² |
| Height range | -3 to +8 m | 0 to +9 m | 0 to +27 m |
| Largest floor step | 0.38 m | 0.31 m | 0.42 m |
| Overlooks (ledge, drop of 2.5 m or more) | 3: Stone Row over the Long Grass, the Rise over the Leaning Ring and over the Dry Ford | 1: Watchgate Parade over Assay Square | 2: meadow over meadow, the Weighing Floor over the third meadow |
| Floor under 10 m clear width | 2.8% | 2.1% | 1.3% |
| Trash bodies, mean (range over 200 seeds) | 67.3 (61 to 75) | 59.3 (53 to 67) | 66.8 (61 to 74) |
| Trash forces, mean / gate | 139 / about 118 | 136 / about 116 | 137 / about 117 |
| Smallest margin of required forces over the 85% gate, any seed | 2 | 1 | 1 |
| Route, room centre to room centre | 484 m | 423 m | 622 m |
| Expected fights + travel at 6 m/s | 520 s + 81 s | 495 s + 70 s | 520 s + 104 s |
| Par time (PROPOSED) | 660 s | 630 s | 690 s |

For scale, Moonwake Citadel on tip is 176 by 164 cells with a 600 s par. The checker re-implements the shipped rules
from their descriptions; when the real blueprints exist the real tests are the authority, and the par times must be
set from bot runs the way Moonwake's was.

---

## 6. Scene one: Ashwind Steppe (`dg.steppe`)

### 6.1 Identity

| | |
|---|---|
| Fantasy | A storm coming over an open plain. Herds, wind, grassfire, standing stones. You can see where you are going from the first step and it takes the whole run to get there |
| Not | A cellar, a canyon maze, a village. No building has a roof except the wagons |
| Light | Late afternoon under a storm shelf: dark olive grass, a slate sky, one band of low gold light under the cloud. The gold narrows room by room and is gone at the Unbroken Ring |
| Sound hint | Wind bed, dry grass hiss, far herd rumble, thunder that gets nearer by room |
| Hostile hue | Ash grey, bone and dull rust. Cindershod iron glows a low ember only at the hooves |
| New idea taught | Wind: fire moves downwind, so fight upwind of it |

### 6.2 Who is here

| Faction | Role in the fiction | Hostile? |
|---|---|---|
| **Drovekin** | Herd-following clans, keepers of the rings. The wagon camp is the start room | No. Present as dressing in the camp; they do not fight and cannot be harmed |
| **Ringbreakers** | Outcast drovers who topple stones for what lies under them | Yes: reaver, frontcaller, torchrunner |
| **Cindershod** | The horse-bodied warband shod in Foundry iron | Yes: bowrider, outrider (elite), Orrun |
| **The herd and its hunters** | Grey bison, ash jackals | Jackals fight; the herd is scenery and, in the wash, a neutral hazard; one bull is the mini-boss |

### 6.3 Roster (jobs are DECIDED; names, numbers and family taxonomy are PROVISIONAL, section 12)

Tiers and forces follow `design/plan.md`: minion 110 hp / 1, normal 300 hp / 2, caster 300 hp / 3, elite 900 hp / 6.
Anything over 60 damage winds up 0.6 s or more, anything over 110 winds up 1.0 s or more, as in the shipped rosters.

| Id | Name | Tier | Job, in space the player can read |
|---|---|---|---|
| `mob.steppe.reaver` | Ringbreaker Reaver | normal | Melee with a hooked pry-bar. *Hamstring Hook*: a short cone that slows; punishes standing still beside a stone |
| `mob.steppe.bowrider` | Cindershod Bowrider | normal | Never stands: circles the party at 14 to 18 m and looses on the move; *Parting Shot*: a marked line as it wheels away. The answer is a megalith between you, or a gap-closer |
| `mob.steppe.frontcaller` | Ringbreaker Frontcaller | caster | The kick target. *Call the Front*: an interruptible channel that marks two heroes for lightning. *Tailwind*: interruptible haste on allies |
| `mob.steppe.jackal` | Ash Jackal | minion, pairs | Lies in a tuft patch until a hero is within 9 m (ears and a rustle show it), then leaps; flanks |
| `mob.steppe.torchrunner` | Ringbreaker Torchrunner | minion | Runs upwind of the party and lays a line of burning grass that creeps downwind for 6 s, then is ash |
| `mob.steppe.outrider` | Cindershod Outrider | elite | Gallops a marked lane through the party, wheels 20 m out and comes back down a second lane. A stagger between the passes cancels the second. Its hoofprints smoulder |

### 6.4 Scene flow

Coordinates, anchors and the overview map are in `design/levels/steppe/LEVEL-ashwind-steppe.md`.

| # | Room (wing) | Kind | Enter and traverse | Fight | Exit |
|---|---|---|---|---|---|
| 1 | **The Wagon-Ring** (The Drove Road) | start | Spawn inside a ring of Drovekin wagons round a fire. North, across 140 m of grass, the Unbroken Ring stands on its rise against the storm. A smouldering hoofprint trail and one harmless strip of creeping fire outside the ring show which way the wind blows | None | A 12 m gap between two wagons, straight onto the grass |
| 2 | **The Long Grass** (The Drove Road) | pack | An 82 by 60 m field. Packs stand in trampled clearings; the grass between is knee-high at most on fighting floor and tall only along the edges. Bowriders are visible from the entry | 3 packs (8, 9, 11 with an Outrider). One or two seeded wallows off the west edge hold optional packs | East, through a gap the Cindershod will fire behind you |
| 3 | **The Leaning Ring** (The Wardrings) | arena | A 50 m round ground with six stones on a 16 m circle, three of them leaning. The stones are real cover from bowriders | 3 waves (6, 8, 10 with an Outrider). Riders come in through the gaps: five portals on the rim. The firebreak burns across the entry while the fight lasts | East, where Ringbreakers have cut a thorn brake |
| 4 | **The Dry Ford** (The Herd Trail) | pack | West bank, an 8 m grassed slope down, an 18 m wash 3 m deep, a slope up, east bank. The herd runs the wash north to south on a timer: the first run passes while the party is still on the west bank, so it is seen before it is met | 3 packs (9 on the west bank, 12 with an Outrider in the wash, 12 with an Outrider on the east bank). One seeded cut bank east of the far bank holds an optional pack | North along the east bank through a drove gate |
| 5 | **The Branding Ground** (The Herd Trail) | miniboss | A drive lane into a 38 m round of bare trampled earth with two branding fires | **Cinderhorn, the Branded Bull** | West through a second drove gate |
| 6 | **Shelfcloud Rise** (The High Ground) | arena | A 16 m ramp up 6 m onto a 92 by 48 m hilltop under the storm. Its south lip looks down into the Leaning Ring and the ford | 4 waves (7, 9, 10, 12 with an Outrider). Lightning marks a hero every 9 s; a strike marked within 5 m of the cairn on the south lip is drawn to the cairn instead | West between two stones |
| 7 | **The Stone Row** (The High Ground) | corridor, rest | A 22 m wide crest between paired standing stones, 2 m higher at its west end. Its south lip looks down over the whole Long Grass and back to the wagon fire | None. First rain | South-facing boss door between the last pair of stones; needs forces |
| 8 | **The Unbroken Ring** (The Wardrings) | boss | A 48 m round ground on the highest point; ten piers on a 17 m circle leave a 31 m floor inside and a 5.5 m lane outside | **Orrun the Unbridled** | Run complete |

### 6.5 Ambient

| Id | Kind | What it does |
|---|---|---|
| `weather.wind` | modifier | One wind heading per run from the seed, inside a 90 degree arc that always blows from the Foundry side. Shown by the grass, by smoke and by a small HUD vane. Fire creeps downwind; thrown and shot hostile projectiles carry 10% further downwind |
| `grassfire` | hazard | Burning-grass zones from torchrunners and Cindershod hoofprints creep 1 m/s downwind for 6 s and leave ash that cannot burn again. Friendly fire abilities do not start it (kept simple on purpose) |
| `herd.stampede` | hazard | In the wash of the Dry Ford: 4 s of dust, rumble and a lane decal, then 3 s of bodies down a 16 m lane, every 38 s. Hits heroes and engaged enemies and knocks down; the herd parts round an idle pack |
| `weather.lightning` | hazard | On Shelfcloud Rise and in the final phase of the boss: a 4 m marked circle, 1.6 s warning. A strike marked within 5 m of a tall stone (the cairn, a standing pier of the Unbroken Ring) is drawn to the stone: the mark slides onto it and nobody is hit |
| `herd.graze` | scenery | Two herds beyond the lips of the Long Grass and one on the far plain from the Rise |

### 6.6 Bosses (briefs; scripts are the implementer's, numbers follow `design/plan.md`)

**Cinderhorn, the Branded Bull** (`boss.cinderhorn`, title "Lead Bull of the Branded Herd", 2 phases).
Phase one, *The Drive*: marked line charges across the ground. A charge that ends in a branding fire leaves the bull
stuck and burning for 3 s: its break window. Phase two at 50%, *The Herd Answers*: three stampede lanes cross the ground
in sequence, the same lane the party met in the ford, while the bull sweeps a wide horn cone. Teaches nothing new; it
tests the ford. Solo: two lanes instead of three.

**Orrun the Unbridled** (`boss.unbridled`, title "First Hoof of the Cindershod", 3 phases).
Phase one, *The Circling*: Orrun gallops the outer lane and looses volleys inward; a pier between him and you blocks
them. Then he comes through a gap down a marked lane. Phase two at 70%, *Breaking the Ring*: he rears and kicks a
pier; it falls along a marked line, becomes low rubble and is no longer cover. At most four of the ten fall, whatever
the party size. Intermission: Ringbreakers run to a pier and start to pry (interruptible, killable); a pier they
finish also falls. Phase three at 35%, *Unbridled*: the storm breaks, the Rise's lightning joins (the piers still standing draw it as the cairn did), his passes come in
pairs and his hoofprints burn. Enrage line: "The last ring falls." The arena teaches its own end: every pier the
party lets fall makes phase three harder.

### 6.7 Look

`ThemeDef` (PROPOSED values; hex are starting points for the screenshot loop):

```ts
{ id: 'theme.steppe', name: 'Storm-Lit Plain', style: 'steppe',
  floor: 0x4d5a3a, wall: 0x6f6a5e, trim: 0x8c8468, accent: 0xe8c36a,
  fog: 0x6c7480, fogDensity: 0.006, ambient: 0x4a5560, key: 0xffd9a0, glow: 0xff7a3a,
  wallHeight: 3, particles: 'chaff', ledgeHeight: 0.9,
  sky: { zenith: 0x2a3340, horizon: 0xd9a860, orb: 0xfff0c8 } }
```

The grass is the scene. Rules carried over from the shipped planting plan and tightened: open fighting floor carries
blades under 0.2 m (trampled); knee-high grass only within 1.2 m of a boundary or a stone; tall grass (0.7 to 0.9 m)
only *on* boundary cells and beyond them, where nobody stands. A pack's clearing is visibly trampled, which is also how
the player finds the pack. Everything under 0.26 m is drawn under telegraphs, as today. Method sources are in
`design/levels/LOOK-METHODS.md`.

---

## 7. Scene two: Tallowgate (`dg.tallowgate`)

### 7.1 Identity

| | |
|---|---|
| Fantasy | A night raid through a rich, crooked town: lamp-lit streets, a market square, a quarter where every lamp is out, a rendering works, a gatehouse parade, a stair up to the lord's hall |
| Not | A city to wander. No shops to enter, no citizens on the street, no day cycle, no reputation. Eight grounds, one way through |
| Light | Drizzle under low cloud lit from below by the town. Amber tallow lamps on wet setts; ochre plaster and black timber. No moon and no stars: Moonwake owns the navy night, this is a brown-gold one |
| Sound hint | Rain on slate, a curfew bell, shutters, lamps guttering; silence in the Snuffed Quarter |
| Hostile hues | Wickless: soot black with a green shuttered lamp. Gilt Watch: white enamel and pewter with dark brass trim and white glass (the paladin's gold stays the paladin's). Tallymen: grey robes, a teal shard-lens |
| New idea taught | The colour of the lamps tells you whose street it is, and a lamp that is out can be lit again |

**Faction checkpoints** are read from the lamps (DECIDED): amber is the town, green is Wickless ground, white-brass is
Watch ground. A checkpoint is a required pack standing at a barricade under its faction's lamps.

### 7.2 Who is here

| Faction | Role in the fiction | Where |
|---|---|---|
| **The Wickless** | Thieves' guild of the unlit wards. They take by night what the toll cannot take by day, and they are paid by the man they are supposed to prey on | First pack of Chandlers' Row, Assay Square, the Snuffed Quarter, the Dousing Floor |
| **The Gilt Watch** | The Burgrave's liveried guard | The checkpoint on Chandlers' Row, Watchgate Parade, the Counting Hall |
| **The Tallymen** | His assayers: they weigh shards, keep the ledger and know what shard-dust does to a person | With the Watch |
| **Burgrave Anselm Vasse** | The villain lord | The Counting Hall |

The Wickless and the Watch are both hostile to the party and do not fight each other: the Watch looks away, which is
the point of the story. (A staged "skirmish in progress" would need a third team in the sim; it is not proposed.)

### 7.3 Roster (jobs DECIDED; names and numbers PROVISIONAL)

| Id | Name | Tier | Job |
|---|---|---|---|
| `mob.town.footpad` | Wickless Footpad | normal | Cudgel melee. *Smoke Step*: when hit hard, a short blink to the target's flank through a puff that fades in 1 s |
| `mob.town.dartsman` | Eaves Dartsman | normal | Ranged. After every third dart it hops to a marked perch point within the room (a blink with a 0.5 s tell), so it cannot be cornered but can be predicted |
| `mob.town.snuffer` | Wickless Snuffer | caster | The kick target. *Douse*: an interruptible 2.5 s channel that puts out every lamp within 10 m. *Soot Bolt* |
| `mob.town.cutpurse` | Cutpurse | minion, pairs | Darts in, *Snatch*: a hit that also takes 10 of the victim's class resource, and darts out |
| `mob.town.bruiser` | Vat-Yard Bruiser | elite | Swings a rendering ladle: a wide cone, then a spill of hot tallow that stays 8 s |
| `mob.town.liveryman` | Gilt Liveryman | normal | Halberd-less on purpose (Moonwake has the polearm): sword and lantern-shield. Two or more standing shoulder to shoulder take 30% less from the front; pull them apart or go round |
| `mob.town.boltman` | Gilt Boltman | normal | Crossbow behind a pavise: immune to projectiles from the front while it reloads, a marked heavy bolt when it fires. Flank it |
| `mob.town.tallyman` | Tallyman | caster | *Arrears*: an interruptible mark that makes a hero take 15% more damage until they step out of line of sight of the Tallyman or it dies. *Assay Dust*: a lobbed teal cloud |
| `mob.town.linkboy` | Link-Boy | normal (caller) | Carries the Watch's link-torch and stays at the back. *Raise the Link*: an interruptible call. On the street it brings the nearest eligible idle Watch pack into the fight (that design's conditions: required, in the same room, within its 30 m reach, one call per fight); in Solo it only hastens his own pack. On the parade no pack is ever idle, and there a finished call rings the curfew bell and the next wave comes 6 s early; this replaces that design's fallback (hasten his own pack) on the parade only, and Solo keeps the fallback. This is the caller role of the monster / worldview design with its limits (section 12), not a new mechanism; it summons nobody |
| `mob.town.bailiff` | Gate-Bailiff | elite | Tower shield and toll-bar. *Cordon*: lays a marked line across the ground that hurts to cross for 10 s, cutting the fight in two. *Toll-Bar Sweep*: a long line |

Ten is more than the six of a shipped dungeon because the brief asks for more than one enemy faction. They can ship in
two steps (PROPOSED): step one is footpad, cutpurse, snuffer, bruiser, liveryman, boltman, link-boy and bailiff, which
is every kind a required pack, a `lead` or an elite slot needs; step two adds dartsman and tallyman. Step-one tables
are the stub tables without the step-two entries and must pass the trash-volume test on their own.

### 7.4 Scene flow

Coordinates and the map are in `design/levels/tallowgate/LEVEL-tallowgate.md`.

| # | Room (wing) | Kind | Enter and traverse | Fight | Exit |
|---|---|---|---|---|---|
| 1 | **Tollgate Yard** (The Low Town) | start | Inside the river gate after curfew; the gate is shut behind the party. A toll-bar, a booth, one amber lamp, one lamp that is out with a green rim round its dark pool, and a third the party relights by walking past it | None | North into the street |
| 2 | **Chandlers' Row** (The Low Town) | pack | A 16 m market street of candle-makers that runs north, widens into the Wax Market at the corner and turns east. Amber lamps every 12 m | 3 packs: a Wickless ambush from the shop fronts (8); a Gilt Watch barricade (9); the checkpoint's officer line with a Gate-Bailiff (11). One or two seeded back courts hold optional Wickless packs | North under a market chain into the square |
| 3 | **Assay Square** (The Market) | arena | A 54 by 46 m square. The assay balance stands north of centre; the south half is open floor | 3 Wickless waves (6, 8, 10 with a Bruiser) from eaves and sewer grates: five portals. The first wave brings one Snuffer and there is one lamp near it: the lamp rule is met where failing is cheap | West through an alley gate |
| 4 | **The Snuffed Quarter** (The Unlit Wards) | pack | Three courts joined by wide openings, every lamp already out. The party can fight in the dark or relight a court first | 3 Wickless packs (9, 12 with a Bruiser, 12 with a Bruiser). One of two roofed stores holds an optional pack | North into the tallow works |
| 5 | **The Dousing Floor** (The Unlit Wards) | miniboss | A roofed rendering hall, 36 by 30 m, a vat in each corner, four lamps | **The Wickless Queen** | East, up a 16 m ramp to the upper town |
| 6 | **Watchgate Parade** (The High Ward) | arena | A 66 by 40 m parade 4 m above the low town, white-brass lamps, the gatehouse on its north side. Its south balustrade looks down into Assay Square | 4 Gilt Watch waves (7, 9, 10, 12 with a Gate-Bailiff). Link-boys make the curfew bell a thing to stop | North under the portcullis |
| 7 | **The Gilded Stair** (The High Ward) | corridor, rest | A 16 m stair, 5 m of rise, between gilded lamp standards; the roofs, the square and the river gate fall away behind | None | The hall doors; need forces |
| 8 | **The Counting Hall** (The Burgrave's Seat) | boss | A roofed hall, 48 by 36 m, four pillars near the corners, the Seal hoard racked behind the dais | **Burgrave Anselm Vasse** | Run complete |

### 7.5 Ambient

| Id | Kind | What it does |
|---|---|---|
| `lamps.snuff` | modifier + overlay | Street lamps are props with two states. Douse puts them out; standing 2 s at a post relights it. An unlit lamp makes an Unlit pool (5.5). Lit lamps cost nothing; the party is never weaker for a lamp being out, the Wickless are tougher |
| `eaves.drop` | spawn style | Wickless waves and boss adds arrive at portals drawn as eaves and sewer grates, with a drop or a climb |
| `bell.curfew` | modifier | On Watchgate Parade a Link-Boy's finished call brings the next wave 6 s early (never in Solo). On the street his call alerts the nearest idle Watch pack instead |
| `citizens` | scenery | Shutters, lit windows, faces behind them. Nobody on the street |
| `checkpoint` | scenery | The Gilt Watch barricade on Chandlers' Row: two cart barriers and a brazier as non-solid dressing round the second and third packs |
| `hoard.surge` | hazard (boss-owned) | The Seal racks of the Counting Hall; see the Burgrave's third phase |

### 7.6 Bosses

**The Wickless Queen** (`boss.wickless`, title "Mistress of the Unlit Wards", 2 phases).
Phase one, *Lamps Out*: she fights with paired knives and, on a timer, channels Douse on one of the four lamps
(interruptible). While she stands in an Unlit pool she is hard to hit (the Unlit rule, doubled). Relighting is the
fight. Phase two at 50%, *The Vats*: she kicks vats over, one at a time; hot tallow spreads from that corner and
stays, shrinking the floor; cutpurses arrive in pairs. If all four lamps are out at once the hall goes black for a
heavy party-wide hit, so one lit lamp is always worth defending. Solo: three lamps, slower spill.

**Burgrave Anselm Vasse** (`boss.burgrave`, title "Lord of the Toll", 3 phases).
Phase one, *The Audit*: a duellist with a long reach who calls Gilt Watch pairs through the side doors and puts a
hero in Arrears; the marked hero clears it by breaking line of sight behind a pillar. Phase two at 65%, *The Wickless
Hour*: he sends the Watch out, the hall's lamps are doused, and the thieves he pays come in by the side doors, footpads
and one Snuffer at a time. The Unlit rule covers the Burgrave himself in this phase: in an Unlit pool he takes 20%
less damage, as his thieves do. Relighting the hall and keeping the Snuffer off the lamps is the phase. Phase three at 30%, *Breaking the Hoard*: he smashes racks of confiscated Seals. Each
rack releases a ring pulse and leaves a loose Seal on the floor; a hero who walks over one carries *A Seal Returned*
(a short damage buff). The hoard he took is what beats him. Enrage line: "The hoard is spent. So are you."

### 7.7 Look

```ts
{ id: 'theme.tallowgate', name: 'Lamp-Lit Toll-Town', style: 'town',
  floor: 0x3a342d, wall: 0x8b7a5c, trim: 0x2a2520, accent: 0xffb24a,
  fog: 0x2a231c, fogDensity: 0.016, ambient: 0x3d3830, key: 0xcfc2a8, glow: 0x5fe0d8,
  wallHeight: 8, particles: 'drizzle', ledgeHeight: 1.1,
  sky: { zenith: 0x14110f, horizon: 0x4a3a28 } }
```

Rooms 5 and 8 are roofed (`ceiling: 'hall'`), the rest are streets under the sky. Houses are solid blocks 7 to 11 m
tall with pitched roofs; upper storeys overhang, which is drawn above head height and never narrows the walkable
street. Three lamp colours are the scene's signal system, so the glare, halo and cone of each fitting (already in
`lampfx.ts`) and its baked pool of light take a per-lamp colour and a lit / unlit state.

---

## 8. Scene three: The Shriven Crags (`dg.crags`)

### 8.1 Identity

| | |
|---|---|
| Fantasy | Climbing a pilgrim road up a gorge at dawn: flower terraces, a waterfall, cloisters hung on the cliff, a platform over the void, a stair along the rim, a shut gate at the top with the abbey lit above it |
| Not | A valley to explore, a platformer. Nobody jumps or falls. The height is 27 m of drawn climb on flat fighting floors |
| Light | Cold clear dawn. Blue shade in the gorge, a hard pale light on the upper terraces, white mist standing on the falls shelf, light shafts down the gorge |
| Sound hint | Water getting louder then falling away below, wind on the bridge, bird calls; a held silence on the Weighing Floor |
| Hostile hues | Wildlife and Scarpkin: slate, russet, cream. Elementals: wet grey stone and white water. The Wayworn: faded grey with a thin silver edge. Lauds: chalk and silver. Lapses: ink and a dull ember eye |
| New idea taught | Where you stand changes what can be hurt: the Worn Way and the Scale |

### 8.2 Who is here, by tier of the climb

| Tier | Families the brief asks for | Here |
|---|---|---|
| The Low Road (rooms 1 and 2) | Wildlife, bird-people | Scree rams and cliff shrikes; the **Scarpkin**, winged cliff-dwellers defending their roosts |
| The Falls (room 3) | Elementals | The gorge itself, piled up below the shut gate: Gorge Gusts, Fallwater Sprites, Screelings, a Tor Elemental |
| The Hermitage (rooms 4 and 5) | Human ruins with ghosts and vampires | The **Wayworn** (pilgrims still climbing), Pale Cupbearers, rafter bats, a Hollow Penitent; **the Pale Hosteller** |
| The High Road (rooms 6 to 8) | Demons and angels | **Lapses** and **Lauds**, the two kinds of the Weighers' servants; a Lesser Weigher; **Meridane the Half-Lit** |

The Scarpkin are not evil and the scene says so: their packs stand on their own ledges, their elite is a guard, and
none of them appears above the falls.

### 8.3 Roster (jobs DECIDED; names, numbers and above all the undead, fiend and celestial families are PROVISIONAL)

| Id | Name | Tier | Job |
|---|---|---|---|
| `mob.crag.ram` | Scree Ram | normal | Lowers its head for a short marked line charge with a small knock-back, then is slow to turn |
| `mob.crag.talon` | Scarpkin Talon | normal | Javelins from range; glides to a marked perch point in the room when closed on |
| `mob.crag.gustcaller` | Scarpkin Gustcaller | caster | The kick target on the low road. *Updraft*: an interruptible marked circle that lifts and drops. *Crosswind*: a band that bends the party's projectiles |
| `mob.crag.shrike` | Cliff Shrike | minion, pairs | Stoops in a marked line, climbs out of reach for 2 s, stoops again |
| `mob.crag.roostguard` | Scarpkin Roost-Guard | elite | *Wing Buffet*: a wide cone that pushes. *Stoop*: leaves the ground and comes down on a marked circle |
| `mob.crag.gust` | Gorge Gust | normal | A walking knot of wind: pulls heroes 2 m toward itself every few seconds, bursts when it dies |
| `mob.crag.sprite` | Fallwater Sprite | caster | *Cloudburst*: an interruptible channel that rains marked circles. Leaves a slick that slows |
| `mob.crag.screeling` | Screeling | minion, pairs | A rolling stone: a marked line roll, a pause, another roll |
| `mob.crag.tor` | Tor Elemental | elite | *Rockfall*: three marked circles dropped from the cliff above. *Shelf Slam*: a ring that leaves the centre safe |
| `mob.crag.wayworn` | Wayworn Pilgrim | normal | Faint and resistant off the Worn Way, solid on it. Walks at the party without hurry; a reaching grasp that chills |
| `mob.crag.cupbearer` | Pale Cupbearer | caster | The kick target of the upper half. *The Poured Cup*: an interruptible drain that heals every ally near it |
| `mob.crag.rafterbat` | Rafter Bat | minion, pairs | Swoops through, circles, swoops; a bite that leaves a short bleed |
| `mob.crag.penitent` | Hollow Penitent | elite | A chained knight-pilgrim. *Scourge*: a long sweep. *Penance*: kneels for 3 s and returns half of what hits it; stop hitting |
| `mob.crag.laud` | Laud | normal | Pale, winged, a long spear: a marked thrust line. Warded on chalk floor |
| `mob.crag.lapse` | Lapse | normal | Dark, horned, clawed: a marked leap that leaves a brand burning on the ground. Warded on ink floor |
| `mob.crag.weigher` | Lesser Weigher | elite | Two-faced. Turns its pale face or its dark face to the party every 8 s and takes on that kind's ward and attacks |

Sixteen is the largest roster in the game because the brief names six families for one scene. They are spread over
six spawn tables so that a pull is never more than five kinds. Two steps (PROPOSED): step one is every kind a required
pack, a `lead` or an elite slot needs (ram, talon, shrike, roost-guard, gust, screeling, tor, wayworn, cupbearer,
penitent, laud, lapse, weigher); step two adds gustcaller, sprite and rafter bat. Step-one tables are the stub tables
without those three entries and must pass the trash-volume test on their own.

### 8.4 Scene flow

Coordinates and the map are in `design/levels/crags/LEVEL-shriven-crags.md`.

| # | Room (wing) | Kind | Height | Enter and traverse | Fight | Exit |
|---|---|---|---|---|---|---|
| 1 | **Roadfoot Shrine** (The Low Road) | start | 0 m | The first wayside shrine on the gorge floor. From here the whole climb is in view: three green terraces, the white fall, cloisters on the cliff, and on the rim the gate. A patch of the Worn Way by the shrine shows one Wayworn figure, drawn as scenery (not in the sim, not targetable): it looks solid while a hero stands on the patch and fades when they step off | None | A ramp 16 m wide, north |
| 2 | **The Switchback Meadows** (The Low Road) | pack | +3, +7, +11 m | Three flower meadows 64 by 24 m stacked up the gorge wall, joined by 14 m wide ramps at alternating ends. Each looks down on the one before | 3 packs, one per meadow (8 wildlife, 9 Scarpkin, 11 with a Roost-Guard). A nest ledge and a fallen shrine are the seeded optional pockets. Scree chutes at marked spots | East off the third meadow through a wall of mist |
| 3 | **Veilwater Shelf** (The Falls) | arena | +11 m | A 50 m round shelf under a 40 m fall blown into veils; a plunge pool on the north side; mist stands on the floor | 3 waves of elementals and Scarpkin stragglers (6, 8, 10 with a Tor Elemental); five portals at the fall and in crevices | East over a cleared rockfall |
| 4 | **The Hanging Cloisters** (The Hermitage) | pack | +11, +16 m | A lower cloister terrace, a stone bridge 12 m wide and 16 m long with the void on both sides and a steady crosswind, a 12 m stair, an upper cloister. Patches of the Worn Way lie on the ruin floor | 3 packs (9 on the lower terrace, 12 with a Hollow Penitent twice on the upper). One of two hermit cells holds an optional pack. The first pack stands half on a Worn Way patch: the rule is met with one pack and room to back off | West through a cloister gate |
| 5 | **The Guest-Hall** (The Hermitage) | miniboss | +16 m | A roofless round refectory, 38 m across, a long table round its north arc | **The Pale Hosteller** | West up a 16 m ramp |
| 6 | **The Weighing Floor** (The High Road) | arena | +22 m | A 64 by 48 m paved platform that juts out over the meadows 11 m below. Two winged colossi face each other across it. The floor is split into a pale half and a dark half | 4 waves (7 Lauds only, 9 Lapses only, 10 mixed, 12 with a Lesser Weigher). The halves swap every 30 s | North through a curtain of light |
| 7 | **The Last Flight** (The High Road) | corridor, rest | +22 to +27 m | A stair 20 m wide along the rim. West: a sea of cloud, detached stacks of rock with falls that never reach the ground, and Moonwake Citadel lit on the mountain | None | East to the gate court; needs forces |
| 8 | **The Scale Gate** (The High Road) | boss | +27 m | A 42 m round court on the summit shelf; the shut gate between two piers on its north side | **Meridane the Half-Lit** | Run complete: the gate opens |

### 8.5 Ambient

| Id | Kind | What it does |
|---|---|---|
| `rockfall` | hazard | At marked scree chutes, armed while a fight is in progress in the room: the first fall 6 s after the pull, then every 14 s, each a 3 m circle with a 1.8 s dust warning. A chute's place never moves |
| `updraft` | modifier | Across the bridge, every projectile drifts 1 m downwind per 10 m of flight; decals and tracers show the drift, so the telegraph stays honest |
| `way.overlay` | overlay | 5.5. Authored patches on ruin floor in rooms 4 and 5, and a harmless demonstration patch at the shrine. Static, except that the Hosteller's second phase shrinks the Guest-Hall's patches |
| `scale.overlay` | overlay | 5.5. Rooms 6 and 8 |
| `wildlife.graze` | scenery | Rams on far ledges, shrike flocks, falling petals on the meadows |

### 8.6 Bosses

**The Pale Hosteller** (`boss.hosteller`, title "Keeper of the Pilgrims' Table", 2 phases).
Phase one, *Guest-Right*: he sets guest bowls on the floor, small circles that heal whoever stands in them, hero or Cupbearer;
the party holds the bowls or loses them. *The Guest's Share*, an interruptible drain, falls on whoever stands furthest
away. Phase two at 50%, *The Empty Table*: he goes to mist and can only be hurt while he is on the Worn Way, and the Worn Way
patches shrink one by one, so the fight walks him from patch to patch. The last patch never shrinks, in any mode,
so he can always be reached. Solo: the bowls heal less and the patches shrink more slowly.

**Meridane the Half-Lit** (`boss.halflit`, title "Weigher of the Scale Gate", 3 phases).
The court is under the Scale. Phase one, *The Pale Wing*: she fights as a Laud does, with long lines of light, and
is warded on chalk floor; bring her across the seam. Phase two at 66%, *The Dark Wing*: as a Lapse does, leaps and
burning brands, warded on ink floor. Intermission, *The Weighing*: every hero is marked pale or dark and must be
standing on the matching half when the sweep ends. Phase three at 33%, *Of Two Minds*: her aspect flips every 12 s
and the seam turns slowly round the court, so the safe half moves. Enrage line: "The scale has tipped." Solo: one mark
in the Weighing, a slower seam.

### 8.7 Look

```ts
{ id: 'theme.crags', name: 'Pilgrim Gorge at Dawn', style: 'crag',
  floor: 0x6f7a5c, wall: 0x7c7f86, trim: 0xb9b3a4, accent: 0xdfe8f2,
  fog: 0x9fb2c8, fogDensity: 0.008, ambient: 0x5a6a80, key: 0xfff2dc, glow: 0xc9d6ff,
  wallHeight: 10, particles: 'petals', ledgeHeight: 1.0,
  sky: { zenith: 0x5f86b8, horizon: 0xdfe6ee, orb: 0xfff6e0 } }
```

This is the first daylight scene, so the luminance order in `design/plan.md` (ground below walls and props, below
heroes, below telegraphs) has to be re-proved in screenshots: the fighting floor is kept in the gorge's blue shade or
on mid-value turf and stone, never on sunlit white rock. The chalk half of the Scale is chalk-silver and not gold,
because gold-white is the healer's colour and teal and gold are the friendly ground effects.

---

## 9. sky-islands: what is used and what is not

`StarKnightt/sky-islands` has no licence (section 3), so only ideas are taken, and each is something an artist could
have had from a photograph of mountains above cloud:

| Idea | Where it goes |
|---|---|
| A sea of cloud below the play space | The Last Flight and the Scale Gate in the Crags. (Moonwake already has one; the code for it is the game's own.) |
| Detached stacks of rock standing out of the cloud, with falls that tear into veils before they reach anything | The western view from the Last Flight |
| A turf lip that overhangs a soil-and-rock profile, with hanging roots | The outer edges of the meadow terraces and of the Weighing Floor |
| Gusts that cross a meadow in bands | Both grass scenes (the shipped grass already has a travelling gust) |

No fourth, free-standing "islands in the sky" instance is designed here. The brief lists three scenes and names
sky-islands as a reference, and a scene whose whole look came from an unlicensed work would be the hardest to keep
clean. If John wants one, it is a new design ask (open question Q1).

---

## 10. Numbered decisions

| # | Decision | Status |
|---|---|---|
| D1 | Three new instances are added: `dg.steppe` Ashwind Steppe, `dg.tallowgate` Tallowgate, `dg.crags` The Shriven Crags. `BLUEPRINTS` becomes Emberfall, Reliquary, Moonwake, Steppe, Tallowgate, Crags in that order. `dg.emberfall`, `dg.reliquary` and `dg.moonwake`, their rooms, rosters, bosses, layouts and tests are not edited; the founding layouts stay byte-identical | DECIDED |
| D2 | Names. "Ashwind Steppe" is kept from the working title. "Lanternward" is replaced by **Tallowgate** (the working title shared its first word with the reference repository's name) and the id is `dg.tallowgate`, not `dg.lanternward`. The cliff scene is **The Shriven Crags**, id `dg.crags`, not `dg.cliffvale` (no "vale", nothing "unspoken" or "unsung"). Ids are stable from here | DECIDED |
| D3 | Id prefixes: themes `theme.steppe`, `theme.tallowgate`, `theme.crags`; enemies `mob.steppe.*`, `mob.town.*`, `mob.crag.*`; bosses `boss.cinderhorn`, `boss.unbridled`, `boss.wickless`, `boss.burgrave`, `boss.hosteller`, `boss.halflit`; enemy abilities `e.<job>.<move>` and statuses `st.e.<name>` as in the shipped rosters; spawn tables `steppe.*`, `town.*`, `crag.*`. Every job word is new to the game (none of thrall, slinger, acolyte, hound, crusher, bomber, husk, spitter, chanter, leech, sentinel, wisp, vigilant, bowman, cantor, stalker, censer, templar is reused) | DECIDED |
| D4 | The run contract of section 5.2 is kept in full | DECIDED |
| D5 | The open-ground layout grammar of section 5.3, with Moonwake's open-air metrics for fighting space as the floor for every combat ground. Moonwake's counts of overlooks and stairs are its own and are not required of the new scenes | DECIDED |
| D6 | `ThemeDef.style` gains `'steppe'`, `'town'`, `'crag'`. Each selects a view builder the way `'citadel'` selects `citadel.ts`. `particles` gains the hints `'chaff'` and `'drizzle'`. The `sky` record may gain a cloud-shelf / overcast field for the steppe and the town | PROPOSED |
| D7 | `DoorDef.skin?: string` is a visual hint only (firebreak, thornbrake, drovegate, stonegate, marketchain, alleygate, warehouse, portcullis, halldoors, mistwall, rockfall, cloistergate, lightcurtain). Absent means today's door. The sim never reads it | PROPOSED |
| D8 | Ambient encounters as in section 5.4: scenery life is never in the sim; neutral hazards are director-owned, data-driven, honestly telegraphed, hit heroes and engaged enemies but never an idle pack, are seeded, and are worth no forces themselves (a kill they cause is credited to the party as usual). `Blueprint.ambient` is optional and absent on the three shipped dungeons | PROPOSED interface, DECIDED rules |
| D9 | Overlays as in section 5.5, with the readability rules there | PROPOSED interface, DECIDED rules |
| D10 | Teaching needs a guaranteed first meeting. `PackSpec.lead?` and `WaveSpec.lead?` name one enemy id that is bought first (the way an elite is today), and `WaveSpec.table?` lets one wave use another table of the same dungeon. `lead` is used five times in the stubs and the per-wave table twice; both are absent everywhere else. `WaveSpec.table` is the same field the monster / worldview design proposes (its section 6.5, package MW-2, with `SpawnTable.elitePool`); it should land once, in whichever package comes first | PROPOSED |
| D11 | Roster sizes are 6 (steppe), 10 (town), 16 (crags), the town and the crags shippable in two steps as listed in 7.3 and 8.3 (the steppe's six ship together). Jobs are decided; names, numbers and family taxonomy defer to the monster / worldview design where it speaks (section 12) | DECIDED sizes and jobs, PROVISIONAL names |
| D12 | Six new bosses with the briefs of 6.6, 7.6, 8.6: mini-bosses in two phases, final bosses in three, the same hp budgets and Solo rules as the shipped six. Every boss tests an idea its own scene taught earlier, and uses its arena's fixed landmark | DECIDED briefs, PROPOSED numbers |
| D13 | No hard unlocks. Recommended Depth 1 / 3 / 6 is a label on the card. Chapter order is the list order | DECIDED |
| D14 | Par times 660 s, 630 s, 690 s and the `expectedClear` values in the stubs are starting points inside the shipped 8 to 12 minute band for open-air instances. They are to be set from bot runs, as Moonwake's was | PROPOSED |
| D15 | The seed varies dressing, which optional pockets exist, and on the steppe the wind heading. It never varies the route, the room order, a required pack, a landmark or an overlay's shape | DECIDED |
| D16 | Look reuse has two tiers. **Tier M (default):** methods are re-implemented in this renderer, as the whole shipped look stack was; `NOTICE` section 4 gains one "Informed:" line per scene per source. **Tier P (allowed for the four MIT repositories only, case by case):** a function or shader is ported or adapted; then the file carries the source's copyright and licence header, `NOTICE` says "adapted from" with file and commit, and the sentence "no source code ... is included" in `NOTICE` and `LICENSES/MIT-look-references.txt` is corrected in the same commit. Nothing third-party inside those repositories is covered (LanternTown's vendored and adapted files, unsung-vale's audio, golden-line's reference photographs). Details and the per-scene method map are in `design/levels/LOOK-METHODS.md` | DECIDED |
| D17 | sky-islands is ideas only (section 9). No file from it enters the tree while it has no licence | DECIDED |
| D18 | Hard bans are restated for the implementer: no story, prose, names, art, UI chrome, encounter names or expressive structure from World of Warcraft, Diablo, `esc.html` or the reference repositories; no Unreal Engine code or structure; no third-party art or audio in the environment. Every new proper noun gets a collision search before it ships; the spot check made for this design is in the REPORT | DECIDED |
| D19 | i18n as in section 11. English is the source; zh-CN stays a preview and is not promoted; native review stays PENDING | DECIDED |
| D20 | Pages: solo and offline Party only, no network, no new npm dependency, no asset files, the budgets of 5.6.5 | DECIDED |
| D21 | LAN: no protocol change is intended; the content hash changes, so the LAN package version is bumped | DECIDED |
| D22 | Saves: `bestDepth` gains three keys. No save version bump is needed for that alone; an older build ignores keys it does not know | DECIDED |
| D23 | Daylight and storm light must keep the luminance order and the reserved hues of `design/plan.md`. Overlay and faction colours are chosen outside the reserved hues (5.5, 7.1, 8.7). Each overlay also has a shape cue (edge line, pattern), not hue alone | DECIDED |
| D24 | Camera: no new camera mode. Open ground needs no boom changes; in the town, upper-storey overhangs and roofs are drawn above the boom's reach and never enter the collision raster; on bridges and platform edges the boom is not shortened by ledges (they are waist-high) | DECIDED |
| D25 | Music picks an arrangement from the dungeon id today (`src/audio/music/arrange.ts`); three new arrangement keys are needed (`steppe`, `town`, `crags`). All audio stays synthesised | PROPOSED |
| D26 | Friendly figures. The Drovekin in the Wagon-Ring are dressing: they stand, they do not path, target, speak or take damage. No friendly NPC system is added | DECIDED |
| D27 | The level-design artifacts are design-only: stubs are marked `designOnly`, the checker is not a product test, and neither is wired into the build | DECIDED |
| D28 | Alignment with the monster / worldview design follows the rule in section 12: it wins on creatures, families, materials, models and the shared Seal fiction; this document wins on the three new places, their flow, their ambient systems and their place names | DECIDED |
| D29 | The implementer's packages are listed in section 13. They are a proposal for Mac Bot and Astra, not an instruction to start | PROPOSED |
| D30 | Non-goals (section 14.1) | DECIDED |

---

## 11. i18n

Content strings need no new mechanism: `src/i18n/content.ts` already derives keys from the blueprints, the boss
scripts and the registries. Adding the three blueprints and six boss scripts to its lists produces:

| Key pattern | Examples |
|---|---|
| `dungeon:<id>.name`, `.blurb` | `dungeon:dg.steppe.name`, `dungeon:dg.tallowgate.blurb` |
| `room:<dungeon>/<room>.name`, `.zone` | `room:dg.steppe/longgrass.name`, `room:dg.crags/weighing.zone` |
| `boss:<id>.name`, `.title`, `.intro`, `.enrage`, `.phase.N.name`, `.phase.N.announce`, `.phase.N.intermission` | `boss:boss.burgrave.phase.3.name` |
| `enemy:<id>.name`, `.description` | `enemy:mob.town.linkboy.name` |
| `ability:<id>.name`, `.description` | `ability:e.outrider.pass.name` |
| `status:<id>.name`, `.description` | `status:st.e.arrears.name` |

New UI message keys (PROPOSED names, in `src/i18n/locales/en.ts`):

| Key | English |
|---|---|
| `play.recommendedFrom` | Recommended from Depth {depth} |
| `hud.wind` | Wind |
| `hud.overlay.unlit` | Unlit |
| `hud.overlay.wornway` | The Worn Way |
| `hud.overlay.chalk` | Chalk |
| `hud.overlay.ink` | Ink |
| `announce.ambient.stampede` | The herd is coming down the wash |
| `announce.ambient.curfew` | The curfew bell: the Watch is early |
| `announce.ambient.scale` | The scale turns |
| `objective.relight` | Relight the lamps or fight in the dark |

Room and wing names are in the stubs. zh-CN: every new English string needs a zh-CN preview entry in the same change
(the shipped audit and `tests/i18n` expect no missing content; `src/i18n/pending.ts` lists any permitted English
fallback with a reason). New proper nouns go into `src/i18n/glossary/zh-CN.md` with a note that native review is
pending. No Chinese text is proposed in this document.

---

## 12. Alignment with the monster / worldview design (John t631u)

### 12.1 State of that design

| Checked (2026-12-07, PST) | Found |
|---|---|
| Session start and 11:38 | Sibling worktree `/Volumes/Ext/worktrees/claude-dungeonrush-monster-worldview-t631u-20261207` clean at `0e6c670`, no design file; its handoff `mb243-dungeonrush-monster-worldview-t631u-20261207` held only prompt and launch records |
| 15:45 | Still no commit. The handoff held a status file ("NOT settled", paused by a usage limit) and a draft snapshot of 1 649 lines |
| 16:02 | **Committed.** Three docs-only commits on its branch (`89654c7` design and review, `33b66df` report, `c7380eb` a note); tip `c7380eb15d4427e90fba8ac268cde070618aa8f4`. `DESIGN-DUNGEONRUSH-MONSTER-WORLDVIEW.md` is 1 757 lines, SHA-256 `5de80eca5375ba677ef6d4ee460cb98e71e9492b42a287cd1bfce057d5c1c04f`. Its own independent review reads **PASS WITH NOTES**, on the document only |

So the monster / worldview design ("MW" below) **exists and is reviewed**. By its own header everything in it is
PROPOSED until John accepts its numbered decisions. This section is written against the committed text at
`c7380eb`. It was read, read-only; nothing in that worktree or handoff was touched.

### 12.2 What it owns

The worldview and visual tone of the three shipped dungeons; what a Seal is; the bestiary's kinds, factions, roles,
traits, numbers and gathering rules; the shared creature families; material skins (stone, ghost, water-ghost,
fire-ghost) and debuff overlays (frozen, petrified, phased); the policy for licensed creature models and their rig
classes; boss canon for the shipped six.

### 12.3 The rule (D28)

Where the two documents name or describe the same thing, MW wins on creatures, families, materials, models and shared
fiction. This document wins on the three new places, their flow, their ambient systems and their place names.
Anything else goes to John.

### 12.4 Changes already made here because of it

| # | In MW | Changed here |
|---|---|---|
| 1 | A Moonwake enemy "Wanefed Almoner" (`mob.moon.wanefed.almoner`) with an ability "Take Alms" | The mini-boss first called the Pale Almoner is **the Pale Hosteller** (`boss.hosteller`) in **the Guest-Hall** (`guesthall`) with guest bowls. No "almoner" or "alms" remains |
| 2 | "veil" is its light form of the phased overlay; an Umbral ability is "Rend the Veil" | The floor overlay first called the Veil is **the Worn Way** (`way.overlay`, `hud.overlay.wornway`). Door skins `veil` and `mistveil` became `lightcurtain` and `mistwall` |
| 3 | Its section 3.1: a Seal is a delver's counter-ward, a writ pressed to a warded door for a measured span and Depth | The storyline no longer says what sealing does to a dungeon. The Burgrave's motive is a monopoly on Seals (4.2), which holds under MW's fiction and under tip's facts alone |
| 4 | Licensed creature models; the Pages size rule | Non-goal 7 and the Pages note (5.6) say "environment" and leave creature models to MW |
| 5 | "Interred Watchman"; "Deepwright Arbalester" (`mob.ember.wright.arbalest`, basic attack *Quarrel*); "Vigil Pavisier" | Gilt Watchman became **Gilt Liveryman** (`mob.town.liveryman`); Gilt Arbalest became **Gilt Boltman** (`mob.town.boltman`) |
| 6 | The Sallow's *Tithe* (a drain); the Bloodless family | Pale Tither became **Pale Cupbearer** (`mob.crag.cupbearer`) with *The Poured Cup*; the Hosteller's drain is *The Guest's Share* |
| 7 | "Kindling", a fire elemental of the Foundry | Ringbreaker Kindler became **Ringbreaker Torchrunner** |
| 8 | Its caller role and Call behaviour: a normal-tier enemy worth 3 forces, capped at 1 per pack table and 2 per wave table, whose interruptible call alerts one idle pack, once per fight, and in Solo only hastens his own pack | The Link-Boy was a minion who summoned new Watchmen. He is now exactly an MW caller (7.3): he summons nobody. Only the parade rule is this document's: on Watchgate Parade it **replaces** MW's no-eligible-pack fallback with "the next wave comes 6 s early" (Solo keeps the fallback). Everywhere else MW's conditions hold as written |
| 9 | `WaveSpec.table` and `SpawnTable.elitePool` (its section 6.5, package MW-2) | D10's per-wave table is declared to be the same field, to land once |

### 12.5 Joins to make when it is accepted

| This document | In MW | What to do |
|---|---|---|
| The living hostile factions: Ringbreakers, Cindershod, Wickless, Gilt Watch | Its spine: "Everything hostile in DungeonRush is **Unended**", still doing a job whose reason is gone; beasts are the exception | The three works are sealed places; the new scenes are open country between them, and these factions are ordinary people doing harm for pay. Either that sentence is scoped to the three works or these factions get an Unended reading. **For John or MW to decide (Q7).** The Wayworn, the Hosteller, the Weighers and their servants already fit: each still does a job at a gate that is shut |
| Cindershod Bowrider, Outrider, Orrun | **The Saddlebound**, Moonwake lancers "who never dismounted" (`mob.moon.saddlebound`: one 14 m lane, then Winded 3 s); a `centaur` rig class | Use its rig class and clips. Jobs stay distinct: the Saddlebound charges once and is winded; the Outrider makes two passes and a stagger stops the second; the Bowrider circles and shoots. Whether the Cindershod are kin to the Saddlebound is MW's call |
| Grey bison herd, Cinderhorn, the stampede lane | **Garth Aurochs** (`mob.moon.aurochs`): a herd of 2 to 3 whose lead bull marks a 12 by 2 m lane, ability *Stampede*; the Great-beasts *bond* trait | One idea at two scales. Use its quadruped rig and its lane telegraph art; the 16 m scenery-herd lane of the Dry Ford is the scene-scale version and stays a neutral hazard. Cinderhorn may carry its bond trait |
| Ash jackals, scree rams, cliff shrikes, rafter bats | Its beasts "behave naturally (they guard dens, they bolt, they hunt in pairs)"; its Vermin family (Belfry Flight: bats as one swarm entity) | Jackals and rams follow its beast rules. Rafter bats should probably become its swarm entity instead of paired minions: two spawn tables change, the layout does not |
| Wayworn Pilgrim | **Lingerers** (ghosts with a *phase* trait; Vigil-Shade is the plain ghost), **Interred Pilgrim**; the ghost skin; the phased overlay and its immunity matrix | The Wayworn take its plain-ghost skin. The Worn Way is the place where its phased state is switched off; use its numbers where they differ from the "60% less damage" here |
| Pale Cupbearer, the Pale Hosteller | **Bloodless** family: the Sallow (Reliquary) and the Wanefed (Moonwake) heal from damage dealt and have *hollow stride* | Reuse the family and its trait names. The Hosteller's second phase (mist, hittable only on the Worn Way) is that trait made into a fight |
| Lauds, the Lesser Weigher's pale face, Meridane's pale wing | Kind `celestial`, "the Host" (Moonwake Herald, Crescent Seraph, Eclipsed Herald); `winged_biped` rig | Reuse kind, rig and hit feedback |
| Lapses, the dark face and wing | Kind `fiend`, "the Umbral" (Duskgaunt, Umbral Mauler, Umbral Whisperer) | Same |
| Scarpkin | `winged_biped` rig | Use it. The Scarpkin are living people (kind `humanoid` in its terms) |
| Gorge Gust, Fallwater Sprite, Screeling, Tor Elemental; megaliths and Weigher colossi | Kind `elemental`; kind `construct` and the Graven family (stone skin, *dormant* until approached) | Sprite and Gust take its water-ghost and plain-ghost skins; the Tor Elemental its stone skin, and *dormant* until approached would suit it |
| Torchrunner fire, Cindershod hooves | Fire-ghost skin | Use it for the ember glow |
| Link-Boy; jackals in tall grass; Liverymen shoulder to shoulder | Callers, ambush packs, hold posts, with limits by party mode (its 6.4) | Instances of its patterns; its Solo, five-seat and LAN limits apply unchanged |
| Kick targets: Frontcaller, Snuffer, Tallyman, Link-Boy, Gustcaller, Sprite, Cupbearer | Casters, controllers, summoners and callers carry `max: 1` in pack tables and `max: 2` in wave tables | The stubs already cap every one of them this way |
| Neutral hazards (5.4) | Its `low` tag for attacks a future jump could clear (owned by the multi-spec design) | No ambient hazard here is `low`: the stampede is body-height, lightning and rockfall fall from above, grassfire is a persistent pool. If a jump ships, ledges stay solid and floors stay flat |
| Enemy ids such as `mob.steppe.reaver` | Ids with a faction segment (`mob.moon.wanefed.almoner`) and three labels per creature (kind, faction, role) | Adopt its id pattern and labels in NS-8; the jobs in 6.3, 7.3 and 8.3 map onto its roles |
| Six new bosses | Its boss canon covers the shipped six; "named lords" are its V2 proposal | No overlap. The new bosses are this document's and follow its boss rules (wind-ups, announced control) |
| The words "court" (a yard) and "Watch" (the town guard) | *Court* is its term for linked packs with a head; "the watch" is Moonwake's own duty | Wording overlaps, not clashes. If they confuse, the town's courts become yards and the Gilt Watch the Gilt Livery |
| The Seal hoard in the Counting Hall | A Seal as a writ pressed to a door | The racks hold whatever its Seals look like; "breaking" one matches the shipped phrase "The seal has broken" |

Other running design sessions (combat meters, multi-spec, sortie records, classes and HUD tags) were not read and are
not depended on. New dungeon ids are plain keys and should flow through any per-dungeon record without change.

---

## 13. Proposed packages for the implementer

For Mac Bot and Astra. This session starts none of them. Each package is tests first and ends with `npm run
typecheck`, `npm test`, `npm run build`; packages that touch the view add the fixed-angle screenshot sets, and the last
one runs `verify:pages`, `smoke:pages` and the LAN smoke. All are PROPOSED; none is a product gate and none is passed.

| Package | Content | Proof |
|---|---|---|
| NS-0 | Land this design and the stubs on the implement branch | Docs only |
| NS-1 | Interfaces: `ThemeDef.style` values, `DoorDef.skin`, `Blueprint.ambient`, overlays, `lead` and per-wave `table`; canvas support. No new dungeon yet | Founding layouts byte-identical; Moonwake tests untouched and green |
| NS-2 | Generic open-ground layout tests: the Moonwake rules that are about fighting space (open square, floor area, anchor clearance and spacing, boss clearance, narrow share, 6 m doors, reachability, floor step) lifted so they run on any open-air id. Moonwake's verticality test (three overlooks, four broad stairs of 2.5 m rise) stays Moonwake-only; each new scene gets its own numbers from its stub: steppe 3 overlooks and 3 broad ramps, Tallowgate 1 and 2, Crags 2 and 6 | Moonwake still passes them |
| NS-3 | Ashwind Steppe blueprint from the stub; director support for neutral hazards (wind, grassfire, stampede, lightning) | Layout tests, forces tests, a cheated run completes, hazards are seeded and honest |
| NS-4 | Steppe roster and two bosses; companion habits for lanes and circles | Roster and boss tests; bot clears at depth 1 in Party and Solo; par time set |
| NS-5 | Steppe view: style `'steppe'` (ground, megaliths, grass bands, herd and flock scenery, storm sky, door skins) | Screenshot set; low tier keeps every signal |
| NS-6 | Tallowgate: blueprint, lamps and the Unlit overlay, roster step one, two bosses, style `'town'` | As NS-3 to NS-5 |
| NS-7 | The Shriven Crags: blueprint, rockfall, the Worn Way and the Scale, roster step one, two bosses, style `'crag'` | As NS-3 to NS-5 |
| NS-8 | Roster step two for the town and the crags; alignment pass against the settled monster / worldview design | Tables and tests updated together |
| NS-9 | Content pass: en strings, zh-CN preview entries, glossary, music arrangements, Play screen with six cards, README, `NOTICE` and `LICENSES` | i18n audit clean; attribution reviewed |
| NS-10 | Regression: Pages build and smoke, LAN five-seat smoke with the new ids, performance on the medium and low tiers | Reports, not claims |
| NS-R | Independent review of the implement branch | Verdict by a reviewer who did not write it |

---

## 14. Non-goals, risks, open questions

### 14.1 Non-goals (D30)

1. No open world, hub town, overworld map, travel between scenes, mounts, day and night cycle or weather simulation.
   The storm, the drizzle and the dawn are fixed states.
2. No citizens, shops, dialogue, quests, reputation or stealth system. "Thieves" are enemies; darkness is one overlay.
3. No jumping, falling, climbing, flying or high-ground combat rule. Height is drawn.
4. No third hostile team and no faction-versus-faction fights.
5. No new class, affix, gear or progression system; no change to Seal rules.
6. No change to the three shipped dungeons.
7. No third-party art or audio in the environment of these scenes, and no new npm dependency. Whether creatures
   use licensed models is the monster / worldview design's question, not this one's.
8. No fourth scene.

### 14.2 Risks

| # | Risk | Why it matters | What limits it |
|---|---|---|---|
| R1 | The monster / worldview design is committed and reviewed but not yet accepted by John | Creature names and families here may still be renamed | Jobs and places are independent of names; section 12 lists the joins; NS-8 is the alignment pass |
| R2 | Par times and trash volume are computed, not played | The clock could be too tight on the Crags' long climb or too loose in the town | Bot runs set par, as for Moonwake; the stubs carry `expectedClear` per room |
| R3 | Daylight and storm light | The game's palette rules were tuned on dark scenes; a healer in gold-white on pale rock could vanish | 8.7 and D23; screenshot loop; overlay colours chosen outside the reserved hues |
| R4 | Size | Grids 1.6 to 1.8 times Moonwake's cell count; instanced grass, herds and flocks on software GL in the Pages smoke | Budgets in 5.6.5; quality tiers; scenery life is outside the sim |
| R5 | Companions and bots against neutral hazards and overlays | Clear rates could drop or bots could stall at a lamp | Hazards reuse telegraph avoidance; three small companion habits; hazards never fire in the first 6 s |
| R6 | Overlay readability, including colour-vision differences | A rule the player cannot see is unfair | Edge line, pattern and HUD chip in addition to hue (D23) |
| R7 | Roster size | Sixteen kinds in one instance is a large animation and model load | Two-step shipping; shared families with Moonwake per section 12 |
| R8 | Name collisions | A new proper noun may already belong to someone | Names were spot-checked by web search and against tip, the newer main and the sibling design; the REPORT lists what was checked and every name that was changed. A spot check is not a clearance (D18) |
| R9 | The Play screen shows three cards today | Six may not fit the layout | NS-9 |
| R10 | The design-side checker re-implements shipped rules | It could be more lenient than the real tests in a corner | The real tests are the authority once blueprints exist (NS-2, NS-3) |
| R11 | Tier P porting would change what `NOTICE` promises | An unnoticed port would make a shipped statement false | D16 makes the correction part of the same commit; Tier M is the default |

### 14.3 Open questions for John

| # | Question | Default if unanswered |
|---|---|---|
| Q1 | Should there be a fourth, free-standing scene of islands above cloud? | No. The ideas go into the Crags' rim (section 9) |
| Q2 | Are the names Ashwind Steppe, Tallowgate and The Shriven Crags accepted, with the ids `dg.steppe`, `dg.tallowgate`, `dg.crags`? | Yes, as decided in D2 |
| Q3 | Recommended Depth as a label only, or real unlock gates? | Label only (D13) |
| Q4 | May the implementer port MIT code (Tier P) where it saves real work, or re-implement everything (Tier M)? | Tier M unless a specific port is proposed and attributed (D16) |
| Q5 | Is a roster of sixteen in the Crags wanted at once, or the two steps? | Two steps (D11) |
| Q6 | Should the chapter story be surfaced anywhere beyond cards, room names and boss lines (for example a one-screen codex)? | No (4.5) |
| Q7 | The monster / worldview design says everything hostile is Unended. Are the living factions of the new scenes (raiders, thieves, a town guard) an allowed exception outside the three works? | Yes: the sentence is read as being about the three works (12.5) |
