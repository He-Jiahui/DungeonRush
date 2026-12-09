# DungeonRush icon art

`manifest.json` maps a content ID to a pixel rectangle in a WebP sheet. Coordinates start at the upper left. The UI sizes each rectangle independently of its rendered size; the image contains only the illustration. School tiles, rarity frames, status shapes, cooldowns, stacks and labels belong to the UI.

`PROVENANCE.json` is source documentation. Look up a content ID in `icons` for its grounding text, source, license, source cell and prompt reference. `sheets[promptRef]` contains the exact submitted prompt and SHA-256 of the original image in the MB-248 generation handoff. Rows and columns are one-based. The small Kenney marks identify the original pack member instead. Set emblems and special powers use their design IDs; consuming them does not require changing the gear rarity frames.

The build, dev server, Pages verifier and LAN package share `scripts/icon-files.mjs`. Only the WebPs and rectangle map are copied to the client. Use `npm run build:pages && npm run verify:pages` for the mounted static artifact. To reproduce the screen captures in fresh browser storage, run `node scripts/shots-ui-icons.mjs <output-directory>` after building Pages. The captures use seeded loot and statuses; the script also checks that losing one atlas restores only its legacy glyphs.

`atlas_mechanics.webp` contains eight distinct crops of previously delivered MB-252 field-guide paintings. For these individual images each provenance record identifies the source commit, path, SHA-256, design quote and crop rectangle `[left, top, width, height]` in original pixels. Each crop is downsampled to one 64 px square; no new artwork or alternate status mapping is required.

The HUD loads the original skill and status WebP editions from `hd/ui-skills` and `hd/ui-status`. The base atlases provide the immediate and offline fallback. Run `node scripts/original-icon-packs.mjs` to recover the exact original bytes from Git revision `e112e0c` in parts of at most 240,000 bytes. Class and equipment atlases already use the original files.
