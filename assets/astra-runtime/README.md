# Astra runtime art

The originals in `assets/generated/astra` are a source archive pinned at feeder commit `796135612fdf1339d1d1723584871a536babac82` (batch 68). Its README describes production intent and the historical editions. The game requests only the content-addressed WebP files in `public/astra`, relative to its document. Sortie, Class Skills, Field Folio, the entry card and the HUD use the same catalog in the development server, Pages and the LAN package. A normal build needs no image tools or generation service.

`catalog.json` is the runtime allowlist. `provenance.json` links each edition to its PNG, exact crop, source and output hashes, final dimensions and snapshot. The original manifest records prompts, design evidence and generation rights. To rebake, see `scripts/astra/pack.py`. The baker follows the recorded replacement chains. Never assign a concept painting to a different live creature; an undiscovered or unmatched leaf remains text-only. Small combat glyphs, resource bars, grade text and actual special counts stay live.

Scene paintings illustrate the six route choices. In three dimensions only the Drove Road pigment, Wardrings cloud detail and Frozen/Rime actor finish have supplementary samples. Collision, base materials, environment maps, sun, hazard masks and ability timing remain owned by the game. Ultimate studies are inspection art, not combat billboards.

The Pages checkout skips the master archive; both the deployed game and its build are independent of those binaries. Full checkouts retain the sources for reproducible art validation. The party-frame medallions use tighter face crops than the larger selection portraits.
