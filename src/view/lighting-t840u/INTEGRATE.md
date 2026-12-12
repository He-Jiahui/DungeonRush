# Shadowed sun shafts: native dungeon integration

`SunShafts` adds a scene-linear colour node to the WebGPU post graph. The native Crags, Reliquary and Ashwind Steppe select it on Medium or High with **Post Effects → On**. Auto, Low and WebGL2 retain their ordinary scene lighting.

**Beam formation.** The previous `GodraysNode` accumulated every sunlit metre, including open sky. `marchSunGaps` instead measures the contrast between a lit column and two neighbours across it in the sun's shadow map. Integrating the difference suppresses uniform light and separates openings seen at an angle. The column stops at the first opaque surface or 32 m, whichever comes first. At low sun angles a procedural pattern of cloud breaks admits wider cores and narrow companion rays over open terrain. It is fixed to the world's light plane, independent of the shadow camera's movement. Every sample, including cloud light, must pass the same sun-depth test. No extra images, shadow renders or history buffers are used.

**Frame order.** `src/view/index.ts` supplies the GreyWolf scene's directional `sun`, graphics settings and current clarity state. `NativeFrame.bind` creates the HDR colour and bloom graph before a shadow map necessarily exists. In `NativeFrame.draw`, after world, spells and deferred cues, `src/view/webgpu/dungeon-output.js` calls `shafts.select(renderer, frame.shaftFrame)` before presenting. It uses the finished HDR texture and raw `world.depthTexture` from the same perspective camera, not the packed spell depth.

The pass stores a single R8 signal. A depth-weighted nine-tap reconstruction respects silhouettes. The composite uses the sun's colour and keeps bloom on the original scene, followed by the existing tone transform and optional display-space FXAA. A registered hazard selects the ordinary graph immediately, even before `hush`. Do not leave the march connected behind a zero multiplier: a connected Three pass still renders.

| State | Shaft work |
| --- | --- |
| Medium, calm | One extra draw at one third of each drawing-buffer dimension; 32 steps. |
| High, calm | One extra draw at half dimensions; 48 steps. Both tiers jitter sample positions, not sample counts. |
| Engaged, no warning | Same tier budget; 35% of calm gain. The near field also fades to protect the player. |
| Active hazard, `hush`, reduced flash, post off, or low | Original beauty node; zero shaft draws. A cold bypass allocates no shaft render target. |
| Shadows off, no valid sun/map, unsupported depth, or too small a buffer | Same bypass; retry on the next frame after a valid world/shadow draw. |

**Depth and ownership.** Use single-sample WebGPU perspective depth and a directional sun with an orthographic 2D `LessEqualCompare` map. Geometry must write camera depth and blockers must cast into the sun map. A transparent sprite with depth writes disabled cannot occlude the march. The module borrows both textures, the light and camera. It tracks replacement of either depth attachment; Three's RTT node handles resizing. `dungeonOutput` releases the layer on camera or sun changes and at `NativeFrame.unbind`.

**Renderer boundary.** Build inside the native frame pack. `scripts/reference-fx/source-runtime.mjs` resolves all `three` imports there against `scripts/reference-fx/package.json` (**0.185.1**), not the host lockfile (**0.180.0**). Keep the WebGL2 path and its existing scene atmosphere. Do not layer this on Vale's existing volumetrics or a standalone scene's custom shadow atlas.

**Verification.** Regenerate the native pack and verify `marchSunGaps` in the served `public/hd/fx-native/frame.mjs`. `npm run build` only copies it. Run `node --import tsx --test tests/view/sun-shafts.test.ts`, then compare the same HDR frame with shafts enabled and bypassed. Shuttered apertures and hostile warnings should produce no pixel changes. Match the reduced-flash setting on both sides because it independently reduces bloom. Check resize, quality changes, scene switches and WebGL2 fallback. Profile the moving party on target devices before enabling by default. See [the GI and geometry reference study](REFERENCE-STUDY.md).
