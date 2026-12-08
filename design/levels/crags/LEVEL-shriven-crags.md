# Level design: The Shriven Crags (`dg.crags`)

**Design-only.** Companion to `design/DESIGN-DUNGEONRUSH-NEW-SCENES.md` (section 8). The numbers below are generated from
`design/levels/crags/crags.level.json`; if the two ever differ, the stub is the source. Nothing here is product code and
nothing is wired into the game. Conventions and the meaning of every field are in `design/levels/README.md`.

Checker result on the committed stub (`node design/levels/tools/validate-levels.mjs`):

```text
PASS dg.crags  The Shriven Crags  (232 x 226 cells, 19968 m2 walkable)
  rooms   roadfoot 880 m2 / square 20, meadows 6496 m2 / square 24, veilwater 1984 m2 / square 22, cloisters 3904 m2 / square 28, guesthall 1180 m2 / square 26, weighing 3104 m2 / square 30, lastflight 800 m2 / square 20, scalegate 1374 m2 / square 30
  height  0 .. 27 m, largest step 0.42 m; overlooks meadows>meadows (131 m, 4.0 m drop); weighing>meadows (44 m, 11.0 m drop)
  narrow  1.3% of walkable floor is under 10 m clear width
  trash   mean 66.8 bodies (61..74 over 200 seeds); forces mean 137, smallest slack of required content over the gate 1, gate about 117
  route   622 m centre to centre (meadows 51, veilwater 242, cloisters 54, guesthall 102, weighing 76, lastflight 52, scalegate 45); fights 520 s + travel 104 s = 624 s of a 690 s clock
```

## 1. Overview map

```text
                                               ......
                                           .8###88*8###8.
                                         .8888#888888#8888.
                                        .8888888888888888*8.
                       777777777777777+.88888888888888888888.
                       777777777777777++8888888888B8888888888
                       777777777777777++888888888888888888888
                       777777777777777++88888888888888888*88.
                       //////////       .888888888888888888.
                       //////////        .88888888*8888888.
                       //////////          .888888888888.
                       //////////              ......     ..555555..
                       77++++++77                       .555555*55555.     44444444444444444444444444444444
               .66666666++++++++66666666.             .55*5555555555555.   44444444444444444444444444444444
             .66666666666666*6666666666666.           5555555555555555555++44444444444444444444444444444444:::::::
            66666*666666666666666666666*6666........+5555555555B555555555++444444444E44444444444444E4444444:::o:::
            66666666666666666666666666666666////////++5555555555555555555++44444444444444444444444444444444:::::::
            666666##6666666666666666##666666////////++555*555555555555555++44444444444444444444444444444444:::::::
            666666##6666666666666666##666666////////++55555555555555555.   44##444444444444444444444444##44
            66666666666666666666666666666666........+....555555555555.     44444444444444//////444444444444
            66666666666666666666666666666666              ..555555..                     //////
            66666666666666666666666666666666                                             //////
            66666*666666666666666666666*6666                ..333##333..                 //////
            66666666666666666666666666666666             .333333####333333.              444444
             .6666666666666666666666666666.             333*33333333333*3333             444444
               .666666666666666666666666.             .3333333333333333333333.           444444
                  22222222222222222222222222222222    333333333333333333333333.+4444444444444444444444444
                  2222222222222222222222222##22222++3333333##33333333333333*33++4444444444444444444444444
          2222222222222222222222222E22222222222222++3333333##33333333333333333++4444444444444444444444444:::::::
          2222222222222222222222222222222222222222++3333333333333333333##33333++4444444444444P44444444444:::o:::
          2222222222222222222222222222222222222222++3333333333333333333##33333.+4444444444444444444444444:::::::
          ///////222222222222222222222222222222222    .3333*3333333333333*333.  4444444444444444444444444:::::::
          ///////~22222222222222222222222222222222      33333333333333333333    4444##4444444444444##4444
          ///////~22222##2222222222222222222222222       .3333333333333333.     4444444444444444444444444
          ///////~22222##222222222222222222222222222222222  ..33333333..
          ///////2222222222222222P222222222222222222222222
          222222222222222222222222222222222222222222222222
          222222222222222222222222222222222222222222222222
          2222222222222222222222222222222222222222~///////
                  22222222222222222222222222222222~///////
          ::::::::22222222222222222222222222222222~///////
          ::::o:::2222222222222222P2222222222222222///////
          ::::::::2222222222222222222222222222222222222222
          ::::::::22222222222222222222222##222222222222222
                  2222222222222222222222222222222222222222
                     ////////    ::::::::
                     ////////    ::::o:::
                     ////////    ::::::::
                 .11111111111111.::::::::
                111111111111111111
                111111111111111111
                111111111111111111
                111111111S11111111
                111#1111111111#111
                 .11111111111111.
```

Legend: digits 1 to 8 = floor of that room, `/` = ramp, `+` = door, `~` = ledge between two levels, `:` = seeded optional pocket, `#` = solid landmark or prop, `S` = spawn, `P` = required pack, `E` = required pack with an elite, `o` = optional pack, `*` = wave portal, `B` = boss spawn, `.` = partly floor. One character is 2 m wide and 4 m tall; north (+Z) is up.

## 2. Layout and blocking

A climb. The gorge wall rises to the north; the road zigzags up it, runs east along the falls, doubles back west
across a bridge and through the cloisters, comes out on a platform that hangs over the meadows it started in, and
finishes along the rim. Grid 232 by 226 cells.

| # | Room id | Kind | Name (wing) | Floor | Walkable | Open square | Shapes, in carve order |
|---|---|---|---|---|---|---|---|
| 1 | `roadfoot` | start | Roadfoot Shrine (The Low Road) | 0 m | 880 m² | 20 m | chamferRect 32, 6, 68, 30, chamfer 4; rect 42, 30, 58, 34 |
| 2 | `meadows` | pack | The Switchback Meadows (The Low Road) | +3 m | 6496 m² | 24 m | ramp 42, 34, 58, 44 along z: +0 m at the low-z end to +3 m; rect 36, 44, 100, 68 at +3 m; rect 100, 44, 116, 58 at +3 m; ramp 102, 58, 116, 72 along z: +3 m at the low-z end to +7 m; rect 102, 72, 116, 86 at +7 m; rect 100, 72, 102, 86 at +7 m; rect 36, 70, 100, 94 at +7 m; rect 20, 70, 36, 82 at +7 m; ramp 20, 82, 34, 98 along z: +7 m at the low-z end to +11 m; rect 20, 98, 34, 112 at +11 m; rect 34, 98, 36, 112 at +11 m; rect 36, 96, 100, 120 at +11 m |
| 3 | `veilwater` | arena | Veilwater Shelf (The Falls) | +11 m | 1984 m² | 22 m | rect 103, 101, 112, 115; circle centre 132, 110, radius 25; rect 152, 103, 157, 117 |
| 4 | `cloisters` | pack | The Hanging Cloisters (The Hermitage) | +11 m | 3904 m² | 28 m | rect 160, 90, 210, 118 at +11 m; rect 178, 118, 190, 134 at +11 m; ramp 178, 134, 190, 146 along z: +11 m at the low-z end to +16 m; rect 150, 146, 214, 174 at +16 m |
| 5 | `guesthall` | miniboss | The Guest-Hall (The Hermitage) | +16 m | 1180 m² | 26 m | rect 141, 153, 147, 167; circle centre 126, 160, radius 19; rect 107, 147, 112, 161 |
| 6 | `weighing` | arena | The Weighing Floor (The High Road) | +22 m | 3104 m² | 30 m | ramp 88, 147, 104, 161 along x: +22 m at the low-x end to +16 m; chamferRect 24, 122, 88, 170, chamfer 8 |
| 7 | `lastflight` | corridor | The Last Flight (The High Road) | +22 m | 800 m² | 20 m | rect 46, 173, 66, 176; ramp 46, 176, 66, 192 along z: +22 m at the low-z end to +27 m; rect 46, 192, 66, 206 at +27 m; rect 66, 192, 76, 206 at +27 m |
| 8 | `scalegate` | boss | The Scale Gate (The High Road) | +27 m | 1374 m² | 30 m | rect 79, 193, 84, 205; circle centre 100, 200, radius 21 |

Room points:

| Room | Centre | Entry (checkpoint) | Portals |
|---|---|---|---|
| `roadfoot` | 50, 18 | 50, 12 | none |
| `meadows` | 68, 56 | 50, 36 | none |
| `veilwater` | 132, 108 | 105.5, 108 | 118, 96 · 146, 96 · 150, 112 · 142, 126 · 118, 124 |
| `cloisters` | 184, 104 | 162.5, 110 | none |
| `guesthall` | 126, 160 | 145, 160 | 114, 168 · 114, 152 · 126, 174 |
| `weighing` | 56, 146 | 101.5, 154 | 34, 134 · 78, 134 · 34, 160 · 78, 162 · 56, 164 |
| `lastflight` | 56, 198 | 56, 174.5 | none |
| `scalegate` | 100, 200 | 81.5, 199 | 100, 216 · 114, 208 · 114, 192 · 100, 184 |

Spawn 50, 12, facing +Z (north).

### Doors

| Door id | Kind | Cells | Width | Starts | Drawn as (`skin`, PROPOSED) |
|---|---|---|---|---|---|
| `meadows>veilwater` | arena | 100, 101, 103, 115 | 14 m | open (locks for the fight) | mistwall |
| `veilwater>cloisters` | gate | 157, 103, 160, 117 | 14 m | closed | rockfall |
| `cloisters>guesthall` | gate | 147, 153, 150, 167 | 14 m | closed | cloistergate |
| `guesthall>weighing` | gate | 104, 147, 107, 161 | 14 m | closed | cloistergate |
| `weighing>lastflight` | gate | 49, 170, 63, 173 | 14 m | closed | lightcurtain |
| `lastflight>scalegate` | boss | 76, 193, 79, 205 | 12 m | closed | lightcurtain |

## 3. Height and verticality

Twenty-seven metres of climb, all of it drawn. Every fight is on a level floor; the levels are joined by broad ramps
and separated by lips the party looks over.

| Level | Height | Grounds on it |
|---|---|---|
| Gorge floor | 0 m | Roadfoot Shrine |
| First meadow | +3 m | The Switchback Meadows (south terrace) |
| Second meadow | +7 m | The Switchback Meadows (middle terrace) |
| Third meadow, the shelf, the lower cloister | +11 m | The Switchback Meadows (north terrace), Veilwater Shelf, The Hanging Cloisters (south) |
| Upper cloister, the guest-hall | +16 m | The Hanging Cloisters (north), The Guest-Hall |
| The platform | +22 m | The Weighing Floor |
| The rim | +27 m | The Last Flight (top), The Scale Gate |

| Ramp (from the stub) | Rise | Length | Width | Reads as |
|---|---|---|---|---|
| from the shrine, z 34 to 44 | 0 to +3 m | 10 m (0.3 m per cell) | 16 m | the first steps of the pilgrim road |
| east switchback, z 58 to 72 | +3 to +7 m | 14 m (0.29) | 14 m | a walled ramp beside the terraces |
| west switchback, z 82 to 98 | +7 to +11 m | 16 m (0.25) | 14 m | the same, mirrored |
| cloister stair, z 134 to 146 | +11 to +16 m | 12 m (0.42) | 12 m | the stair off the north end of the bridge |
| to the platform, x 88 to 104 | +16 to +22 m | 16 m (0.375) | 14 m | a processional ramp out of the guest-hall |
| the Last Flight, z 176 to 192 | +22 to +27 m | 16 m (0.31) | 20 m | the last stair, along the rim |

| Ledge cells | What it is |
|---|---|
| 36, 68, 100, 70 | retaining lip: second meadow over the first |
| 100, 58, 102, 72 | lip beside the east switchback |
| 36, 94, 100, 96 | retaining lip: third meadow over the second |
| 34, 82, 36, 98 | lip beside the west switchback |
| 36, 120, 80, 122 | the Weighing Floor juts out 11 m above the third meadow |

| Open-edge region (boundaries inside it are drawn as see-through lips, not walls) | Why |
|---|---|
| 0, 0, 120, 124 | meadow terraces end in drops to the gorge on their outer sides |
| 174, 116, 194, 148 | the bridge of the Hanging Cloisters: void on both sides |
| 20, 118, 92, 174 | the Weighing Floor is a platform over the void on three sides |
| 40, 170, 82, 210 | the Last Flight climbs the rim: cloud sea to the west |
| 76, 176, 124, 224 | the Scale Gate court stands on the summit shelf |

What the checker finds: each meadow overlooks the one below along its whole length (131 m of lip in total, 4 m drops),
and the Weighing Floor overlooks the third meadow (44 m of lip, 11 m drop): a later room looking down into the second
room of the run. The bridge and the platform edges are open-edge ledges: the party sees the drop and cannot walk off.

Pieces that sell height without simulating it: cliff faces drawn under every lip down to the level below (the shipped
citadel view already draws deep retaining faces where a floor ends); the fall dropping 40 m past the shelf; the void
on both sides of the bridge; the cloud sea below the rim.

## 4. Biome placement

| Ground | Height | Surface | Planting | Dressing |
|---|---|---|---|---|
| Roadfoot Shrine | 0 m | River shingle and worn flags | Alders and ferns round the edges | The shrine and a waystone (solid), pilgrim ribbons, a patch of silvered floor (the first sight of the Worn Way) |
| The Switchback Meadows | +3 to +11 m | Turf, a worn path down the middle of each terrace, drystone lips | Flower meadow: low on fighting floor, spikes and tall drifts against the lips and the cliff feet; vines hanging over each lip | Three boulders (solid), talus at the cliff feet, scree chutes at marked spots, a nest ledge and a fallen shrine as pockets |
| Veilwater Shelf | +11 m | Wet dark rock, moss | Ferns in cracks at the edges | The plunge pool (solid), two boulders (solid), standing mist, spray drifting downwind |
| The Hanging Cloisters | +11 and +16 m | Paved ruin floor with weeds in the joints; Worn Way patches | Ivy on piers, saplings in fallen vaults | Arcade piers (solid), broken arches, hermit cells cut in the cliff, the bridge with a low parapet |
| The Guest-Hall | +16 m | Flagstones | None | A long stone table round the north arc (non-solid, against the wall), guest bowls, the Worn Way patches of phase two |
| The Weighing Floor | +22 m | Pale paving, split by the seam | None | Two Weigher colossi (solid), great empty scale-pans |
| The Last Flight | +22 to +27 m | Bare rim rock | Wind-bent tufts | Nothing; the view is the dressing |
| The Scale Gate | +27 m | A paved court | None | The gate's two piers (solid) and its arch |

Hostile families are placed by height, so the climb is also a climb through the bestiary: wildlife and Scarpkin below
the falls, elementals at the falls, the dead in the cloisters, the pale and the dark on the high road.

## 5. Pack spawn regions

| Room | Anchor | Budget | Table | Elite | Notes |
|---|---|---|---|---|---|
| `meadows` | 68, 56 | 8 | `crag.wild.pack` |  | required |
| `meadows` | 66, 82 | 9 | `crag.wild.pack` |  | required |
| `meadows` | 70, 108 | 11 | `crag.wild.pack` | yes | required |
| `meadows` | 28, 56 | 6 | `crag.wild.pack` |  | optional, seeded pocket 20, 48, 36, 64 (nest ledge west of the first meadow), group `niches` |
| `meadows` | 74, 37 | 6 | `crag.wild.pack` |  | optional, seeded pocket 66, 30, 82, 44 (fallen wayside shrine below the first meadow), group `niches` |
| `cloisters` | 186, 104 | 9 | `crag.ruin.pack` |  | required; lead `mob.crag.wayworn` |
| `cloisters` | 168, 160 | 12 | `crag.ruin.pack` | yes | required |
| `cloisters` | 198, 160 | 12 | `crag.ruin.pack` | yes | required |
| `cloisters` | 217, 104 | 7 | `crag.ruin.pack` |  | optional, seeded pocket 210, 97, 224, 111 (hermit cell off the lower cloister), group `cells` |
| `cloisters` | 221, 160 | 7 | `crag.ruin.pack` |  | optional, seeded pocket 214, 153, 228, 167 (ossuary cell off the upper cloister), group `cells` |

Seeded groups: `niches` 1 to 2 of 2; `cells` exactly 1 of 2.

| Arena | Table | Waves (budget) |
|---|---|---|
| `veilwater` | `crag.falls.wave` | 6, 8, 10 + elite |
| `weighing` | `crag.scale.wave` | 7 (table `crag.scale.pale`), 9 (table `crag.scale.dark`), 10, 12 + elite |

| Spawn table | Entries (id, cost, weight, max, group) | Elite |
|---|---|---|
| `crag.wild.pack` | `ram` 2/5, `talon` 2/3/max 2, `gustcaller` 3/2/max 1, `shrike` 1/1.5/max 2/×2 | `roostguard` |
| `crag.falls.wave` | `gust` 2/4, `talon` 2/3/max 3, `sprite` 3/2/max 2, `screeling` 1/2/max 4/×2 | `tor` |
| `crag.ruin.pack` | `wayworn` 2/5, `cupbearer` 3/2/max 1, `rafterbat` 1/2/max 2/×2 | `penitent` |
| `crag.scale.wave` | `laud` 2/4, `lapse` 2/4, `rafterbat` 1/2/max 4/×2 | `weigher` |
| `crag.scale.pale` | `laud` 2/5, `rafterbat` 1/2/max 4/×2 | `weigher` |
| `crag.scale.dark` | `lapse` 2/5, `rafterbat` 1/2/max 4/×2 | `weigher` |
Approach notes:

1. One pack to a meadow, each in the middle third of its terrace, so the party has crossed half a terrace in view of
   the pack before it is in reach, and the pack above is visible but cannot be pulled across a lip.
2. The lower cloister pack (186, 104) stands half on a Worn Way patch and is guaranteed a Wayworn (`lead`): the patch's
   edge is where the lesson happens. The two upper-cloister packs flank the top of the stair, 30 m apart.
3. Veilwater Shelf's portals are two beside the fall on the north side, one in a crevice on the east side and two
   on the south lip.
4. On the Weighing Floor the first wave is Lauds only and the second Lapses only (per-wave tables), so each kind is
   met alone with its half of the floor before they are mixed.

## 6. Solid pieces and landmarks

| Solid piece | Room | Radius | Positions |
|---|---|---|---|
| shrine | `roadfoot` | 1.3 m | 39, 11 |
| waystone | `roadfoot` | 0.9 m | 61, 11 |
| boulder | `meadows` | 1.6 m | 84, 50 · 48, 88 · 88, 114 |
| fallpool | `veilwater` | 3.2 m | 132, 131 |
| boulder | `veilwater` | 1.4 m | 120, 112 · 144, 104 |
| cloisterpier | `cloisters` | 1 m | 170, 94 · 200, 94 · 156, 150 · 208, 150 |
| weigher | `weighing` | 2.4 m | 38, 152 · 74, 152 |
| gatepier | `scalegate` | 1.6 m | 93, 217 · 107, 217 |

| Landmark | At | Room | Note |
|---|---|---|---|
| `roadfootshrine` | 39, 11 | `roadfoot` | the first wayside shrine; pilgrim ribbons; the gorge road starts here |
| `switchbacks` | 68, 82 | `meadows` | three flower meadows stacked up the gorge wall, each 64 m long, joined by 14 m ramps at alternating ends |
| `veilwater` | 132, 134 | `veilwater` | a 40 m fall blown into veils; the shelf is wet, mist stands on it |
| `bridge` | 184, 126 | `cloisters` | stone bridge 12 m wide and 16 m long between the lower and upper cloister, void either side |
| `guesthall` | 126, 160 | `guesthall` | roofless round refectory where the abbey fed pilgrims |
| `weighers` | 56, 152 | `weighing` | two 12 m winged colossi; the floor between them is split into a pale half and a dark half |
| `cloudsea` | 40, 196 | `lastflight` | west of the stair: cloud sea, detached rock stacks with falls that never reach the ground, Moonwake Citadel lit on the mountain above |
| `scalegate` | 100, 219 | `scalegate` | the shut gate of the pilgrim road, an arch at least 18 m tall so that it shows on the skyline above the Weighing Floor from Roadfoot Shrine; beyond it the path climbs to Pilgrim's Landing |

## 7. Ambient and overlay placement

| Id | Kind | Room | Rule |
|---|---|---|---|
| `wildlife.graze` | scenery | `meadows` | scree rams on the far lips and shrike flocks wheeling over the terraces; only pack members fight. |
| `rockfall` | hazard | `meadows,veilwater` | scree chutes at marked spots under the cliff, armed while a fight is in progress in the room: first fall 6 s after the pull, then every 14 s, each a 3 m circle with a 1.8 s dust warning. A chute never moves. Spots: 90, 64 · 56, 90 · 60, 116 · 148, 120. |
| `updraft` | modifier | `cloisters` | a steady wind crosses the bridge: projectiles flying across it drift 1 m downwind per 10 m; decals show the drift. |
| `way.overlay` | overlay | `roadfoot,cloisters,guesthall` | the Worn Way: inside marked ruin floor the grade desaturates and the Wayworn become solid and can be hit; outside it they are faint and take 60% less damage. The patch at the shrine is a harmless demonstration. |
| `scale.overlay` | overlay | `weighing,scalegate` | the Scale: the floor is split into a chalk half (chalk-silver) and an ink half (ink-indigo). Lauds are warded on chalk floor, Lapses on ink floor; each is exposed on the other. The halves swap every 30 s with a 3 s sweep. |

Overlay regions (cells; PROPOSED, to be tuned in play):

| Overlay | Room | Region | Note |
|---|---|---|---|
| Worn Way (shown, harmless) | `roadfoot` | circle centre 40, 21, radius 4 | One Wayworn figure drawn as scenery (not in the sim): solid-looking while a hero stands on the patch, faded when they step off |
| Worn Way | `cloisters` | rect 176, 96, 196, 104 | Covers the south half of the first pack's ground (the anchor is on its north edge) |
| Worn Way | `cloisters` | rect 156, 152, 176, 168 and rect 190, 152, 210, 168 | One under each upper pack |
| Worn Way | `guesthall` | four circles of radius 6 at 116, 152 · 136, 152 · 116, 168 · 136, 168 | Phase two shrinks them in turn; the last one stays, in every mode |
| Scale | `weighing` | chalk x 24 to 56, ink x 56 to 88; the seam runs north to south at x = 56 between the colossi | Swaps every 30 s |
| Scale | `scalegate` | split by a line through the court's centre (100, 200); turns in phase three | The gate is on the seam |
| Scree chutes | `meadows` | 3 m circles at 90, 64 · 56, 90 · 60, 116 (against the cliff foot of each terrace) | Rockfall hazard |
| Scree chute | `veilwater` | 3 m circle at 148, 120 | Rockfall hazard |

## 8. Sightlines

| From | Looking | Sees |
|---|---|---|
| Roadfoot Shrine | North and up | The three meadows as green steps; the white fall to the north-east and the cloisters beyond it; the wings of the Weigher colossi on the platform's edge; and above them, small, the arch of the Scale Gate on the rim. The whole run is in this one view |
| Each meadow | South and down | The meadow before it and the shrine |
| The east end of the third meadow | East | The mist wall, the shelf, the fall |
| The bridge | Both sides | The gorge dropping away; the meadows to the south-west |
| The south edge of the Weighing Floor | Down | The third meadow 11 m below, where the Roost-Guard was |
| The Last Flight | West | Cloud sea, rock stacks with falls that never land, and Moonwake Citadel lit on the mountain |
| The Scale Gate court | North | The shut gate, and through its bars the road going on |

## 9. Light plan

Daylight, so a light is a shaft of sun reaching into the gorge, a candle, or an overlay's own glow.

| Ground | Lights | What they are |
|---|---|---|
| Roadfoot Shrine | 3 | Shrine candles, one pale shaft |
| The Switchback Meadows | 9 | Three sun shafts to a terrace, moving up the wall: the third meadow is the brightest |
| Veilwater Shelf | 7 | Cold light through the mist, a bright rim on the fall |
| The Hanging Cloisters | 10 | Shafts through broken vaults; the Worn Way patches glow silver from below |
| The Guest-Hall | 7 | Candle stubs round the table, one shaft through the open roof |
| The Weighing Floor | 8 | Even, shadowless: the seam is the only bright line |
| The Last Flight | 4 | Full sun for the first time |
| The Scale Gate | 8 | Sun on the pale half, none on the dark |

## 10. Procedural and hand-authored pieces

| Hand-authored in the blueprint | Seeded | Procedural in the view |
|---|---|---|
| Every terrace, ramp, ledge and door; the bridge; pack anchors and portals; overlay regions; scree chutes; colossi, piers, pool, boulders | Which niches exist (1 or 2 of 2) and which hermit cell (1 of 2); which arches of the cloister still stand; boulder and talus scatter; flower drifts; where vines hang | Cliff rock for every face below a lip; turf and flower meadow; vines; the fall, its spray and the standing mist; ruin masonry from the shipped citadel kit, broken; the cloud sea, stacks and far citadel; flocks; petals; the Worn Way and Scale floor effects |

## 11. Teach, develop, test

| Idea | Shown safely | Developed | Tested |
|---|---|---|---|
| Rock falls where the scree is marked | A chute on the first meadow, away from its pack | Chutes beside the second and third packs; the Tor Elemental's own rockfall on the shelf | Nothing later needs it; it is the low road's pressure |
| The Worn Way: where the dead stand decides if they can be hurt | The single Wayworn at the shrine | The first cloister pack, half on a patch | The Pale Hosteller's second phase |
| The Scale: each kind is safe on its own half | The split floor is seen from the ramp before the fight | Lauds alone, then Lapses alone, then both, then a Lesser Weigher that is both by turns | Meridane, with the seam moving |

## 12. Room graph (for the soft-lock check)

```text
roadfoot    -> meadows   needs: nothing (no door)
meadows     -> veilwater   needs: nothing (open; locks during the fight)
            <-> pocket niches @ 28, 56 (two-way, seeded, optional)
            <-> pocket niches @ 74, 37 (two-way, seeded, optional)
veilwater   -> cloisters   needs: room cleared
cloisters   -> guesthall   needs: room cleared
            <-> pocket cells @ 217, 104 (two-way, seeded, optional)
            <-> pocket cells @ 221, 160 (two-way, seeded, optional)
guesthall     -> weighing   needs: room cleared
weighing    -> lastflight   needs: room cleared
lastflight  -> scalegate   needs: room cleared + forces gate
scalegate   -> (run complete when the boss dies)
```

No drops: every lip is a ledge. The bridge is ordinary floor.

## 13. Pacing

| Room | Beat | Intensity | Expected clear |
|---|---|---|---|
| `roadfoot` | teach | 0.1 | 0 s |
| `meadows` | combat | 0.45 | 65 s |
| `veilwater` | combat | 0.7 | 60 s |
| `cloisters` | combat | 0.6 | 70 s |
| `guesthall` | combat | 0.8 | 55 s |
| `weighing` | combat | 0.9 | 90 s |
| `lastflight` | rest | 0.1 | 0 s |
| `scalegate` | climax | 1 | 180 s |

## 14. Notes for the implementer

1. This is the longest route of any instance (622 m centre to centre against roughly 480 m on the steppe), most of it
   in the meadows. If bots show the climb is dead time, shorten the terraces before touching the par.
2. A ground effect that spans a lip covers cells on both levels, because the sim is planar. On tip the decal system
   follows terraces and stairs (`src/view/decals.ts`); how a telegraph reads across a 4 m lip has to be looked at in
   the first build, because the meadows have 131 m of such lips and Moonwake has far fewer.
3. The bridge's crosswind bends projectiles for heroes and enemies alike. If that proves unreadable, drop the drift and keep the
   wind as dressing; nothing else depends on it.
4. The fighting floor is to stay out of full sun (DESIGN 8.7). The Last Flight is the one place the party stands in
   it, and nothing fights there.
5. The Scale Gate's arch must be at least 18 m tall and the colossi 12 m for the view from the shrine to work.
