# DungeonRush rendering result, 2026-12-12

On desktop WebGPU High, recesses between nearby surfaces and the contact between feet, props and ground now receive depth-dependent shading. A smaller amount of color comes back from nearby lit surfaces. This shading is steadier during camera pans. It switches off during hostile ground warnings. This is a measured improvement to contact lighting, **not** a finished AAA renderer or full dynamic GI.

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

## Remaining work

1. The shared boundary is not a material G-buffer. Eight output families remain. Get reproducible native pack inputs first; expose real opaque shading normals, roughness, metalness, emission and motion, retaining the authored auxiliary targets. The shipped triplanar wall path still ignores packed relief. Adding a second complete world pass to infer these channels would exceed the measured budget.
2. No general glossy ray tracing, off-screen radiance, multi-bounce solution, universal torch shadows or spell-to-world GI. A visible bright surface can return local color; native spells drawn later cannot. No new cascades, world-space contact shadows or local shadow scheduler.
3. No full-scene TAA/upscaler, reference GTAO, shared volumetric lighting, bokeh, velocity blur, exposure histogram, bloom redesign, grading or lens stack. No new terrain LOD, painted material layers, displacement, foliage culling, KTX2 conversion, character shading, compute FX, skill re-authoring or animation graph. Existing systems are enumerated in the audit. Authored starts, turns, hair and high-detail character assets still require compatible source art. No cross-run hook was needed.
4. Stop at the measured contact improvement: limited frame headroom, missing native pack inputs and lack of direct color review make additional material-dependent passes unsafe to certify. No dormant substitute features or new shipping assets. Next acceptance needs a real WebGPU warning-contrast test, moving actors and disocclusions, device measurements and human review of the captures.
