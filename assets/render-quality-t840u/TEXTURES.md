# Shriven Crags terrain textures

These six repeating materials are the source tiles for the [Crags atlas bake](../../scripts/scene-bake/crags-textures.py). The game loads packed atlases, not all 19 source files. The scale below is the world width of one square tile; the normal strength is the preview scale.

| Surface / placement | Tile / normal strength | Albedo · sRGB | Normal · tangent +Y | Occlusion / roughness / metal | Source |
| --- | --- | --- | --- | --- | --- |
| Short meadow grass, roots and straw on unworn terraces | 1.50 m / 0.65 | [meadow-sward-albedo.webp](textures/meadow-sward-albedo.webp) | [meadow-sward-normal-gl.png](textures/meadow-sward-normal-gl.png) | [meadow-sward-orm.png](textures/meadow-sward-orm.png) | GPT Image 2.6 albedo; procedural blade relief, cavity and roughness. |
| Compacted trail soil and loose pebbles on switchbacks | 2.20 m / 0.82 | [gravel-trail-albedo.webp](textures/gravel-trail-albedo.webp) | [gravel-trail-normal-gl.png](textures/gravel-trail-normal-gl.png) | [gravel-trail-orm.png](textures/gravel-trail-orm.png) | All three from [Stony Dirt Path](https://polyhaven.com/a/stony_dirt_path), eye-candy.xyz, [CC0](https://polyhaven.com/license). |
| Damp shingle, saturated hollows and ruts | 1.30 m / 0.85 | [seep-mud-albedo.webp](textures/seep-mud-albedo.webp) | [seep-mud-normal-gl.png](textures/seep-mud-normal-gl.png) | [seep-mud-orm.png](textures/seep-mud-orm.png) | [Brown Mud 03](https://polyhaven.com/a/brown_mud_03), Rob Tuytel, [CC0](https://polyhaven.com/license). GPT Image 2.6 shoreline grain with procedural relief, cavity and roughness. |
| Feather and cushion moss on damp, sheltered banks | 0.95 m / 0.65 | [moss-bank-albedo.webp](textures/moss-bank-albedo.webp) | [moss-bank-normal-gl.png](textures/moss-bank-normal-gl.png) | [moss-bank-orm.png](textures/moss-bank-orm.png) | GPT Image 2.6 albedo; procedural frond relief, occlusion and damp-soil roughness. |
| Fractured rock on steep banks and exposed headwalls | 2.70 m / 1.00 | [crag-face-albedo.webp](textures/crag-face-albedo.webp) | [crag-face-normal-gl.png](textures/crag-face-normal-gl.png) | [crag-face-orm.png](textures/crag-face-orm.png) | All three from [Rock Face 03](https://polyhaven.com/a/rock_face_03), Dario Barresi and Rico Cilliers, [CC0](https://polyhaven.com/license). |
| Weathered hand-set flags at the abbey and settlement edges | 1.95 m / 0.90 | [abbey-flags-albedo.webp](textures/abbey-flags-albedo.webp) | [abbey-flags-normal-gl.png](textures/abbey-flags-normal-gl.png) | [abbey-flags-orm.png](textures/abbey-flags-orm.png) | GPT Image 2.6 albedo; procedural stone grain, recessed joints, occlusion and roughness. |

[ecology-variation.png](textures/ecology-variation.png) is an optional 384 × 384 **linear** RGB control texture. Source: procedural, seed `840`, using periodic warped noise and cellular fractures. At an 18 m repeat, R breaks up vegetation and trail shoulders, G varies moisture within wet areas, and B breaks up exposed mineral patches. Values near 0.5 are neutral. It is not a seventh atlas layer or a replacement for the level's wear, slope and water data.

The GPT Image 2.6 sources were generated through `imagegen-niuma` at high quality, then joined along low-error cuts using overlapping source pixels. Their companion maps are estimates, not scans. The CC0 sets use the artists' matching diffuse, OpenGL normal and ARM maps. The mud uses mineral grain from the generated shoreline only on exposed deposits; recessed silt stays smoother. The bake repairs downward-pointing mud normals, varies polish on exposed stone and trail grit, and separates live grass tips from thatch.

## Integration

- Each material has three aligned **480 × 480** maps. The opaque WebP albedo was filtered in linear light and encoded in sRGB. Use `SRGBColorSpace` for it only. The other two files are indexed PNGs with a separate 256-entry palette per map. Expand to RGB **before** filtering (Pillow `convert('RGB')`); the indices are not material values. Use `NoColorSpace`, matching UVs, repeat wrapping and mipmaps.
- Normals use OpenGL +Y. They were filtered as vectors, normalized and quantized by direction, without dithering. ORM is **R = ambient occlusion, G = perceptual roughness, B = metalness** (zero). Roughness is prefiltered independently of the cavities and normals. The central 90% ranges are 0.44–0.60 for mud and 0.80–0.89 for dry gravel. In a standalone `MeshStandardMaterial`, use the ORM for both `aoMap` and `roughnessMap`, with `roughness: 1` and `metalness: 0`.
- The Crags bake lays out meadow, trail, mud / moss, rock, paving in two rows with wrap gutters. Its surface atlas holds sRGB color and linear roughness in alpha. Its linear relief atlas holds normal XY and cavity in B. The shader uses wear, moisture and slope to place the layers. Do not apply the ORM channel order to either atlas.
- Source budget: **3,629,879 bytes** for 19 files, largest **230,149 bytes**. Keep each below 256,000 bytes. For standalone previews, an RGBA8 material with full mip chains costs about 3.52 MiB; all six plus the mask would use 21.84 MiB. These are not runtime atlas costs.

## Shipped Crags atlases

Run `python3 scripts/scene-bake/crags-textures.py` with NumPy and Pillow. The bake checks the 256,000-byte limit for every output before replacing any file. Both tiers use the same six sources and normalized UVs, with a 1/32 wrap gutter on every side of each cell. Color and relief can use different resolutions. Relief uses lossless WebP after quantizing the signed normal axes and cavity separately.

| Tier | Surface | Relief | Pair on disk | RGBA8 pair with mipmaps |
| --- | --- | --- | ---: | ---: |
| Full | [gorge-full-surface.webp](../../public/hd/crags-textures/gorge-full-surface.webp) 768 × 512 | [gorge-full-relief.webp](../../public/hd/crags-textures/gorge-full-relief.webp) 576 × 384 | 464,330 bytes | 3.12 MiB |
| Compact | [gorge-compact-surface.webp](../../public/hd/crags-textures/gorge-compact-surface.webp) 576 × 384 | [gorge-compact-relief.webp](../../public/hd/crags-textures/gorge-compact-relief.webp) 480 × 320 | 283,114 bytes | 1.91 MiB |

The last column estimates uncompressed texture storage for one selected pair. It excludes browser decode buffers, driver overhead and the other scene textures.
