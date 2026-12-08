# Level design: Ashwind Steppe (`dg.steppe`)

**Design-only.** Companion to `design/DESIGN-DUNGEONRUSH-NEW-SCENES.md` (section 6). The numbers below are generated from
`design/levels/steppe/steppe.level.json`; if the two ever differ, the stub is the source. Nothing here is product code and
nothing is wired into the game. Conventions and the meaning of every field are in `design/levels/README.md`.

Checker result on the committed stub (`node design/levels/tools/validate-levels.mjs`):

```text
PASS dg.steppe  Ashwind Steppe  (240 x 192 cells, 21041 m2 walkable)
  rooms   camp 580 m2 / square 12, longgrass 5000 m2 / square 58, leaning 2098 m2 / square 24, ford 4352 m2 / square 60, branding 1335 m2 / square 24, rise 4484 m2 / square 40, stonerow 1122 m2 / square 22, greatring 1818 m2 / square 24
  height  -3 .. 8 m, largest step 0.38 m; overlooks stonerow>longgrass (51 m, 8.0 m drop); rise>leaning (20 m, 6.0 m drop); rise>ford (12 m, 6.0 m drop)
  narrow  2.8% of walkable floor is under 10 m clear width
  trash   mean 67.3 bodies (61..75 over 200 seeds); forces mean 139, smallest slack of required content over the gate 2, gate about 118
  route   484 m centre to centre (longgrass 58, leaning 71, ford 61, branding 76, rise 88, stonerow 79, greatring 50); fights 520 s + travel 81 s = 601 s of a 660 s clock
```

## 1. Overview map

```text
                  ..8888..
              .8888888*888888.
            .88888##8888##88888.
           .888#888888888888#888.
          .8*88#888888888888#888*.
          888888888888888888888888
          88###8888888B888888###88
          888888888888888888888888                                                                    ..555555..
          .8888#888888888888#8888.           .66666666666666666666666666666666666666.               .555555*55555.
           .888#888888888888#888.          .666666666666666666666*66666666666666666666.           .5555555555555555.
            .88*88##8888##88888.          666666666666666666666666666666666666666*666666          55*555555555555*55
              .88888888888888.            6666666*66666666666666666666666666666666666666////////++555555555B555555555
                  88888888                6666666666666666666666666666666666666666666666////////++5555555555555555555
                  88888888                6666666666666666666666666666666666666666666666////////++555555555555555555
                  ++++++++                6666666666666666666666666666666666666666666666////////++55#555555555555#5.
               7777777777777////77777777++6666666666666666666666666666666666666666666666            .555555555555.
               7777777777777////77777777++6666666666666666666666666666666666666666666666              .55555555.
               7777777777777////77777777++6666666*66666666666666666666666666666666666666               55555555
               7777777777777////77777777++6666666666666666666666##666666666*666666666666               55555555
               7777777777777////777777777  .66666666666666666666##66666666666666666666.                55555555
              ~7777777777777////77777777~~~  .66666666666666666666666666666666666666~~~~               ++++++++
            .2222222222222222222222222222222.              3333333333         44444444////444444444////44444444
          .22222222222222222222222222222222222.           .3333333333.        44444444////444444444////44444444:::::::
 :::::::.222222222222222222222222222222222222222.      .33333333333*3333.     44444P44////444444444////44444444:::o:::
 :::::::2222222222222222222222222E222222222222222     333333333##333333333    44444444////444444444////4444E444:::::::
 :::o:::22222222222222222222222222222222222222222   .3333333333333333333333.  44444444////444444444////44444444:::::::
 :::::::22222222222222222222222222222222222222222++33333##333333333333##33*3.+44444444////444444444////44444444
        22222222222222222222222222222222222222222++3333333333333333333333333++44444444////444444444////44444444
        22222222222P22222222222222222222222222222++3333333333333333333333333++44444444////444444444////44444444
        22222222222222222222222222222222222222222++3333333333333333333333333++44444444////444444444////44444444
 :::::::22222222222222222222222222222222222222222++33333##333333333333##3333.+44444444////444444444////44444444
 :::o:::22222222222222222222222222222P22222222222   .33333333333333333333*3.  44444444////4444E4444////44444444:::::::
 :::::::22222222222222222222222222222222222222222     33*333333##333333333    44444444////444444444////44444444:::o:::
 :::::::.222222222222222222222222222222222222222.      .33333333*3333333.     44444444////444444444////44444444:::::::
          .22222222222222222222222222222222222.           ..33333333..        44444444////444444444////44444444:::::::
            .2222222222222222222222222222222.                                 44444444////444444444////44444444
                   111111
                   111111
                 .11111111.
                1##111111##1
               11111111111111
               1111111S111111
                1##111111##1
                 .11111111.
                    ....
```

Legend: digits 1 to 8 = floor of that room, `/` = ramp, `+` = door, `~` = ledge between two levels, `:` = seeded optional pocket, `#` = solid landmark or prop, `S` = spawn, `P` = required pack, `E` = required pack with an elite, `o` = optional pack, `*` = wave portal, `B` = boss spawn, `.` = partly floor. One character is 2 m wide and 4 m tall; north (+Z) is up.

## 2. Layout and blocking

One plain, eight grounds, a route that leaves the wagon camp heading north, swings east through the Leaning Ring, crosses
the dry wash, turns back west along the high ground and ends in the Unbroken Ring, which stood on the northern skyline
the whole time. Grid 240 by 192 cells, 1 m each.

| # | Room id | Kind | Name (wing) | Floor | Walkable | Open square | Shapes, in carve order |
|---|---|---|---|---|---|---|---|
| 1 | `camp` | start | The Wagon-Ring (The Drove Road) | 0 m | 580 m² | 12 m | circle centre 44, 24, radius 13; rect 38, 36, 50, 44 |
| 2 | `longgrass` | pack | The Long Grass (The Drove Road) | 0 m | 5000 m² | 58 m | chamferRect 16, 44, 98, 104, chamfer 12 |
| 3 | `leaning` | arena | The Leaning Ring (The Wardrings) | 0 m | 2098 m² | 24 m | rect 101, 66, 108, 82; circle centre 128, 74, radius 25; rect 148, 67, 153, 81; rect 118, 96, 138, 104 |
| 4 | `ford` | pack | The Dry Ford (The Herd Trail) | 0 m | 4352 m² | 60 m | rect 156, 44, 172, 104; ramp 172, 44, 180, 104 along x: +0 m at the low-x end to -3 m; rect 180, 44, 198, 104 at -3 m; ramp 198, 44, 206, 104 along x: -3 m at the low-x end to +0 m; rect 206, 44, 222, 104 |
| 5 | `branding` | miniboss | The Branding Ground (The Herd Trail) | 0 m | 1335 m² | 24 m | rect 207, 107, 221, 124; circle centre 214, 140, radius 19; rect 195, 128, 201, 142 |
| 6 | `rise` | arena | Shelfcloud Rise (The High Ground) | +6 m | 4484 m² | 40 m | ramp 176, 128, 192, 142 along x: +6 m at the low-x end to +0 m; chamferRect 84, 106, 176, 154, chamfer 8 |
| 7 | `stonerow` | corridor | The Stone Row (The High Ground) | +6 m | 1122 m² | 22 m | rect 64, 106, 81, 128; ramp 56, 106, 64, 128 along x: +8 m at the low-x end to +6 m; rect 30, 106, 56, 128 at +8 m |
| 8 | `greatring` | boss | The Unbroken Ring (The Wardrings) | +8 m | 1818 m² | 24 m | rect 37, 131, 51, 142; circle centre 44, 162, radius 24 |

Room points:

| Room | Centre | Entry (checkpoint) | Portals |
|---|---|---|---|
| `camp` | 44, 24 | 44, 21 | none |
| `longgrass` | 57, 74 | 44, 46.5 | none |
| `leaning` | 128, 74 | 104.5, 74 | 135, 94 · 148, 80 · 146, 62 · 128, 53 · 112, 58 |
| `ford` | 189, 74 | 158.5, 74 | none |
| `branding` | 214, 140 | 214, 109.5 | 201, 146 · 227, 146 · 214, 154 |
| `rise` | 130, 130 | 189, 135 | 98, 118 · 98, 142 · 130, 148 · 162, 146 · 150, 112 |
| `stonerow` | 56, 117 | 78.5, 120 | none |
| `greatring` | 44, 162 | 44, 133.5 | 44, 183 · 24, 168 · 64, 168 · 30, 146 |

Spawn 44, 21, facing +Z (north).

### Doors

| Door id | Kind | Cells | Width | Starts | Drawn as (`skin`, PROPOSED) |
|---|---|---|---|---|---|
| `longgrass>leaning` | arena | 98, 66, 101, 82 | 16 m | open (locks for the fight) | firebreak |
| `leaning>ford` | gate | 153, 67, 156, 81 | 14 m | closed | thornbrake |
| `ford>branding` | gate | 207, 104, 221, 107 | 14 m | closed | drovegate |
| `branding>rise` | gate | 192, 128, 195, 142 | 14 m | closed | drovegate |
| `rise>stonerow` | gate | 81, 114, 84, 126 | 12 m | closed | stonegate |
| `stonerow>greatring` | boss | 37, 128, 51, 131 | 14 m | closed | stonegate |

There is no door between rooms 1 and 2, as in every shipped dungeon. The firebreak is an arena door: open at the start,
shut by fire while the Leaning Ring's waves last.

## 3. Height

Gentle and broad: the plain is flat, the wash is cut 3 m into it, the high ground stands 6 to 8 m above it. Height is
drawn only; every fighting floor is level.

| Ramp (from the stub) | Rise | Length | Width | Reads as |
|---|---|---|---|---|
| ford west bank, x 172 to 180 | 0 to -3 m | 8 m (0.375 m per cell) | 60 m | grassed river bank |
| ford east bank, x 198 to 206 | -3 to 0 m | 8 m | 60 m | grassed river bank |
| rise approach, x 176 to 192 | +6 m at x 176 down to 0 at x 192 (the party climbs west) | 16 m (0.375 m per cell) | 14 m | a worn drove track up the hill |
| stone row, x 56 to 64 | +8 m at x 56 down to +6 m at x 64 (the party climbs west) | 8 m (0.25 m per cell) | 22 m | the crest climbing to the ring |

Ramps on the steppe are drawn as **slopes of turf, not stairs** (a new case for the view: Moonwake draws every ramp as
a flight).

| Ledge cells | What it is |
|---|---|
| 28, 104, 86, 106 | crest lip: the Stone Row looks down over the Long Grass |
| 118, 104, 138, 106 | escarpment lip: Shelfcloud Rise over the Leaning Ring |
| 156, 104, 176, 106 | escarpment lip: Shelfcloud Rise over the Dry Ford |

| Open-edge region (boundaries inside it are drawn as see-through lips, not walls) | Why |
|---|---|
| 0, 0, 240, 192 | whole map: every boundary is a see-through barrier (thorn brake, gully lip, drystone row, tall-grass bank), never a masonry wall |

Overlooks the checker finds: the Stone Row over the Long Grass (51 m of lip, 8 m drop), Shelfcloud Rise over the
Leaning Ring (20 m, 6 m) and over the Dry Ford (12 m, 6 m). Two of them look from a later room into an earlier one.

## 4. Biome placement

| Ground | Surface | Planting (heights follow the rule in DESIGN 6.7) | Dressing |
|---|---|---|---|
| The Wagon-Ring | Trampled earth, ruts, a fire scar | Short turf only | Four wagons (solid), felt awnings, tethered ponies and a few Drovekin as non-solid dressing, water skins |
| The Long Grass | Turf with chalk showing along the worn track from the camp gap to the east gap | Trampled 7 m clearings at each pack anchor; knee grass within 1.2 m of boundaries; tall grass on and beyond the boundary cells; seed heads catching the low light | A few bleached skulls on poles, one dead Ringbreaker cart with the gilt toll-mark (the story clue) near 86, 74 |
| The Leaning Ring | Cropped turf, a shallow ring ditch drawn as a darker band at 20 to 22 m from the centre | Short | Six megaliths, lichen on the north faces, one fallen lintel as non-solid low dressing |
| The Dry Ford | Banks: turf breaking into chalk and soil strata on the slopes. Wash: cracked mud, gravel bars, a churned centre lane | None in the wash; reeds drawn only against the lips | Driftwood, bones, hoof-churn decals down the stampede lane |
| The Branding Ground | Bare trampled earth with ash rings | None | Two branding fires (solid), iron-capped stakes round the rim, rope pens |
| Shelfcloud Rise | Wind-flattened short grass, rock slabs breaking through, rain-dark toward the west | Low scrub on the lips only | The lightning cairn (solid), scorched rings from old strikes |
| The Stone Row | A mown path between the stones | Flowers at the feet of the stones | Standing stones in facing pairs, one on each long edge of the row, a pair every 10 m; non-solid (they stand outside the walking lane) and no taller than 3.5 m |
| The Unbroken Ring | Cropped turf inside the piers, a worn bare lane outside them | None inside | Ten trilithon piers (solid), a burnt hoof track round the outer lane |

Boundaries: thorn brake along the Long Grass, gully lips at the ford, drystone rows on the high ground, tall-grass banks
elsewhere. All of them are ledge cells so the country beyond stays in view; rock (a true wall) is used only for the
shoulders of the Rise ramp and beside doors.

## 5. Pack spawn regions

| Room | Anchor | Budget | Table | Elite | Notes |
|---|---|---|---|---|---|
| `longgrass` | 38, 72 | 8 | `steppe.pack` |  | required; lead `mob.steppe.torchrunner` |
| `longgrass` | 74, 62 | 9 | `steppe.pack` |  | required |
| `longgrass` | 66, 90 | 11 | `steppe.pack` | yes | required |
| `longgrass` | 9, 61 | 6 | `steppe.pack` |  | optional, seeded pocket 2, 54, 16, 68 (south wallow), group `wallows` |
| `longgrass` | 9, 87 | 6 | `steppe.pack` |  | optional, seeded pocket 2, 80, 16, 94 (north wallow), group `wallows` |
| `ford` | 166, 94 | 9 | `steppe.pack` |  | required |
| `ford` | 189, 60 | 12 | `steppe.pack` | yes | required |
| `ford` | 214, 90 | 12 | `steppe.pack` | yes | required |
| `ford` | 229, 57 | 7 | `steppe.pack` |  | optional, seeded pocket 222, 50, 236, 64 (south cut bank), group `cutbanks` |
| `ford` | 229, 93 | 7 | `steppe.pack` |  | optional, seeded pocket 222, 86, 236, 100 (north cut bank), group `cutbanks` |

Seeded groups: `wallows` 1 to 2 of 2; `cutbanks` exactly 1 of 2.

| Arena | Table | Waves (budget) |
|---|---|---|
| `leaning` | `steppe.wave` | 6, 8, 10 + elite |
| `rise` | `steppe.wave` | 7, 9, 10, 12 + elite |

| Spawn table | Entries (id, cost, weight, max, group) | Elite |
|---|---|---|
| `steppe.pack` | `reaver` 2/5, `bowrider` 2/3/max 2, `frontcaller` 3/2/max 1, `jackal` 1/1/max 2/×2, `torchrunner` 1/1/max 2 | `outrider` |
| `steppe.wave` | `reaver` 2/4, `bowrider` 2/3/max 3, `frontcaller` 3/2/max 2, `jackal` 1/1.2/max 4/×2, `torchrunner` 1/1.2/max 2 | `outrider` |
Approach notes:

1. The smallest distance between two required anchors in the same room is 29 m in the Long Grass and 39 m at the ford,
   well beyond the 14 m rule, because sight is long here and a pack must be pulled on purpose, not by walking past
   another fight.
2. The Long Grass packs stand so that the first (38, 72) is met head-on from the camp gap, the second (74, 62) is seen
   to the east of it, and the third (66, 90) with its Outrider is the one a careless pull drags in.
3. At the ford the west-bank pack (166, 94) is fought while the first stampede passes in the wash below, which shows the
   lane before anyone stands in it. The wash pack (189, 60) stands in the lane: while it is idle the herd parts round it (a neutral hazard never
   harms a pack that is not in a fight), and once it is pulled the lane hits it as it hits the party. The east-bank pack (214, 90) is fought
   with the wash behind the party.
4. Arena portals at the Leaning Ring sit 21 m from the centre, between and beyond the stones, so riders are seen coming
   in through the gaps. On the Rise the five portals are spread round the edges of the hilltop.

## 6. Solid pieces and landmarks

| Solid piece | Room | Radius | Positions |
|---|---|---|---|
| megalith | `leaning` | 1.3 m | 128, 90 · 141.9, 82 · 141.9, 66 · 128, 58 · 114.1, 66 · 114.1, 82 |
| megalith | `greatring` | 1.4 m | 49.3, 178.2 · 57.8, 172 · 61, 162 · 57.8, 152 · 49.3, 145.8 · 38.7, 145.8 · 30.2, 152 · 27, 162 · 30.2, 172 · 38.7, 178.2 |
| wagon | `camp` | 1.5 m | 36, 30 · 52, 30 · 36, 18 · 52, 18 |
| brandfire | `branding` | 0.8 m | 201, 131 · 227, 131 |
| cairn | `rise` | 1.6 m | 130, 112 |

| Landmark | At | Room | Note |
|---|---|---|---|
| `greatring` | 44, 162 | `greatring` | the Unbroken Ring: ten trilithon piers on +8 m ground, at least 9 m tall with their lintels so they clear the Stone Row crest when seen from the camp (about 140 m) |
| `leaningring` | 128, 74 | `leaning` | six stones, three of them leaning; a fallen lintel as low cover |
| `wagonring` | 44, 24 | `camp` | ring of Drovekin wagons round a dung fire; the only warm light south of the ford |
| `wash` | 189, 74 | `ford` | the dry wash, 18 m wide, 3 m deep, banks as 8 m grassed slopes; the herd runs it north to south |
| `brandingfires` | 214, 140 | `branding` | trampled bare earth, two branding fires, iron-capped stakes |
| `cairn` | 130, 112 | `rise` | lightning cairn on the hilltop; the storm front stands behind it |
| `stonerow` | 56, 117 | `stonerow` | standing stones in facing pairs down the crest, one on each long edge of the row, a pair every 10 m |
| `foundryglow` | 236, 20 | `*` | far scenery, not on the map: a dull orange glow under the cloud on the south-east horizon, the direction the wind comes from |

Megalith angles are chosen so that no stone stands on a diagonal of its ring: the 20 m open square the arena rule asks
for fits inside the stones.

## 7. Ambient placement

| Id | Kind | Room | Rule |
|---|---|---|---|
| `herd.graze` | scenery | `longgrass` | two grazing bison herds beyond the east and north lips; never enter the play space. |
| `herd.stampede` | hazard | `ford` | the herd runs the wash north to south: 4 s of dust, rumble and a lane decal, then 3 s of bodies. It hits heroes and engaged enemies; an idle pack is never harmed (the herd parts round it). First run 20 s after the room opens and never during the first 6 s of a pull. Lane cells 181, 44, 197, 104; period 38 s; warning 4 s. |
| `weather.lightning` | hazard | `rise,greatring` | a 4 m marked circle on a hero every 9 s, 1.6 s warning. A strike marked within 5 m of a tall stone (the cairn on the Rise; a standing pier of the Unbroken Ring in the last phase of the boss) is drawn to the stone and hits nobody. |
| `weather.wind` | modifier | `*` | one wind heading per run, seeded inside a 90 degree arc that always blows from the Foundry side (out of the east to south-east). Grassfire creeps downwind; hostile arrows and thrown pots carry 10% further downwind. |
| `grassfire` | hazard | `camp,longgrass,leaning,ford,rise,greatring` | burning-grass zones from Torchrunners and Cindershod hoofprints creep 1 m/s downwind for 6 s and leave ash that cannot burn again. One harmless strip outside the Wagon-Ring shows the rule before anything can be hurt by it. |

## 8. Sightlines

| From | Looking | Sees |
|---|---|---|
| The gap of the Wagon-Ring (44, 40) | North | The Long Grass, its far lip, the Stone Row's stones on the crest and above them the Unbroken Ring's lintels, 140 m away, against the storm shelf. This is the scene's establishing view; pier and stone heights in section 6 are set for it |
| The Long Grass, east side | East | The Leaning Ring's stones through the gap, bowriders moving among them |
| The west bank of the ford | East and north | The wash, the herd coming, the branding fires beyond the far bank |
| The south lip of Shelfcloud Rise | South | Down into the Leaning Ring and the ford, both already fought |
| The south lip of the Stone Row | South | The whole Long Grass and the wagon fire, small |
| Anywhere on the high ground | South-east | The Foundry's glow under the cloud, and the wind coming from it |

The fog is thin (density about half of Moonwake's) so that 140 m reads; the storm shelf supplies the dark backdrop that
makes hostile silhouettes and telegraphs stand out.

## 9. Light plan

The shipped rule of 6 to 12 point lights in every large room is kept, with a daylight meaning: on the steppe a light is
a **pool of low sun through a gap in the cloud**, or a fire.

| Ground | Lights | What they are |
|---|---|---|
| The Wagon-Ring | 3 | The fire (flicker), two wagon lanterns |
| The Long Grass | 8 | Sun-gap pools, one on each trampled clearing and along the track; none on the pockets except a dim one each |
| The Leaning Ring | 8 | Six pools at the stones' feet (long shadows fall inward), two on the entry; the firebreak adds its own glow |
| The Dry Ford | 9 | Pools on both banks; the wash is in shade, which is why the stampede's dust reads |
| The Branding Ground | 7 | Two branding fires (flicker), five ember pits on the rim |
| Shelfcloud Rise | 8 | Cold storm-blue pools; the cairn glows faintly before it draws a strike |
| The Stone Row | 4 | The last gold of the day between the stones |
| The Unbroken Ring | 10 | One at each pier foot, cold; lightning does the rest in the last phase |

## 10. Procedural and hand-authored pieces

| Hand-authored in the blueprint | Seeded | Procedural in the view |
|---|---|---|
| Every room shape, door, ramp and ledge; ring radii and stone angles; pack anchors and portals; the stampede lane; wagon, fire and cairn positions | Which wallows exist (1 or 2 of 2) and which cut bank (1 of 2); each megalith's lean, taper and outline; where the fallen lintel lies; boulder and skull scatter; the shape of each trampled clearing; the wind heading within its arc; where the scenery herds stand | Megalith meshes and their lichen; turf, chalk and mud materials; grass in three height bands with a travelling gust; the wash's strata; the storm sky and its gold band; herd and flock silhouettes; fire and smoke; rain on the high ground |

## 11. Teach, develop, test

| Idea | Shown safely | Developed | Tested |
|---|---|---|---|
| Fire moves downwind | A harmless strip of creeping fire outside the Wagon-Ring | A Torchrunner is guaranteed in the first pack (`lead`); Outrider hoofprints in the third | The firebreak at the Leaning Ring; Orrun's last phase |
| Stones are cover from riders | Bowriders in the open in the Long Grass, where there is none | The Leaning Ring | Orrun's first phase; and his second phase takes the cover away |
| The herd's lane | The first stampede passes while the party is on the west bank | The wash pack is fought in the lane | Cinderhorn's second phase |
| Tall stones draw lightning | The Rise's first strikes, with the cairn drawing any strike marked within 5 m of it | Four waves under it | Orrun's last phase: there is no cairn, and only the piers still standing draw strikes, so every pier the party let fall is shelter lost |

## 12. Room graph (for the soft-lock check)

```text
camp        -> longgrass   needs: nothing (no door)
longgrass   -> leaning   needs: nothing (open; locks during the fight)
            <-> pocket wallows @ 9, 61 (two-way, seeded, optional)
            <-> pocket wallows @ 9, 87 (two-way, seeded, optional)
leaning     -> ford   needs: room cleared
ford        -> branding   needs: room cleared
            <-> pocket cutbanks @ 229, 57 (two-way, seeded, optional)
            <-> pocket cutbanks @ 229, 93 (two-way, seeded, optional)
branding    -> rise   needs: room cleared
rise        -> stonerow   needs: room cleared
stonerow    -> greatring   needs: room cleared + forces gate
greatring   -> (run complete when the boss dies)
```

No one-way moves, no keys, no drops. Every pocket is entered and left by the same opening.

## 13. Pacing

| Room | Beat | Intensity | Expected clear |
|---|---|---|---|
| `camp` | teach | 0.1 | 0 s |
| `longgrass` | combat | 0.45 | 60 s |
| `leaning` | combat | 0.7 | 65 s |
| `ford` | combat | 0.6 | 70 s |
| `branding` | combat | 0.8 | 55 s |
| `rise` | combat | 0.85 | 90 s |
| `stonerow` | rest | 0.15 | 0 s |
| `greatring` | climax | 1 | 180 s |

## 14. Notes for the implementer

1. Three rooms are wider than the 45 m leash (the Long Grass 82 m, the ford 66 m, the Rise 92 m). The shipped rule
   that enemies do not reset by distance inside their own room is what makes them work, as in Moonwake's bailey.
2. A Bowrider's circle needs about 40 m of clear ground; every room it can spawn in has it. An Outrider's two lanes
   must be planned on the nav grid so that neither passes through a megalith or a fire.
3. Megaliths are solid circles of 1.3 to 1.4 m radius. They block sight and projectiles for heroes and enemies alike, which is the
   point; decals must wrap their feet the way they wrap Moonwake's columns.
4. The stampede lane is 16 m wide inside an 18 m wash, leaving 1 m of slope foot each side: standing on a slope is
   safe, and the decal must show that exactly.
5. The checker's par estimate uses the stub's `expectedClear` values, which are a little larger than Moonwake's for
   the two arenas because riders take longer to pin down. They are guesses until bots run it.
