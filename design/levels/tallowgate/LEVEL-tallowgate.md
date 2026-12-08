# Level design: Tallowgate (`dg.tallowgate`)

**Design-only.** Companion to `design/DESIGN-DUNGEONRUSH-NEW-SCENES.md` (section 7). The numbers below are generated from
`design/levels/tallowgate/tallowgate.level.json`; if the two ever differ, the stub is the source. Nothing here is product code and
nothing is wired into the game. Conventions and the meaning of every field are in `design/levels/README.md`.

Checker result on the committed stub (`node design/levels/tools/validate-levels.mjs`):

```text
PASS dg.tallowgate  Tallowgate  (204 x 234 cells, 14702 m2 walkable)
  rooms   tollyard 712 m2 / square 17, chandlers 2056 m2 / square 20, assay 2412 m2 / square 28, snuffed 3130 m2 / square 26, dousing 1008 m2 / square 24, watchgate 3064 m2 / square 36, giltstair 384 m2 / square 16, counting 1672 m2 / square 30
  height  0 .. 9 m, largest step 0.31 m; overlooks watchgate>assay (46 m, 4.0 m drop)
  narrow  2.1% of walkable floor is under 10 m clear width
  trash   mean 59.3 bodies (53..67 over 200 seeds); forces mean 136, smallest slack of required content over the gate 1, gate about 116
  route   423 m centre to centre (chandlers 50, assay 80, snuffed 81, dousing 68, watchgate 70, giltstair 40, counting 33); fights 495 s + travel 70 s = 565 s of a 630 s clock
```

## 1. Overview map

```text
                                                                          ....................
                                                                        .8888888888888888888888.
                                                                        888*#88888888888888##*88
                                                                        888888888888888888888888
                                                                        888888888888888888888888
                                                                        888888888888B88888888888
                                                                        888888888888888888888888
                                                                        888*88888888888888888*88
                                                                        888##88888888888888##888
                                                                         .888888++++++++888888.
                                                                                ++++++++
                                        ................                        ////////
                                       5##555555*55555##5                       ////////
                                       555*55555555555*55+.................     ////////
                                       555555555555555555++////////66666666     ////////
                                       555555555B55555555++////////66666666     ////////
                                       555555555555555555++////////66666666     ++++++++
                                       5##555555555555##5+~~~66666666666666666#6++++++++6#6666
                                       5##555555555555##5    66666666666666666#6666*66666#*666
                                        ....++++++++....     666666666666666666666666666666666
                                        4444444444444444     666666666666666666666666666666666
                                        4444444444444444     666666666666666666666666666666666
                                 :::::::44444444E4444444     666666666666666666666666666666666
                                 :::::::4444444444444444     666666666666666666666666666666666
                                 :::o:::4444444444444444     666666666666666666666666666666666
                                 :::::::4444444444444444     6666*666666666666666666666666*666
                               4444444444444444444444444     6666666666666666*6666666666666666
                               44444444444444444             ...~~66666666666666666666666~~...
                               444##444444444444                .333333333333*333333333333.
                        :::::::44444444444444444                333*33333333333333333333*33
                        :::::::4444444E44444444444444444444444. 3333333333333#3333333333333
                        :::o:::44444444444444444444444444444444 333333333333###333333333333
                        :::::::4444444444444444444444444444444++3333333333333#3333333333333
                               4444444444444444444444P44444444++333333333333333333333333333
                               4444444444444444444444444444444++333333333333333333333333333
                                                44444444444444++333333333333333333333333333
                                                444444444444444 333333333333333333333333333
                                                                333*33333333333333333333*33
                                                                .3333333333333333333333333.
                                                                  ........+++++++........
                                            22222222222222222222222222222222222222
                                            222222222222222P222222222E222222222222
                                            22222222222222222222222222222222222222
                                            22222222222222222222222222222222222222
                                            222222P22222        :::::::
                                              22222222:::::::   :::o:::
                                              22222222:::::::   :::::::
                                              22222222:::o:::   :::::::
                                              22222222:::::::
                                              22222222
                                           .112222222211.
                                          111#11111111##11
                                          111#11111111##11
                                          1111111111111111
                                          11111111S1111111
                                          1111111111111111
                                           .111111111111.
```

Legend: digits 1 to 8 = floor of that room, `/` = ramp, `+` = door, `~` = ledge between two levels, `:` = seeded optional pocket, `#` = solid landmark or prop, `S` = spawn, `P` = required pack, `E` = required pack with an elite, `o` = optional pack, `*` = wave portal, `B` = boss spawn, `.` = partly floor. One character is 2 m wide and 4 m tall; north (+Z) is up.

## 2. Layout and blocking

A river-gate yard at the bottom of the map, a market street that turns east, a square, three dark courts wrapped
round the back of the square, a roofed rendering hall, a parade 4 m up that looks back down into the square, a stair,
and the lord's hall at the top. Grid 204 by 234 cells. Everything that is not floor is a house
block: the view raises a facade on every boundary edge that faces floor and roofs the block behind it.

| # | Room id | Kind | Name (wing) | Floor | Walkable | Open square | Shapes, in carve order |
|---|---|---|---|---|---|---|---|
| 1 | `tollyard` | start | Tollgate Yard (The Low Town) | 0 m | 712 m² | 17 m | chamferRect 84, 6, 116, 30, chamfer 4 |
| 2 | `chandlers` | pack | Chandlers' Row (The Low Town) | 0 m | 2056 m² | 20 m | rect 92, 30, 108, 72; rect 108, 56, 164, 72; rect 88, 52, 92, 72; rect 108, 52, 112, 56 |
| 3 | `assay` | arena | Assay Square (The Market) | 0 m | 2412 m² | 28 m | chamferRect 128, 75, 182, 121, chamfer 4 |
| 4 | `snuffed` | pack | The Snuffed Quarter (The Unlit Wards) | 0 m | 3130 m² | 26 m | rect 96, 84, 125, 110; rect 62, 92, 96, 126; rect 80, 126, 112, 152 |
| 5 | `dousing` | miniboss | The Dousing Floor (The Unlit Wards) | 0 m, roofed | 1008 m² | 24 m | chamferRect 78, 155, 114, 185, chamfer 3 |
| 6 | `watchgate` | arena | Watchgate Parade (The High Ward) | +4 m | 3064 m² | 36 m | ramp 117, 163, 133, 177 along x: +0 m at the low-x end to +4 m; rect 133, 163, 150, 177; rect 122, 123, 188, 163 |
| 7 | `giltstair` | corridor | The Gilded Stair (The High Ward) | +4 m | 384 m² | 16 m | rect 160, 166, 176, 170; ramp 160, 170, 176, 186 along z: +4 m at the low-z end to +9 m; rect 160, 186, 176, 190 at +9 m |
| 8 | `counting` | boss | The Counting Hall (The Burgrave's Seat) | +9 m, roofed | 1672 m² | 30 m | chamferRect 144, 193, 192, 229, chamfer 4 |

Room points:

| Room | Centre | Entry (checkpoint) | Portals |
|---|---|---|---|
| `tollyard` | 100, 18 | 100, 12 | none |
| `chandlers` | 100, 62 | 100, 32 | none |
| `assay` | 155, 96 | 155, 77.5 | 134, 82 · 176, 82 · 134, 114 · 176, 114 · 155, 116 |
| `snuffed` | 79, 109 | 123.5, 97 | none |
| `dousing` | 96, 170 | 96, 156.5 | 84, 176 · 108, 176 · 96, 181 |
| `watchgate` | 155, 143 | 119.5, 170 | 130, 130 · 180, 130 · 180, 156 · 155, 127 · 166, 158 |
| `giltstair` | 168, 178 | 168, 167.5 | none |
| `counting` | 168, 211 | 168, 195.5 | 150, 202 · 186, 202 · 150, 222 · 186, 222 |

Spawn 100, 12, facing +Z (north).

### Doors

| Door id | Kind | Cells | Width | Starts | Drawn as (`skin`, PROPOSED) |
|---|---|---|---|---|---|
| `chandlers>assay` | arena | 148, 72, 162, 75 | 14 m | open (locks for the fight) | marketchain |
| `assay>snuffed` | gate | 125, 90, 128, 104 | 14 m | closed | alleygate |
| `snuffed>dousing` | gate | 89, 152, 103, 155 | 14 m | closed | warehouse |
| `dousing>watchgate` | gate | 114, 163, 117, 177 | 14 m | closed | warehouse |
| `watchgate>giltstair` | gate | 160, 163, 176, 166 | 16 m | closed | portcullis |
| `giltstair>counting` | boss | 160, 190, 176, 193 | 16 m | closed | halldoors |

## 3. Height

The low town is level. The upper town stands 4 m above it and the Burgrave's hall 5 m above that.

| Ramp (from the stub) | Rise | Length | Width | Reads as |
|---|---|---|---|---|
| out of the tallow works, x 117 to 133 | 0 to +4 m | 16 m (0.25 m per cell) | 14 m | a cobbled cart ramp to the upper town |
| the Gilded Stair, z 170 to 186 | +4 to +9 m | 16 m (0.31 m per cell) | 16 m | a ceremonial flight (drawn as stairs) |

| Ledge cells | What it is |
|---|---|
| 117, 161, 133, 163 | balustrade between the ramp from the tallow works and the parade above it |
| 128, 121, 182, 123 | the parade balustrade over Assay Square |

| Open-edge region (boundaries inside it are drawn as see-through lips, not walls) | Why |
|---|---|
| 126, 119, 184, 125 | the parade looks down into the square it was fought in |
| 158, 164, 178, 192 | the Gilded Stair is open to the roofs on both sides |

The one overlook the checker finds is the one that matters: the parade's balustrade above Assay Square, 46 m long with
a 4 m drop. Roofs, jettied upper storeys, balconies and the gatehouse top are scenery above the collision raster.

## 4. District placement (the town's "biomes")

| Ground | District | Walls and roofs | Paving | Lamps | Dressing |
|---|---|---|---|---|---|
| Tollgate Yard | The Low Town | The river gate and its towers on the south side; ochre plaster over black timber elsewhere | Wet setts | Amber. One lit, one out (to show the Unlit rim), one that lights as the party passes | Toll-bar and booth (solid), a notice board, chained strongboxes |
| Chandlers' Row | The Low Town | Three-storey shop houses, jettied, hanging signs of candle-makers and wax-renderers | Setts with a centre gutter | Amber on brackets every 12 m, alternating sides; white-brass at the Watch barricade | Candle racks, barrels, the barricade's two carts (non-solid), a brazier |
| Assay Square | The Market | Guild fronts with arcades on the east and west sides; the parade's retaining wall and balustrade along the north | Flagstones | Amber at the corners and on the balance's plinth | The assay balance (solid), two stalls (solid), awnings, sewer grates and marked eaves (the portals) |
| The Snuffed Quarter | The Unlit Wards | Soot-dark brick, boarded windows, washing lines overhead, leaning upper storeys | Broken setts, puddles | Every post is out; green shuttered Wickless lamps hang at pack anchors | A well-head (solid), stacked crates, a fence's handcart |
| The Dousing Floor | The Unlit Wards | Roofed brick rendering hall, 9 m to the trusses | Grease-dark flags | Four amber lamps, one near each vat | Four vats (solid), ladles, chains and hooks overhead |
| Watchgate Parade | The High Ward | Pale ashlar, the gatehouse on the north side, clipped trees in tubs | Smooth flags with a brass centre line | White-brass in white glass | Gatehouse piers (solid), weapon racks, the curfew bell in its frame |
| The Gilded Stair | The High Ward | Low parapets; the town falls away on both sides | Pale steps | Gilded standards, amber | Nothing on the steps |
| The Counting Hall | The Burgrave's Seat | Panelled, 12 m to the roof | Chequer floor | Chandeliers (amber) that go out in phase two | Four pillars (solid), the dais, the Seal racks along the north wall |

## 5. Pack spawn regions and checkpoints

| Room | Anchor | Budget | Table | Elite | Notes |
|---|---|---|---|---|---|
| `chandlers` | 100, 52 | 8 | `town.wickless.pack` |  | required |
| `chandlers` | 118, 64 | 9 | `town.watch.pack` |  | required; lead `mob.town.linkboy` |
| `chandlers` | 138, 64 | 11 | `town.watch.pack` | yes | required |
| `chandlers` | 115, 43 | 6 | `town.wickless.pack` |  | optional, seeded pocket 108, 36, 122, 50 (wax-renderers' back court), group `backcourts` |
| `chandlers` | 135, 49 | 6 | `town.wickless.pack` |  | optional, seeded pocket 128, 42, 142, 56 (wick-spinners' back court), group `backcourts` |
| `snuffed` | 106, 98 | 9 | `town.wickless.pack` |  | required |
| `snuffed` | 76, 108 | 12 | `town.wickless.pack` | yes | required |
| `snuffed` | 96, 140 | 12 | `town.wickless.pack` | yes | required |
| `snuffed` | 55, 107 | 7 | `town.wickless.pack` |  | optional, seeded pocket 48, 100, 62, 114 (fence store (roofed)), group `stores` |
| `snuffed` | 73, 135 | 7 | `town.wickless.pack` |  | optional, seeded pocket 66, 128, 80, 142 (tallow store (roofed)), group `stores` |

Seeded groups: `backcourts` 1 to 2 of 2; `stores` exactly 1 of 2.

| Arena | Table | Waves (budget) |
|---|---|---|
| `assay` | `town.wickless.wave` | 6 (lead `mob.town.snuffer`), 8, 10 + elite |
| `watchgate` | `town.watch.wave` | 7, 9, 10, 12 + elite (lead `mob.town.linkboy`) |

| Spawn table | Entries (id, cost, weight, max, group) | Elite |
|---|---|---|
| `town.wickless.pack` | `footpad` 2/5, `dartsman` 2/3/max 2, `snuffer` 3/2/max 1, `cutpurse` 1/2/max 4/×2 | `bruiser` |
| `town.watch.pack` | `liveryman` 2/5, `boltman` 2/3/max 2, `tallyman` 3/2/max 1, `linkboy` 3/2/max 1 | `bailiff` |
| `town.wickless.wave` | `footpad` 2/4, `dartsman` 2/3/max 3, `snuffer` 3/2/max 2, `cutpurse` 1/3/max 4/×2 | `bruiser` |
| `town.watch.wave` | `liveryman` 2/4, `boltman` 2/3/max 3, `tallyman` 3/2/max 2, `linkboy` 3/3/max 2 | `bailiff` |
Approach notes:

1. A pack needs 6 m of clear floor round its anchor, so every street that holds one is 16 m wide and every court is at
   least 26 m across. Alleys narrower than that do not exist as walkable floor; they are painted between houses.
2. Chandlers' Row is the faction lesson. The first pack (100, 52) is Wickless and steps out of the shop fronts under
   amber lamps. The second (118, 64) and third (138, 64) are the **Gilt Watch checkpoint**: a barricade under
   white-brass lamps, a Link-Boy guaranteed in the second (`lead`), a Gate-Bailiff in the third. A call the party fails to stop brings the
   third pack, 20 m away, into the fight: the scene's first hard lesson, softened in Solo, where a call only hastens
   his own pack. If bot runs show it costs too much at Depth 1, move the `lead` to the first parade wave.
3. In the Snuffed Quarter the three packs stand one to a court, each under its own green lamp, each with its lamp
   posts out. The first court's two posts are near the entry so that relighting before pulling is the obvious first
   move.
4. Assay Square's five portals are four eaves at the corners and a sewer grate north of the balance. The first wave is
   guaranteed a Snuffer (`lead`), and the nearest lamp to its portal is on the balance's plinth, in the open.

## 6. Solid pieces and landmarks

| Solid piece | Room | Radius | Positions |
|---|---|---|---|
| tollbar | `tollyard` | 1 m | 91, 24 |
| tollbooth | `tollyard` | 1.4 m | 110, 24 |
| assayscales | `assay` | 2.4 m | 155, 106 |
| marketstall | `assay` | 1.3 m | 138, 100 · 172, 100 |
| wellhead | `snuffed` | 1.2 m | 70, 118 |
| tallowvat | `dousing` | 1.6 m | 82, 160 · 110, 160 · 82, 181 · 110, 181 |
| gatehouse | `watchgate` | 1.5 m | 157, 160.5 · 179, 160.5 |
| hallpillar | `counting` | 1 m | 152, 199 · 184, 199 · 152, 223 · 184, 223 |

| Landmark | At | Room | Note |
|---|---|---|---|
| `tollgate` | 100, 8 | `tollyard` | the river gate and its toll-bar: the only way in, shut behind the party |
| `chandlersigns` | 100, 50 | `chandlers` | hanging shop signs and candle racks; amber lamps every 12 m |
| `assayscales` | 155, 106 | `assay` | a balance three storeys tall; shard-pans glow teal |
| `unlit` | 79, 109 | `snuffed` | every lamp is out; the only light is green shuttered Wickless lamps and the sky |
| `tallowworks` | 96, 170 | `dousing` | roofed rendering hall, four vats, the Wickless Queen holds court on the vat floor |
| `watchgate` | 168, 160 | `watchgate` | gatehouse arch with a portcullis; brass lamps in white glass |
| `giltstair` | 168, 178 | `giltstair` | 16 m stair between gilded lamp standards; roofs and the river fall away behind |
| `sealhoard` | 168, 224 | `counting` | the confiscated Seals racked behind the dais like a wall of coins |
| `burgraveslamp` | 168, 226 | `counting` | the Burgrave's Lamp: a beacon tower about 45 m tall on the Counting Hall. Its light on the low cloud is visible from Tollgate Yard; the tower itself from Assay Square onward |

## 7. Ambient placement

| Id | Kind | Room | Rule |
|---|---|---|---|
| `lamps.snuff` | modifier | `*` | street lamps are objects with two states in every room of the town. A Snuffer channel puts out every lamp within 10 m; an unlit lamp makes a 9 m Unlit pool in which Wickless take 20% less damage. Any hero standing 2 s at the post relights it (no button: proximity). The Snuffed Quarter starts with every lamp out; the Dousing Floor and the Counting Hall use the rule in their boss fights. |
| `checkpoint` | scenery | `chandlers` | the second and third packs stand at a Gilt Watch barricade (two cart barriers, non-solid dressing, a brazier): the faction checkpoint the brief asks for. |
| `citizens` | scenery | `tollyard,chandlers` | shuttered windows, faces behind them; no civilians on the street (a challenge instance, not a city sim). |
| `eaves.drop` | spawn-style | `assay,snuffed` | Wickless waves and boss adds arrive by dropping from marked eaves or climbing out of marked sewer grates: the portal positions. |
| `bell.curfew` | modifier | `watchgate` | on the parade, where no pack stands idle, a Link-Boy's finished call rings the curfew bell: the next wave arrives 6 s early (never in Solo). On the street his call alerts the nearest idle Watch pack instead, by the caller rule of the monster / worldview design. |
| `hoard.surge` | hazard | `counting` | boss-owned: the Seal racks are the phase-three mechanic of the Burgrave (see the boss brief). |

Lamp posts are placed by rule, then fixed: one every 12 m along a street on alternating sides, one at each corner of a
square or court, never within 6 m of a pack anchor or a portal, never on a door cell. Each large room ends up with 6
to 12, which is also the shipped light rule. Suggested counts: Chandlers' Row 10, Assay Square 8, the Snuffed Quarter
9 (all out), the Dousing Floor 6 (four lamps and two vat fires), Watchgate Parade 10, the Counting Hall 8.

## 8. Sightlines

A town is canyons, so far views are along street axes and across squares.

| From | Looking | Sees |
|---|---|---|
| Tollgate Yard | Up | The Burgrave's Lamp as a slow-turning patch of light on the low cloud to the north-north-east: the direction of the whole run |
| The corner of Chandlers' Row | East | The length of the east leg to the Watch barricade and its white lamps |
| The entry of Assay Square | North | Across the square and the parade to the gatehouse, and above it the Lamp's tower for the first time |
| The entry of the Snuffed Quarter | West | Darkness with three green points in it |
| The south balustrade of Watchgate Parade | South | Down into Assay Square, its lamps as the party left them |
| The Gilded Stair | Back | Roofs, the square, the river gate where the run began |

## 9. Procedural and hand-authored pieces

| Hand-authored in the blueprint | Seeded | Procedural in the view |
|---|---|---|
| Every street, square and court; doors; the two ramps; pack anchors, portals, lamp posts; the balance, vats, pillars, piers | Which back courts exist (1 or 2 of 2) and which store (1 of 2); each house's bays, storeys, jetty, gable direction, signs and shutters; stall and crate scatter; which windows are lit | A parametric house kit raised from the block outline; setts, flags, plaster, timber, brick, slate and brass materials; lamp glare, halos and wet reflections in three colours and two states; drizzle; the lit cloud base and the Lamp's beam; far roofs and towers as silhouettes |

## 10. Teach, develop, test

| Idea | Shown safely | Developed | Tested |
|---|---|---|---|
| Lamp colour is faction ground | Amber in the yard; white at the barricade | Green in the Snuffed Quarter | Phase two of the Burgrave, when the hall goes green-dark |
| A lamp that is out can be relit | The third lamp in the yard lights as the party walks by; the dark one shows its rim | One Snuffer, one lamp, open floor in Assay Square; then a whole quarter already dark | The Wickless Queen; the Burgrave's second phase |
| Stop the call | The Link-Boy in the second pack of the Row, with one idle pack in reach | Link-Boys in the Watch waves on the parade, where a finished call brings the next wave early | The last parade wave, which is guaranteed a Link-Boy (`lead`) beside its Gate-Bailiff: a Cordon between the party and the call |
| Break line of sight | Boltmen behind pavises on the Row (go round) | Tallymen's Arrears on the parade (hide behind a pier) | Arrears from the Burgrave, with only four pillars |

## 11. Room graph (for the soft-lock check)

```text
tollyard    -> chandlers   needs: nothing (no door)
chandlers   -> assay   needs: nothing (open; locks during the fight)
            <-> pocket backcourts @ 115, 43 (two-way, seeded, optional)
            <-> pocket backcourts @ 135, 49 (two-way, seeded, optional)
assay       -> snuffed   needs: room cleared
snuffed     -> dousing   needs: room cleared
            <-> pocket stores @ 55, 107 (two-way, seeded, optional)
            <-> pocket stores @ 73, 135 (two-way, seeded, optional)
dousing     -> watchgate   needs: room cleared
watchgate   -> giltstair   needs: room cleared
giltstair   -> counting   needs: room cleared + forces gate
counting    -> (run complete when the boss dies)
```

The river gate shuts behind the party in the fiction only: the start room has no exit but north. No one-way moves.

## 12. Pacing

| Room | Beat | Intensity | Expected clear |
|---|---|---|---|
| `tollyard` | teach | 0.1 | 0 s |
| `chandlers` | combat | 0.4 | 55 s |
| `assay` | combat | 0.7 | 60 s |
| `snuffed` | combat | 0.6 | 65 s |
| `dousing` | combat | 0.8 | 55 s |
| `watchgate` | combat | 0.85 | 85 s |
| `giltstair` | rest | 0.15 | 0 s |
| `counting` | climax | 1 | 175 s |

## 13. Notes for the implementer

1. This is the scene most like the reference it learns its look from, so its composition is deliberately different
   from that reference's square: no fountain, no clock tower, no axis from a gate to a tower; the long axis here is a
   street that turns, and the square's centrepiece is a weighing balance.
2. The Dousing Floor and the Counting Hall are the only roofed rooms in the three new scenes. They use the shipped
   `ceiling: 'hall'` path.
3. Unlit pools must never lower the brightness of a telegraph, a target ring or a hero. What goes dark is the paving
   and the walls.
4. "Dropping from the eaves" is an arrival animation at a portal. Nothing stands on a roof in the sim.
5. The Snuffed Quarter's three courts are one room. The openings between them are 16 to 18 m wide so that it stays
   one fight space and not three doorways.
