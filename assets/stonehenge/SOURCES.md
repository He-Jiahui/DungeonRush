# Stonehenge Solstice

The source is `references/stonehenge-solstice/index.html` from meltthemanual/stonehenge-solstice, SHA-256 `a3d108753935a6fad03c9845d038a9d9f75ab5cd9405c06056132ba954ff31cf`. Its MIT notice is in `LICENSES/MIT-stonehenge-solstice.txt`.

`node scripts/scene-bake/solstice-runtime.mjs` regenerates the original geometry, material patches, vegetation, terrain and solar lighting in `scene.js`, and the playable surface in `navigation.json`. The scene adapter substitutes the game camera and shared frame clock for the reference viewer controls. The walkable region covers a radius of 101 metres around the monument. Defenders stand by the Heel Stone and the guardian appears inside the stone circle.

`public/scenes/solstice-r160.mjs` is `three@0.160.0/build/three.module.min.js`, SHA-256 `3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6`, under the three.js MIT license. `node scripts/check-solstice-source.mjs` compares the original and game environment at the Avenue and centre camera positions and saves PNGs and measurements under `playtest-out/source-scenes/stonehenge`.
