# DungeonRush

A playable, browser-based, third-person **timed dungeon-run action game**. Pick a class, take a **Seal** of a chosen
**Depth** into a dungeon instance, pull trash packs, hold locked wave arenas, beat a mini-boss and a three-phase final
boss before the clock runs out — then spend loot, shards and talent points and go deeper.

DungeonRush runs on **Three.js r180, TypeScript and esbuild**. Grey Wolf Contract supplies the main render pipeline, shoulder camera, procedural Web Audio engine and native scene builders. DungeonRush runs the class builds, combat rules and timed encounters. Seven spell projects supply the 56 native effects used by the combat renderer. [Grey Wolf source manifest](assets/greywolf/source-manifest.json) · [Spell bindings and verification](scripts/reference-fx/README.md)

## Run it

Use Node.js 22+ and a desktop browser with WebGPU and hardware acceleration enabled.

```sh
npm install
npm run dev          # esbuild watch + dev server → http://localhost:5173
```

DungeonRush and its asset editor require WebGPU, including model, motion and effect previews.
Legacy WebGL links still use WebGPU. WebGL 2 can stutter and drop frames, so only
standalone rendering diagnostics can request it.
If the browser cannot initialize it, the startup screen explains how to retry.
On the host computer run `npm run serve` and open the printed localhost link.
An HTTP request from that same machine to the LAN IPv4 game link redirects to loopback.
Profiles are stored separately for each browser origin.

For multiplayer on a private LAN, serve the game over HTTPS with a certificate
trusted by all players and valid for the address they open. Include the LAN IP
in the certificate's subject alternative names if players use the printed IP link.
Keep the PEM private key outside the served directory. For example, run
`npm run serve -- --cert ../certs/chain.pem --key ../certs/key.pem`.
Share the matching HTTPS `Network` link with other players. Rooms use secure WebSockets.
The server builds the matching client in memory
and listens on port 4173 by default. If it is busy, use the port printed in the terminal.
Set `PORT` to choose a specific port or use `npm run serve -- --host 127.0.0.1` for local access only.

For a static production build:

```sh
npm run build        # bundles into dist/
npm run serve -- --static   # serves dist/ on localhost:4173 and the LAN
```

`npm install` may print an "install scripts" notice for esbuild on recent npm versions; the build works without approving it.
Click **Enter the Dungeon**, then **Click to enter** on the intro card.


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
| Camera / aim | Move cursor to aim · left-drag to turn · wheel to zoom | Right stick |
| Basic attack chain | Left click when no skill is selected | Hold RT |
| Heavy ability | Right mouse | LT |
| Skills 1–4 (Classic layout) | Q / E / R / X | X / Y / RB / LB |
| Ultimate | F | Left-stick click |
| Spec utility (move, guard, ward or mend) | Left Shift | B |
| Jump over low ground attacks | Space | A |
| Lock / cycle / clear target | Tab | Right-stick click |
| Pause | Esc when no skill is selected | Start |

In Settings → Controls, choose Classic, Numbers (`1/2/3/4`, `5`, `Shift`), Hybrid (`1/2/3/Q`, `F`, `E`), or Custom. These keys activate the four skills, ultimate and spec utility. Space jumps in every preset. Time the jump so the low attack passes while you are airborne.

**Settings → Camera & Controls → Camera mode** defaults to **Auto**, which combines your current target and direction of travel. **Movement** faces your travel direction, **Target** follows the selected unit, and **Manual** leaves rotation to you. Automatic turns preserve pitch and zoom. Left-drag works in every mode. Camera drag sensitivity sets the rotation per 100 pixels, with a default of 20°.

Single-target abilities always pick a unit automatically. **Settings → Camera & Controls → Area targeting** defaults to **Auto**. Healing areas prioritize missing health and allies covered. Damage areas consider enemy coverage, active casts, bosses and the current target.

In **Manual**, press an area skill to preview its footprint, move the cursor and left-click to confirm. Right-click or Esc cancels. Left-drag turns the camera and keeps the preview open. On gamepad, hold the area skill to preview and release to confirm. Tab hard-locks a target for regular attacks. Gamepad support has been exercised with simulated inputs.

## How a run works

- **Seal & Depth.** A run is a dungeon at a Seal Depth. Each depth multiplies enemy health and damage; **affixes**
  (run modifiers) join at depth 3, 6 and 10. You may start any depth up to your current Seal Depth.
- **The clock.** The sortie card shows the selected dungeon's time limit. The clock starts when the party leaves the first room or enters combat.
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

### Classes and specializations

Choose a specialization in the hub. It determines your seat, basic chain, heavy attack, ultimate and utility. Equip four different skills from your class. At least two must come from the active specialization. Each companion uses its recommended four. The party holds one tank, one healer and three damage dealers.

| Class | Specializations in hub order |
|---|---|
| Holdfast | Bulwark (tank), Breaker (damage), Warcaller (tank) |
| Paladin | Bastion (tank), Gavel (damage), Sanctum (healer) |
| Vesperblade | Gloamedge, Stormtread, Knifecaster (damage) |
| Rogue | Cutthroat, Venomcraft, Smokehand (damage) |
| Mage | Starscribe, Emberquill, Hoarfrost (damage) |
| Lumenweaver | Dawnmender (healer), Sunlancer (damage), Prismward (healer) |
| Priest | Vigilkeeper (healer), Votary (healer), Dirgecaller (damage) |
| Ashbinder | Fiendleash, Slowburn, Kilnburst (damage) |
| Snarewright | Gripline, Farshot, Wayfarer (damage) |
| Galecarver | Thunderhead (damage), Rainpost (healer), Groundwire (damage) |
| Hollowmask | Stonehide Mask (tank), Rainmother Mask (healer), Thornfang Mask (damage) |
| Hawkreeve | Skyleash, Longcast, Talonstep (damage) |

**Action bar:** The chips below each skill show its combat jobs. AoE means area damage; DR means damage reduction. The basic slot shows the next chain step.

**Reading damage:** Weapon Hit and the class attribute determine Power. Percentage lines marked `[+]` add together. Lines marked `[×]` multiply. A critical hit deals ×1.5, and a Bared target takes ×1.2. Stagger exposes a target for another 1.5 seconds after the stun ends. Status damage over time snapshots the attacker when applied and never rolls a critical hit.

**Combat meters:** Damage counts health removed plus damage absorbed by shields. Shields absorb damage before armor and other damage reduction. Each shield giver receives credit for the amount their shield absorbed. Overkill gives no credit.

**Skill combos:** *primer* abilities leave a mark on enemies (Cracked, Marked, Shocked, Ignited, Chilled); *detonator*
abilities consume any primer — yours or an ally's — for bonus damage and resource. The HUD calls out each combo.

### Solo, party and dynamic difficulty

- **Party** — you plus four AI companions who fill the remaining seats (they tank, heal, interrupt, combo, dodge telegraphs
  and keep pace with your level and gear). In the hub you choose which class each companion plays; any of the twelve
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

The Sortie screen and the LAN lobby offer 19 timed dungeons. Choose a depth and specialization before entering. Each briefing describes the first objective and the final boss's signature attack.

| Source | Selectable dungeons |
|---|---|
| Grey Wolf Contract | Training Courtyard, Wasteland Outpost and Sunken Bell Mine |
| Grey Wolf Contract, Lampbearer theme | Huangquan Ferry and Hall of Yanluo |
| Standalone worlds | Stonehenge Solstice, LanternTown, The Golden Line and Unsung Vale |
| Combat stages | Moonlit Night Watch, Runic Casting Court, Elemental Bending Yard and Candlelit Ritual Circle |

In Wasteland Outpost, disable the signal fire under guard and defeat the patrol. Choose a side elite or its escort to finish enemy forces, then face the Ashwatch Commander at the south gate. The mine instead requires two pump controls in order, and LanternTown rewards defending the fountain lamp during combat. A full objective grants a charge for field aid or a three-second stagger against the boss. Golden Line uses WebGPU for its moving train and scenery.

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
| Light | `lightrig.ts`, `lampfx.ts`, `citadel.ts` | a cold moon key with soft shadows over a darker fill, warm baked lantern pools with a wash at the wall feet, the source sky probe for stone and armour sheen, wet paving, lantern glare, mist cones under lamp posts and moon shafts through arches |
| Vegetation | `vegplan.ts`, `vegetation.ts` | a deterministic planting plan (lawn in the cloister garth, verges at wall feet, tufts in paving joints, ferns, flower drifts, ivy, leaf-card tree crowns, conifer silhouettes beyond the walls) drawn instanced with gust-and-flutter wind |
| Post | `post.ts` | Scene-specific ACES / AgX, HDR bloom, one grade pass (contrast, saturation, hue-preserving split tone, vignette, grain, dither), light shafts from the visible moon |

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
| Third-person camera and controls | ✅ orbit camera with wall collision, free cursor, drag to turn, automatic targeting, target lock |
| Instances / dungeons | ✅ three seeded dungeons, eight spaces each; one is an open-air, multi-level instance |
| Timed death challenge | ✅ Seal timer, death penalties, death limit, wipes and checkpoints |
| Co-op and/or dynamic difficulty, plus complete solo | ✅ AI-companion party, true Solo mode, adaptive director · optional five-seat co-op with the local LAN server |
| Role assignment: tank / damage / healer | ✅ twelve classes over five seats; companions fill the other four seats with the classes you pick |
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
- `npm run playtest` starts a run by clicking the real UI, moves with real key presses, checks free-cursor aiming and pause,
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
  them. Sic and Feed the Leash command the fiends; the Leash strip shows their prey and remaining binding time.
- The four added classes are balanced against the bot only. As the bot plays them, a party with a new class clears within
  15% of the founding class of the same seat; solo, the Mage and the Priest run 10–19% slower on the older dungeons.
  The solo Priest bot rarely needs its cast-time heal. Bot runs at Seal depth 3–4 are measured with a profile progressed
  to that depth; an ungeared level-1 profile at those depths wipes repeatedly on the final bosses for most solo damage
  dealers (founding and new), and the solo Mage is the weakest of them on Emberfall.
- Items are wearable by seat, so a class perk can end up on the other class of that seat, where it is inert (the gear
  screen marks it).
- The desktop controls support keyboard, mouse and gamepad. Gamepad bindings have been tested with simulated input.

## Method references and licences

The three roads and the sealed dungeons use scenery adapted from `StarKnightt/golden-line`,
`MeltTheManual/stonehenge-solstice`, `zalo/LanternTown`, and `Leonxlnx/unsung-vale`. The playable renderer uses
local meshes, source-authored shaders and offline bakes; it never contacts the upstream demos. See `NOTICE` §4
and `LICENSES` for exact sources, revisions and rights. The independent source dungeons load the shipped geometry, textures and original scene code for their selected map.

For the original implementation of Moonwake Citadel, the four added classes and the three ranged damage classes, only those repositories' READMEs, design notes and source comment headers were read, for
methods: building architecture from a small parametric kit at three scales of detail, far silhouettes and fog that keep
distant wings readable, cool key light with warm lamp pools, a fixed-angle screenshot loop for art direction, and staging
an ability as arm → wind-up → release → travel → impact → decay with a ground indicator that shows the space it will take.
The instance's spatial language (wings, courtyards, overlooks, staged boss rooms) follows how instanced dungeons and raids
are laid out in the genre in general; no map, room, name or encounter of any game was reproduced.

The combat renderer instantiates the original spell programs and models in response to authoritative cast events. Grey Wolf's sound engine handles listener position, sound effects and music. `NOTICE` records the origins of these assets and of the earlier earshot samples included in the package.

The project was built with the project-local agent skills under `.claude/skills/` —
`gamedev-skills/awesome-gamedev-agent-skills` and `nexu-io/opengame` (both Apache-2.0). See `NOTICE` and `LICENSES/`.
three.js is MIT.

### Local network co-op

In `npm run serve`, open **LAN co-op** in the Party panel or use the printed lobby link. Choose a player name and
create a **public** or **private** room. Each room has its own six-character code, five seats and independent run.
Public rooms appear in the lobby while players are online. Anyone on the same server can select a public room
or enter a code. Private rooms are unlisted, so share the code at the top of the room with friends.
Use a separate browser profile per player. Disconnect to return to the lobby. Empty rooms expire after 30 seconds
once reconnect reservations have cleared. Stopping the server closes all rooms.

Run `npm run server` to host a single five-seat Party, or `npm run package:lan` to build its portable Node 24+ zip. See [the host and player guide](packaging/README-LAN.txt) for seats, reconnects, progression, and firewall setup. Ordinary static builds and Pages keep solo and offline Party available.

The Burgrave’s Toll adds three roads to the Play screen after Moonwake Citadel. Ashwind Steppe (recommended Depth 1) crosses herd country under a storm. Tallowgate (Depth 3) follows the shard trade through lamp-lit streets to the Burgrave’s hall. The Shriven Crags (Depth 6) climb from the pilgrim shrine to the Scale Gate. Recommendations are labels. Each road supports Solo, offline Party and the five-seat LAN host at every unlocked Seal Depth.

Watch the wind and leave the marked herd lane on the Steppe. Stand by a dark lamp to relight it in Tallowgate. On the Crags, draw the Wayworn onto silver ground and bring a warded opponent across the chalk-and-ink seam. Weather, terrain, architecture and the three music arrangements are generated locally. With language set to Automatic, a Simplified Chinese browser opens the game in Simplified Chinese. Traditional Chinese browsers use English. An explicit choice in Settings takes priority. Simplified Chinese remains a preview.

The **Sortie** tab shows the selected specialization portrait and the dungeon list. Open **Class Skills** for the active ultimate, or **Folio → Places** for encountered creature portraits. **Settings → Field Folio** can reveal all entries. See `assets/astra-runtime/README.md` for the source archive, web editions and packaging details.

## 技能蒙太奇与资产编辑器

运行 `npm run dev`，在终端所示地址打开 `/skill-timeline.html`。左侧资产树可按类型、名称或 ID 筛选，双击资产打开标签页。`Ctrl+Space` 打开内容抽屉。模块栏依次为对象、蒙太奇、触发器、特效、连招图、导入管理器和对象管理器（F5 至 F11）。对象管理器显示引用与被引用的资产。修改共享资产会影响所有引用；只改一次施放时，请编辑通知实例。

### 编辑与试放

1. 从「新建」选择空白蒙太奇、复制已有技能或选择示例。资产细节包含消耗、冷却、目标等默认值。双击字段或按 Enter 编辑，`Ctrl+D` 切换原始键名，右键可将覆盖值重置为默认值。
2. 时间尺按每秒 60 帧显示，JSON 以秒保存。拖动片段边界会连带后续内容，按住 Alt 可只改边界。在片段面板先选起点再选后继，循环必须设置次数。可试放指定链或全部片段。
3. 将动作拖到全身、上身或叠加槽，调整裁剪和混合。通知轨道的菱形是瞬时事件，横条是有开始、持续和结束的状态。`Commit` 是释放点，`Effects` 执行有序效果，`HitWindow` 检查接触，`Pulse` 按间隔结算。事件响应轨可把特效绑定到指定的命中、脉冲或弹体。时序行只读。
4. F7 打开触发器，`Ctrl+B` 管理变量。按事件、条件、动作编辑，点击带下划线的参数选取值、变量或函数，拖动行改变顺序。通知类可以定义参数和开始、每帧、结束动作。连招图的转移条件使用相同表达式，可指定目标片段。每次执行限 256 步、8 层嵌套、每组 64 个单位；每次施放最多 32 个触发器、32 个变量、16 个命名计时器。默认计时器随施放结束而取消。
5. `Ctrl+F9` 试放，逐帧拖动查看事件日志。示例 A「三连击」对比命中与落空，第二次命中才进入终结段。示例 B「蓄力重击」选择第 30 帧松开，再与持续按住比较。示例 C「加速引导」在中途加快脉冲，第三次脉冲前被打断退还一半冷却。

### 资产与兼容性

在「单位」或「特效」页点击「载入守灵者示例」，可试用独立职业、毒灵、陨石雨、毒池、打断位移和组合粒子。切换回技能页可逐帧检查预警、命中和取消。永久召唤持续到本局结束、单位死亡或被遣散。

`src/data/skill-axes` 中每个技能都是 `version: 2` 的原生蒙太奇。旧技能轴和对象包在载入时升级，编辑器只写出 v2 技能，项目和对象的外层版本不变。基础资产是父级；项目只记录覆盖项。导出依赖包可一起携带相关对象、通知类和战斗事件。`node --import tsx scripts/migrate-skill-axes.ts` 校验原生目录、升级遗留文件并维护索引，不替换已有 v2 技能，不把项目覆盖写回基础数据。

验证：`node --import tsx --test tests/sim/montage-*.test.ts tests/data/montage-*.test.ts`。运行开发服务后，设置 `DR_EDITOR_URL` 为其本机 `http://127.0.0.1:端口/` 地址，再执行 `node scripts/check-montage-authoring.mjs`。该检查使用临时项目，不会改动工作项目。

## 网页整套配置与服务器

「保存」只提交当前资产，其他标签的草稿仍会标为已修改。「全部保存」一起提交所有资产；新建互相引用的资产时请使用此项。服务器检查版本、字段和引用，再原子替换 `src/objects/server-project.json`。开发版刷新并开始新一局即可读取。生产版通过 `npm run build` 将配置打入构建。

「服务器」面板可填写另一台运行此项目的服务器地址和访问密钥，再点「连接并加载」。若两人编辑了同一版本，后保存者会看到冲突提示，草稿仍可导出。使用「导出整套草稿」备份，通过页头「导入 JSON」恢复后可继续编辑并保存。

本机通过 `localhost` 可直接保存。要让其他电脑保存，在服务端 PowerShell 设置 `$env:DR_EDITOR_TOKEN = '替换为团队自定的密钥'` 后运行 `npm run dev`，其他电脑打开终端的 Network 地址，在「服务器」里输入相同密钥。若编辑器网页与配置服务使用不同来源，在服务端用 `DR_EDITOR_ORIGINS` 指定可连接的网页来源，多个来源以逗号分隔，例如 `http://localhost:5173,http://tools.example:5173`。

## 连招与技能逐帧回看

在「连招图」中按专精、敌人、技能名或 ID 搜索。编辑启动条件、步骤和续招时限后，点击「应用到技能草稿」，再保存。以该招起手的连招保存在蒙太奇的 `defaults.flows` 中。战斗中玩家手动接招，当前可接的技能槽有青色底边。AI 在原有可用技能和阶段牌组内优先选择后续招式。

闪电链逐跳选敌，折射从同一个受击点分束，治疗链选择附近受伤友军。治疗波和光波按波前实际到达时间结算。高压预警区域会降低装饰层增益，精简特效设置收起次要余辉。

执行 `node scripts/review-skill-effects.mjs` 会在 `playtest-out/skill-review` 生成实际施放的四帧图、事件时间和可搜索的 `index.html`。命令后可传技能 ID，只回看指定技能。设置 `DR_REVIEW_OUT` 可保留不同轮次。地面预警对照通过 `node scripts/record-skill-samples.mjs --warning` 运行。
