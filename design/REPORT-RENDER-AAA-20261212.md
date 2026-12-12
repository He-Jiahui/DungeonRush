# DungeonRush rendering result, 2026-12-12

## Third pass: light on stone and cloth

On desktop WebGPU High, the purple and blue tabards keep their dyes under the brazier light. The warm wall spill and cool shade remain, without the blue-grey veil over the darkest parts of the room. The grout is distinct again. Seven more stages now use actual surface and motion data for indirect lighting. Unsung Vale keeps its water and atmosphere and gets the same painted-character response. This is a measured correction, not a claim of AAA completion or visual approval.

**Start here:** `.cache/render-audit/dye4/pair-dg.emberfall.png` is the owner's washed-out right frame on the **left** and the correction on the **right**. See also `dye4/pair-dg.steppe.png`, `dye4/pair-combat.png`, `dye4/pair-cast.png`, `dye4/pair-hero-tank.png`. `lit-stages/pair-dg.emberfall.png` instead starts from the owner's **original left** frame. The eight `lit-stages/pair-scene.*.png` strips compare against the previous standalone paths. All are unamplified. Paths here are under `.cache/render-audit/` in the rendering worktree unless otherwise stated. The image tool did not accept RGB; I decoded the PNGs, inspected spatial brightness maps, sampled actual pixel colors and read the GPU textures. That does not substitute for a person's review of color or motion.

### 91eba333: cause and correction

I isolated terms at `0ca87807` before tuning. Removing only mist moved Emberfall's 2nd/5th percentile brightness from 16/20 to 3/5; disabling exposure scaling alone still gave 13/16. Removing field diffuse raised local stone contrast from 0.99 to 1.82. Even with indirect lighting and film bypassed, purple/blue saturation was only 26.6/21.16%; bypassing the detailed actor material too restored 42.23/45.90%. The later split-tone pass also shifted the dye hue. These are separate problems, not just a high exposure. See `third-base/`, `isolate/{mist-,exposure-,field-,nog+nof-,raw+nog-}dg.emberfall.png` and `dye1/`.

- `actor-material.js`: the wide white sheen and environment stripe returned white light on cloth regardless of the dye. Modulate those by the fabric color, attenuate light through pigment, and restrict the glaze to metal. Keep the hair and skin lobes distinct. `nearShadows.js`: the downward spot now takes 28%, not 55%, of the point light's power and uses a broader cone so the side light survives. No new lamp.
- `contactLighting.ts`, `radianceField.ts`: remove the constant unoccluded scattering floor and attenuate the extra air in deep shadow. Multiply bounded diffuse return by the **linear** receiver color instead of lifting weak channels with a square root. Limit broad grazing sheen on rough surfaces. This is still a reflectance estimate from lit beauty, not a stored base-color target or a visibility solution for every light.
- `surfaceFrame.js`, `film.ts`: tag painted actors with the sign of roughness, without another attachment. Do not re-tint their already lit color with the environmental split tone. Recover native-frequency detail in the temporal resolve. No new global grade, black offset, asset, dependency, gameplay hook or sim change.

### Fixed-pose evidence

Headless Chrome, Apple WebGPU Metal-3, 1280x720 High display **and** render scale 1. Seed 7, visual RNG 251, spawn yaw, .4 pitch, distance 8.5. The battle has five party releases and eight enemies; `combat` adds a hostile circle, `cast` does not. Color is HSV hue in degrees / saturation in percent of the mean RGB in **fixed** torso or face rectangles, never the most saturated pixels in the candidate. Black = P02/P05 of display RGB8 Rec.709-weighted luma Y, spread = P98 minus P02. Local = mean of 100 times `abs(Y1-Y2)/max(1,Y1+Y2)` for horizontal and vertical neighbor pairs on the ground. Edge = mean unnormalized absolute difference. Not linear scene radiometry.

| Pose and frame | Purple H/S | Blue H/S | Black | Spread | Ground local / edge |
|---|---:|---:|---:|---:|---:|
| Emberfall original |300.93/44.44|215.42/48.20|3/4|194|2.30/6.05|
| washed |353.31/20.44|17.01/9.18|16/20|210|0.98/3.44|
| corrected |300.48/49.44|216.15/53.61|1/2|205|2.36/6.21|
| Steppe original |278.95/52.98|215.14/57.82|18/30|183|8.69/14.36|
| washed |288.81/37.14|218.72/51.77|27/36|187|6.73/12.27|
| corrected |279.29/57.94|216.31/66.88|13/24|191|9.87/14.60|
| Combat original |294.54/43.96|215.11/52.69|3/4|192|2.27/5.76|
| washed |277.56/29.05|214.17/44.35|3/4|187|2.32/5.64|
| corrected |281.29/46.19|216.09/58.04|3/4|192|2.27/5.77|

Table: `final720 -> native-finish -> dye4`. The washed Emberfall actually had **more** percentile spread than the original because its highlights were so bright. Spread alone would have missed this. Mean Y 94.89 -> 120.50 -> 97.23; floor RGB 168/160/144 -> 218/196/161 -> 172/166/150, warm wall 187/151/113 -> 224/204/168 -> 197/168/128, shaded wall 30/25/24 -> 24/34/47 -> 14/19/27. Very dark pixels (Y < 5) increased from 56,465 to 79,462 versus original; watch for lost shadow detail on darker displays. In Steppe, relative and absolute ground detail recovered, though the frame is darker than original (mean 106.02 -> 99.57).

The historical combat purple hue differs by 13.25 degrees, **outside** the 10-degree check. The release pose changed across revisions; the arm now crosses part of the tabard. The same-build High control (`dye-direct`, optional materials/lighting off) gives 286.37/39.69 and 214.75/48.37 for these boxes. On that matched pose neither dye loses saturation or shifts over 10 degrees. The face-on tank skin sample goes from 22.33/41.28 direct, 24.25/51.64 washed, to 19.88/56.55 corrected. `cast` direct -> corrected: purple 286.30/39.62 -> 284.96/45.51, blue 214.74/48.37 -> 215.85/56.51, black 3/4 -> 2/2, spread 195 -> 206, local 2.26 -> 2.38. Disabling only the plumes (`dye4-no-plumes`) changed 6,004 pixels by at least 15 levels in `cast`, none in `combat`; the two cast saturation changes with plumes on were -0.02 and -0.14 percentage points, still above direct. The warning bypass is intentional. These comparisons exercise film, ground relief and release lighting together, not every class or camera angle.

Repeat from the repo root (change output directories for each experiment):

```sh
node scripts/shots-lighting.mjs .cache/render-audit/control --direct
node scripts/shots-lighting.mjs .cache/render-audit/result
CHECK_LIGHTING=1 node scripts/measure-lighting.mjs .cache/render-audit/control .cache/render-audit/result
node scripts/shots-lighting.mjs .cache/render-audit/stages --buffers scene.bending-yard scene.golden-line scene.lanterntown scene.night-watch scene.ritual-circle scene.rune-court scene.stonehenge-solstice
node scripts/shots-lighting.mjs .cache/render-audit/stages scene.unsung-vale
```

`--film`, `--contacts` and `--plumes` omit individual draws in the isolated browser. Supply pose names to both tools for subsets. The check rejects higher P02 or P05, smaller spread, lower local contrast, lower sampled saturation or hue drift above 10 degrees. Use matching poses; asset, camera and montage changes require checking the fixed rectangles again. No in-game diagnostic switch.

### 04a4b9cf: stage coverage

The seven previous approximations now join the eleven shared worlds on desktop High: 18 of 19. `surfaceFrame.js` binds the stage's actual perspective world target, not the reflection or depth cameras, only for the duration of the synchronous stage draw. The stage and party opaque submissions write the same normal/roughness, emission/metalness and motion textures. Transparency continues on beauty alone. `frame.ts` restores the original targets on a tier change. `radianceField.ts` translates live stage lamps by the two camera origins, preserving moving origins and party-space sources. Directional sky fill is conditional on the receiver, cavity, orientation and stage hemisphere strength. This avoids both flattening daylight and extinguishing the dim courtyards. `contactLighting.ts` reads the resolved material textures alongside the correct single- or multisample depth. Native stage AA, shadows and final output stay in charge; no second host film or host plume pass there.

Lantern Town keeps wetness and street reflections within the 32-byte attachment budget: RG16F velocity and two exact 11-bit integers in RG16F carrying square-root RGB565 emission (0-8) and 6-bit metalness. Its baked wet surfaces use the authored wet mask as a roughness proxy. No attempt to unbake emission from unlit color. Custom fragments with no PBR channels retain a zero normal marker and use depth-derived shading. Ritual Circle in particular has little PBR coverage. These are real shared buffers, **not** newly authored full materials on all geometry.

`stage3-before -> lit-stages` at 1280x720. Each arrow is previous -> current. World/actor counts are valid near-unit normal pixels distinguished by the roughness tag, not draw counts or a claim of complete coverage.

| Stage | Purple S | Blue S | Black | Spread | Local | World / actor |
|---|---:|---:|---:|---:|---:|---:|
| Bending Yard |47.86 -> 52.58|53.40 -> 55.62|0/0 -> 0/0|117 -> 123|6.70 -> 7.14|726895 / 32462|
| Golden Line |49.17 -> 52.75|77.72 -> 85.89|9/14 -> 6/9|213 -> 216|18.80 -> 20.99|770684 / 29657|
| Lantern Town |74.77 -> 79.26|78.20 -> 80.08|10/15 -> 8/12|131 -> 131|2.27 -> 2.74|852102 / 69489|
| Night Watch |50.50 -> 55.30|74.59 -> 83.48|16/17 -> 15/17|97 -> 97|3.12 -> 3.58|721683 / 33405|
| Ritual Circle |50.49 -> 55.45|69.91 -> 72.60|0/0 -> 0/0|109 -> 116|17.33 -> 18.62|78786 / 28217|
| Rune Court |66.21 -> 69.73|90.31 -> 95.58|0/0 -> 0/0|84 -> 87|8.41 -> 9.46|726179 / 33239|
| Stonehenge Solstice |54.16 -> 61.05|35.09 -> 46.69|37/43 -> 32/37|116 -> 120|3.91 -> 4.02|461443 / 32494|
| Unsung Vale |88.48 -> 92.63|98.10 -> 99.09|9/18 -> 8/17|180 -> 181|4.84 -> 4.84|separate |

All 13 comparisons passed (`.cache/coverage-{host-metrics,metrics}.jsonl`). The seven stage readbacks contained no nonfinite components, and nonzero emission/metal and panning velocity components. Golden Line and Night Watch also had considerable velocity on a nominal hold; that measurement includes the stage's own animation and jitter, not proof of accurate per-object motion. `stage3-switch/` and `stage3-up/` exercised resize, tier changes, reduced flash, essential effects and disabling post. No phone hardware test. Corrected `.js` worker MIME type in the local art server so Vale loads in the same harness.

Vale stays separate: its 269 visible source groups in the inspected pose use custom unlit fragments, its water needs an opaque color/depth snapshot, and its AO, volumetrics, fog and temporal reconstruction share the source camera. A second layer would double-count occlusion and give the wrong water depth. Its change is confined to character shading (2,221 pixels changed by at least 15 in the opening pose, already in warning mode). No shared dynamic field on Vale; the background is intentionally nearly unchanged. Its samples pass the same color and contrast checks but are not material-mask verified.

### Sustained performance

`node scripts/sustain-view.mjs <dungeonId> 60 adaptive [play|pan]`, High, 2560x1440 viewport, 60 Hz ceiling, twelve warmups, then actual wall time through the final GPU queue drain. Autoplay includes simulation and releases. `pan` freezes the sim and sweeps yaw with the field active on **every** frame. This is headless browser throughput, not hardware presentation or the full UI. Some builds/tests were running on the shared machine. No GPU validation errors or plume/warning overlap in the reported runs.

| Capture log under `.cache/` | Frames / elapsed seconds | fps | Frames at 100/90/80/70% | p95 interval ms | CPU p50/p95 ms | Warnings / field draws |
|---|---:|---:|---:|---:|---:|---:|
| dye-play (Emberfall) |3526 / 60.012|58.76|2455/1071/0/0|18.4|7.3/15.5|2723 / 402|
| dye-steppe |3553 / 60.015|59.20|2141/823/589/0|18.3|6.0/10.0|921 / 2458|
| coverage-rune-court |3592 / 60.022|59.84|3592/0/0/0|17.5|3.0/5.0|3088 / 165|
| coverage-golden-line |3314 / 60.082|55.16|63/72/403/2776|23.2|8.9/13.6|1447 / 1177|
| coverage-town (Lantern Town) |3544 / 60.021|59.05|2240/1304/0/0|17.5|3.8/7.6|2326 / 959|
| coverage-unsung-vale |2760 / 60.023|45.98|80/83/78/2519|33.5|4.2/7.7|752 / 0|
| coverage-rune-pan |3601 / 60.019|59.998|3601/0/0/0|17.5|2.0/2.7|0 / 3601|
| coverage-ember-pan |3536 / 60.026|58.91|1174/715/1647/0|20.2|14.0/19.9|0 / 3536|

The first two rows measure the dye fix; the other rows include stage coverage. The scale is the world size for shared host scenes and converted stages. Vale reports its backing canvas, with its own 0.8 scene scale before temporal reconstruction; 478 of its 70% frames ran under the 30 fps fallback. The first Town attempt loaded a mixed bundle during the local rebase (`coverage-lanterntown.log`, missing `drawStage`); the table uses the clean rerun. Seven and 49 compute/ribbon pairs in Emberfall and Steppe autoplay respectively. Warning/attention suppression means most autoplay frames are **not** worst-case lighting costs. These figures do not meet sustained native 1440p60 across the game. Further work should profile Golden Line's multisample rendering and Vale's own atmosphere, water and shadows before sacrificing more resolution. No quality floor, phone or gameplay timing change to improve a benchmark.

### Individual effects

The acceptance comparisons above use original or matched direct frames, **not** a requirement that saturation rise with every shader individually. I also ran the same measurement on intermediate images:

- `shadow -> film-final` had raised black from 3/6 to 17/20 in Emberfall and 19/31 to 26/36 on Steppe. After the correction, `without-film -> lit-stages` keeps Emberfall at 1/2, expands spread 190 -> 205 and raises local contrast 2.17 -> 2.36. Purple/blue saturation falls slightly from 50.27/55.10 to 49.44/53.61, still above original. Steppe black 13/25 -> 13/23, spread 188 -> 191, local 9.50 -> 9.89, saturation 56.66/64.71 -> 58.02/66.97. In `cast`, film raises P02 by one and reduces blue saturation by 2.59 points. The washed portrait and cast had spreads 224 and 208 versus corrected 223 and 206; both exceed direct. No global saturation or contrast boost to force monotonic changes.
- `without-field -> lit-stages` isolates the extra light, contact shadows and mist together. The brazier wall goes from RGB 192/162/122 to 197/168/128 while shaded architecture goes from 22/29/39 to 14/19/27. Floor detail 2.46 -> 2.36, spread 206 -> 205. On Steppe, blue saturation 70.27 -> 66.97 and purple 60.06 -> 58.02; both colors darken, not bleach (blue RGB 37/73/123 -> 35/63/106). These isolated deltas do not pass every strict switch-by-switch comparison. Relative to the actual baseline, both tabards are more saturated and the floor more detailed.
- Terrain `hill-before -> earth -> lit-stages`: Steppe local contrast 8.16 -> 7.92 -> 9.89. Crags fixed foreground local 2.83 -> 2.83 -> 4.04, black 43/66 -> 43/64 -> 35/56 and spread 159 -> 159 -> 160. Crags absolute edge 6.31 -> 7.22 before to final; no calibrated dye boxes there. `lit-stages/pair-dg.crags.png`. The current ground comparison includes material, lighting and post, not an attribution to more subdivision. I retained the terrain geometry and spell simulation; the measured wash was downstream. No evidence here that every effect or a moving camera passes every color check.

### Timing and validation

Frozen High 1280x720 median **CPU / outer GPU timestamp span / queue-drained wall ms**. Five before samples for host worlds, three before for stages, seven after. `third-base` or `stage3-before` vs `coverage-timing` (ignored `.cache/render-bench.mjs`, `SCALE=1 N=7`). Shared machine, builds, browser activity, different sampling windows and intervening montage work; differences are not isolated GPU costs. In particular the final host timings were taken under load. The existing duplicate Three warning, Ritual's FBX weight warning and Vale UV warnings recur; no new validation errors.

| Pose | Before | After |
|---|---:|---:|
| Emberfall |10.10/14.29/18.00|12.00/16.78/20.40|
| Steppe |6.60/6.62/13.70|9.30/13.50/17.00|
| Combat |13.40/16.06/20.00|16.00/18.48/22.10|
| Cast |12.90/16.06/19.30|19.00/21.63/26.80|
| Bending Yard |2.90/5.11/6.80|2.20/5.51/6.80|
| Golden Line |11.70/24.05/26.20|8.00/17.63/19.30|
| Lantern Town |5.00/7.08/10.20|4.80/9.50/13.80|
| Night Watch |2.30/6.49/8.30|1.80/6.82/8.20|
| Ritual Circle |4.10/6.62/8.10|2.30/5.64/6.60|
| Rune Court |2.90/5.31/6.90|2.20/5.77/7.00|
| Solstice |1.90/10.49/12.10|1.60/7.34/8.50|
| Vale |7.80/17.69/19.50|5.00/16.32/17.90|

- **Fallback:** on the same host with the old `787ea284` frame and view entry vs current (`coverage-{low,mobile}-{before,after}`), Emberfall and Steppe PNG hashes matched on Low and emulated Android High. No contacts active, no GPU errors. Mean maximum-channel differences on the animated stages were 0.01 levels in Rune Court Low, 0.02 on emulated mobile and 0.12 in Lantern Town Low; not bit-identical. These are image checks, not phone performance or a fresh WebGL test.
- **Warnings:** `node scripts/measure-clarity.mjs .cache/render-audit/coverage-rims high --webgpu` passed **710/710** current samples, no browser errors, lowest ratio 7.54:1. Same 710/710 on pre-renderer main `787ea284` (`third-control-rims`) and after the first fix (`dye-rims`). Reliquary now excludes 16 depth-mask pairs instead of one, with 42 peer overlaps unchanged. `decals.ts` on intervening main clips projected receivers at solid/void cells. To compare the same 725 positions, `.cache/clarity-compat.mjs` substitutes **only** `05c2aba9:src/view/decals.ts` into the harness bundle: **725/725** on both fixes (`dye-compat`, `coverage-compat`). This is not a 725-sample claim for today's geometry. No production geometry, test threshold or mask edits for this test.
- **Tests:** offline install up to date. `npm run check` remains red. Baseline `0ca87807` and the dye change 1986/2115 each; before/after stage work 1989/2118 and 1991/2120; rebased combined `04a4b9cf` 1997/2126. **Same 129 failing location/name pairs** before and after each slice, elapsed times removed. Versus the initial 1863/1998 baseline there are no added failure locations; 19 different failing case names already existed before this pass. No unrelated fixes. See `.cache/{third-base-check,dye-check,stage3-base-check,stage3-check,third-combined-check}.log`. Typecheck passed, and normal builds ran separately because `check` stops at the tests. Focused checks 67/67 then 69/69 on both branch and main (`.cache/{dye,coverage}-{focus,main}.log`).
- **Pages:** the build at `91eba333` verified 566,188,888 bytes; adding stage coverage before the next rebase verified 566,191,514 (+544 base, +2,082 HD). The rebased `04a4b9cf` Pages build, all ten loopback smoke launches and verification passed: 982 files, **566,199,290 bytes**, base **7,876,117 / 8,000,000**, HD 93,211,047, standalone scenes 462,810,218, `game.js.gz` 5,081,529. Relative to second-pass `05c2aba9`: +24,035 total, +21,817 base, +2,218 HD, +21,817 gzip; includes concurrent montage changes. The full deployment is not the initial download. `.cache/third-combined-{build,pages,verify}.log`.
- **Local integration:** no `MERGE_HEAD` at the integration checks. Rebased over local main and fast-forwarded the clean main checkout for **91eba333** and **04a4b9cf**. Both are on local main, neither is branch-only. This report is a separate documentation commit. No changes to another checkout's in-progress merge, no remote action, new third-party source, Unreal source or asset imports. Design ideas here are receiver-modulated diffuse light, material-specific reflection, bounded in-scattering, separate opaque and transparent targets, and temporal reprojection. No edit to simulation, combat data, networking or the other run's timeline files.

The earlier limitations below remain unless explicitly superseded here: coarse world-light retention rather than offscreen geometry, incomplete channels for custom materials, limited shadow and cinematic effects, partial terrain and texture coverage, no universal Basis transcoding, no guarantee of hitch-free skills, and a procedural animation system rather than a new authored clip library. High-tier tuning and these samples do not establish physical-phone performance or human visual acceptance.

## Second pass (historical)

On desktop WebGPU High, enemy warnings now stand out against bright ground with a dark backing outside the hit line. Party members lean into turns, brake, and carry their pose through interruptions. Skill releases throw lit trails from the caster. Eleven dungeons get warm light spilling onto nearby surfaces, reflected highlights, closer shadows, illuminated mist and separate interior/outdoor grades. Seven standalone stages get a lighter version of the indirect lighting. Steppe and Crags have more near-ground relief. Painted armor, hair and cloth respond differently to light. **Not certified AAA rendering or sustained 60 fps.** This is local work only.

Start with `native-finish/pair-dg.emberfall.png`, `native-finish/pair-dg.steppe.png`, `native-rims/pair-emberfall-high.png`, `court/pair-scene.rune-court.png`, `stride/pair-cancel.png` and `stone/pair-hero-tank.png`. All pairs in this continuation are **unamplified**, left before, right after. Paths are relative to `/Volumes/Ext/worktrees/codex-dungeonrush-render-aaa-20261212/.cache/render-audit/`. The image tool rejected RGB input in this session. I decoded the actual captures, inspected side-by-side luminance maps and spatial/color samples, checked GPU attachments, ran ablations and compared moving frames. These are engineering observations, not a visual sign-off. Changed-pixel counts measure presence, not attractiveness. No slice below is claimed finished to the requested visual bar.

## Continuation from c7f6e475

The worktree and local main are separate. Each implementation was checked locally, rebased over the then-current combat changes, integrated by fast-forward and checked again on main with focused tests. No remote activity, external imports of new code or artwork, Unreal source or changes to gameplay by this renderer work. The renderer uses the existing project libraries. General ideas: multiple render targets, screen-space horizons, scrolling radiance cells, temporal reprojection, fitted directional shadows, histogram metering, distance-dependent subdivision and material layering.

### Measurement

- Local headless Chrome, Apple WebGPU Metal-3. The ignored `.cache/render-bench.mjs` uses the same `src/view/dev/harness.ts` as the shot rig. Seed 7, 1280x720, yaw of spawn, pitch .4, distance 8.5, High; deterministic visual RNG. `combat`: five party members, eight enemies, five releases and a hostile delayed circle. `cast`: same without the circle. `hero-*`: one actor, front three-quarter, distance 2.9. Each `A -> B` below is `A/<pose>.png` against `B/<pose>.png` with strips in B. Counts are pixels changing by at least 15/255 on the largest absolute RGB channel, not a difference image. Corresponding JSON contains browser messages, camera, lights and raw timing rows.
- Triples are medians of synchronous CPU submission / outer GPU timestamp span / wall to queue drain in ms. They are **not** sums of overlapping passes, nor incremental cost. Small samples (generally seven after four warmups), shared machine and external volume under variable load; do not infer a speedup from a single smaller value. Comparisons include intervening mainline work. The pre-continuation sustained runs (`.cache/sustain-base*.log`) had destroyed shadow-depth texture errors; 57.75 adaptive / 59.30 native were not valid clean baselines.
- `node scripts/sustain-view.mjs dg.emberfall 30 adaptive` (also `dg.steppe`, `native`): High at 2560x1440 viewport, twelve warmup frames, live autoplay with simulation and real releases, 60 Hz cap, actual frame count over elapsed wall time through final queue drain. This measures browser throughput, not physical presentation, full HUD or a human run. Below, counts in parentheses are internal resolutions 100/90/80% and p95 frame spacing. Warning frames bypass much of the stack, so this is not a full-cost lighting stress test. Initial versions scaled the canvas itself. From the film change the canvas stays native and the world scales.

### 55929188: surface data

- Linked the authored frame against the **already shipped** pinned r185 exports via `node scripts/reference-fx/rebuild-frame.mjs`, with ABI and hash checks. Regenerates only `frame.mjs` and its catalog hash. No hand-editing generated bundles. The host remains r180. This solves the missing rebuild inputs only for the shared frame. Eleven dungeons (`dg.*`, `gw.*`) use one forward opaque MRT: linear RGBA16F beauty and depth, signed normal + roughness RGBA16F, HDR emission + metal RGBA16F and RG16F motion. Extra 20 bytes/pixel (70.3 MiB native 1440p) before histories. Transparency continues on beauty. Custom fragments carry invalid surface markers. Rigid and skinned motion, camera-only motion for instances to fit crop attribute limits. Restored mapped wall relief and added sky response. Primed the pooled depth targets to correct invalid spell submissions.
- `final720 -> surface-rerun`: Emberfall / Steppe / combat 373,865 / 427,261 / 41,554 changed. `surface/` covers the shared worlds, use `surface-rerun/` for corrected Moonwake fog. `mrt5` sampling found 125,695 / 97,459 valid surface samples out of 131,658 for Emberfall / Steppe, emissive peaks 5.14 / 4.43, motion responded to projection changes. Frozen CPU/GPU/drain 16.1/4.78/21.9, 6.2/7.47/13.1, 11.5/9.5/16.0 under load. Sustained Emberfall **58.03** (1742/0/0, 19.6 ms), Steppe **56.48** (1695/0/0, 18.6 ms). Logs `.cache/surface-{play,steppe}.log`.

### 2280c676: indirect light and reflections

- Two 32x16x32 metre-spaced RGBA16F volumes scroll in whole world cells. GPU injection from eight live lights including offscreen sources, visible emissive and scene light, bounded six-neighbor exchange and decaying offscreen retention. Horizon detail and 12-step glossy depth traces fade into filtered world radiance and sky. Reprojection rejects large motion and depth/normal discontinuities; bilateral filtering keeps silhouette edges. Earlier adaptive response to slight 60 Hz misses down to 80%, retaining the original severe-load path. Coarse field, not an offscreen geometry representation: leaks, thin occluders, stale cells, reflection misses and disocclusions remain. Later spell pixels are not injected as geometry; their real scene lights can contribute.
- `surface-rerun -> field`: Emberfall 441,897 changed, Steppe 337,721, Moonwake 269,457, combat 2,424. Mine `surface -> field`: 454,388. `field-no-lamp` ablation average largest-channel difference 22.42 in Emberfall; `field-no-ray` isolated the subtler screen hit component (4,196 Emberfall pixels over threshold; very little on rough Steppe). `field-pan` mean aligned green differences about .47 / 1.27. Frozen triples 10.5/6.82/18.2, 6.2/7.67/12.7, 13.4/11.01/18.8. Sustained Emberfall **59.19** (1301/476/0), Steppe **58.91** (1768/0/0). Native-only Emberfall 51.72 under load, repeat 57.37. `.cache/field-{play,steppe,native,repeat}.log`.

### d3320d19: shadows

- A 20 m texel-snapped near cascade centered ahead of the camera blends to the fitted PCF map from 6.8 to 9.65 m. Seven-step sun-contact trace. A 15 Hz downward spotlight borrows 55% of the nearest fire slot, restoring the original intensity after rendering. Directional coverage is not the same as a full point-light cube shadow. `.cache/shadow-map.log` records real 1024/2048 sun and 384/256 local depth allocations. Settings, interruption and cleanup tests passed. Not a guarantee of no shimmer or detachment on all moving actors.
- `field -> shadow`: 27,837 / 25,753 / 29,240 pixels. 11.9/15.79/19.7, 5/5.57/11, 10.5/13.96/16.9. Emberfall **59.18** (1777/0/0, 18.3 ms, 1327 warning frames), 57.93 native. Earlier concurrent load 52.69 (141/82/1358). `.cache/shadow-{repeat,native,play}.log`.

### 5dc92219: HDR resolve

- Six-step shadow-map and world-field air integration, trimmed 64-bin log luminance, motion/depth checked temporal resolve, windup-only six-tap distant defocus, bounded velocity blur, sharpening, four dungeon-family grades, edge chromatic shift, vignette, noise, highlight reserve and small streak. Unexposed history; spell layers and cues drawn afterward, then existing optional shafts, bloom, ACES/output and explicit FXAA. AA-off and FXAA bypass temporal AA. Jitter only when undersampled; **internal-resolution** history with filtered enlargement, not a full-resolution temporal super-resolution algorithm. Horizon AO is not reference GTAO. Highlight reserve is an approximation, not a normalized energy-conserving bloom. No complete cinematic camera system. Depth/velocity are opaque-only.
- `shadow -> film-final`: 671,770 / 383,620 / 140 changed; Moonwake 853,404. 10.1/15.40/18.2, 4.9/8.72/13.8, 10.1/12.98/16.0. Rejected full-resolution jitter (`print-pan` Steppe 6.6–8.4 levels aligned green error); `print-stable` tenth frame .68 on both scenes. Final Emberfall **51.63** (1550/0/0, 33.3 ms) with irregular callbacks. Earlier `print` 58.20 adaptive (102/1049/596), 58.87 native. `.cache/film-final-play.log`, `print-{play,native}.log`. The next change increases deadline tolerance from .5 to 2.5 ms only for 60 Hz desktop lighting, with cap tests at 60/90/120/144 Hz.

### fae4f230: terrain

- Existing Steppe and Crags heightfields, not new collision geometry. Lazily insert one barycentric vertex per source triangle on tiles within 24 m. Displace only these by -12 to +20 mm, fading out by 19 m. Original triangle edges remain exact. Painted weights, wetness, elevation and triplanar slope response over authored layers. Existing instanced wind and GPU crop thinning plus new turf distance collapse and foliage normals for the light field. This rejects raster work, not indirect compute draw compaction. Existing decal grids still conform to the underlying height, not every clod. No change to other outdoor source geometry. Tile creation may have a CPU cost on first approach.
- `hill-before -> earth`: Steppe 154,820 changed and 36,864 extra triangles; Crags 93,125 changed and 18,432 extra, no extra draws. Steppe 5.4/11.53/14.1 -> 5.5/7.01/12.7, Crags 3.4/7.27/11.2 -> 3.1/5.05/7.9. Steppe **57.48** (107/789/829, 18.4 ms). `.cache/earth-play.log`.

### e35df978: materials and native texture compression

- Generated a periodic 256x256 slope texture from a differentiated height function with a local BC5 encoder (`scripts/stone-grain.mjs`). Native KTX2, nine mips including 1x1, 4x anisotropy, 87,808 B via LFS. `stone.log` logged the actual bc5-rg-unorm allocation. BC-capable desktop High and full detail only. No Basis encoder in the local tools, no fetching one. The reader accepts this specific format; this is **not** universal Basis transcoding or a conversion of the texture library. Uses the existing Three KTX container writer offline. No third-party asset added. Triplanar stone on mapped shared surfaces; the painted actor atlas drives skin wrap and backlighting, directional hair highlights, weave, sheen and smoother metal. Not path-length subsurface transport, strand geometry or re-authored PBR textures.
- `close-before -> stone`: hero-tank 13,635, hero-mage 13,908 changed without increasing white clipping. `film-final -> stone` Emberfall 45,202, combat 43,800 (includes terrain interval). `stone` and `stone-sweep` cover eleven shared worlds. Same-host old frame/entry comparison `low-earth -> low-stone` and `mobile-earth -> mobile-stone`: Steppe and Emberfall identical, mobile **emulated**, not phone hardware. Emberfall 10.8/15.79/18.9, Steppe 5/8.52/13, combat 11.2/15.07/18.3. Sustained Emberfall **58.81** (1765/0/0, 17.6 ms, 1315 warning frames). `.cache/stone-play.log`.

### 68f063ee: skill release plumes

- Existing party ability releases drive GPU storage simulation at the cast socket. Eight stable slots of 64 particles. Screen-depth collision and soft intersections, sun-map shading, interpolated procedural sheet, velocity ribbons and tumbling tetrahedra. Short six-sample mist and displaced HDR scene copy, integrated with bloom and two temporary world-field emitters. Pipelines requested at load; not proof of zero first-use hitch. Not a separate volumetric simulation or a hand-designed effect for each ability. No change to skill definitions or hit timing. Focus limits this to the player. Essential, reduced flash, reduced motion, phones and lower tiers skip it. Hostile ground warnings cancel the layer.
- `stone -> plume`: `cast` 28,958 changed, `combat` **0** (warning active, same 4,248 central red pixels and 74-level median separation). `trio0..3` 41,793 / 15,747 / 27,573 / 30,548 changed across four staged groups representing the twelve classes. `cast` 9.6/11.53/14.4 -> 9.8/15.66/18.6; `combat` 11.2/15.07/18.3 -> 10.4/13.30/16.5. Sustained Emberfall **52.40** (154/101/1318, 24.4 ms, 1175 warning frames) during concurrent full suites, `.cache/plume-play.log`.

- `.cache/plume-repeat.log` **58.01** (104/332/1305, 21.8 ms), with 211 world-field passes and 7 live plume compute/draw pairs on 1,741 frames; zero overlap with 1,299 warning frames. The layer is much less frequent in that route than the staged sample suggests. `.cache/plume-merged-play.log` after rebase **54.49** (120/103/538 plus 875 at 70%, 26 ms), 7 pairs, no overlaps. `merged-stone -> stride-before` rechecked the release (43,244) and hostile warning (0 above threshold) with the incoming entry code. Original `smoke-combat-fx` timed out counting GL shader names on WebGPU. It now requests WebGL2 and passed (3 contact, 11 orb, 1 burst plus audio, `.cache/plume-gl.log`); `sustain-view` counts the actual encoded WebGPU passes.

### 71288c96: locomotion and interruptions

- High desktop WebGPU, party humanoids only. `strideGraph.ts` adds start, steady stride, brake and pivot to existing phase-locked directional locomotion. Separate upper and lower transition clocks; capture the interrupted joint and outgoing angular increment, extrapolate briefly then blend into the incoming pose. Bounded spine lean, action/target gaze, increased contact response during the final 100 ms of windup. View-only contact, footfall and landing markers, no gameplay callbacks. `characterMotion.ts` still samples the existing clip contact at release, retains authored blends, hit overlays and the instantaneous/batched release rules. Authored axes and imported clips retain priority. No assumption that a projectile hits when launched. No new hit time, timing-data edits or cross-run hooks.
- `footContact.ts` uses measured boot locations for differential elevation, pelvis drop and knee flex. No independent ankle, no horizontal foot lock. Hair-painted head vertices (Rogue 2,125; Priest 144) get pinned, damped drag. Other heads have no reliable separate hair mask. Existing skirt/cape dynamics retained. `hair-off -> stride` in `stride/hair-{rogue,priest}.png`: only 268 and 426 changed; a secondary detail, not a new groom. Reduced motion and lower quality retain prior animation.
- Queue completion alone did **not** guarantee a presented pose. Discard `stride-trial`, `stance`, `stance-old`. The checked-in `node scripts/shots-view.mjs --set transitions --backend webgpu --quality high --height 720 --measure` now submits across refreshes with zero clock advancement. Matched `stride-old -> stride` used the same method, comparing the prior frame and view/actor files from 68f063ee. Fixed-position gallery DPS, front three-quarter, distance 3.35: start 28,782, run 21,737, brake 16,757, pivot 26,122, aim 39,215 and interrupted cast 33,743. Warning-active combat proxy: 4,319 red pixels and 75 levels of separation on **both**. Run 3.4/3.74/6.3 -> 4/3.47/6.7, combat 10.1/9.83/15.3 -> 8.6/9.83/13.4, Emberfall 7.4/9.18/12.8 -> 10.6/13.37/16.8, Steppe 5.1/11.01/13.2 -> 6.9/8.13/14.6. Concurrent test/build load `.cache/stride-play.log` **46.07** (102/82/100, 864 at 70%/60, 235 at 70%/30, p95 34.6 ms). This missed the target.

- Repeat without competing test or Pages browser jobs, `.cache/stride-repeat.log`, **59.34** over 60.013 seconds, 3,561 frames (3084/477/0), p95 17.5 ms, CPU p50/p95 6.6/12.9 ms. 2,740 warnings, 407 world-field and histogram passes, seven plume dispatch/draw pairs with zero warning overlaps. The checked-in `transitions/` set independently ran all six poses (3.41-3.93 ms median GPU spans, existing multiple-Three warning). Local main verification included the intervening damage-key work.

### 5f69edad: standalone lighting

- Seven more stages use the scrolling world field, screen traces and history at the shared HDR overlay, with a 640x360 maximum gather. Camera reprojection only. These targets do not expose PBR materials. Estimate bright-source energy from unclipped scene color; use depth-derived tangent planes, a wide grazing reflection on upward-facing surfaces, and directional sky fill on dim paving. No fabricated metalness/velocity attachments, no replacement of authored weather or AA. Only lights present in the attached host scene can be enumerated directly. Vale keeps its own atmosphere, wet surfaces and temporal pipeline.
- `stage-before -> court`, 1280x720 viewport at default 75% (960x540 backing on all eight stages), medians as above, in ms. First trial `stage/` was too weak in the courts; tuned the sky response. Whole-image changes can also include authored time-based effects. No browser validation errors.

| Stage | Pixels >=15 | Before | After |
|---|---:|---|---|
| scene.bending-yard | 606096 | 1.8/3.15/4.4 | 1.8/3.34/4.5 |
| scene.golden-line | 66597 | 7.8/17.63/19.5 | 7.6/18.09/19.9 |
| scene.lanterntown | 305102 | 3.6/5.77/8.3 | 2.4/6.68/9 |
| scene.night-watch | 424614 | 1.5/4/5.4 | 1.4/3.87/5.2 |
| scene.ritual-circle | 60897 | 2.6/4.98/5.9 | 2.2/5.31/6.2 |
| scene.rune-court | 585075 | 2.2/3.54/4.8 | 2.2/3.47/4.6 |
| scene.stonehenge-solstice | 76271 | 1.4/6.88/8.3 | 2.7/6.42/8.4 |
| scene.unsung-vale (control) | 0 | 4/14.88/16.2 | 4/15.40/16.6 |

`node scripts/sustain-view.mjs scene.rune-court 30 adaptive pan` isolates moving-camera cost with the simulation frozen. Before 59.67 fps, initial field 58.30. Tuned field at 54.79 during builds, 1645/1645 active at native resolution. The original frame-budget hint required MRT, so the standalone field did not trigger early adaptation. Enabled the same deadline tolerance and scale policy for the seven standalone stages; typecheck and focused tests repeated after the getter change. Autoplay before the change at 58.85 had 1,682 warnings in 1,766 frames. Logs `.cache/stage-before-{play,pan}.log`, `.cache/stage-pan.log`, `.cache/court-*.log`.

Final Rune Court pan **59.98** at native 1440p, 1,801/1,801 field passes, p95 17.5 ms. Autoplay **58.74** (1282/481/0), 1,675 warning frames and only 56 field passes. Emberfall pan with the full lighting and histogram on every frame: **58.82** adaptive (1293/473/0), **59.99** native (1801/0/0), p95 20.7 and 17.4 ms respectively. Different machine load, not evidence that adaptive is slower. `.cache/court-{final-pan,play,ember-pan,ember-native}.log`.

### 05c2aba9: spell linking and hostile contrast

- The new WebGPU depth witness exposed three intermittent pipeline rejections. The asynchronous single-output spell compiler could retain a reference to a one-item array that grew back to four after the transparent pass. Separate attachment lists now keep the shader and the target compatible. Regression tests cover interruption and both immediate and deferred cues. All 33 native module hashes verified.
- `warningEdge.js` uses the original decal vertex program and patches. A separate depth-tested draw underneath each eligible hostile telegraph softens the floor outside its exact edge. No change to ink, collision, armed zones, friendly signs, or deliberate interrupt/hide/brace gaps. Limited to the eleven material-buffer worlds; lower tiers, phones, essential and reduced flash do not opt in. This costs geometry and blending on warning frames. One close combat pose changed from 1,520 to 1,523 total draws; not an isolated estimate of one shadow's cost.
- `node scripts/measure-clarity.mjs .cache/render-audit/native-rims high --webgpu`: High at 1280x720, default 960x540 internal. Replays the two test meshes green against read-only opaque depth after the shot, scales the mask to display coordinates and uses the original rim thresholds (4.5:1, 3:1). No WebGL lamp probe on WebGPU. `warning-before -> native-rims`: **596/725 failed before, 0/725 after**. No browser or GPU errors after. Before had the three link errors; the array-only fix `array-native/` still failed 128/128 in Emberfall. The danger backing, not the array fix, improved contrast. One Reliquary pair was depth-occluded, 42 overlapped the other footprint. These are two fixed circles, not all mechanics, all backgrounds or human readability.

| Scene | Samples | Failures before | Median before -> after | Minimum after | Pixels >=15 |
|---|---:|---:|---:|---:|---:|
| Emberfall | 128 | 128 | 1.64 -> 9.56 | 7.88 | 17944 |
| Steppe | 128 | 113 | 2.41 -> 10.42 | 7.80 | 17178 |
| Reliquary | 85 | 71 | 2.38 -> 13.88 | 7.79 | 14436 |
| Moonwake | 128 | 29 | 7.69 -> 10.94 | 9.02 | 11407 |
| Tallowgate | 128 | 128 | 1.91 -> 9.70 | 7.53 | 14850 |
| Crags | 128 | 127 | 1.93 -> 13.57 | 12.36 | 10487 |

- `shade-old -> native-finish` combat, explicit 100% at 1280x720: 14.6/16.91/21.1 -> 11.1/14.02/17.5. Sustained Emberfall **59.49** at native 1440p (1786/0/0, 18.2 ms), 1,335 warnings, 215 full-field and histogram passes and seven releases with zero overlaps (`.cache/shade-play.log`).

- Longer run `.cache/shade-final.log`: **58.75 fps** over 60.015 s, 3526 frames (2453/592/481), p95 18.5 ms, CPU p50/p95 8.9/17 ms. 2714 warning frames, 405 field and histogram passes, seven plume dispatch/draw pairs, no warning overlaps. This is below 60 even with adaptation. Both sustained trials for this slice precede the final montage rebase.
- WebGL High still fails. `shade-gl/` and the unmodified parent script `shade-gl-parent/` on the same checkout both recorded 128/128/37/92/128/86 failures and zero browser errors. At 100% scale the old script `shade-gl-native-scale/` recorded 127/128/29/78/127/84, versus the first run's 126/128/29/78/127/84. No WebGL renderer change in this slice. No claim that the pre-existing GL problem is fixed or that every fallback configuration is unchanged.

## Validation ledger

Full `npm run check` runs on the rendering worktree. `check` stops at tests, so builds were also run separately. Before the intervening mainline merge, **all 135 failing test locations matched** the original `.cache/baseline-check.log` (1863/1998). Counts below are passes/total. Focused tests are on local main after integration (`.cache/render-aaa/test-*.log` in that checkout). Pages columns: bytes total, base (cap 8,000,000), HD and gzip game. Each `smoke:pages` rebuild includes `--pages`; `verify:pages` targets that output. These snapshots include concurrent mainline changes and are not isolated patch weights. The film check overlapped tuning; typecheck and camera tests repeated, subsequent builds include the last jitter change.

| Stage | Check log under .cache | Tests | Main focused | Total | Base | HD | game.js.gz |
|---|---|---:|---:|---:|---:|---:|---:|
| First pass | baseline-check | 1863/1998 | see history | 566032295 | 7813550 | 93106619 | 5021617 |
| Surface | surface-final-check | 1877/2012 | surface 23 | 566039468 | 7814449 | 93112893 | 5022516 |
| Field | field-check | 1882/2017 | field 25 | 566042069 | 7817050 | 93112893 | 5025117 |
| Shadows | shadow-check | 1883/2018 | shadow 36 | 566044675 | 7817458 | 93115091 | 5025525 |
| Film | film-check | 1888/2023 | film 36 | 566048768 | 7821283 | 93115359 | 5029350 |
| Ground | hill-check | 1891/2026 | earth 17 | 566051929 | 7822249 | 93117554 | 5030316 |
| Stone | stone-final-check | 1892/2027 | stone 17 | 566142082 | 7822792 | 93207164 | 5030734 |
| Plumes | plume-check | 1897/2032 | plume 18 | 566146686 | 7827396 | 93207164 | 5035338 |
| Motion | stride-check | 1949/2083 | stride 29 | 566165334 | 7845916 | 93207292 | 5051328 |
| Standalone | court-check | 1958/2092 | court 29 | 566166056 | 7846638 | 93207292 | 5052050 |
| Warning (before rebase) | shade-check | 1959/2093 | 48 on branch | 566167593 | 7846638 | 93208829 | 5052050 |

The standalone check began before the final one-line adaptation hint; reran typecheck, focused tests and sustained pan with it, then the full suite in the next slice. The two final branch checks matched the merged baseline by **both name and location** with zero additional failures. Normal builds passed separately, Pages verified 982 files and each Pages smoke run passed ten cases. Before rebasing the last change the total delta since c7f6e475 was +135,298 B, base +33,088 B, HD +102,210 B, gzip game +30,433 B. The last renderer change itself added 1,537 B of optional content and zero base bytes. The total includes incoming non-renderer changes. The only new LFS art is `public/hd/fx-grain/stone.ktx2`.

A concurrent merge on main interrupted integration of the last material change. Both stone and plumes were verified separately on their original base. After the merge finished, resolved the render entry import and readiness list on this branch, retaining `CanvasUse`, `actorsReady` and all renderer readiness promises. All 33 native module hashes verified. Each commit then landed separately by fast-forward. Fresh merged baseline in the main checkout `.cache/render-aaa/merged-base.log`: 1,939/2,073, **134 failures**. Original failure set less `tests/mechanics/rolePressure.test.ts:1:6510`. No changes to that test by this work.

## Integrated checks

**Integration boundary:** all ten implementation commits were verified in local `main` through `05c2aba9`. Before the report fast-forward, a separate merge in the main checkout reported conflicts in `public/hd/fx-native/frame.mjs` and `public/hd/fx-native/sources.json`. I left its index and files alone. Measurements here apply to the committed renderer, not that pending merge. After combining renderer source changes, regenerate the native frame and its hash together with `node scripts/reference-fx/rebuild-frame.mjs` against the matching split pack, then recheck WebGPU clarity and Pages before relying on the combined build.

Final `npm run check` at `05c2aba9` passed typecheck, then stopped at tests (**1,967/2,101 passed, 134 failed**). Compared failure names and locations as multisets: no additions versus the original 135; identical to the 134 on the merged baseline. See `.cache/shade-merged-check.log`, `.cache/aaa-validation.log` and `node .cache/review-sets.cjs shade-merged-check`. The separate normal build was before the final montage rebase, the Pages build was repeated after it.

Final Pages output at `05c2aba9`: **982 files, 566,175,255 B** (+142,960 vs c7f6e475), **base 7,854,300 B** (+40,750, 145,700 below cap), **HD 93,208,829 B** (+102,210), **game.js.gz 5,059,712 B** (+38,095). Includes concurrent montage code. `DR_DIST=.cache/upper-pages npm run smoke:pages` built the Pages target and passed ten cases. `npm run verify:pages -- .cache/upper-pages` passed. See `.cache/shade-merged-{pages,verify}.log`.

`05c2aba9` includes incoming montage changes through `3c85ebf3`. The renderer commits did not edit their timing rules. Post-rebase tests on local main passed 65/65 (including montage, stride, foot contact, immediate/deferred warnings, lighting, quality and effects). The rerun `merged-rims/` passed 725/725 with no WebGPU errors. `transitions -> merged-transitions` repeats the High gallery with the new montage sampling: all six captured, 32 samples per pose, median GPU spans 3.08-11.21 ms, existing multiple-Three warning. Inspect `pair-aim.png` and `pair-cancel.png` in that directory (48,737 and 32,723 pixels changed since the pre-montage shots). These later differences are not attributed to the renderer.

Final 2560x1440 High autoplay (`.cache/shade-merged-{play,steppe}.log`), including combat. Same 100% start and adaptive policy, other verification active on this machine. No error or warning/plume overlap. Not a claim about frame pacing on other GPUs.

| 60-second run | fps | Native / 90% frames | CPU p50 / p95 ms | Interval p95 ms | Warning frames | Field + histogram frames | Plume draws |
|---|---:|---:|---:|---:|---:|---:|---:|
| Emberfall | 59.61 | 3578 / 0 | 7.4 / 14.2 | 18.2 | 2754 | 409 | 7 |
| Steppe | 59.36 | 2972 / 591 | 7.5 / 12.2 | 18.1 | 915 | 2474 | 50 |

## Limits and decisions

- Use `final720 -> native-finish` for the cumulative comparison. Exact recorded camera positions, 1280x720 at 100%, no amplification. Emberfall 883,143, Steppe 529,891, combat 127,759 changed. CPU/GPU/drain: Emberfall 10.8/4.46/18.4 -> 10/15.47/18.6, Steppe 5.7/6.29/12.8 -> 5.7/10.68/14.7, combat 13.1/4/19.7 -> 11.1/14.02/17.5. Emberfall mean green 94.63 -> 120.59. Mean absolute horizontal green-channel edge 4.28 -> 3.45, Steppe 14.13 -> 12.04. Inspect exposure, lifted blacks, foliage and changes at warning boundaries. Includes intervening main changes and a more reliable capture wait; not a controlled attribution of every pixel.
- Do **not** use `overall/` for same-scale review. Main changed `src/meta/profile.ts` default scale to .75 during this work. After that, the film path can output 1280x720 from a 960x540 world even when canvas size is unchanged. This accounts for much of the softness in that preliminary comparison (Steppe edge 6.12). Matched local comparisons after the merge, including the motion poses, use the new default unless noted. `sustain-view.mjs` sets the scale explicitly and targets 100% before adaptation, not the new default cap. No changes to profiles by this work.
- Eighteen stages now run dynamic field lighting; eleven have actual material data. Still **not** universal deferred materials, fully occlusion-correct GI, fully dynamic reflections of arbitrary offscreen geometry, or a full temporal super-resolution system. No second world draw to guess material data. The shipped native split pack can be linked for the frame, not reliably regenerated for the seven bespoke adapters. `scripts/reference-fx/source-runtime.mjs` needs missing local reference projects. Further integration needs matching permitted source inputs and visual comparisons of their water, depth, exposure and motion conventions. Did not fetch sources or edit minified vendor code.
- Chose readable warnings over continuous effects; no blanket increase to spell density. Timing results are mixed, not sustained 60 at native 1440p; Golden Line already misses 16.67 ms in the frozen 720p sample. Stronger defaults and universal expensive lighting require visual review and representative hardware budgets. No physical phone or human playtest. Art limits: source texel density, painted features versus separable geometry, compatible rig/clip coverage, authored masks, terrain source data and individually directed hero spells. The new fallback and procedural variants do not solve those asset needs.
- New runtime path is desktop WebGPU High. Preserved existing fallback paths. No new dependencies or third-party assets; generated stone texture only. Designs use general rendering ideas and the existing game and Three APIs. No UE source opened or used. No publish, external contact, remote action, or interaction with another agent. No attempt to fix simulation, timeline or unrelated test failures.

## First pass (historical)

Review the three local strips `review/dg.emberfall.png`, `review/dg.steppe.png`, `review/combat.png`: left baseline, center filtered, right 12x absolute difference colored by the sign of the largest channel change (cyan darker, orange lighter). Each strip is 3840x720. All capture paths below are under `/Volumes/Ext/worktrees/codex-dungeonrush-render-aaa-20261212/.cache/render-audit/` unless marked main. These are ignored local artifacts, not Pages content. I inspected decoded PNGs, spatial luminance and difference maps and numeric samples. This session could not display RGB images directly; aesthetic judgment, playtesting and hardware acceptance remain open.

## Local integration

Work started at `ea1f5376` on `codex/dungeonrush-render-aaa-20261212`. Each slice was committed locally, rebased on the local mainline and fast-forwarded in `/Volumes/Ext/git/DungeonRush`. The intervening combat changes (`6954bfdb`, `dff7bd8d`, `b6880ea9`) are not renderer work. No remote actions. No changes by this run to simulation, networking, combat data, skill timelines, actors, camera, or effects timing. No new external code, assets, dependencies or notices. No UE source used.

### 298404cf: audit

`design/AUDIT-RENDER-QUALITY-20261212.md` was committed before renderer work. It contains source references, the backend split, lighting/post order, motion selection, art inventory, costs and ranking. The baseline had 16 black envlook captures with zero triangles even though the command succeeded. High-tier view measurements with an explicit entry barrier are in `before/` and `high1440/`. No runtime change. Follow-up evidence from main and the non-humanoid/imported selectors was appended in `cce2c136`.

### 6e01a2e9: capture and timing

The rig now waits for actual scene entry, waits for GPU work, rejects empty draws and checks an explicitly requested backend. `--measure` records synchronous submission time, the outer GPU timestamp span when available and queue completion time. No instrumentation in the game. `raw/` vs `rig/`: 16 identical black frames became 16 distinct rendered frames. Four high WebGPU reference poses with 32 samples each are in `fixed-before/`.

The reported `userData` exception had a second cause. On main, `wetPaving` read a missing `reflector.camera` under locally installed Three r187. An offline install of the pinned r180 set (`--no-save`, no tracked dependency changes) restored the expected API. Main `.cache/render-aaa-rig.log`, `.cache/render-aaa-rig-pinned.log`, `.cache/render-aaa/rig/moonwake-01-hub-entry.png` record failure and recovery. Do not infer newer Three versions are compatible.

### d3df06fa: shared HDR contact pass

- `src/view/index.ts` routes all native overlays through `drawNativeLayers`. The common point is **after the world has rendered, before source spell compositing**, not an opaque-only pass. It borrows the real HDR color and depth rather than redrawing the level. The project ships a generated Three r185.1 native pack alongside the r180 host. The original `references/` inputs for full pack regeneration are absent. I did not patch minified modules or build a second node runtime.
- `src/view/webgpu/contactLighting.ts` reconstructs view position and geometric normals, gathers six local angular horizons with three probes each, rejects samples beyond 1.1 scene units and returns bounded RGB from visible surfaces. The two reduced RGBA16F attachments store normal/distance and color/occlusion. Four-tap plane- and depth-aware resolution blends into linear HDR, preserving alpha and the multisample attachment. The 4x path uses depth sample zero. This is a local approximation: the input is already shaded color, not albedo, and transparent content may contribute without matching depth.
- High, desktop WebGPU, post Auto or On. Half dimensions at most, capped at 518,400 samples via `quality.ts`. No new tier. Engaged gain .45; warnings and hush skip entirely. No pass on low/medium, mobile, WebGL, Essential, reduced flash, post Off, editor preview or Unsung Vale (already has AO). Unknown formats, partial viewports, reversed depth and failed compilation do not opt in. Load asynchronously at entry and release on settings, target or session changes.
- `fixed-before/` vs `fixed-after/`, `before/` vs `after/`, `guarded-matrix/`, `toggles/` and `paired1440/`. Alternating on/off in one loaded scene, 51 samples per condition at 2560x1440: queue medians 15.5 -> 17.3 ms in Emberfall, 12.8 -> 13.8 ms on Steppe. Toggling resolution down and back changed the borrowed width 1280 -> 896 -> 1280. Medium with explicit post, post Off, Essential and reduced flash released the pass.

### cce2c136: temporal lighting

Two alternating attachment sets, 15.82 MiB maximum total, including 7.91 MiB of history. The gather transforms the current surface into the preceding camera, samples old illumination only, validates normal and depth and bounds the residual. Reuse stops on cuts, camera changes, gain changes, bypasses and resize. No full-frame accumulation of the HUD or spell overlays. This is camera reprojection, **not** per-object motion; motion along the same plane can retain history. The independent design uses horizon sampling, local diffuse color transfer, bilateral reconstruction and clamped history. No world-space cache or baked data was added.

`pan-before/` and `pan-after/` contain ten one-pixel projection shifts at the same start pose. Once settled, mean absolute motion-aligned green-channel change dropped from .121 to .069 in Emberfall and about .588 to .478 on Steppe (0-255 units). `temporal/` contains four further fixed poses and matched pairs with history reset every frame vs enabled. Median over nine shifts, excluding borders:

| Pose | Raw -> filtered mean absolute change | Pixels changing by >4 | Mean horizontal edge contrast |
| --- | ---: | ---: | ---: |
| Drove road | .744 -> .681 | 33432 -> 31779 | 12.157 -> 12.153 |
| Dawn terrace | .291 -> .236 | 6087 -> 5477 | 3.440 -> 3.427 |
| Bailey | .117 -> .079 | 2916 -> 2273 | 4.649 -> 4.643 |
| Causeway | .080 -> .054 | 1011 -> 895 | 3.822 -> 3.817 |

These are image stability proxies, not an object-motion or ghosting test. `history-final/` compared history reset with normal reuse over 61 samples per condition: GPU span 11.73 -> 11.73 ms Emberfall and 11.01 -> 11.14 ms Steppe. This isolates shader reuse, **not** the memory or full cost of enabling the whole effect. Reproduce the tracked capture comparison from the branch root:

```sh
node scripts/shots-view.mjs --set fidelity --only causeway,drove-road,bailey,dawn-terrace --quality high --width 1280 --height 720 --backend webgpu --measure --contact-pan --out .cache/render-audit/recheck --harness .cache/harness-measure
```

## Budget and evidence

Headless Chrome, Apple Metal-3, DPR 1, High. Same loaded view, frozen simulation, alternating pass off/on, 61 samples per condition at 2560x1440 on `cce2c136` after the full suite finished (main `.cache/render-audit/integrated100-idle/`). Medians in ms. CPU submission, GPU earliest start to latest finish and wall to queue completion **overlap**; do not add. The audit's older sum of individual GPU intervals is not comparable to this span. Wall excludes presentation and query readback. These are not end-to-end gameplay frame times.

| Pose | CPU off -> on | GPU span off -> on | Queue off -> on | Queue p95 on |
| --- | ---: | ---: | ---: | ---: |
| Emberfall | 6.2 -> 6.2 | 10.16 -> 11.99 | 15.8 -> 16.9 | 21.0 |
| Steppe | 3.9 -> 3.9 | 9.57 -> 10.94 | 12.7 -> 14.3 | 20.0 |
| Combat, warning | 6.8 -> 6.7 | 11.67 -> 11.60 | 17.0 -> 17.0 | 19.9 |

The warning submitted neither pass in either condition; small differences are noise. Concurrent suites made absolute timings variable: Emberfall 22.6 -> 24.7 ms on the same commit during tests (main `.cache/render-audit/integrated100/`); before the combat rebase 15.6 -> 17.3 ms (`paired-final/`). On integrated main `cce2c136`, a forced .90 step of existing resolution scaling, same viewport, **2304x1296** buffer, 41 samples, CPU/GPU/queue median (queue p95): Emberfall 6.9/10.62/16.3 (20.0), Steppe 4.5/9.76/13.8 (20.2), combat 7.0/8.85/15.1 (19.4). Main `.cache/render-audit/integrated90/`. No automatic controller or FPS policy changes. **Sustained 1440p60 is not verified.**

- `final-matrix/`: all 19 native IDs plus a warning frame at 864x486, no uncaptured GPU errors observed. Actual pass timestamps on 18, no added passes on Vale or the warning. Decoded green-channel standard deviation 24.9-64.9. Some standalone counters only reflect the last fullscreen draw, so triangles alone are insufficient. Existing multiple-Three, missing UV and skin-weight warnings remain. Main `.cache/render-audit/contact-main/` also exercised camera shifts before the temporal change.
- `before/` vs `final720/`: 349,164 changed pixels in Emberfall and 326,080 on Steppe, largest single-channel differences 32 and 30. A local shader ablation (`no-return/`) retained occlusion but removed the color term: 104,203 / 112,680 changed pixels vs filtered, mean max-channel difference .126 / .133. Do not read the contact effect as room-scale illumination.
- The busy 720p frame had 3,751 red-dominant pixels before and after; peak channel difference 3. This is not proof of readability. `measure-clarity.mjs` forces GL. `clarity-ready/`, `clarity-after/` and `clarity-integrated/`: **failed** identically by failed rim counts (126/128/29/78/127/84, no browser errors), not a WebGPU pass. Thresholds unchanged. `phone-before/` vs `phone-after/` low 440x800 Emberfall and Steppe matched pixel-for-pixel. `high-mobile-ua/` confirmed zero passes on both scenes with Android Chrome UA/touch emulation and explicit High, not a physical phone test. `gl-before/` vs `gl-after/` high Emberfall ran without the new passes, small image differences remained.

## Verification and weight

- `npm install --offline --no-audit --no-fund` and typechecking passed. `npm run check` **failed before edits** (1863/1998 passed). The rig, contact and temporal checks had the same 135 failing test locations, including AI, boss progression and tally fixtures. Logs under `.cache/{baseline,rig,contact,temporal}-check.log`. Main contact check: 1868/2003 passed. Integrated main `cce2c136`: 1874/2009 passed, sorted failure locations identical to baseline. Because `check` short-circuits before building, I ran `npm run build` independently (passed). No golden or threshold changes.
- Focused Node tests on the rebased branch and main: 21/21 passed (`node --import tsx --test tests/view/{contact-lighting,sun-shafts,frame-budget,cast-light,contact}.test.ts`). Covers camera transforms with projection offset, cuts and resets, mobile gating, quality/sample caps, warnings, adaptive scale and the concurrent impact change. Main full logs: `.cache/render-aaa/check-{contact,temporal}.log` in the main checkout.
- `npm run build:pages` and `verify:pages` passed. `DR_DIST=.cache/pages-integrated npm run smoke:pages` rebuilt the Pages target and passed all ten mounted boot cases on `cce2c136`; `npm run verify:pages -- .cache/pages-integrated` verified 980 files, 566,032,295 B total, base **7,813,550 / 8,000,000 B**. No LAN or server output. Combined base change +4,240 B vs `ea1f5376`; `game.js.gz` 5,017,377 -> 5,021,617 B. HD, standalone and Astra packs unchanged. This is local verification, not deployment.
- Renderer-only cost **+3,732 B** with final combat sources fixed. Repeating the Pages esbuild options and level-9 gzip in memory, substituting only the renderer files at pre-contact, spatial and temporal revisions, produced 5,017,885 -> 5,020,768 -> 5,021,617 B (+2,883 and +849 B); the last gzip matched the verified file byte-for-byte. Before the final combat rebase the isolated delta was +3,561 B. The rig and tests are not bundled.
