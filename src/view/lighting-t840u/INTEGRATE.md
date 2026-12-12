# Shadowed sun shafts: native dungeon integration

`SunShafts` adds a scene-linear colour node to the WebGPU post graph. The native Crags and Reliquary now select it on Medium or High when **Post Effects → On** is selected. Auto, Low and WebGL2 retain their ordinary scene lighting. Its input is the finished HDR texture and raw depth from the same perspective camera. Three's `GodraysNode` marches only to the first opaque surface and tests the directional light's shadow map along the way. A depth-weighted nine-tap reconstruction keeps light on the correct side of actor and masonry silhouettes. Scattering takes its colour from the sun and is strongest when looking towards it. There is no history to smear a moving warning.

**Where to connect it.** Start with the ordinary GreyWolf-backed dungeon path (`dg.crags`, `dg.reliquary`, etc.). `GreyWolfScene` passes `gfx.scene` and `gfx.camera` to `NativeFrame.draw` through its `native.draw` callback. Use that scene's directional light named `sun`; the canvas view's own key is hidden on this path. Record the camera, light and world texture nodes for the session. `NativeFrame.bind` creates the original colour/bloom graph; at that time the shadow map may not exist. Select the volume in `NativeFrame.draw` **after** the world, spells and deferred cues have rendered, **before** `this.output.update()` / `this.pipeline.render()`.

```js
// Once for this camera, sun and ordinary single-sample NativeFrame.world target.
const beauty = texture(frame.world.texture);
const depth = texture(frame.world.depthTexture); // native window depth, not spellDepth()/packed depth
const shafts = new SunShafts(beauty, depth, gfx.camera, gfx.scene.getObjectByName('sun'));

// Each presented frame. Pass the resolved graphics settings and the current governor
// from CanvasView; the native frame does not own gameplay or infer danger from colours.
const colour = shafts.select(renderer, {
  quality: settings.quality,
  postEffects: frame.graphics.postEffects ?? qualityProfile(settings.quality).composer,
  reduceFlash: settings.reduceFlash,
  attention: clarity.attention.state,
  warningActive: clarity.hazards.length > 0,
});
```

Use `colour + existingBloom(beauty)` as the authored output. Keep the original bloom input, the basic `beauty` output for post-off, the existing tone transform, and the existing display-space FXAA. The tests used this order; blooming the shafts again lifts the room's black level. `sceneOutput` currently captures the authored node when constructed. On a change of `colour` identity, rebind that authored input, or dispose and recreate the output selector with `pipeline.outputColorTransform = true` and the new authored node. Cache composites by colour-node identity for the session; do not allocate a new graph every draw. Re-evaluate the selector even if the FXAA setting did not change. Do not leave the march connected behind a zero multiplier: a connected Three pass still renders.

| State | Shaft work |
| --- | --- |
| Medium, calm | One extra draw at one third of each drawing-buffer dimension; 32 base steps. |
| High, calm | One extra draw at half dimensions; 48 base steps. The addon jitters the sample count spatially. |
| Engaged, no warning | Same tier budget; 35% of calm gain. The near field also fades to protect the player. |
| Active hazard, `hush`, reduced flash, post off, or low | Original beauty node; zero shaft draws. A cold bypass allocates no shaft render target. |
| Shadows off, no valid sun/map, unsupported depth, or too small a buffer | Same bypass; retry on the next frame after a valid world/shadow draw. |

**Depth, ownership and lifetime.** Use the single-sample, ordinary WebGPU perspective depth and a shadow-casting directional sun with a 2D `LessEqualCompare` depth map. Geometry should write camera depth and actual blockers must cast into that sun map, including alpha-tested gaps where appropriate. A transparent sprite with depth writes disabled cannot occlude the march. The module borrows both inputs, the light and camera. It tracks replacement of the sun's map or the depth node's texture; ordinary resizing is handled by the addon. When changing world target, camera or sun, discard the old output graph and construct a new layer. At `NativeFrame.unbind`/scene teardown, release the selector and call `shafts.dispose()`; leave the world target and sun to their owners.

**Renderer boundary.** Build the import inside the native frame pack. `scripts/reference-fx/source-runtime.mjs` resolves all `three` imports there against `scripts/reference-fx/package.json` (**0.185.1**). Its addon and TSL nodes must share that same Three instance. The host manifest/lock specify **0.180.0** (which lacks this addon); the root `node_modules` inspected here is **0.187.0**. Keep the host WebGL2 path and its existing scene atmosphere. Do not layer this on Vale's existing volumetrics, a standalone scene's custom shadow atlas, or GreyWolf's WebGL fog. Leave those with their renderer owners.

`src/view/index.ts` supplies the dungeon sun, graphics settings and live clarity state; `src/view/webgpu/dungeon-output.js` selects between the ordinary and shaft composites, sharing the same bloom and tone transform. Each composite retains its own optional FXAA target so a warning changes the graph without allocating another one. `NativeFrame.unbind` releases both and forgets the previous sun. When changing the integration, regenerate the native pack and verify that the served `public/hd/fx-native/frame.mjs` contains the effect. The ordinary `npm run build` copies that pack; it does not regenerate it. Repeat the open/shut aperture, Crags/Reliquary warning, scene switch, resize, quality switch, and WebGL2 fallback checks on the combined checkout. Profile the moving party on target devices before enabling by default. See [the GI and geometry reference study](REFERENCE-STUDY.md).
