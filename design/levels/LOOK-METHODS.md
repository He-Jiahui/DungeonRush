# Look methods for the new scenes

**Design-only.** Companion to `design/DESIGN-DUNGEONRUSH-NEW-SCENES.md` (decisions D16 and D17). This file says which
look *method* from which licensed reference goes to which scene, what the game already has to build on, what must not
be taken, and what attribution text the implementer adds. It contains no code from any reference.

## 1. The references, re-checked on 2026-12-07

Local read-only clones are under `/Volumes/Ext/worktrees/_ref/`. "Studied at" is the commit of that clone, which is
the commit `NOTICE` already cites. The remote tip was read with `git ls-remote` and the licence with the GitHub
API and the raw `LICENSE` file.

| Reference | Licence found | Studied at (local `_ref` commit) | Remote tip on 2026-12-07 | Not covered by that licence |
|---|---|---|---|---|
| `StarKnightt/golden-line` | MIT (`LICENSE`; SPDX `MIT`) | `279ad16b35cb5518c3bb581a433df336e0761625` | `956bb2fe3ecdc2c5c2d46644913e257ebe75f526` (moved on; still MIT) | The Wikimedia reference photographs its README credits (CC BY / CC BY-SA / CC0); they are not in the repository |
| `MeltTheManual/stonehenge-solstice` | MIT (`LICENSE`; SPDX `MIT`) | `fa8720e58d437c9aee07043b21b7658d536e669e` | same | Nothing third-party in the tree. The stone plan follows the real monument's published survey |
| `zalo/LanternTown` | MIT (`LICENSE`; SPDX `MIT`) | `35caee91a7f8f2bbebe07b7da8265c80dc333ca6` | same | Everything in its `THIRD_PARTY_NOTICES.md`: vendored three.js clustered-lighting files, the patched `GLTFLoader`, and `web/engine/natbloom.js`, which is adapted from another author's work |
| `Leonxlnx/unsung-vale` | MIT for code (`LICENSE`); the GitHub API reports `NOASSERTION` because of the mixed content | `9f61b0d80b18c6cf661f72372545b3f9214fb455` | same | `public/audio` (third-party CC BY / CC0, see its `CREDITS.md`) |
| `StarKnightt/sky-islands` | **None.** No `LICENSE` file locally or at the remote tip; the GitHub API reports no licence | `5777f17de24e984319c322337a0c6182664c2bd5` | `2ba13f9930718dcaf728725a088de9202d433e3c` | Everything. All rights reserved by default |

If sky-islands gains a permissive licence later: record the SPDX id and the exact commit that carries it here and in
`NOTICE`, and only then treat it like the four above. Until then it is ideas only.

## 2. Reuse tiers (DESIGN D16)

On tip `NOTICE` numbers two sections 4. In this file "`NOTICE` section 4" always means the one titled
"Environment-look references (methods; nothing copied)", not the LAN server dependency section.

| Tier | What it means | Attribution |
|---|---|---|
| **M: method** (the default, and what the shipped look stack did) | Read how the reference gets a result; write it again for this renderer, this grid and this camera. No source text, shader text, constant table, texture or model is carried over | One "Informed:" line per source in `NOTICE` section 4 (drafts in section 6 below). `LICENSES/MIT-look-references.txt` already holds the four copyright lines and the licence text |
| **P: port** (four MIT references only, case by case, never by default) | A function or shader is translated or adapted so that the result is recognisably derived from the reference's file | The new file starts with the source's copyright line, the MIT permission notice and "adapted from <repo>/<path> at <commit>". `NOTICE` section 4 says "adapted from" for it. The sentences in `NOTICE` and in `LICENSES/MIT-look-references.txt` that say no source code from these scenes is included are corrected in the same commit |
| **None** | sky-islands; everything in the last column of section 1; every reference's story, names, text, level composition and audio | Not applicable: nothing is taken |

Practical notes for a port, should one ever be proposed: golden-line and LanternTown target WebGPU and node
materials, LanternTown's models come from Python generators run in Blender, and unsung-vale has its own deferred
pipeline. This game draws with `WebGLRenderer`, builds every mesh in TypeScript at load and ships no asset files.
In almost every case a re-implementation is both the cleaner and the shorter route, which is why Tier M is the default.

## 3. What the game already has (tip `0e6c670`)

| Shipped module | What it does today | Extended by |
|---|---|---|
| `src/view/sky.ts` | The open-air backdrop: a gradient dome with a painted cloud deck, a sea of clouds below the play space, far silhouettes with their own aerial perspective | All three scenes |
| `src/view/atmosphere.ts` | One fog model for every material: mist that pools low, distance haze in the colour of the sky behind it, a glow toward the orb | All three (storm haze, drizzle haze, gorge mist) |
| `src/view/lightrig.ts` | Per theme: a hemisphere fill, one shadow-casting key and a small procedural environment map. Open-air themes are lit as a moonlit night today | All three (storm afternoon, lit overcast, dawn) |
| `src/view/lampfx.ts` | Light seen in the air: glare and halo per fitting, a cone under each lantern, shafts, window spill | Tallowgate (three colours, lit and unlit); sun shafts in the Crags |
| `src/view/post.ts` | The finishing chain: clamp, shafts, bloom, tone map, grade | All three (a grade per theme; the Worn Way and Unlit looks are floor effects, not full-screen grades) |
| `src/view/vegplan.ts`, `src/view/vegetation.ts` | A deterministic planting plan for a citadel layout (lawn, verges at wall feet, creepers, crowns, silhouettes beyond the walls) and its instanced, wind-animated drawing | Steppe and Crags (new plans for open grass and terraces) |
| `src/view/citadel.ts` | The `'citadel'` style: masonry kit, ramps drawn as flights, deep retaining faces under ledges | Crags ruins and cliff faces; the pattern for the three new style builders |
| `src/run/dungeons/dress.ts` | Small dressing helpers shared by the blueprints (points on a ring and the like) | All three |

Three new view builders are proposed, one per `ThemeDef.style` value (D6): `steppe`, `town`, `crag`.

## 4. Method map

Each row is a method, described in this document's own words, with where in the reference it can be read. All rows
are Tier M.

### 4.1 Ashwind Steppe

| Scene element | Method | Read in | Builds on |
|---|---|---|---|
| Megaliths of the Leaning Ring, the Stone Row and the Unbroken Ring | Each stone is its own mesh: a rounded block given a taper, an irregular outline and layered noise from a seed; the material adds grain and lichen on the weather side | stonehenge-solstice `README.md`, "How it is made" (Stones); `index.html` | New `steppe` builder, seeded from the run seed |
| Turf with chalk showing on worn tracks; the ring ditch | Procedural ground with pale patches and a bank-and-ditch band, no image files | stonehenge-solstice, "How it is made" (Ground) | Floor material of the new builder |
| Grass in rings round the camera, thinned with camera height and under load | Instanced blades in near and far rings; a governor drops density before resolution | stonehenge-solstice, "How it is made" (Grass, Frame rate) | `vegetation.ts`, quality tiers |
| Grass that does not swim when the camera moves | Placement is a function of the world cell alone | golden-line `README.md`, "Grass and trees on the GPU" | `vegplan.ts` (already deterministic from the layout) |
| Long view that fades into the sky; the far ridge line | Sky, distance haze and ambient light use one set of atmosphere functions, so far ground takes exactly the colour behind it; far ridges are painted into the sky | golden-line, "Light, air and water"; `src/render/atmosphere.js`, `src/render/ridges.js` | `sky.ts`, `atmosphere.ts` |
| The storm closing in room by room | One keyed track drives sun, sky, haze and lamps together. Here the key is **route progress**, not a clock: each room has a fixed state | golden-line, "Time of day"; `src/render/timeofday.js` | `lightrig.ts`; a per-room lerp of the theme's sky and key |
| Light and haze colour that follow the sun's height | Sky, haze and light colour derived from sun elevation | stonehenge-solstice, "How it is made" (Sun and sky) | `sky.ts` |
| Shadows of standing stones that stay readable | One shadow map fitted to the monument; shadow length clamped so low sun does not smear the floor | stonehenge-solstice, "How it is made" (Shadows), "Accuracy" (last point) | `lightrig.ts` |
| Stampede dust, grassfire smoke, branding-fire smoke | Puffs whose motion is closed-form in their age, one instanced draw | golden-line, "Steam"; `src/effects/plume.js` | The game's own VFX pools |
| Scenery herds and flocks | Instanced low-detail bodies moved in the vertex shader from the clock | golden-line `src/effects/birds.js`; stonehenge-solstice (Visitors: instanced figures) | New, outside the sim |

Not taken: the monument's plan. The rings here are inventions (six stones on a 16 m circle, ten piers on a 17 m
circle) and are not the reference's or the real site's layout, axis or stone count.

### 4.2 Tallowgate

| Scene element | Method | Read in | Builds on |
|---|---|---|---|
| Houses raised from the block outline | A parametric kit: each piece is a generator with parameters, variants and a seed; nothing is placed by hand. Here: bays, storeys, jetty, gable, door, window, sign, chimney, written in TypeScript and run at load | LanternTown `README.md`, "What is in here"; `docs/AUTHORING.md`; generators under `assets/arch/` and `assets/building/` as examples of what to parametrise | New `town` builder; the `citadel.ts` kit pattern |
| Streets that leave the fighting floor clear | Rule-based layout with keep-outs along routes | LanternTown `town/layout.py` | `keepOutCircle` and `vegplan.ts` rules already do this for planting and props |
| Setts, flags, plaster, timber, brick, slate, brass | Procedural surface materials defined one per file as parameter sets | LanternTown `materials/`, `docs/MATERIALS.md` | The game's procedural materials |
| Lamp light that costs nothing per frame | Lamp light baked into vertex colours when the level is built, so only a few real lights are needed. Here two bakes per lamp (lit and unlit) are blended by a per-lamp state so Douse and relight are a uniform change | LanternTown `README.md`, "The walk page" | The lamp pools the game already bakes for Moonwake (see the header of `lightrig.ts`), and the 6 to 12 lights per large room rule |
| A halo on every fitting; glow in drizzle | Bloom, fog scattering and flare read one shared blur pyramid | LanternTown, "The walk page" (described there; the bloom file itself is third-party, see section 5) | `lampfx.ts`, `post.ts` (already written for Moonwake) |
| Contact shadow and ambient occlusion under eaves and at wall feet | Baked into small textures or vertex colour at build time | LanternTown, "The walk page" | New, in the town builder's bake |
| Far roofs and towers | A backdrop row of low-detail silhouettes beyond the walls | LanternTown `assets/building/backdrop_row.py` (as an idea of what a backdrop piece is) | `sky.ts` far layer |
| Lamps that agree with the sky | The keyed track again: lamp intensity and sky are one state | golden-line, "Time of day" | `lightrig.ts` |

Not taken: the reference's square and its composition (a gate facing a tower across a fountain court), its building
list as a set, its night palette as shipped (Moonwake already uses amber on navy; Tallowgate is brown-gold under lit
cloud with three lamp colours), its name.

### 4.3 The Shriven Crags

| Scene element | Method | Read in | Builds on |
|---|---|---|---|
| Cliff faces under every lip | Rock shaded by slope and height with triplanar projection, a far layer for distance | unsung-vale `docs/ARCHITECTURE.md`, "World rendering"; `src/world/terrainMaterials.js` | `citadel.ts` retaining faces |
| Talus and boulders | Instanced boulders cut from a block by random planes; talus placed under cliffs | unsung-vale `docs/ARCHITECTURE.md` (`rocks.js`) | The `crag` builder; solids in the stub |
| Vines hanging over the terrace lips | Ribbons of leaf sprays that start on the turf at a rim and hang down the face, kept off buildings, falls and routes by an exclusion test | unsung-vale `docs/ARCHITECTURE.md` (`flora/cliffVines.js`) | `vegplan.ts` keep-outs |
| The fall at Veilwater Shelf | Ribbons following a ballistic path down the cliff plus soft spray particles | unsung-vale `docs/ARCHITECTURE.md` (`waterfalls.js`) | New in the `crag` builder |
| Standing mist and light shafts in the gorge | Low-resolution march of haze and mist with shafts; thin haze everywhere, thick mist where the water is | unsung-vale `docs/ARCHITECTURE.md` (`volumetrics.js`) | `atmosphere.ts` height haze; on the low tier a flat mist card |
| Light raking across terraces | Put the sun off the gorge's axis so that faces and terraces are side-lit, not backlit | unsung-vale `docs/ARCHITECTURE.md`, "World" | `lightrig.ts` key direction |
| Flower meadows | Flower spikes and drifts over instanced grass | unsung-vale `src/world/meadow.js`, `src/world/flora/grass.js`; already credited in `NOTICE` | `vegetation.ts` (shipped) |
| Ruined cloisters | A small architecture kit (arcade, terrace, hall pieces) with one shared material | unsung-vale `docs/ARCHITECTURE.md` (`arch/kit.js`) as a method; the pieces here come from the game's own citadel kit, broken | `citadel.ts` |
| Flocks | Birds moved wholly in the vertex shader from the clock | unsung-vale `docs/ARCHITECTURE.md` (`world/wildlife.js`) | New, outside the sim |
| Far mountains and the lit citadel | Far ridges painted into the sky | golden-line, "Light, air and water" | `sky.ts` |
| Cloud sea, rock stacks, falls that never land, undercut turf lips | **Ideas only**, from looking at sky-islands' pictures and README. No file, shader or number from it | none: do not open its `index.html` while writing | `sky.ts` cloud deck (the game's own, shipped for Moonwake) |

Not taken: the reference's valley and anything in it that carries its fiction: its rings, spires, courts and their
names, its people, its enemies and their names, its story, quests and strings, its hero, its music and sound.

## 5. Exclusions, in one place

1. **sky-islands:** every file, while it has no licence.
2. **LanternTown third-party files:** `web/engine/ClusteredLighting.js`, `web/engine/ClusteredLightsNode.js` and
   their copies, the patched `GLTFLoader` files, `web/engine/natbloom.js`. They have their own authors and
   terms; this game does not need them.
3. **unsung-vale audio**, and every other audio file anywhere. The game's audio is synthesised.
4. **Reference photographs** credited by golden-line.
5. **Generated or baked data** from any reference (models, textures, bakes): the game ships no asset files.
6. **Expression:** names, story, text, UI, encounter and level composition of every reference, whatever its licence.
   MIT permits copying; the session's rules do not, and the scenes are meant to be this game's own.
7. **Unreal Engine** code or structure: none is used and none is needed.

## 6. Attribution text for the implementer (drafts)

### 6.1 `NOTICE`, section 4, if every method stays at Tier M

Extend the list of files in the opening paragraph with the new builders, and add to each source's "Informed:" line:

```text
   - zalo/LanternTown ...
     Informed (Tallowgate): a parametric house kit, lamp light baked at build time with a lit and an unlit state,
     rule-based keep-outs along the route, a backdrop row of far roofs.
   - StarKnightt/golden-line ...
     Informed (Ashwind Steppe, Tallowgate, The Shriven Crags): one keyed state for sun, sky, haze and lamps;
     closed-form smoke and dust puffs; far ridges painted into the sky; flocks moved in the vertex shader.
   - MeltTheManual/stonehenge-solstice ...
     Informed (Ashwind Steppe): standing stones as seeded unique meshes with grain and lichen, turf with chalk
     patches and a ring ditch, grass rings governed by frame rate, a clamped shadow length under a low sun.
   - Leonxlnx/unsung-vale ...
     Informed (The Shriven Crags): triplanar cliff rock, plane-cut boulders and talus, vines hung from terrace
     lips, a ribbon-and-spray waterfall, marched mist with light shafts, side-lit terraces.
```

And extend the sky-islands sentence: "... (a sea of clouds below the play space, backlit haze, warm light pools in
cold fog, detached rock stacks with falls that tear into veils, an undercut turf lip); no asset, code or text was
copied."

`LICENSES/MIT-look-references.txt` needs no change at Tier M: it already carries the four copyright lines and the
licence text.

### 6.2 If a Tier P port is made

1. The ported file's header: the source's copyright line, the full MIT permission notice, and
   "Adapted from <owner>/<repo> <path> at commit <hash>; changes: <one line>".
2. `NOTICE` section 4: change that source's entry to say which file is adapted from which, and change the
   section's heading and opening paragraph, which today say "nothing copied" and "no source code, shader text ... is
   included here".
3. `LICENSES/MIT-look-references.txt`: change its second paragraph the same way.
4. `README.md` "Environment look": the same correction.
5. Nothing from section 5 may be ported under any tier.

### 6.3 Also to add when the scenes ship

A line in `README.md` "Environment look" for each scene, and the usual statement that names, story and level
composition are original. No new third-party runtime dependency is expected, so `NOTICE` sections 2 and 3 do not
change.

## 7. Working practice

1. Read a reference to understand a method, close it, then write. Do not keep a reference file open beside the file
   being written, and do not paste from one.
2. Prefer the reference's README and architecture notes to its source: they describe the method, which is all that
   is wanted.
3. When a result looks too much like the reference's own picture (the same composition, palette and subject
   together), change the composition. The scenes here have their own layouts for that reason.
4. Record in the commit message which rows of section 4 a change implements.
