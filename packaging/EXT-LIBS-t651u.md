# Ext libraries — 需求4 / t651u

## Clones (`/Volumes/Ext/worktrees/_ref/`)

| Clone | Upstream | License | Tip (shallow) | npm in DungeonRush |
| --- | --- | --- | --- | --- |
| `pmndrs__drei` | pmndrs/drei | MIT | cde4f6ae… | **No** (needs React + R3F) |
| `pmndrs__react-three-rapier` | pmndrs/react-three-rapier | MIT | ae5c3fed… | Via `@dimforge/rapier3d-compat@0.19.2` |
| `Mugen87__yuka` | Mugen87/yuka | MIT | 10591304… | `yuka@0.7.8` |
| `Alchemist0823__three.quarks` | Alchemist0823/three.quarks | MIT | 9d0445c5… | `three.quarks@0.18.0` |
| `pmndrs__react-postprocessing` | pmndrs/react-postprocessing | MIT | e07ef9a8… | **No** (R3F; existing `src/view/post.ts`) |
| `VAST-AI-Research__TripoSR` | VAST-AI-Research/TripoSR | MIT | 107cefdc… | Ext tool only (no weights in git) |
| `colyseus__colyseus` | colyseus/colyseus | MIT | 7ec712e9… | **No** — keep `ws` five-seat LAN |
| `mrdoob__codevember-2026` | mrdoob/codevember-2026 | MIT | aa3fa540… | Inventory; vendor later with attribution |

## Wired into the game

- `src/ai/yukaSteer.ts` — seek / arrive / flee helpers; exported from `src/ai/index.ts`
- `src/view/quarksLayer.ts` — BatchedRenderer accents; View mounts it; FxSystem crit/large hits call `burst`
- `src/physics/rapierReady.ts` — WASM smoke helper for future prop physics

## codevember-2026 useful days (WebGPU demos; pick later)

01 Fold, 02 Shatter, 03 Melt, 04 Tangle, 05 Moss, 06 Orrery, 07 Hollow, 08 Tesseract,
09 Membrane (+physics), 10 Caustic, 11 Rust, 12 Feather, 13 Labyrinth, 14 Tension,
15 Mirage, 16 Spore, 17 Kelp, 18 Pendulum, 19 Erosion. Prefer ideas / small MIT snippets
over wholesale WebGPU ports (DungeonRush is WebGLRenderer today).

## Colyseus vs LAN

Existing `src/net` + `src/server` + `ws` five-seat LAN works. Colyseus would be additive
room/matchmaking only if a later package needs it — do not rip the live protocol.
