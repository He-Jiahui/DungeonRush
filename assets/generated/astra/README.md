# DungeonRush · Astra art library

The checkout keeps each image below 256,000 bytes at its recorded pixel dimensions. For a reduced PNG, `checkout_sha256` verifies the local file and `sha256` identifies the full-quality original in Git commit `e112e0c0d931ec0a48483b62903f87efbc6b054f`.

Batch 1 contains 50 original PNGs generated through Niuma. These are source references for later art work; the game does not load this directory. [MANIFEST.json](MANIFEST.json) records the exact prompt, design quote, source, generation settings, delivered dimensions and SHA-256 of each image.

| Folder | Batch 1 contents | Reading the art |
| --- | --- | --- |
| [heroes](heroes/) | 12 full-body sheets + 12 paired spec portraits | Each full-body sheet is 1024×1536. Each square `-spec-portraits` image has two independently croppable 512×1024 portraits; the manifest names the left and right specs. MB-246 already covers the base identities. |
| [enemies](enemies/) | 15 hostiles + the Hawkreeve’s friendly hunting hawk | Includes the Cindershod bowrider, all four crag elementals, all six MB-246 procedural exceptions and studies from the §5 families. An asset in this folder does not imply a new gameplay enemy. |
| [bosses](bosses/) | All 6 bosses in worldview §8.2 | High-quality vertical encounter paintings, 1024×1536. |
| [materials](materials/) | 4 opaque square repeats | Lichen ashlar, wet marble, water-ghost caustics and frozen shell. Use as color/surface references; no normal, roughness or opacity channels are supplied. |

The art is project-generated, not CC0. The library contains no third-party artwork. The provider occasionally returns a different aspect ratio from the requested one; the manifest distinguishes the request, original and final dimensions.

## Batch 2 · scene gap art

38 PNGs complement four source scenes and three sealed dungeons. Each entry's `source_scene_asset` identifies the source repository, commit and file the new art supplements. All four skies are horizontally wrapping 1536×1024 panoramas; the 12 road mattes and six dungeon paintings are 1536×1024. The 12 repeating surface textures and four opaque 2×2 prop/decal sheets are 1024×1024. Crop regions are in pixels. These are color assets, not engine integrations or PBR map sets.

| Folder | Source or scene | Contents |
| --- | --- | --- |
| [Ashwind: Drove Road](scenes/ashwind-steppe-drove-road/) | golden-line grassland | Gold-break storm sky, herd and ford views, camp and road surfaces, hoof marks |
| [Ashwind: Wardrings](scenes/ashwind-steppe-wardrings/) | stonehenge-solstice downland | Final rain shelf, ring and cairn overlooks, damaged stone, burnt track, strike scars |
| [Tallowgate](scenes/tallowgate/) | LanternTown | Curfew cloud, urban overlooks, rendering floor, gutter and brass inlay, chandler signs |
| [Shriven Crags](scenes/shriven-crags/) | unsung-vale | Cold dawn, pilgrim-road views, Worn Way and Scale paving, shrine ribbons |
| [Emberfall](scenes/emberfall-foundry/), [Reliquary](scenes/drowned-reliquary/), [Moonwake](scenes/moonwake-citadel/) | Worldview §§3.2–3.4 | Two mood backdrops per sealed dungeon |

## Batch 3 · graphic UI shell

40 flat, opaque UI illustrations. [Shell](ui/shell/) contains the title, menu and five-traveler hero banner. [Panels](ui/panels/) contains nine backings: party, class select, sortie, inventory, talents, records, neutral results, victory and defeat. Keep text and controls live; the manifest gives a measured `overlay_safe_area_px` for each background.

[Class standards](ui/crests/) are twelve square illustrations for selection cards. [Frames](ui/frames/) contains seven square rarity surrounds, a three-column tank/healer/damage surround sheet, and two resource-frame examples. Orange illustrates one special and gold two; the stars and half-full bars are static examples, not live data. [Loading vignettes](ui/loading/) cover all six dungeons with a quiet lower band for a localized tip. These are shell plates rather than replacements for the small MB-248 skill or equipment glyphs.

## Batch 4 · sets and special powers

[30 green set plates](items/sets/) cover the named MB-247 sets, with six individually locatable pieces per plate. The manifest records all 180 piece names, slot variants and crop rectangles. The two later classes have no authored sets in that design.

[12 special sheets](items/specials/) hold **105 individual 1024×1024 item illustrations**. Each `components` entry names the power, eligible grades, pictured grade, object, grounding text and exact `xywh` in its sheet. Sheets 01–11 have nine cells; sheet 12 has six. Crop without rescaling for the actual card. The illustrated objects are examples of how a power could be carried on gear, not additional canonical item bases. The frames use Batch 3's orange and gold display examples; their decorative stars do not specify a new gameplay roll.

The Batch 4 handoff also contains `BATCH-4-INDIVIDUAL-ITEMS.zip`: ready-to-use PNGs for the 105 specials and individual presentation crops for the 180 named set pieces, with a machine-readable index and checksums.

## Batch 5 · revisions and bestiary expansion

30 new PNGs: 15 revised editions and 15 new enemy references. Earlier files and manifest entries are retained for reproducibility. **The originals in the left column are superseded for future use by the revised editions on the right.** The archive and sheets from earlier batches still describe their original assets. Each new edition has a `replaces` path and input hash in the manifest.

| Superseded original | Current edition |
| --- | --- |
| [duskmote](enemies/duskmote.png) | [Revised PNG](enemies/duskmote-revised.png) |
| [crypt-leech](enemies/crypt-leech.png) | [Revised PNG](enemies/crypt-leech-revised.png) |
| [ashbinder-spec-portraits](heroes/ashbinder-spec-portraits.png) | [Revised PNG](heroes/ashbinder-spec-portraits-revised.png) |
| [vharn-the-unquenched](bosses/vharn-the-unquenched.png) | [Revised PNG](bosses/vharn-the-unquenched-revised.png) |
| [far-grazing-herds](scenes/ashwind-steppe-drove-road/far-grazing-herds.png) | [Revised PNG](scenes/ashwind-steppe-drove-road/far-grazing-herds-revised.png) |
| [ford-east-bank](scenes/ashwind-steppe-drove-road/ford-east-bank.png) | [Revised PNG](scenes/ashwind-steppe-drove-road/ford-east-bank-revised.png) |
| [stone-row-camp-overlook](scenes/ashwind-steppe-wardrings/stone-row-camp-overlook.png) | [Revised PNG](scenes/ashwind-steppe-wardrings/stone-row-camp-overlook-revised.png) |
| [drove-chalk-track](scenes/ashwind-steppe-drove-road/drove-chalk-track.png) | [Revised PNG](scenes/ashwind-steppe-drove-road/drove-chalk-track-revised.png) |
| [rarity-white](ui/frames/rarity-white.png) | [Revised PNG](ui/frames/rarity-white-revised.png) |
| [rarity-blue](ui/frames/rarity-blue.png) | [Revised PNG](ui/frames/rarity-blue-revised.png) |
| [rogue-standard](ui/crests/rogue-standard.png) | [Revised PNG](ui/crests/rogue-standard-revised.png) |
| [party-muster](ui/panels/party-muster.png) | [Revised PNG](ui/panels/party-muster-revised.png) |
| [emberfall-foundry-vignette](ui/loading/emberfall-foundry-vignette.png) | [Revised PNG](ui/loading/emberfall-foundry-vignette-revised.png) |
| [nobodys-coat](items/sets/nobodys-coat.png) | [Revised PNG](items/sets/nobodys-coat-revised.png) |
| [stillroom-kit](items/sets/stillroom-kit.png) | [Revised PNG](items/sets/stillroom-kit-revised.png) |

| Worldview bestiary | New creature studies |
| --- | --- |
| §5.1 Emberfall Foundry | [Deepwright Shieldbearer](enemies/deepwright-shieldbearer.png), [Shift Whistler](enemies/shift-whistler.png), [Cinderwraith](enemies/cinderwraith.png), [Clinker Tusker](enemies/clinker-tusker.png), [Slagheart](enemies/slagheart.png) |
| §5.2 Drowned Reliquary | [Cistern Mugger](enemies/cistern-mugger.png), [Pallweaver](enemies/pallweaver.png), [Brinebone](enemies/brinebone.png), [Brinecoil Tidewarden](enemies/brinecoil-tidewarden.png), [Gravekelp Snare](enemies/gravekelp-snare.png) |
| §5.3 Moonwake Citadel | [Watch-Horn Sentry](enemies/watch-horn-sentry.png), [Duskgaunt](enemies/duskgaunt.png), [Cloister Pard](enemies/cloister-pard.png), [Saddlebound Lancer](enemies/saddlebound-lancer.png), [Parapet Grotesque](enemies/parapet-grotesque.png) |

## Batch 6 · current editions and bestiary

30 PNGs: ten replacement plates and twenty new creature studies. For future use choose the current edition listed here. A special sheet replaces **the entire previous nine-card plate**; its component IDs and positions remain stable. Earlier images and earlier handoff archives retain their original bytes. `BATCH-6-SPECIAL-CARDS.zip` in the Batch 6 handoff contains the new individual 1024×1024 cards.

| Superseded | Current |
| --- | --- |
| [frozen-shell](materials/frozen-shell.png) | [frozen-shell-b6](materials/frozen-shell-b6.png) |
| [scale-ink-paving](scenes/shriven-crags/scale-ink-paving.png) | [scale-ink-paving-b6](scenes/shriven-crags/scale-ink-paving-b6.png) |
| [shift-whistler](enemies/shift-whistler.png) | [shift-whistler-b6](enemies/shift-whistler-b6.png) |
| [slagheart](enemies/slagheart.png) | [slagheart-b6](enemies/slagheart-b6.png) |
| [duskmote-revised](enemies/duskmote-revised.png) | [duskmote-b6](enemies/duskmote-b6.png) |
| [far-grazing-herds-revised](scenes/ashwind-steppe-drove-road/far-grazing-herds-revised.png) | [far-grazing-herds-b6](scenes/ashwind-steppe-drove-road/far-grazing-herds-b6.png) |
| [ford-east-bank-revised](scenes/ashwind-steppe-drove-road/ford-east-bank-revised.png) | [ford-east-bank-b6](scenes/ashwind-steppe-drove-road/ford-east-bank-b6.png) |
| [specials-01](items/specials/specials-01.png) | [specials-01-b6](items/specials/specials-01-b6.png) |
| [specials-02](items/specials/specials-02.png) | [specials-02-b6](items/specials/specials-02-b6.png) |
| [specials-09](items/specials/specials-09.png) | [specials-09-b6](items/specials/specials-09-b6.png) |

The [bestiary](enemies/) now covers all 27 V1 rows in worldview §§5.1–5.3 and 41 of the 60 named rows overall. New additions by dungeon:

- **Emberfall Foundry:** [Deepwright Arbalester](enemies/deepwright-arbalester.png), [Deepwright Oathward](enemies/deepwright-oathward.png), [Kindling](enemies/kindling.png), [Ash-Rat Pack](enemies/ash-rat-pack.png), [Slag Tapper](enemies/slag-tapper.png), [Founder-Stone](enemies/founder-stone.png).
- **Drowned Reliquary:** [Brinecoil Lancer](enemies/brinecoil-lancer.png), [Brinecoil Ebbsinger](enemies/brinecoil-ebbsinger.png), [Tidewraith](enemies/tidewraith.png), [Reliquary Crab](enemies/reliquary-crab.png), [Vault Eel](enemies/vault-eel.png), [Shroud Matron](enemies/shroud-matron.png), [Ossuary Hurler](enemies/ossuary-hurler.png).
- **Moonwake Citadel:** [Scriptorium Lector](enemies/scriptorium-lector.png), [Interred Watchman](enemies/interred-watchman.png), [Wanefed Almoner](enemies/wanefed-almoner.png), [Vigil-Shade](enemies/vigil-shade.png), [Umbral Mauler](enemies/umbral-mauler.png), [Vigil Pavisier](enemies/vigil-pavisier.png), [Crescent Seraph](enemies/crescent-seraph.png).

## Batch 7 · bestiary completion and first named lord

All **60 named creature rows in worldview §§5.1–5.3** now have a current study, including the design-only backlog. The 19 new studies complete the 11 remaining V2 and 8 backlog entries. The [Shiftmaster](bosses/the-shiftmaster.png) is the first §8.3 optional-lord concept, at high quality. These are art references; coverage does not imply that a creature or encounter is playable.

- **Emberfall Foundry:** [Pit Drover](enemies/pit-drover.png), [Kiln-Bear](enemies/kiln-bear.png), [Bellows Hand](enemies/bellows-hand.png), [Ingot Idol](enemies/ingot-idol.png), [Coal-Tick](enemies/coal-tick.png).
- **Drowned Reliquary:** [Pall-Spinner Brood](enemies/pall-spinner-brood.png), [Sallow Prior](enemies/sallow-prior.png), [Lurelight](enemies/lurelight.png), [Drift Bell](enemies/drift-bell.png), [Drownbloom](enemies/drownbloom.png).
- **Moonwake Citadel:** [Interred Pilgrim](enemies/interred-pilgrim.png), [Charnel Precentor](enemies/charnel-precentor.png), [Wanefed Abbess](enemies/wanefed-abbess.png), [Umbral Whisperer](enemies/umbral-whisperer.png), [Eclipsed Herald](enemies/eclipsed-herald.png), [Garth Aurochs](enemies/garth-aurochs.png), [Belfry Flight](enemies/belfry-flight.png), [Lesser Colossus](enemies/lesser-colossus.png), [Crag Bear](enemies/crag-bear.png).

Use these ten editions in place of the listed predecessors. Historical images and manifest records are preserved.

| Superseded | Current |
| --- | --- |
| [duskmote-b6](enemies/duskmote-b6.png) | [duskmote-b7](enemies/duskmote-b7.png) |
| [ash-rat-pack](enemies/ash-rat-pack.png) | [ash-rat-pack-b7](enemies/ash-rat-pack-b7.png) |
| [ossuary-hurler](enemies/ossuary-hurler.png) | [ossuary-hurler-b7](enemies/ossuary-hurler-b7.png) |
| [scriptorium-lector](enemies/scriptorium-lector.png) | [scriptorium-lector-b7](enemies/scriptorium-lector-b7.png) |
| [far-grazing-herds-b6](scenes/ashwind-steppe-drove-road/far-grazing-herds-b6.png) | [far-grazing-herds-b7](scenes/ashwind-steppe-drove-road/far-grazing-herds-b7.png) |
| [hunting-hawk](enemies/hunting-hawk.png) | [hunting-hawk-b7](enemies/hunting-hawk-b7.png) |
| [cistern-mugger](enemies/cistern-mugger.png) | [cistern-mugger-b7](enemies/cistern-mugger-b7.png) |
| [shroud-matron](enemies/shroud-matron.png) | [shroud-matron-b7](enemies/shroud-matron-b7.png) |
| [sallow-leech-keeper](enemies/sallow-leech-keeper.png) | [sallow-leech-keeper-b7](enemies/sallow-leech-keeper-b7.png) |
| [founder-stone](enemies/founder-stone.png) | [founder-stone-b7](enemies/founder-stone-b7.png) |

## Batch 8 · optional lords, backlog bosses and status materials

The 60 bestiary entries still have distinct current plates. Use the ten revisions below; the predecessor files remain available for comparison.

| Superseded plate | Current edition |
| --- | --- |
| [ash-rat-pack-b7](enemies/ash-rat-pack-b7.png) | [Ash-Rat Pack](enemies/ash-rat-pack-b8.png) |
| [cistern-mugger-b7](enemies/cistern-mugger-b7.png) | [Cistern Mugger](enemies/cistern-mugger-b8.png) |
| [ingot-idol](enemies/ingot-idol.png) | [Ingot Idol](enemies/ingot-idol-b8.png) |
| [sallow-prior](enemies/sallow-prior.png) | [Sallow Prior](enemies/sallow-prior-b8.png) |
| [eclipsed-herald](enemies/eclipsed-herald.png) | [Eclipsed Herald](enemies/eclipsed-herald-b8.png) |
| [interred-pilgrim](enemies/interred-pilgrim.png) | [Interred Pilgrim](enemies/interred-pilgrim-b8.png) |
| [bellows-hand](enemies/bellows-hand.png) | [Bellows Hand](enemies/bellows-hand-b8.png) |
| [wanefed-abbess](enemies/wanefed-abbess.png) | [Wanefed Abbess](enemies/wanefed-abbess-b8.png) |
| [garth-aurochs](enemies/garth-aurochs.png) | [Garth Aurochs](enemies/garth-aurochs-b8.png) |
| [slag-tapper](enemies/slag-tapper.png) | [Slag Tapper](enemies/slag-tapper-b8.png) |

- **Boss concepts:** [The Pall-Mother](bosses/the-pall-mother.png), [The Last Marshal](bosses/the-last-marshal.png), [The Tribunal](bosses/the-tribunal.png), [The Bell-Thief](bosses/the-bell-thief.png), [The First Herald](bosses/the-first-herald.png). With [The Shiftmaster](bosses/the-shiftmaster.png), all three §8.3 proposed lords and three §8.4 unscheduled bosses now have key art. These titles do not indicate playable encounters.
- **Debuff materials:** [rime-knee-boundary](materials/overlays/rime-knee-boundary.png), [calcify-three-stacks](materials/overlays/calcify-three-stacks.png), [petrified-foundry-basalt](materials/overlays/petrified-foundry-basalt.png), [petrified-reliquary-marble](materials/overlays/petrified-reliquary-marble.png), [petrified-moonwake-ashlar](materials/overlays/petrified-moonwake-ashlar.png), [phased-afterimage](materials/overlays/phased-afterimage.png), [veil-low-strength](materials/overlays/veil-low-strength.png). Together with [Frozen](materials/frozen-shell-b6.png) these cover all six §9.3 states. The three petrified close-ups show non-emissive basalt, marble and ashlar. These opaque actor studies describe appearance; they are not tileable maps or runtime shaders.
- **Companion help:** [companion-run-loan](ui/companions/companion-run-loan.png), [companion-seat-order](ui/companions/companion-seat-order.png), [companion-standard-issue](ui/companions/companion-standard-issue.png). MB-242 §D gear loan, allocation order and fallback. Each flat plate leaves room for localized copy.
- **Scene prop surfaces:** [ringbreaker-cart-tollmark](scenes/ashwind-steppe-drove-road/ringbreaker-cart-tollmark.png), [wickless-lamp-shutter](scenes/tallowgate/wickless-lamp-shutter.png), [counting-hall-seal-rack](scenes/tallowgate/counting-hall-seal-rack.png), [hosteller-guest-bowl](scenes/shriven-crags/hosteller-guest-bowl.png), [weigher-scale-pan](scenes/shriven-crags/weigher-scale-pan.png). Single-face painted references for local props; the manifest identifies the migrated look references by file and revision. No source pixels, UV layouts or PBR channel packs are supplied.

## Batch 9 · status releases, companion rules and scene props

All six worldview §9.3 statuses now have a two-moment end-cue illustration in addition to the active-state studies. The frozen release shows the detonated variant. These are static art references, not animations or timed shader specifications.

| Current replacement | Previous edition |
| --- | --- |
| [Eclipsed Herald](enemies/eclipsed-herald-b9.png) | [eclipsed-herald-b8](enemies/eclipsed-herald-b8.png) |
| [Cistern Mugger](enemies/cistern-mugger-b9.png) | [cistern-mugger-b8](enemies/cistern-mugger-b8.png) |
| [veil-low-strength-b9](materials/overlays/veil-low-strength-b9.png) | [veil-low-strength](materials/overlays/veil-low-strength.png) |
| [wickless-lamp-shutter-b9](scenes/tallowgate/wickless-lamp-shutter-b9.png) | [wickless-lamp-shutter](scenes/tallowgate/wickless-lamp-shutter.png) |
| [companion-seat-order-b9](ui/companions/companion-seat-order-b9.png) | [companion-seat-order](ui/companions/companion-seat-order.png) |
| [calcify-three-stacks-b9](materials/overlays/calcify-three-stacks-b9.png) | [calcify-three-stacks](materials/overlays/calcify-three-stacks.png) |
| [petrified-moonwake-ashlar-b9](materials/overlays/petrified-moonwake-ashlar-b9.png) | [petrified-moonwake-ashlar](materials/overlays/petrified-moonwake-ashlar.png) |
| [counting-hall-seal-rack-b9](scenes/tallowgate/counting-hall-seal-rack-b9.png) | [counting-hall-seal-rack](scenes/tallowgate/counting-hall-seal-rack.png) |
| [hosteller-guest-bowl-b9](scenes/shriven-crags/hosteller-guest-bowl-b9.png) | [hosteller-guest-bowl](scenes/shriven-crags/hosteller-guest-bowl.png) |
| [The Pall-Mother](bosses/the-pall-mother-b9.png) | [the-pall-mother](bosses/the-pall-mother.png) |

- **Status end cues:** [frozen-detonation-release](materials/overlays/frozen-detonation-release.png), [rime-release-at-feet](materials/overlays/rime-release-at-feet.png), [calcify-receding-front](materials/overlays/calcify-receding-front.png), [petrified-release-fracture](materials/overlays/petrified-release-fracture.png), [phased-return-to-solid](materials/overlays/phased-return-to-solid.png), [veil-fade-to-solid](materials/overlays/veil-fade-to-solid.png).
- **Companion help: pooled seated bags, eligible gear and the fixed run plan:** [loan-seated-bag-pool](ui/companions/loan-seated-bag-pool.png), [loan-class-eligibility](ui/companions/loan-class-eligibility.png), [loan-run-plan-frozen](ui/companions/loan-run-plan-frozen.png).
- **Ashwind: Drove Road and Wardrings:** [wagon-ring-felt-awning](scenes/ashwind-steppe-drove-road/wagon-ring-felt-awning.png), [branding-ground-stake-cap](scenes/ashwind-steppe-drove-road/branding-ground-stake-cap.png), [leaning-ring-fallen-lintel](scenes/ashwind-steppe-wardrings/leaning-ring-fallen-lintel.png).
- **Tallowgate:** [tollgate-chained-strongbox](scenes/tallowgate/tollgate-chained-strongbox.png), [chandlers-candle-rack](scenes/tallowgate/chandlers-candle-rack.png), [assay-square-sewer-grate](scenes/tallowgate/assay-square-sewer-grate.png), [snuffed-quarter-wellhead](scenes/tallowgate/snuffed-quarter-wellhead.png), [dousing-floor-vat-rim](scenes/tallowgate/dousing-floor-vat-rim.png).
- **Shriven Crags:** [guest-hall-stone-table](scenes/shriven-crags/guest-hall-stone-table.png), [cloister-arch-break](scenes/shriven-crags/cloister-arch-break.png), [cloister-bridge-coping](scenes/shriven-crags/cloister-bridge-coping.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 10 · status distinctions, companion ownership and scene dressing

The normal Frozen release is separate from the detonator flash. The other two new status references compare Chilled with Rime and show the Phased look on an Unmoored party member. These are visual references; use the design for mechanics.

| Current replacement | Previous edition |
| --- | --- |
| [Cistern Mugger](enemies/cistern-mugger-b10.png) | [cistern-mugger-b9](enemies/cistern-mugger-b9.png) |
| [petrified-release-fracture-b10](materials/overlays/petrified-release-fracture-b10.png) | [petrified-release-fracture](materials/overlays/petrified-release-fracture.png) |
| [loan-run-plan-frozen-b10](ui/companions/loan-run-plan-frozen-b10.png) | [loan-run-plan-frozen](ui/companions/loan-run-plan-frozen.png) |
| [leaning-ring-fallen-lintel-b10](scenes/ashwind-steppe-wardrings/leaning-ring-fallen-lintel-b10.png) | [leaning-ring-fallen-lintel](scenes/ashwind-steppe-wardrings/leaning-ring-fallen-lintel.png) |
| [cloister-bridge-coping-b10](scenes/shriven-crags/cloister-bridge-coping-b10.png) | [cloister-bridge-coping](scenes/shriven-crags/cloister-bridge-coping.png) |
| [rime-release-at-feet-b10](materials/overlays/rime-release-at-feet-b10.png) | [rime-release-at-feet](materials/overlays/rime-release-at-feet.png) |
| [branding-ground-stake-cap-b10](scenes/ashwind-steppe-drove-road/branding-ground-stake-cap-b10.png) | [branding-ground-stake-cap](scenes/ashwind-steppe-drove-road/branding-ground-stake-cap.png) |
| [wagon-ring-felt-awning-b10](scenes/ashwind-steppe-drove-road/wagon-ring-felt-awning-b10.png) | [wagon-ring-felt-awning](scenes/ashwind-steppe-drove-road/wagon-ring-felt-awning.png) |
| [tollgate-chained-strongbox-b10](scenes/tallowgate/tollgate-chained-strongbox-b10.png) | [tollgate-chained-strongbox](scenes/tallowgate/tollgate-chained-strongbox.png) |
| [guest-hall-stone-table-b10](scenes/shriven-crags/guest-hall-stone-table-b10.png) | [guest-hall-stone-table](scenes/shriven-crags/guest-hall-stone-table.png) |

- **Status distinctions:** [frozen-ordinary-expiry](materials/overlays/frozen-ordinary-expiry.png), [chilled-warning-vs-rime](materials/overlays/chilled-warning-vs-rime.png), [unmoored-party-member](materials/overlays/unmoored-party-member.png).
- **Companion help: takeover and loan ownership:** [loan-takeover-keeps-kit](ui/companions/loan-takeover-keeps-kit.png), [loan-owner-visible](ui/companions/loan-owner-visible.png).
- **Ashwind: Drove Road and Wardrings:** [wagon-ring-water-skin](scenes/ashwind-steppe-drove-road/wagon-ring-water-skin.png), [long-grass-skull-marker](scenes/ashwind-steppe-drove-road/long-grass-skull-marker.png), [branding-ground-pen-lashing](scenes/ashwind-steppe-drove-road/branding-ground-pen-lashing.png), [shelfcloud-cairn-capstone](scenes/ashwind-steppe-wardrings/shelfcloud-cairn-capstone.png), [stone-row-flower-foot](scenes/ashwind-steppe-wardrings/stone-row-flower-foot.png).
- **Tallowgate:** [tollgate-yard-notice-board](scenes/tallowgate/tollgate-yard-notice-board.png), [watchgate-curfew-bell](scenes/tallowgate/watchgate-curfew-bell.png), [assay-stall-awning](scenes/tallowgate/assay-stall-awning.png), [snuffed-fence-handcart](scenes/tallowgate/snuffed-fence-handcart.png), [dousing-floor-ladle](scenes/tallowgate/dousing-floor-ladle.png).
- **Shriven Crags:** [roadfoot-shrine-waystone](scenes/shriven-crags/roadfoot-shrine-waystone.png), [switchback-nest-ledge](scenes/shriven-crags/switchback-nest-ledge.png), [cloister-hermit-threshold](scenes/shriven-crags/cloister-hermit-threshold.png), [cloister-ivy-pier](scenes/shriven-crags/cloister-ivy-pier.png), [scale-gate-arch-seat](scenes/shriven-crags/scale-gate-arch-seat.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 11 · overlay interactions, loan rules and room props

The Priest’s self-veil is shown at low strength. Two before/after studies show a frozen Tidewraith becoming opaque and Calcify suppressing Phased on an Unmoored party member. These are visual references; use the design for mechanics.

| Current replacement | Previous edition |
| --- | --- |
| [Cistern Mugger](enemies/cistern-mugger-b11.png) | [cistern-mugger-b10](enemies/cistern-mugger-b10.png) |
| [loan-owner-visible-b11](ui/companions/loan-owner-visible-b11.png) | [loan-owner-visible](ui/companions/loan-owner-visible.png) |
| [snuffed-fence-handcart-b11](scenes/tallowgate/snuffed-fence-handcart-b11.png) | [snuffed-fence-handcart](scenes/tallowgate/snuffed-fence-handcart.png) |
| [stone-row-flower-foot-b11](scenes/ashwind-steppe-wardrings/stone-row-flower-foot-b11.png) | [stone-row-flower-foot](scenes/ashwind-steppe-wardrings/stone-row-flower-foot.png) |
| [scale-gate-arch-seat-b11](scenes/shriven-crags/scale-gate-arch-seat-b11.png) | [scale-gate-arch-seat](scenes/shriven-crags/scale-gate-arch-seat.png) |
| [wagon-ring-water-skin-b11](scenes/ashwind-steppe-drove-road/wagon-ring-water-skin-b11.png) | [wagon-ring-water-skin](scenes/ashwind-steppe-drove-road/wagon-ring-water-skin.png) |
| [dousing-floor-ladle-b11](scenes/tallowgate/dousing-floor-ladle-b11.png) | [dousing-floor-ladle](scenes/tallowgate/dousing-floor-ladle.png) |
| [shelfcloud-cairn-capstone-b11](scenes/ashwind-steppe-wardrings/shelfcloud-cairn-capstone-b11.png) | [shelfcloud-cairn-capstone](scenes/ashwind-steppe-wardrings/shelfcloud-cairn-capstone.png) |
| [loan-takeover-keeps-kit-b11](ui/companions/loan-takeover-keeps-kit-b11.png) | [loan-takeover-keeps-kit](ui/companions/loan-takeover-keeps-kit.png) |
| [tollgate-yard-notice-board-b11](scenes/tallowgate/tollgate-yard-notice-board-b11.png) | [tollgate-yard-notice-board](scenes/tallowgate/tollgate-yard-notice-board.png) |

- **Class and overlay interactions:** [priest-self-veil](materials/overlays/priest-self-veil.png), [frozen-tidewraith-opacity](materials/overlays/frozen-tidewraith-opacity.png), [calcify-over-unmoored](materials/overlays/calcify-over-unmoored.png).
- **Companion help: lender departure and single-item claims:** [loan-departed-owner](ui/companions/loan-departed-owner.png), [loan-single-claim](ui/companions/loan-single-claim.png).
- **Ashwind: Drove Road and Wardrings:** [dry-ford-driftwood](scenes/ashwind-steppe-drove-road/dry-ford-driftwood.png), [wagon-ring-pony-tether](scenes/ashwind-steppe-drove-road/wagon-ring-pony-tether.png), [longgrass-thorn-brake](scenes/ashwind-steppe-drove-road/longgrass-thorn-brake.png), [leaning-ring-ditch-lip](scenes/ashwind-steppe-wardrings/leaning-ring-ditch-lip.png), [ford-reed-lip](scenes/ashwind-steppe-drove-road/ford-reed-lip.png).
- **Tallowgate:** [tollgate-pivot-bar](scenes/tallowgate/tollgate-pivot-bar.png), [snuffed-washing-line](scenes/tallowgate/snuffed-washing-line.png), [counting-hall-chandelier](scenes/tallowgate/counting-hall-chandelier.png), [watchgate-clipped-tree-tub](scenes/tallowgate/watchgate-clipped-tree-tub.png), [chandlers-barricade-brazier](scenes/tallowgate/chandlers-barricade-brazier.png).
- **Shriven Crags:** [veilwater-plunge-pool-lip](scenes/shriven-crags/veilwater-plunge-pool-lip.png), [meadow-fallen-shrine](scenes/shriven-crags/meadow-fallen-shrine.png), [switchback-scree-chute](scenes/shriven-crags/switchback-scree-chute.png), [cloister-vault-sapling](scenes/shriven-crags/cloister-vault-sapling.png), [weighing-floor-colossus-foot](scenes/shriven-crags/weighing-floor-colossus-foot.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 12 · passage skins, overlay interactions and companion equipment

All 13 proposed door skins in the three level design files have dedicated color and silhouette references. These depict closed passages (including temporary arena locks); each manifest entry lists every applicable door ID. There are 18 placements, not 18 different skins. No concept changes when a door opens or how collision works.

| Current replacement | Previous edition |
| --- | --- |
| [Cistern Mugger](enemies/cistern-mugger-b12.png) | [cistern-mugger-b11](enemies/cistern-mugger-b11.png) |
| [loan-single-claim-b12](ui/companions/loan-single-claim-b12.png) | [loan-single-claim](ui/companions/loan-single-claim.png) |
| [tollgate-pivot-bar-b12](scenes/tallowgate/tollgate-pivot-bar-b12.png) | [tollgate-pivot-bar](scenes/tallowgate/tollgate-pivot-bar.png) |
| [ford-reed-lip-b12](scenes/ashwind-steppe-drove-road/ford-reed-lip-b12.png) | [ford-reed-lip](scenes/ashwind-steppe-drove-road/ford-reed-lip.png) |
| [weighing-floor-colossus-foot-b12](scenes/shriven-crags/weighing-floor-colossus-foot-b12.png) | [weighing-floor-colossus-foot](scenes/shriven-crags/weighing-floor-colossus-foot.png) |
| [veilwater-plunge-pool-lip-b12](scenes/shriven-crags/veilwater-plunge-pool-lip-b12.png) | [veilwater-plunge-pool-lip](scenes/shriven-crags/veilwater-plunge-pool-lip.png) |
| [counting-hall-chandelier-b12](scenes/tallowgate/counting-hall-chandelier-b12.png) | [counting-hall-chandelier](scenes/tallowgate/counting-hall-chandelier.png) |
| [watchgate-clipped-tree-tub-b12](scenes/tallowgate/watchgate-clipped-tree-tub-b12.png) | [watchgate-clipped-tree-tub](scenes/tallowgate/watchgate-clipped-tree-tub.png) |
| [longgrass-thorn-brake-b12](scenes/ashwind-steppe-drove-road/longgrass-thorn-brake-b12.png) | [longgrass-thorn-brake](scenes/ashwind-steppe-drove-road/longgrass-thorn-brake.png) |
| [switchback-scree-chute-b12](scenes/shriven-crags/switchback-scree-chute-b12.png) | [switchback-scree-chute](scenes/shriven-crags/switchback-scree-chute.png) |

- **Status and skin interactions:** [frozen-graven-surface](materials/overlays/frozen-graven-surface.png), [frozen-cinderwraith-surface](materials/overlays/frozen-cinderwraith-surface.png), [frozen-burn-aura-tint](materials/overlays/frozen-burn-aura-tint.png), [petrified-emissives-off](materials/overlays/petrified-emissives-off.png), [veil-restored-after-rime](materials/overlays/veil-restored-after-rime.png).
- **Companion help: class-owner pass and source tiebreak:** [loan-class-owner-pass](ui/companions/loan-class-owner-pass.png), [loan-source-tiebreak](ui/companions/loan-source-tiebreak.png).
- **Ashwind: Drove Road and Wardrings:** [door-firebreak](scenes/ashwind-steppe-drove-road/door-firebreak.png), [door-thornbrake](scenes/ashwind-steppe-drove-road/door-thornbrake.png), [door-drovegate](scenes/ashwind-steppe-drove-road/door-drovegate.png), [door-stonegate](scenes/ashwind-steppe-wardrings/door-stonegate.png).
- **Tallowgate:** [door-marketchain](scenes/tallowgate/door-marketchain.png), [door-alleygate](scenes/tallowgate/door-alleygate.png), [door-warehouse](scenes/tallowgate/door-warehouse.png), [door-portcullis](scenes/tallowgate/door-portcullis.png), [door-halldoors](scenes/tallowgate/door-halldoors.png).
- **Shriven Crags:** [door-mistwall](scenes/shriven-crags/door-mistwall.png), [door-rockfall](scenes/shriven-crags/door-rockfall.png), [door-cloistergate](scenes/shriven-crags/door-cloistergate.png), [door-lightcurtain](scenes/shriven-crags/door-lightcurtain.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 13 · dungeon beats, VFX motifs and companion duties

Eight beat studies span the six dungeons in the new MB-249 handoff. Six paired stroke sheets cover all twelve MB-251 class motifs. Four MB-242 cards illustrate companion decisions; two material studies show how identity and targeting remain readable through a status. These are art references for the written designs.

| Current replacement | Previous edition |
| --- | --- |
| [Cistern Mugger](enemies/cistern-mugger-b13.png) | [cistern-mugger-b12](enemies/cistern-mugger-b12.png) |
| [veil-restored-after-rime-b13](materials/overlays/veil-restored-after-rime-b13.png) | [veil-restored-after-rime](materials/overlays/veil-restored-after-rime.png) |
| [loan-class-owner-pass-b13](ui/companions/loan-class-owner-pass-b13.png) | [loan-class-owner-pass](ui/companions/loan-class-owner-pass.png) |
| [door-firebreak-b13](scenes/ashwind-steppe-drove-road/door-firebreak-b13.png) | [door-firebreak](scenes/ashwind-steppe-drove-road/door-firebreak.png) |
| [door-stonegate-b13](scenes/ashwind-steppe-wardrings/door-stonegate-b13.png) | [door-stonegate](scenes/ashwind-steppe-wardrings/door-stonegate.png) |
| [door-mistwall-b13](scenes/shriven-crags/door-mistwall-b13.png) | [door-mistwall](scenes/shriven-crags/door-mistwall.png) |
| [door-lightcurtain-b13](scenes/shriven-crags/door-lightcurtain-b13.png) | [door-lightcurtain](scenes/shriven-crags/door-lightcurtain.png) |
| [door-warehouse-b13](scenes/tallowgate/door-warehouse-b13.png) | [door-warehouse](scenes/tallowgate/door-warehouse.png) |
| [petrified-emissives-off-b13](materials/overlays/petrified-emissives-off-b13.png) | [petrified-emissives-off](materials/overlays/petrified-emissives-off.png) |
| [loan-source-tiebreak-b13](ui/companions/loan-source-tiebreak-b13.png) | [loan-source-tiebreak](ui/companions/loan-source-tiebreak.png) |

- **Status readability:** [petrified-party-identity-rim](materials/overlays/petrified-party-identity-rim.png), [phased-hostile-ground-ring](materials/overlays/phased-hostile-ground-ring.png).
- **MB-249 interactables and rooms:** [cold-hand-hot-hand](gameplay/beats/cold-hand-hot-hand.png), [jam-bellows-beams](gameplay/beats/jam-bellows-beams.png), [raise-the-font](gameplay/beats/raise-the-font.png), [last-bell-niche](gameplay/beats/last-bell-niche.png), [feed-the-moonwell](gameplay/beats/feed-the-moonwell.png), [rewedge-the-leaning-ring](scenes/ashwind-steppe-wardrings/rewedge-the-leaning-ring.png), [assay-false-weight](scenes/tallowgate/assay-false-weight.png), [veilwater-prayer-knots](scenes/shriven-crags/veilwater-prayer-knots.png).
- **MB-251 paired class stroke studies:** [motif-rivet-and-hairline](vfx/motifs/motif-rivet-and-hairline.png), [motif-facet-and-bellrim](vfx/motifs/motif-facet-and-bellrim.png), [motif-tally-and-quill](vfx/motifs/motif-tally-and-quill.png), [motif-ribbon-and-chain](vfx/motifs/motif-ribbon-and-chain.png), [motif-fletch-and-fork](vfx/motifs/motif-fletch-and-fork.png), [motif-grain-and-feather](vfx/motifs/motif-grain-and-feather.png).
- **MB-242 companion duty help:** [human-kick-hold](ui/companions/human-kick-hold.png), [counted-plate-near-slot](ui/companions/counted-plate-near-slot.png), [spread-fixed-human](ui/companions/spread-fixed-human.png), [forecast-triage](ui/companions/forecast-triage.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 14 · hostile warning verbs and companion decisions

Thirteen MB-251 sheets depict the ground or overhead mark for each warning verb in §4.9.1. They are static appearance references; full authored timing and audio remain in the design. Three new encounter studies cover the Crucible, Drowned Choir and Count-keepers.

| Current replacement | Previous edition |
| --- | --- |
| [petrified-party-identity-rim-b14](materials/overlays/petrified-party-identity-rim-b14.png) | [petrified-party-identity-rim](materials/overlays/petrified-party-identity-rim.png) |
| [jam-bellows-beams-b14](gameplay/beats/jam-bellows-beams-b14.png) | [jam-bellows-beams](gameplay/beats/jam-bellows-beams.png) |
| [raise-the-font-b14](gameplay/beats/raise-the-font-b14.png) | [raise-the-font](gameplay/beats/raise-the-font.png) |
| [motif-grain-and-feather-b14](vfx/motifs/motif-grain-and-feather-b14.png) | [motif-grain-and-feather](vfx/motifs/motif-grain-and-feather.png) |
| [human-kick-hold-b14](ui/companions/human-kick-hold-b14.png) | [human-kick-hold](ui/companions/human-kick-hold.png) |
| [last-bell-niche-b14](gameplay/beats/last-bell-niche-b14.png) | [last-bell-niche](gameplay/beats/last-bell-niche.png) |
| [motif-tally-and-quill-b14](vfx/motifs/motif-tally-and-quill-b14.png) | [motif-tally-and-quill](vfx/motifs/motif-tally-and-quill.png) |
| [counted-plate-near-slot-b14](ui/companions/counted-plate-near-slot-b14.png) | [counted-plate-near-slot](ui/companions/counted-plate-near-slot.png) |
| [assay-false-weight-b14](scenes/tallowgate/assay-false-weight-b14.png) | [assay-false-weight](scenes/tallowgate/assay-false-weight.png) |
| [veilwater-prayer-knots-b14](scenes/shriven-crags/veilwater-prayer-knots-b14.png) | [veilwater-prayer-knots](scenes/shriven-crags/veilwater-prayer-knots.png) |

- **Status and movement:** [petrified-before-frozen](materials/overlays/petrified-before-frozen.png), [calcify-walking-pose](materials/overlays/calcify-walking-pose.png).
- **MB-249 encounters:** [crucible-tip-levers](gameplay/beats/crucible-tip-levers.png), [four-choir-voices](gameplay/beats/four-choir-voices.png), [count-keepers-desks](gameplay/beats/count-keepers-desks.png).
- **MB-251 hostile verbs:** [tell-avoid](vfx/hostile-verbs/tell-avoid.png), [tell-frontal](vfx/hostile-verbs/tell-frontal.png), [tell-tankbuster](vfx/hostile-verbs/tell-tankbuster.png), [tell-spread](vfx/hostile-verbs/tell-spread.png), [tell-stack](vfx/hostile-verbs/tell-stack.png), [tell-soak](vfx/hostile-verbs/tell-soak.png), [tell-interrupt](vfx/hostile-verbs/tell-interrupt.png), [tell-jump](vfx/hostile-verbs/tell-jump.png), [tell-gap](vfx/hostile-verbs/tell-gap.png), [tell-hide](vfx/hostile-verbs/tell-hide.png), [tell-swap](vfx/hostile-verbs/tell-swap.png), [tell-brace](vfx/hostile-verbs/tell-brace.png), [tell-switch](vfx/hostile-verbs/tell-switch.png).
- **MB-242 tank and defensive decisions:** [human-tank-leads](ui/companions/human-tank-leads.png), [forecast-guard-size](ui/companions/forecast-guard-size.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 15 · mid-boss objectives and VFX timing

Six high-quality encounter plates show what the player interacts with during each MB-249 mid-boss fight. Seven static strips illustrate every timing beat in MB-251 §4.4; their manifest entries preserve the specified envelopes. Neither encounter code nor animated effects are included.

| Current replacement | Previous edition |
| --- | --- |
| [tell-brace-b15](vfx/hostile-verbs/tell-brace-b15.png) | [tell-brace](vfx/hostile-verbs/tell-brace.png) |
| [tell-swap-b15](vfx/hostile-verbs/tell-swap-b15.png) | [tell-swap](vfx/hostile-verbs/tell-swap.png) |
| [four-choir-voices-b15](gameplay/beats/four-choir-voices-b15.png) | [four-choir-voices](gameplay/beats/four-choir-voices.png) |
| [calcify-walking-pose-b15](materials/overlays/calcify-walking-pose-b15.png) | [calcify-walking-pose](materials/overlays/calcify-walking-pose.png) |
| [forecast-guard-size-b15](ui/companions/forecast-guard-size-b15.png) | [forecast-guard-size](ui/companions/forecast-guard-size.png) |
| [tell-soak-b15](vfx/hostile-verbs/tell-soak-b15.png) | [tell-soak](vfx/hostile-verbs/tell-soak.png) |
| [tell-jump-b15](vfx/hostile-verbs/tell-jump-b15.png) | [tell-jump](vfx/hostile-verbs/tell-jump.png) |
| [tell-hide-b15](vfx/hostile-verbs/tell-hide-b15.png) | [tell-hide](vfx/hostile-verbs/tell-hide.png) |
| [crucible-tip-levers-b15](gameplay/beats/crucible-tip-levers-b15.png) | [crucible-tip-levers](gameplay/beats/crucible-tip-levers.png) |
| [count-keepers-desks-b15](gameplay/beats/count-keepers-desks-b15.png) | [count-keepers-desks](gameplay/beats/count-keepers-desks.png) |

- **Status priority and held poses:** [frozen-caught-midstep](materials/overlays/frozen-caught-midstep.png), [phased-outranks-rime](materials/overlays/phased-outranks-rime.png), [calcify-returns-after-frozen](materials/overlays/calcify-returns-after-frozen.png).
- **MB-249 mid-boss objectives:** [bank-the-kiln-braziers](gameplay/beats/bank-the-kiln-braziers.png), [ring-the-cistern-threshold](gameplay/beats/ring-the-cistern-threshold.png), [ring-ostric-down](gameplay/beats/ring-ostric-down.png), [raise-the-hobble-stake](scenes/ashwind-steppe-drove-road/raise-the-hobble-stake.png), [burn-the-vat-spills](scenes/tallowgate/burn-the-vat-spills.png), [hosteller-keep-a-seat](scenes/shriven-crags/hosteller-keep-a-seat.png).
- **MB-251 timing envelopes:** [envelope-tick](vfx/envelopes/envelope-tick.png), [envelope-snap](vfx/envelopes/envelope-snap.png), [envelope-sweep](vfx/envelopes/envelope-sweep.png), [envelope-swell](vfx/envelopes/envelope-swell.png), [envelope-drop](vfx/envelopes/envelope-drop.png), [envelope-pulse](vfx/envelopes/envelope-pulse.png), [envelope-hold](vfx/envelopes/envelope-hold.png).
- **MB-242 companion formation and duties:** [tank-leash-wait](ui/companions/tank-leash-wait.png), [boss-start-gather](ui/companions/boss-start-gather.png), [twin-brand-opposite](ui/companions/twin-brand-opposite.png), [tank-mark-away-and-back](ui/companions/tank-mark-away-and-back.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 16 · final-boss payoffs and ground-signal contrast

Six high-quality encounter plates show how earlier choices affect each MB-249 final boss. Six reference floors compare MB-251’s per-scene warning and friendly-stroke treatments. Their static appearance does not certify the runtime contrast gate.

| Current replacement | Previous edition |
| --- | --- |
| [tell-brace-b16](vfx/hostile-verbs/tell-brace-b16.png) | [tell-brace-b15](vfx/hostile-verbs/tell-brace-b15.png) |
| [envelope-snap-b16](vfx/envelopes/envelope-snap-b16.png) | [envelope-snap](vfx/envelopes/envelope-snap.png) |
| [raise-the-hobble-stake-b16](scenes/ashwind-steppe-drove-road/raise-the-hobble-stake-b16.png) | [raise-the-hobble-stake](scenes/ashwind-steppe-drove-road/raise-the-hobble-stake.png) |
| [hosteller-keep-a-seat-b16](scenes/shriven-crags/hosteller-keep-a-seat-b16.png) | [hosteller-keep-a-seat](scenes/shriven-crags/hosteller-keep-a-seat.png) |
| [tank-leash-wait-b16](ui/companions/tank-leash-wait-b16.png) | [tank-leash-wait](ui/companions/tank-leash-wait.png) |
| [envelope-drop-b16](vfx/envelopes/envelope-drop-b16.png) | [envelope-drop](vfx/envelopes/envelope-drop.png) |
| [envelope-hold-b16](vfx/envelopes/envelope-hold-b16.png) | [envelope-hold](vfx/envelopes/envelope-hold.png) |
| [frozen-caught-midstep-b16](materials/overlays/frozen-caught-midstep-b16.png) | [frozen-caught-midstep](materials/overlays/frozen-caught-midstep.png) |
| [boss-start-gather-b16](ui/companions/boss-start-gather-b16.png) | [boss-start-gather](ui/companions/boss-start-gather.png) |
| [ring-ostric-down-b16](gameplay/beats/ring-ostric-down-b16.png) | [ring-ostric-down](gameplay/beats/ring-ostric-down.png) |

- **Status priority and light cores:** [rime-returns-after-phased](materials/overlays/rime-returns-after-phased.png), [frozen-phased-core-comparison](materials/overlays/frozen-phased-core-comparison.png).
- **MB-249 final-boss payoffs:** [dark-forge-mouth-cover](gameplay/beats/dark-forge-mouth-cover.png), [ysolde-four-bell-peal](gameplay/beats/ysolde-four-bell-peal.png), [ilvane-vigil-lamp-pool](gameplay/beats/ilvane-vigil-lamp-pool.png), [orrun-pier-brace](scenes/ashwind-steppe-wardrings/orrun-pier-brace.png), [burgrave-planted-link](scenes/tallowgate/burgrave-planted-link.png), [meridane-spoken-for](scenes/shriven-crags/meridane-spoken-for.png).
- **MB-251 scene contrast profiles:** [telegraph-floor-emberfall](vfx/scene-profiles/telegraph-floor-emberfall.png), [telegraph-floor-reliquary](vfx/scene-profiles/telegraph-floor-reliquary.png), [telegraph-floor-moonwake](vfx/scene-profiles/telegraph-floor-moonwake.png), [telegraph-floor-steppe](vfx/scene-profiles/telegraph-floor-steppe.png), [telegraph-floor-tallowgate](vfx/scene-profiles/telegraph-floor-tallowgate.png), [telegraph-floor-crags](vfx/scene-profiles/telegraph-floor-crags.png).
- **MB-242 route and control duties:** [point-before-pull](ui/companions/point-before-pull.png), [patrol-pull-first](ui/companions/patrol-pull-first.png), [runner-control](ui/companions/runner-control.png), [purge-owner](ui/companions/purge-owner.png), [normal-body-stun](ui/companions/normal-body-stun.png), [tank-first-loose-body](ui/companions/tank-first-loose-body.png).

Each prop is an opaque painted surface reference matched to a pinned source-scene file, not a UV or PBR pack. The 60 bestiary rows and all six proposed/backlog boss concepts retain distinct current entries.

## Batch 17 · encounter rooms and ambient lighting

Twelve new MB-249 plates depict challenges, choices and lesson rooms. Six MB-251 plates isolate each scene’s ambient light from combat signals. The materials show two more overlay priority interactions.

| Current replacement | Previous edition |
| --- | --- |
| [envelope-drop-b17](vfx/envelopes/envelope-drop-b17.png) | [envelope-drop-b16](vfx/envelopes/envelope-drop-b16.png) |
| [ilvane-vigil-lamp-pool-b17](gameplay/beats/ilvane-vigil-lamp-pool-b17.png) | [ilvane-vigil-lamp-pool](gameplay/beats/ilvane-vigil-lamp-pool.png) |
| [meridane-spoken-for-b17](scenes/shriven-crags/meridane-spoken-for-b17.png) | [meridane-spoken-for](scenes/shriven-crags/meridane-spoken-for.png) |
| [telegraph-floor-moonwake-b17](vfx/scene-profiles/telegraph-floor-moonwake-b17.png) | [telegraph-floor-moonwake](vfx/scene-profiles/telegraph-floor-moonwake.png) |
| [patrol-pull-first-b17](ui/companions/patrol-pull-first-b17.png) | [patrol-pull-first](ui/companions/patrol-pull-first.png) |
| [point-before-pull-b17](ui/companions/point-before-pull-b17.png) | [point-before-pull](ui/companions/point-before-pull.png) |
| [tank-first-loose-body-b17](ui/companions/tank-first-loose-body-b17.png) | [tank-first-loose-body](ui/companions/tank-first-loose-body.png) |
| [telegraph-floor-tallowgate-b17](vfx/scene-profiles/telegraph-floor-tallowgate-b17.png) | [telegraph-floor-tallowgate](vfx/scene-profiles/telegraph-floor-tallowgate.png) |
| [burgrave-planted-link-b17](scenes/tallowgate/burgrave-planted-link-b17.png) | [burgrave-planted-link](scenes/tallowgate/burgrave-planted-link.png) |
| [frozen-phased-core-comparison-b17](materials/overlays/frozen-phased-core-comparison-b17.png) | [frozen-phased-core-comparison](materials/overlays/frozen-phased-core-comparison.png) |

- **Overlay priority:** [petrified-to-calcify-front](materials/overlays/petrified-to-calcify-front.png), [phased-over-self-veil](materials/overlays/phased-over-self-veil.png).
- **Room challenges:** [slag-run-tap](gameplay/beats/slag-run-tap.png), [nave-hollow-bell-call](gameplay/beats/nave-hollow-bell-call.png), [bailey-patrol-cover](gameplay/beats/bailey-patrol-cover.png), [long-grass-shard-carts](scenes/ashwind-steppe-drove-road/long-grass-shard-carts.png), [curfew-walk-checkpoint](scenes/tallowgate/curfew-walk-checkpoint.png), [terrace-offering-stone](scenes/shriven-crags/terrace-offering-stone.png).
- **Pledge stations:** [sanctum-peal-ropes](gameplay/beats/sanctum-peal-ropes.png), [vigil-stair-last-pair](gameplay/beats/vigil-stair-last-pair.png), [gilt-stair-two-standards](scenes/tallowgate/gilt-stair-two-standards.png).
- **Teaching stations:** [narthex-first-bell](gameplay/beats/narthex-first-bell.png), [pilgrims-landing-lamp](gameplay/beats/pilgrims-landing-lamp.png), [tollyard-passing-lamp](scenes/tallowgate/tollyard-passing-lamp.png).
- **Ambient scene palettes:** [ambient-field-emberfall](vfx/ambient-fields/ambient-field-emberfall.png), [ambient-field-reliquary](vfx/ambient-fields/ambient-field-reliquary.png), [ambient-field-moonwake](vfx/ambient-fields/ambient-field-moonwake.png), [ambient-field-steppe](vfx/ambient-fields/ambient-field-steppe.png), [ambient-field-tallowgate](vfx/ambient-fields/ambient-field-tallowgate.png), [ambient-field-crags](vfx/ambient-fields/ambient-field-crags.png).

## Batch 18 · complete room-beat coverage and objective markers

Thirteen previously unillustrated MB-249 beats complete the 48-room index. Five MB-251 marker cards cover eight provisional objective glyphs. Two material studies distinguish overlay susceptibility from the underlying skin.

| Current replacement | Previous edition |
| --- | --- |
| [meridane-spoken-for-b18](scenes/shriven-crags/meridane-spoken-for-b18.png) | [meridane-spoken-for-b17](scenes/shriven-crags/meridane-spoken-for-b17.png) |
| [envelope-drop-b18](vfx/envelopes/envelope-drop-b18.png) | [envelope-drop-b17](vfx/envelopes/envelope-drop-b17.png) |
| [patrol-pull-first-b18](ui/companions/patrol-pull-first-b18.png) | [patrol-pull-first-b17](ui/companions/patrol-pull-first-b17.png) |
| [pilgrims-landing-lamp-b18](gameplay/beats/pilgrims-landing-lamp-b18.png) | [pilgrims-landing-lamp](gameplay/beats/pilgrims-landing-lamp.png) |
| [frozen-phased-core-comparison-b18](materials/overlays/frozen-phased-core-comparison-b18.png) | [frozen-phased-core-comparison-b17](materials/overlays/frozen-phased-core-comparison-b17.png) |
| [nave-hollow-bell-call-b18](gameplay/beats/nave-hollow-bell-call-b18.png) | [nave-hollow-bell-call](gameplay/beats/nave-hollow-bell-call.png) |
| [bailey-patrol-cover-b18](gameplay/beats/bailey-patrol-cover-b18.png) | [bailey-patrol-cover](gameplay/beats/bailey-patrol-cover.png) |
| [tollyard-passing-lamp-b18](scenes/tallowgate/tollyard-passing-lamp-b18.png) | [tollyard-passing-lamp](scenes/tallowgate/tollyard-passing-lamp.png) |
| [long-grass-shard-carts-b18](scenes/ashwind-steppe-drove-road/long-grass-shard-carts-b18.png) | [long-grass-shard-carts](scenes/ashwind-steppe-drove-road/long-grass-shard-carts.png) |
| [terrace-offering-stone-b18](scenes/shriven-crags/terrace-offering-stone-b18.png) | [terrace-offering-stone](scenes/shriven-crags/terrace-offering-stone.png) |

- **Overlay susceptibility:** [graven-stone-immunity](materials/overlays/graven-stone-immunity.png), [mote-phase-freeze-immunity](materials/overlays/mote-phase-freeze-immunity.png).
- **Room challenges:** [gallery-decoy-anvil](gameplay/beats/gallery-decoy-anvil.png), [four-rampart-beacons](gameplay/beats/four-rampart-beacons.png), [open-the-dry-ford](scenes/ashwind-steppe-drove-road/open-the-dry-ford.png), [storm-front-cairn](scenes/ashwind-steppe-wardrings/storm-front-cairn.png), [snuffed-quarter-four-posts](scenes/tallowgate/snuffed-quarter-four-posts.png), [watchgate-twin-winches](scenes/tallowgate/watchgate-twin-winches.png), [last-pilgrim-moving-road](scenes/shriven-crags/last-pilgrim-moving-road.png), [weighing-floor-two-pans](scenes/shriven-crags/weighing-floor-two-pans.png).
- **Pledge stations:** [wagon-loan-horn-rake](scenes/ashwind-steppe-drove-road/wagon-loan-horn-rake.png), [roadfoot-chalk-ink-choice](scenes/shriven-crags/roadfoot-chalk-ink-choice.png).
- **Reckoning cards:** [smelter-stair-reckoning](ui/reckonings/smelter-stair-reckoning.png), [stone-row-wedge-reckoning](ui/reckonings/stone-row-wedge-reckoning.png), [last-flight-laud-reckoning](ui/reckonings/last-flight-laud-reckoning.png).
- **Objective markers:** [objective-use-carry](ui/objective-markers/objective-use-carry.png), [objective-hold-channel](ui/objective-markers/objective-hold-channel.png), [objective-escort-break](ui/objective-markers/objective-escort-break.png), [objective-branch](ui/objective-markers/objective-branch.png), [objective-loot](ui/objective-markers/objective-loot.png).

## Batch 19 · optional pocket rewards and companion decisions

Twelve vignettes show the optional tools, scouts, allies and boon across the six dungeons. New plates compare two overlay readability rules, three summon cues and three companion decisions.

| Current replacement | Previous edition |
| --- | --- |
| [patrol-pull-first-b19](ui/companions/patrol-pull-first-b19.png) | [patrol-pull-first-b18](ui/companions/patrol-pull-first-b18.png) |
| [gallery-decoy-anvil-b19](gameplay/beats/gallery-decoy-anvil-b19.png) | [gallery-decoy-anvil](gameplay/beats/gallery-decoy-anvil.png) |
| [graven-stone-immunity-b19](materials/overlays/graven-stone-immunity-b19.png) | [graven-stone-immunity](materials/overlays/graven-stone-immunity.png) |
| [weighing-floor-two-pans-b19](scenes/shriven-crags/weighing-floor-two-pans-b19.png) | [weighing-floor-two-pans](scenes/shriven-crags/weighing-floor-two-pans.png) |
| [objective-loot-b19](ui/objective-markers/objective-loot-b19.png) | [objective-loot](ui/objective-markers/objective-loot.png) |
| [snuffed-quarter-four-posts-b19](scenes/tallowgate/snuffed-quarter-four-posts-b19.png) | [snuffed-quarter-four-posts](scenes/tallowgate/snuffed-quarter-four-posts.png) |
| [last-pilgrim-moving-road-b19](scenes/shriven-crags/last-pilgrim-moving-road-b19.png) | [last-pilgrim-moving-road](scenes/shriven-crags/last-pilgrim-moving-road.png) |
| [objective-hold-channel-b19](ui/objective-markers/objective-hold-channel-b19.png) | [objective-hold-channel](ui/objective-markers/objective-hold-channel.png) |
| [wagon-loan-horn-rake-b19](scenes/ashwind-steppe-drove-road/wagon-loan-horn-rake-b19.png) | [wagon-loan-horn-rake](scenes/ashwind-steppe-drove-road/wagon-loan-horn-rake.png) |
| [storm-front-cairn-b19](scenes/ashwind-steppe-wardrings/storm-front-cairn-b19.png) | [storm-front-cairn](scenes/ashwind-steppe-wardrings/storm-front-cairn.png) |

- **Overlay readability:** [tusker-held-surface-values](materials/overlays/tusker-held-surface-values.png), [cistern-ice-friendly-field](materials/overlays/cistern-ice-friendly-field.png).
- **Original dungeon pockets:** [offshift-pour-hook](gameplay/pockets/offshift-pour-hook.png), [causeway-tally-slate](gameplay/pockets/causeway-tally-slate.png), [apse-peal-mural](gameplay/pockets/apse-peal-mural.png), [drowned-cantor-clapper](gameplay/pockets/drowned-cantor-clapper.png), [bailey-moonwell-ewer](gameplay/pockets/bailey-moonwell-ewer.png), [reading-room-fourth-keeper](gameplay/pockets/reading-room-fourth-keeper.png).
- **Migrated dungeon pockets:** [west-wallow-prop-timber](scenes/ashwind-steppe-drove-road/west-wallow-prop-timber.png), [cutbank-herd-caller](scenes/ashwind-steppe-drove-road/cutbank-herd-caller.png), [backcourt-dark-lantern](scenes/tallowgate/backcourt-dark-lantern.png), [snuffed-store-delvers](scenes/tallowgate/snuffed-store-delvers.png), [side-meadow-way-mark](scenes/shriven-crags/side-meadow-way-mark.png), [hermit-cell-tally](scenes/shriven-crags/hermit-cell-tally.png).
- **Summons and snares:** [summon-own-versus-ally](vfx/summons/summon-own-versus-ally.png), [summon-command-link](vfx/summons/summon-command-link.png), [snare-open-closed-sprung](vfx/summons/snare-open-closed-sprung.png).
- **Companion decisions:** [merge-turn-back](ui/companions/merge-turn-back.png), [fatal-guard-brace](ui/companions/fatal-guard-brace.png), [slip-long-way](ui/companions/slip-long-way.png).

## Batch 20 · objective support, ability forms and healer phases

Six support cards show what companions do after the player commits. Six ability plates distinguish resolved effect forms, and six healer cards compare the phase-specific responses. The material studies show free upper-body motion and resumption of a lower-priority overlay.

| Current replacement | Previous edition |
| --- | --- |
| [gallery-decoy-anvil-b20](gameplay/beats/gallery-decoy-anvil-b20.png) | [gallery-decoy-anvil-b19](gameplay/beats/gallery-decoy-anvil-b19.png) |
| [last-pilgrim-moving-road-b20](scenes/shriven-crags/last-pilgrim-moving-road-b20.png) | [last-pilgrim-moving-road-b19](scenes/shriven-crags/last-pilgrim-moving-road-b19.png) |
| [backcourt-dark-lantern-b20](scenes/tallowgate/backcourt-dark-lantern-b20.png) | [backcourt-dark-lantern](scenes/tallowgate/backcourt-dark-lantern.png) |
| [summon-command-link-b20](vfx/summons/summon-command-link-b20.png) | [summon-command-link](vfx/summons/summon-command-link.png) |
| [snare-open-closed-sprung-b20](vfx/summons/snare-open-closed-sprung-b20.png) | [snare-open-closed-sprung](vfx/summons/snare-open-closed-sprung.png) |
| [causeway-tally-slate-b20](gameplay/pockets/causeway-tally-slate-b20.png) | [causeway-tally-slate](gameplay/pockets/causeway-tally-slate.png) |
| [drowned-cantor-clapper-b20](gameplay/pockets/drowned-cantor-clapper-b20.png) | [drowned-cantor-clapper](gameplay/pockets/drowned-cantor-clapper.png) |
| [west-wallow-prop-timber-b20](scenes/ashwind-steppe-drove-road/west-wallow-prop-timber-b20.png) | [west-wallow-prop-timber](scenes/ashwind-steppe-drove-road/west-wallow-prop-timber.png) |
| [summon-own-versus-ally-b20](vfx/summons/summon-own-versus-ally-b20.png) | [summon-own-versus-ally](vfx/summons/summon-own-versus-ally.png) |
| [fatal-guard-brace-b20](ui/companions/fatal-guard-brace-b20.png) | [fatal-guard-brace](ui/companions/fatal-guard-brace.png) |

- **Overlay motion and priority:** [rime-caster-free-above-knees](materials/overlays/rime-caster-free-above-knees.png), [unmoored-returns-after-calcify](materials/overlays/unmoored-returns-after-calcify.png).
- **Objective support:** [objective-duty-peel](ui/objective-duties/objective-duty-peel.png), [objective-duty-guard](ui/objective-duties/objective-duty-guard.png), [objective-duty-tend](ui/objective-duties/objective-duty-tend.png), [objective-duty-file](ui/objective-duties/objective-duty-file.png), [objective-duty-lure](ui/objective-duties/objective-duty-lure.png), [objective-duty-crew](ui/objective-duties/objective-duty-crew.png).
- **Resolved ability signatures:** [requiem-beaded-tether](vfx/ability-signatures/requiem-beaded-tether.png), [summary-ruling-lunge](vfx/ability-signatures/summary-ruling-lunge.png), [frost-furrow-wall](vfx/ability-signatures/frost-furrow-wall.png), [shieldmate-faceted-ward](vfx/ability-signatures/shieldmate-faceted-ward.png), [warm-hands-mend](vfx/ability-signatures/warm-hands-mend.png), [skipping-bolt-chain](vfx/ability-signatures/skipping-bolt-chain.png).
- **Healer phases:** [healer-phase-lull](ui/healer-phases/healer-phase-lull.png), [healer-phase-opening](ui/healer-phases/healer-phase-opening.png), [healer-phase-steady](ui/healer-phases/healer-phase-steady.png), [healer-phase-spike](ui/healer-phases/healer-phase-spike.png), [healer-phase-recovery](ui/healer-phases/healer-phase-recovery.png), [healer-phase-burn](ui/healer-phases/healer-phase-burn.png).

## Batch 21 · room resolution, ability forms and cleansing

Six cards distinguish room grades, rout and checkpoint rules. Six ability studies extend the signature reference to all twelve classes. Six Unbind cards show the conditions for cleansing or healing; two material studies compare overlay exits and state priority.

| Current replacement | Previous edition |
| --- | --- |
| [last-pilgrim-moving-road-b21](scenes/shriven-crags/last-pilgrim-moving-road-b21.png) | [last-pilgrim-moving-road-b20](scenes/shriven-crags/last-pilgrim-moving-road-b20.png) |
| [backcourt-dark-lantern-b21](scenes/tallowgate/backcourt-dark-lantern-b21.png) | [backcourt-dark-lantern-b20](scenes/tallowgate/backcourt-dark-lantern-b20.png) |
| [objective-duty-crew-b21](ui/objective-duties/objective-duty-crew-b21.png) | [objective-duty-crew](ui/objective-duties/objective-duty-crew.png) |
| [healer-phase-steady-b21](ui/healer-phases/healer-phase-steady-b21.png) | [healer-phase-steady](ui/healer-phases/healer-phase-steady.png) |
| [frost-furrow-wall-b21](vfx/ability-signatures/frost-furrow-wall-b21.png) | [frost-furrow-wall](vfx/ability-signatures/frost-furrow-wall.png) |
| [warm-hands-mend-b21](vfx/ability-signatures/warm-hands-mend-b21.png) | [warm-hands-mend](vfx/ability-signatures/warm-hands-mend.png) |
| [objective-duty-lure-b21](ui/objective-duties/objective-duty-lure-b21.png) | [objective-duty-lure](ui/objective-duties/objective-duty-lure.png) |
| [objective-duty-tend-b21](ui/objective-duties/objective-duty-tend-b21.png) | [objective-duty-tend](ui/objective-duties/objective-duty-tend.png) |
| [unmoored-returns-after-calcify-b21](materials/overlays/unmoored-returns-after-calcify-b21.png) | [unmoored-returns-after-calcify](materials/overlays/unmoored-returns-after-calcify.png) |
| [summon-own-versus-ally-b21](vfx/summons/summon-own-versus-ally-b21.png) | [summon-own-versus-ally-b20](vfx/summons/summon-own-versus-ally-b20.png) |

- **Overlay motion and priority:** [ice-returns-after-petrified](materials/overlays/ice-returns-after-petrified.png), [phase-snap-veil-fade](materials/overlays/phase-snap-veil-fade.png).
- **Room resolution:** [beat-outcome-full](ui/beat-outcomes/beat-outcome-full.png), [beat-outcome-partial](ui/beat-outcomes/beat-outcome-partial.png), [beat-outcome-lapsed](ui/beat-outcomes/beat-outcome-lapsed.png), [beat-outcome-local-rout](ui/beat-outcomes/beat-outcome-local-rout.png), [beat-outcome-empty-room](ui/beat-outcomes/beat-outcome-empty-room.png), [beat-outcome-wipe-checkpoint](ui/beat-outcomes/beat-outcome-wipe-checkpoint.png).
- **Resolved ability signatures:** [recall-blades-sigil-chain](vfx/ability-signatures/recall-blades-sigil-chain.png), [light-lattice-rally](vfx/ability-signatures/light-lattice-rally.png), [blowdart-venom-dart](vfx/ability-signatures/blowdart-venom-dart.png), [pitfall-cord-trap](vfx/ability-signatures/pitfall-cord-trap.png), [fen-garden-bloom](vfx/ability-signatures/fen-garden-bloom.png), [stoop-hawk-skyfall](vfx/ability-signatures/stoop-hawk-skyfall.png).
- **Unbind decisions:** [unbind-control-first](ui/cleanse-rules/unbind-control-first.png), [unbind-school-brand](ui/cleanse-rules/unbind-school-brand.png), [unbind-spilling-rot](ui/cleanse-rules/unbind-spilling-rot.png), [unbind-gnawing-mark](ui/cleanse-rules/unbind-gnawing-mark.png), [unbind-stone-creep](ui/cleanse-rules/unbind-stone-creep.png), [unbind-minor-slow](ui/cleanse-rules/unbind-minor-slow.png).

## Batch 22 · thread counters, overlapping effects and tell shapes

Six scene counters show how to read earned thread tokens. Four combat plates isolate effects competing for the same space. Eight reference sheets pair all sixteen MB-242 tell shapes, and two material studies show status handoffs.

| Current replacement | Previous edition |
| --- | --- |
| [phase-snap-veil-fade-b22](materials/overlays/phase-snap-veil-fade-b22.png) | [phase-snap-veil-fade](materials/overlays/phase-snap-veil-fade.png) |
| [last-pilgrim-moving-road-b22](scenes/shriven-crags/last-pilgrim-moving-road-b22.png) | [last-pilgrim-moving-road-b21](scenes/shriven-crags/last-pilgrim-moving-road-b21.png) |
| [objective-duty-tend-b22](ui/objective-duties/objective-duty-tend-b22.png) | [objective-duty-tend-b21](ui/objective-duties/objective-duty-tend-b21.png) |
| [light-lattice-rally-b22](vfx/ability-signatures/light-lattice-rally-b22.png) | [light-lattice-rally](vfx/ability-signatures/light-lattice-rally.png) |
| [unbind-stone-creep-b22](ui/cleanse-rules/unbind-stone-creep-b22.png) | [unbind-stone-creep](ui/cleanse-rules/unbind-stone-creep.png) |
| [ice-returns-after-petrified-b22](materials/overlays/ice-returns-after-petrified-b22.png) | [ice-returns-after-petrified](materials/overlays/ice-returns-after-petrified.png) |
| [stoop-hawk-skyfall-b22](vfx/ability-signatures/stoop-hawk-skyfall-b22.png) | [stoop-hawk-skyfall](vfx/ability-signatures/stoop-hawk-skyfall.png) |
| [unbind-school-brand-b22](ui/cleanse-rules/unbind-school-brand-b22.png) | [unbind-school-brand](ui/cleanse-rules/unbind-school-brand.png) |
| [beat-outcome-partial-b22](ui/beat-outcomes/beat-outcome-partial-b22.png) | [beat-outcome-partial](ui/beat-outcomes/beat-outcome-partial.png) |
| [unbind-control-first-b22](ui/cleanse-rules/unbind-control-first-b22.png) | [unbind-control-first](ui/cleanse-rules/unbind-control-first.png) |

- **Overlay handoffs:** [rime-returns-after-calcify](materials/overlays/rime-returns-after-calcify.png), [unmoored-returns-after-petrified](materials/overlays/unmoored-returns-after-petrified.png).
- **Dungeon thread counters:** [thread-counter-emberfall](ui/thread-counters/thread-counter-emberfall.png), [thread-counter-reliquary](ui/thread-counters/thread-counter-reliquary.png), [thread-counter-moonwake](ui/thread-counters/thread-counter-moonwake.png), [thread-counter-steppe](ui/thread-counters/thread-counter-steppe.png), [thread-counter-tallowgate](ui/thread-counters/thread-counter-tallowgate.png), [thread-counter-crags](ui/thread-counters/thread-counter-crags.png).
- **Combat overlap rules:** [overlap-danger-under-lethal](vfx/overlap-rules/overlap-danger-under-lethal.png), [overlap-friendly-rim-only](vfx/overlap-rules/overlap-friendly-rim-only.png), [overlap-own-silhouette](vfx/overlap-rules/overlap-own-silhouette.png), [overlap-ambient-hush](vfx/overlap-rules/overlap-ambient-hush.png).
- **Tell shape pairs:** [tell-shape-ring-band](ui/tell-shapes/tell-shape-ring-band.png), [tell-shape-wedge-lane](ui/tell-shapes/tell-shape-wedge-lane.png), [tell-shape-nova-field](ui/tell-shapes/tell-shape-nova-field.png), [tell-shape-mark-tether](ui/tell-shapes/tell-shape-mark-tether.png), [tell-shape-plate-wall](ui/tell-shapes/tell-shape-plate-wall.png), [tell-shape-spoke-hail](ui/tell-shapes/tell-shape-spoke-hail.png), [tell-shape-cast-omen](ui/tell-shapes/tell-shape-cast-omen.png), [tell-shape-body-aura](ui/tell-shapes/tell-shape-body-aura.png).

## Batch 23 · prop surfaces, effect detail and interrupt assignments

Four prop-surface references detail migrated dungeon objectives. Four Skipping Bolt plates compare the prescribed detail levels, and ten cards illustrate the interrupt matrix. Two material studies show what remains when a higher-priority surface ends.

| Current replacement | Previous edition |
| --- | --- |
| [phase-snap-veil-fade-b23](materials/overlays/phase-snap-veil-fade-b23.png) | [phase-snap-veil-fade-b22](materials/overlays/phase-snap-veil-fade-b22.png) |
| [overlap-danger-under-lethal-b23](vfx/overlap-rules/overlap-danger-under-lethal-b23.png) | [overlap-danger-under-lethal](vfx/overlap-rules/overlap-danger-under-lethal.png) |
| [tell-shape-spoke-hail-b23](ui/tell-shapes/tell-shape-spoke-hail-b23.png) | [tell-shape-spoke-hail](ui/tell-shapes/tell-shape-spoke-hail.png) |
| [thread-counter-crags-b23](ui/thread-counters/thread-counter-crags-b23.png) | [thread-counter-crags](ui/thread-counters/thread-counter-crags.png) |
| [tell-shape-cast-omen-b23](ui/tell-shapes/tell-shape-cast-omen-b23.png) | [tell-shape-cast-omen](ui/tell-shapes/tell-shape-cast-omen.png) |
| [overlap-friendly-rim-only-b23](vfx/overlap-rules/overlap-friendly-rim-only-b23.png) | [overlap-friendly-rim-only](vfx/overlap-rules/overlap-friendly-rim-only.png) |
| [tell-shape-mark-tether-b23](ui/tell-shapes/tell-shape-mark-tether-b23.png) | [tell-shape-mark-tether](ui/tell-shapes/tell-shape-mark-tether.png) |
| [unbind-school-brand-b23](ui/cleanse-rules/unbind-school-brand-b23.png) | [unbind-school-brand-b22](ui/cleanse-rules/unbind-school-brand-b22.png) |
| [tell-shape-plate-wall-b23](ui/tell-shapes/tell-shape-plate-wall-b23.png) | [tell-shape-plate-wall](ui/tell-shapes/tell-shape-plate-wall.png) |
| [overlap-ambient-hush-b23](vfx/overlap-rules/overlap-ambient-hush-b23.png) | [overlap-ambient-hush](vfx/overlap-rules/overlap-ambient-hush.png) |

- **Overlay handoffs:** [shatter-exposes-rime](materials/overlays/shatter-exposes-rime.png), [choir-tideline-after-calcify](materials/overlays/choir-tideline-after-calcify.png).
- **Migrated objective surfaces:** [shard-cart-trace-wear](scenes/ashwind-steppe-drove-road/shard-cart-trace-wear.png), [ford-horn-post-socket](scenes/ashwind-steppe-drove-road/ford-horn-post-socket.png), [assay-shard-crate-end](scenes/tallowgate/assay-shard-crate-end.png), [offering-bowl-rim](scenes/shriven-crags/offering-bowl-rim.png).
- **Effect level of detail:** [signature-lod-full](vfx/signature-lod/signature-lod-full.png), [signature-lod-reduced](vfx/signature-lod/signature-lod-reduced.png), [signature-lod-silhouette](vfx/signature-lod/signature-lod-silhouette.png), [signature-lod-none](vfx/signature-lod/signature-lod-none.png).
- **Companion interrupt claims:** [interrupt-claim-knell](ui/interrupt-matrix/interrupt-claim-knell.png), [interrupt-claim-party-wide](ui/interrupt-matrix/interrupt-claim-party-wide.png), [interrupt-claim-targeted](ui/interrupt-matrix/interrupt-claim-targeted.png), [interrupt-claim-calls](ui/interrupt-matrix/interrupt-claim-calls.png), [interrupt-claim-group-amp](ui/interrupt-matrix/interrupt-claim-group-amp.png), [interrupt-claim-single-support](ui/interrupt-matrix/interrupt-claim-single-support.png), [interrupt-claim-control](ui/interrupt-matrix/interrupt-claim-control.png), [interrupt-claim-drain](ui/interrupt-matrix/interrupt-claim-drain.png), [interrupt-claim-ward](ui/interrupt-matrix/interrupt-claim-ward.png), [interrupt-claim-fuse](ui/interrupt-matrix/interrupt-claim-fuse.png).

## Batch 24 · founding formations, room leadership and number modes

Six encounter plates show the distinct Band 1 native exception rosters. Six role cards illustrate player-led room jobs, and four combat HUD studies compare number modes. Two material transitions and two migrated prop surfaces extend the reference library.

| Current replacement | Previous edition |
| --- | --- |
| [interrupt-claim-knell-b24](ui/interrupt-matrix/interrupt-claim-knell-b24.png) | [interrupt-claim-knell](ui/interrupt-matrix/interrupt-claim-knell.png) |
| [interrupt-claim-group-amp-b24](ui/interrupt-matrix/interrupt-claim-group-amp-b24.png) | [interrupt-claim-group-amp](ui/interrupt-matrix/interrupt-claim-group-amp.png) |
| [signature-lod-none-b24](vfx/signature-lod/signature-lod-none-b24.png) | [signature-lod-none](vfx/signature-lod/signature-lod-none.png) |
| [thread-counter-crags-b24](ui/thread-counters/thread-counter-crags-b24.png) | [thread-counter-crags-b23](ui/thread-counters/thread-counter-crags-b23.png) |
| [choir-tideline-after-calcify-b24](materials/overlays/choir-tideline-after-calcify-b24.png) | [choir-tideline-after-calcify](materials/overlays/choir-tideline-after-calcify.png) |
| [interrupt-claim-drain-b24](ui/interrupt-matrix/interrupt-claim-drain-b24.png) | [interrupt-claim-drain](ui/interrupt-matrix/interrupt-claim-drain.png) |
| [signature-lod-reduced-b24](vfx/signature-lod/signature-lod-reduced-b24.png) | [signature-lod-reduced](vfx/signature-lod/signature-lod-reduced.png) |
| [ford-horn-post-socket-b24](scenes/ashwind-steppe-drove-road/ford-horn-post-socket-b24.png) | [ford-horn-post-socket](scenes/ashwind-steppe-drove-road/ford-horn-post-socket.png) |
| [assay-shard-crate-end-b24](scenes/tallowgate/assay-shard-crate-end-b24.png) | [assay-shard-crate-end](scenes/tallowgate/assay-shard-crate-end.png) |
| [overlap-danger-under-lethal-b24](vfx/overlap-rules/overlap-danger-under-lethal-b24.png) | [overlap-danger-under-lethal-b23](vfx/overlap-rules/overlap-danger-under-lethal-b23.png) |

- **Material transitions:** [veil-after-petrified](materials/overlays/veil-after-petrified.png), [frozen-shade-drift-stops](materials/overlays/frozen-shade-drift-stops.png).
- **Scene prop surfaces:** [assay-balance-pan-lip](scenes/tallowgate/assay-balance-pan-lip.png), [switchback-offering-stone-face](scenes/shriven-crags/switchback-offering-stone-face.png).
- **Room leadership examples:** [lead-jobs-emberfall](ui/scene-role-guides/lead-jobs-emberfall.png), [lead-jobs-reliquary](ui/scene-role-guides/lead-jobs-reliquary.png), [lead-jobs-moonwake](ui/scene-role-guides/lead-jobs-moonwake.png), [lead-jobs-steppe](ui/scene-role-guides/lead-jobs-steppe.png), [lead-jobs-tallowgate](ui/scene-role-guides/lead-jobs-tallowgate.png), [lead-jobs-crags](ui/scene-role-guides/lead-jobs-crags.png).
- **Floating-number modes:** [number-mode-mine](ui/number-modes/number-mode-mine.png), [number-mode-all](ui/number-modes/number-mode-all.png), [number-mode-key](ui/number-modes/number-mode-key.png), [number-mode-off](ui/number-modes/number-mode-off.png).
- **Band 1 native formations:** [native-pack-crusher-slingers](enemies/native-formations/native-pack-crusher-slingers.png), [native-pack-seed242-thralls](enemies/native-formations/native-pack-seed242-thralls.png), [native-pack-seed242-slingers](enemies/native-formations/native-pack-seed242-slingers.png), [native-pack-bellows-native-pair](enemies/native-formations/native-pack-bellows-native-pair.png), [native-pack-choir-native-solo](enemies/native-formations/native-pack-choir-native-solo.png), [native-pack-scriptorium-native-trio](enemies/native-formations/native-pack-scriptorium-native-trio.png).

## Batch 25 · pack recipes and severity rims

Fourteen encounter illustrations cover the MB-242 pack recipes. Four warning studies show how the rim changes from Brush to Knell. Two material studies show a rooted Tidewraith and a burning sentinel under Petrified.

| Current replacement | Previous edition |
| --- | --- |
| [interrupt-claim-group-amp-b25](ui/interrupt-matrix/interrupt-claim-group-amp-b25.png) | [interrupt-claim-group-amp-b24](ui/interrupt-matrix/interrupt-claim-group-amp-b24.png) |
| [signature-lod-none-b25](vfx/signature-lod/signature-lod-none-b25.png) | [signature-lod-none-b24](vfx/signature-lod/signature-lod-none-b24.png) |
| [lead-jobs-crags-b25](ui/scene-role-guides/lead-jobs-crags-b25.png) | [lead-jobs-crags](ui/scene-role-guides/lead-jobs-crags.png) |
| [number-mode-all-b25](ui/number-modes/number-mode-all-b25.png) | [number-mode-all](ui/number-modes/number-mode-all.png) |
| [switchback-offering-stone-face-b25](scenes/shriven-crags/switchback-offering-stone-face-b25.png) | [switchback-offering-stone-face](scenes/shriven-crags/switchback-offering-stone-face.png) |
| [lead-jobs-reliquary-b25](ui/scene-role-guides/lead-jobs-reliquary-b25.png) | [lead-jobs-reliquary](ui/scene-role-guides/lead-jobs-reliquary.png) |
| [number-mode-key-b25](ui/number-modes/number-mode-key-b25.png) | [number-mode-key](ui/number-modes/number-mode-key.png) |
| [assay-balance-pan-lip-b25](scenes/tallowgate/assay-balance-pan-lip-b25.png) | [assay-balance-pan-lip](scenes/tallowgate/assay-balance-pan-lip.png) |
| [native-pack-bellows-native-pair-b25](enemies/native-formations/native-pack-bellows-native-pair-b25.png) | [native-pack-bellows-native-pair](enemies/native-formations/native-pack-bellows-native-pair.png) |
| [veil-after-petrified-b25](materials/overlays/veil-after-petrified-b25.png) | [veil-after-petrified](materials/overlays/veil-after-petrified.png) |

- **Material studies** · [rime-on-tidewraith](materials/overlays/rime-on-tidewraith.png), [petrified-burning-core](materials/overlays/petrified-burning-core.png).
- **Pack recipes** · [pack-recipe-rabble](enemies/pack-recipes/pack-recipe-rabble.png), [pack-recipe-keyed-rabble](enemies/pack-recipes/pack-recipe-keyed-rabble.png), [pack-recipe-twin-keys](enemies/pack-recipes/pack-recipe-twin-keys.png), [pack-recipe-led-pack](enemies/pack-recipes/pack-recipe-led-pack.png), [pack-recipe-hinge-pack](enemies/pack-recipes/pack-recipe-hinge-pack.png), [pack-recipe-escort](enemies/pack-recipes/pack-recipe-escort.png), [pack-recipe-lone-great](enemies/pack-recipes/pack-recipe-lone-great.png), [pack-recipe-great-and-retinue](enemies/pack-recipes/pack-recipe-great-and-retinue.png), [pack-recipe-rounds](enemies/pack-recipes/pack-recipe-rounds.png), [pack-recipe-drop](enemies/pack-recipes/pack-recipe-drop.png), [pack-recipe-tide](enemies/pack-recipes/pack-recipe-tide.png), [pack-recipe-gauntlet](enemies/pack-recipes/pack-recipe-gauntlet.png), [pack-recipe-court](enemies/pack-recipes/pack-recipe-court.png), [pack-recipe-boss](enemies/pack-recipes/pack-recipe-boss.png).
- **Warning severity** · [severity-rim-brush](ui/severity-rims/severity-rim-brush.png), [severity-rim-strike](ui/severity-rims/severity-rim-strike.png), [severity-rim-breaker](ui/severity-rims/severity-rim-breaker.png), [severity-rim-knell](ui/severity-rims/severity-rim-knell.png).

## Batch 26 · Duties and Great elites

Nine encounter illustrations show the MB-242 Duties. Ten more illustrate the opening abilities of each Great elite kit. Two material studies show Phased weapon light and Calcify on a fire ghost.

| Current replacement | Previous edition |
| --- | --- |
| [severity-rim-brush-b26](ui/severity-rims/severity-rim-brush-b26.png) | [severity-rim-brush](ui/severity-rims/severity-rim-brush.png) |
| [pack-recipe-keyed-rabble-b26](enemies/pack-recipes/pack-recipe-keyed-rabble-b26.png) | [pack-recipe-keyed-rabble](enemies/pack-recipes/pack-recipe-keyed-rabble.png) |
| [lead-jobs-reliquary-b26](ui/scene-role-guides/lead-jobs-reliquary-b26.png) | [lead-jobs-reliquary-b25](ui/scene-role-guides/lead-jobs-reliquary-b25.png) |
| [veil-after-petrified-b26](materials/overlays/veil-after-petrified-b26.png) | [veil-after-petrified-b25](materials/overlays/veil-after-petrified-b25.png) |
| [pack-recipe-court-b26](enemies/pack-recipes/pack-recipe-court-b26.png) | [pack-recipe-court](enemies/pack-recipes/pack-recipe-court.png) |
| [pack-recipe-twin-keys-b26](enemies/pack-recipes/pack-recipe-twin-keys-b26.png) | [pack-recipe-twin-keys](enemies/pack-recipes/pack-recipe-twin-keys.png) |
| [pack-recipe-lone-great-b26](enemies/pack-recipes/pack-recipe-lone-great-b26.png) | [pack-recipe-lone-great](enemies/pack-recipes/pack-recipe-lone-great.png) |
| [pack-recipe-gauntlet-b26](enemies/pack-recipes/pack-recipe-gauntlet-b26.png) | [pack-recipe-gauntlet](enemies/pack-recipes/pack-recipe-gauntlet.png) |
| [assay-balance-pan-lip-b26](scenes/tallowgate/assay-balance-pan-lip-b26.png) | [assay-balance-pan-lip-b25](scenes/tallowgate/assay-balance-pan-lip-b25.png) |
| [rime-on-tidewraith-b26](materials/overlays/rime-on-tidewraith-b26.png) | [rime-on-tidewraith](materials/overlays/rime-on-tidewraith.png) |

- **Material studies** · [phased-weapon-core](materials/overlays/phased-weapon-core.png), [calcify-on-fire-ghost](materials/overlays/calcify-on-fire-ghost.png).
- **Duties** · [duty-binder](enemies/duty-studies/duty-binder.png), [duty-caller](enemies/duty-studies/duty-caller.png), [duty-marksman](enemies/duty-studies/duty-marksman.png), [duty-dirger](enemies/duty-studies/duty-dirger.png), [duty-drummer](enemies/duty-studies/duty-drummer.png), [duty-stalker](enemies/duty-studies/duty-stalker.png), [duty-runner](enemies/duty-studies/duty-runner.png), [duty-heaver](enemies/duty-studies/duty-heaver.png), [duty-shellbearer](enemies/duty-studies/duty-shellbearer.png).
- **Great kits** · [great-anvilhand](enemies/great-kits/great-anvilhand.png), [great-tollstand](enemies/great-kits/great-tollstand.png), [great-hailwright](enemies/great-kits/great-hailwright.png), [great-bellowsbreath](enemies/great-kits/great-bellowsbreath.png), [great-lanebreaker](enemies/great-kits/great-lanebreaker.png), [great-rollkeeper](enemies/great-kits/great-rollkeeper.png), [great-marrowtithe](enemies/great-kits/great-marrowtithe.png), [great-stillgaze](enemies/great-kits/great-stillgaze.png), [great-wakewalker](enemies/great-kits/great-wakewalker.png), [great-clampwright](enemies/great-kits/great-clampwright.png).

## Batch 27 · party responses to encounter mechanics

Eighteen paintings cover the Fouled Ground, Wards and Shared Burdens families. Two material studies examine Frozen eye cores and the boundary where Calcify replaces Rime.

| Current replacement | Previous edition |
| --- | --- |
| [veil-after-petrified-b27](materials/overlays/veil-after-petrified-b27.png) | [veil-after-petrified-b26](materials/overlays/veil-after-petrified-b26.png) |
| [duty-stalker-b27](enemies/duty-studies/duty-stalker-b27.png) | [duty-stalker](enemies/duty-studies/duty-stalker.png) |
| [great-hailwright-b27](enemies/great-kits/great-hailwright-b27.png) | [great-hailwright](enemies/great-kits/great-hailwright.png) |
| [great-lanebreaker-b27](enemies/great-kits/great-lanebreaker-b27.png) | [great-lanebreaker](enemies/great-kits/great-lanebreaker.png) |
| [pack-recipe-keyed-rabble-b27](enemies/pack-recipes/pack-recipe-keyed-rabble-b27.png) | [pack-recipe-keyed-rabble-b26](enemies/pack-recipes/pack-recipe-keyed-rabble-b26.png) |
| [great-rollkeeper-b27](enemies/great-kits/great-rollkeeper-b27.png) | [great-rollkeeper](enemies/great-kits/great-rollkeeper.png) |
| [duty-runner-b27](enemies/duty-studies/duty-runner-b27.png) | [duty-runner](enemies/duty-studies/duty-runner.png) |
| [duty-heaver-b27](enemies/duty-studies/duty-heaver-b27.png) | [duty-heaver](enemies/duty-studies/duty-heaver.png) |
| [phased-weapon-core-b27](materials/overlays/phased-weapon-core-b27.png) | [phased-weapon-core](materials/overlays/phased-weapon-core.png) |
| [great-tollstand-b27](enemies/great-kits/great-tollstand-b27.png) | [great-tollstand](enemies/great-kits/great-tollstand.png) |

- **Material studies** · [frozen-eye-core](materials/overlays/frozen-eye-core.png), [calcify-over-rime-front](materials/overlays/calcify-over-rime-front.png).
- **Fouled Ground** · [method-slick-patch](gameplay/mechanic-methods/method-slick-patch.png), [method-trailing-wake](gameplay/mechanic-methods/method-trailing-wake.png), [method-seeded-ground](gameplay/mechanic-methods/method-seeded-ground.png), [method-creeping-floor](gameplay/mechanic-methods/method-creeping-floor.png), [method-dead-lane](gameplay/mechanic-methods/method-dead-lane.png), [method-checker-fall](gameplay/mechanic-methods/method-checker-fall.png), [method-low-swell](gameplay/mechanic-methods/method-low-swell.png).
- **Wards** · [method-cast-ward](gameplay/mechanic-methods/method-cast-ward.png), [method-lent-shell](gameplay/mechanic-methods/method-lent-shell.png), [method-facing-guard](gameplay/mechanic-methods/method-facing-guard.png), [method-returning-hide](gameplay/mechanic-methods/method-returning-hide.png), [method-standing-ward](gameplay/mechanic-methods/method-standing-ward.png), [method-warded-while-attended](gameplay/mechanic-methods/method-warded-while-attended.png).
- **Shared Burdens** · [method-shared-blow](gameplay/mechanic-methods/method-shared-blow.png), [method-counted-circle](gameplay/mechanic-methods/method-counted-circle.png), [method-many-bowls](gameplay/mechanic-methods/method-many-bowls.png), [method-tank-s-portion](gameplay/mechanic-methods/method-tank-s-portion.png), [method-soak-relay](gameplay/mechanic-methods/method-soak-relay.png).

## Batch 28 · party positioning and tank responses

Nineteen encounter illustrations cover Partings, Clearing Tasks, Stations and Tank Trials. Two material comparisons show a Rime root returning after Petrified and a Tidewraith thawing naturally.

| Current replacement | Previous edition |
| --- | --- |
| [method-soak-relay-b28](gameplay/mechanic-methods/method-soak-relay-b28.png) | [method-soak-relay](gameplay/mechanic-methods/method-soak-relay.png) |
| [method-returning-hide-b28](gameplay/mechanic-methods/method-returning-hide-b28.png) | [method-returning-hide](gameplay/mechanic-methods/method-returning-hide.png) |
| [method-counted-circle-b28](gameplay/mechanic-methods/method-counted-circle-b28.png) | [method-counted-circle](gameplay/mechanic-methods/method-counted-circle.png) |
| [frozen-eye-core-b28](materials/overlays/frozen-eye-core-b28.png) | [frozen-eye-core](materials/overlays/frozen-eye-core.png) |
| [method-checker-fall-b28](gameplay/mechanic-methods/method-checker-fall-b28.png) | [method-checker-fall](gameplay/mechanic-methods/method-checker-fall.png) |
| [method-shared-blow-b28](gameplay/mechanic-methods/method-shared-blow-b28.png) | [method-shared-blow](gameplay/mechanic-methods/method-shared-blow.png) |
| [method-slick-patch-b28](gameplay/mechanic-methods/method-slick-patch-b28.png) | [method-slick-patch](gameplay/mechanic-methods/method-slick-patch.png) |
| [method-lent-shell-b28](gameplay/mechanic-methods/method-lent-shell-b28.png) | [method-lent-shell](gameplay/mechanic-methods/method-lent-shell.png) |
| [method-seeded-ground-b28](gameplay/mechanic-methods/method-seeded-ground-b28.png) | [method-seeded-ground](gameplay/mechanic-methods/method-seeded-ground.png) |
| [method-facing-guard-b28](gameplay/mechanic-methods/method-facing-guard-b28.png) | [method-facing-guard](gameplay/mechanic-methods/method-facing-guard.png) |

- **Material studies** · [rime-after-petrified](materials/overlays/rime-after-petrified.png), [tidewraith-natural-thaw](materials/overlays/tidewraith-natural-thaw.png).
- **Partings** · [method-parting-burst](gameplay/mechanic-methods/method-parting-burst.png), [method-standing-arcs](gameplay/mechanic-methods/method-standing-arcs.png), [method-twin-brand](gameplay/mechanic-methods/method-twin-brand.png).
- **Clearing Tasks** · [method-washing-pool](gameplay/mechanic-methods/method-washing-pool.png), [method-snuff-the-lights](gameplay/mechanic-methods/method-snuff-the-lights.png), [method-carry-the-calm](gameplay/mechanic-methods/method-carry-the-calm.png), [method-ring-the-three](gameplay/mechanic-methods/method-ring-the-three.png), [method-place-the-seals](gameplay/mechanic-methods/method-place-the-seals.png).
- **Stations** · [method-two-marks](gameplay/mechanic-methods/method-two-marks.png), [method-near-and-far](gameplay/mechanic-methods/method-near-and-far.png), [method-counted-order](gameplay/mechanic-methods/method-counted-order.png), [method-averted-eyes](gameplay/mechanic-methods/method-averted-eyes.png), [method-stand-fast](gameplay/mechanic-methods/method-stand-fast.png).
- **Tank Trials** · [method-heavy-blow](gameplay/mechanic-methods/method-heavy-blow.png), [method-notched-guard](gameplay/mechanic-methods/method-notched-guard.png), [method-cleaving-blow](gameplay/mechanic-methods/method-cleaving-blow.png), [method-tank-s-mark](gameplay/mechanic-methods/method-tank-s-mark.png), [method-pinned-guard](gameplay/mechanic-methods/method-pinned-guard.png), [method-double-beat](gameplay/mechanic-methods/method-double-beat.png).

## Batch 29 · Frays, Blights, Hunts and Binds

Eighteen encounter plates cover MP-083 through MP-100. Two material studies show natural Frozen exits. The revised Calcify comparison illustrates the fire elemental immunity in MB-243 §9.5.

| Current replacement | Previous edition |
| --- | --- |
| [method-counted-order-b29](gameplay/mechanic-methods/method-counted-order-b29.png) | [method-counted-order](gameplay/mechanic-methods/method-counted-order.png) |
| [method-stand-fast-b29](gameplay/mechanic-methods/method-stand-fast-b29.png) | [method-stand-fast](gameplay/mechanic-methods/method-stand-fast.png) |
| [method-checker-fall-b29](gameplay/mechanic-methods/method-checker-fall-b29.png) | [method-checker-fall-b28](gameplay/mechanic-methods/method-checker-fall-b28.png) |
| [method-soak-relay-b29](gameplay/mechanic-methods/method-soak-relay-b29.png) | [method-soak-relay-b28](gameplay/mechanic-methods/method-soak-relay-b28.png) |
| [method-notched-guard-b29](gameplay/mechanic-methods/method-notched-guard-b29.png) | [method-notched-guard](gameplay/mechanic-methods/method-notched-guard.png) |
| [calcify-on-fire-ghost-b29](materials/overlays/calcify-on-fire-ghost-b29.png) | [calcify-on-fire-ghost](materials/overlays/calcify-on-fire-ghost.png) |
| [method-two-marks-b29](gameplay/mechanic-methods/method-two-marks-b29.png) | [method-two-marks](gameplay/mechanic-methods/method-two-marks.png) |
| [method-averted-eyes-b29](gameplay/mechanic-methods/method-averted-eyes-b29.png) | [method-averted-eyes](gameplay/mechanic-methods/method-averted-eyes.png) |
| [method-carry-the-calm-b29](gameplay/mechanic-methods/method-carry-the-calm-b29.png) | [method-carry-the-calm](gameplay/mechanic-methods/method-carry-the-calm.png) |
| [method-double-beat-b29](gameplay/mechanic-methods/method-double-beat-b29.png) | [method-double-beat](gameplay/mechanic-methods/method-double-beat.png) |

- **Material studies** · [veil-after-frozen](materials/overlays/veil-after-frozen.png), [cinderwraith-natural-thaw](materials/overlays/cinderwraith-natural-thaw.png).
- **Frays** · [method-wearing-chorus](gameplay/mechanic-methods/method-wearing-chorus.png), [method-school-brand](gameplay/mechanic-methods/method-school-brand.png), [method-shared-fray](gameplay/mechanic-methods/method-shared-fray.png).
- **Blights** · [method-gnawing-mark](gameplay/mechanic-methods/method-gnawing-mark.png), [method-cleansable-rot](gameplay/mechanic-methods/method-cleansable-rot.png), [method-spilling-rot](gameplay/mechanic-methods/method-spilling-rot.png), [method-hushed-healing](gameplay/mechanic-methods/method-hushed-healing.png), [method-second-chill](gameplay/mechanic-methods/method-second-chill.png), [method-stone-creep](gameplay/mechanic-methods/method-stone-creep.png), [method-tithe-drain](gameplay/mechanic-methods/method-tithe-drain.png).
- **Hunts** · [method-sworn-chase](gameplay/mechanic-methods/method-sworn-chase.png), [method-slow-giant](gameplay/mechanic-methods/method-slow-giant.png), [method-marked-prey](gameplay/mechanic-methods/method-marked-prey.png).
- **Binds** · [method-cast-net](gameplay/mechanic-methods/method-cast-net.png), [method-hushing-word](gameplay/mechanic-methods/method-hushing-word.png), [method-shroud-web](gameplay/mechanic-methods/method-shroud-web.png), [method-unmooring-howl](gameplay/mechanic-methods/method-unmooring-howl.png), [method-crimp-hold](gameplay/mechanic-methods/method-crimp-hold.png).

## Batch 30 · Cleaves, Turning Lights, Skyfall and Shaped Ground

Nineteen encounter plates cover MP-101 through MP-119. Two overlay studies show self-Veil returning after Calcify and Unmoored returning after Frozen.

| Current replacement | Previous edition |
| --- | --- |
| [method-gnawing-mark-b30](gameplay/mechanic-methods/method-gnawing-mark-b30.png) | [method-gnawing-mark](gameplay/mechanic-methods/method-gnawing-mark.png) |
| [veil-after-frozen-b30](materials/overlays/veil-after-frozen-b30.png) | [veil-after-frozen](materials/overlays/veil-after-frozen.png) |
| [method-school-brand-b30](gameplay/mechanic-methods/method-school-brand-b30.png) | [method-school-brand](gameplay/mechanic-methods/method-school-brand.png) |
| [method-slow-giant-b30](gameplay/mechanic-methods/method-slow-giant-b30.png) | [method-slow-giant](gameplay/mechanic-methods/method-slow-giant.png) |
| [method-hushing-word-b30](gameplay/mechanic-methods/method-hushing-word-b30.png) | [method-hushing-word](gameplay/mechanic-methods/method-hushing-word.png) |
| [method-stone-creep-b30](gameplay/mechanic-methods/method-stone-creep-b30.png) | [method-stone-creep](gameplay/mechanic-methods/method-stone-creep.png) |
| [method-sworn-chase-b30](gameplay/mechanic-methods/method-sworn-chase-b30.png) | [method-sworn-chase](gameplay/mechanic-methods/method-sworn-chase.png) |
| [method-shroud-web-b30](gameplay/mechanic-methods/method-shroud-web-b30.png) | [method-shroud-web](gameplay/mechanic-methods/method-shroud-web.png) |
| [method-tithe-drain-b30](gameplay/mechanic-methods/method-tithe-drain-b30.png) | [method-tithe-drain](gameplay/mechanic-methods/method-tithe-drain.png) |
| [method-shared-fray-b30](gameplay/mechanic-methods/method-shared-fray-b30.png) | [method-shared-fray](gameplay/mechanic-methods/method-shared-fray.png) |

- **Material studies** · [veil-after-calcify](materials/overlays/veil-after-calcify.png), [frozen-to-unmoored](materials/overlays/frozen-to-unmoored.png).
- **Cleaves** · [method-wide-sweep](gameplay/mechanic-methods/method-wide-sweep.png), [method-long-furrow](gameplay/mechanic-methods/method-long-furrow.png), [method-rear-kick](gameplay/mechanic-methods/method-rear-kick.png), [method-turning-sweep](gameplay/mechanic-methods/method-turning-sweep.png), [method-triple-fan](gameplay/mechanic-methods/method-triple-fan.png), [method-turned-head](gameplay/mechanic-methods/method-turned-head.png).
- **Turning Lights** · [method-sweeping-spoke](gameplay/mechanic-methods/method-sweeping-spoke.png), [method-crossing-wall](gameplay/mechanic-methods/method-crossing-wall.png), [method-counter-spokes](gameplay/mechanic-methods/method-counter-spokes.png), [method-tracking-ray](gameplay/mechanic-methods/method-tracking-ray.png), [method-closing-ring](gameplay/mechanic-methods/method-closing-ring.png).
- **Skyfall** · [method-scattered-hail](gameplay/mechanic-methods/method-scattered-hail.png), [method-aimed-hail](gameplay/mechanic-methods/method-aimed-hail.png), [method-marching-hail](gameplay/mechanic-methods/method-marching-hail.png), [method-lingering-hail](gameplay/mechanic-methods/method-lingering-hail.png), [method-safe-stone](gameplay/mechanic-methods/method-safe-stone.png).
- **Shaped Ground** · [method-toppled-cover](gameplay/mechanic-methods/method-toppled-cover.png), [method-ward-stone](gameplay/mechanic-methods/method-ward-stone.png), [method-unlit-quarter](gameplay/mechanic-methods/method-unlit-quarter.png).

## Batch 31 · Singled Out, Whole-Party Blows and Last Words

Sixteen illustrations cover targeted attacks, group bursts and death effects. Two material studies show the Rime mask on a forge worker and the return of a priest’s self-Veil and thurible light after Petrified.

| Current replacement | Previous edition |
| --- | --- |
| [method-triple-fan-b31](gameplay/mechanic-methods/method-triple-fan-b31.png) | [method-triple-fan](gameplay/mechanic-methods/method-triple-fan.png) |
| [method-slow-giant-b31](gameplay/mechanic-methods/method-slow-giant-b31.png) | [method-slow-giant-b30](gameplay/mechanic-methods/method-slow-giant-b30.png) |
| [method-ward-stone-b31](gameplay/mechanic-methods/method-ward-stone-b31.png) | [method-ward-stone](gameplay/mechanic-methods/method-ward-stone.png) |
| [veil-after-calcify-b31](materials/overlays/veil-after-calcify-b31.png) | [veil-after-calcify](materials/overlays/veil-after-calcify.png) |
| [method-marching-hail-b31](gameplay/mechanic-methods/method-marching-hail-b31.png) | [method-marching-hail](gameplay/mechanic-methods/method-marching-hail.png) |
| [method-turned-head-b31](gameplay/mechanic-methods/method-turned-head-b31.png) | [method-turned-head](gameplay/mechanic-methods/method-turned-head.png) |
| [method-toppled-cover-b31](gameplay/mechanic-methods/method-toppled-cover-b31.png) | [method-toppled-cover](gameplay/mechanic-methods/method-toppled-cover.png) |
| [method-lingering-hail-b31](gameplay/mechanic-methods/method-lingering-hail-b31.png) | [method-lingering-hail](gameplay/mechanic-methods/method-lingering-hail.png) |
| [method-crossing-wall-b31](gameplay/mechanic-methods/method-crossing-wall-b31.png) | [method-crossing-wall](gameplay/mechanic-methods/method-crossing-wall.png) |
| [method-tracking-ray-b31](gameplay/mechanic-methods/method-tracking-ray-b31.png) | [method-tracking-ray](gameplay/mechanic-methods/method-tracking-ray.png) |

- **Material studies** · [rime-on-foundry-gauntlets](materials/overlays/rime-on-foundry-gauntlets.png), [petrified-to-veil-priest-rim](materials/overlays/petrified-to-veil-priest-rim.png).
- **Singled Out** · [method-slow-aim](gameplay/mechanic-methods/method-slow-aim.png), [method-forked-verdict](gameplay/mechanic-methods/method-forked-verdict.png), [method-long-lance](gameplay/mechanic-methods/method-long-lance.png), [method-mender-s-due](gameplay/mechanic-methods/method-mender-s-due.png), [method-weak-link](gameplay/mechanic-methods/method-weak-link.png).
- **Whole-Party Blows** · [method-rising-dirge](gameplay/mechanic-methods/method-rising-dirge.png), [method-heavy-peal](gameplay/mechanic-methods/method-heavy-peal.png), [method-final-verse](gameplay/mechanic-methods/method-final-verse.png), [method-echoing-pulse](gameplay/mechanic-methods/method-echoing-pulse.png), [method-pressure-wave](gameplay/mechanic-methods/method-pressure-wave.png), [method-hollow-ring](gameplay/mechanic-methods/method-hollow-ring.png), [method-in-and-out](gameplay/mechanic-methods/method-in-and-out.png), [method-cairnshadow](gameplay/mechanic-methods/method-cairnshadow.png).
- **Last Words** · [method-dark-burst](gameplay/mechanic-methods/method-dark-burst.png), [method-parting-pool](gameplay/mechanic-methods/method-parting-pool.png), [method-killer-s-mark](gameplay/mechanic-methods/method-killer-s-mark.png).

## Batch 32 · Rushes and Leaps, Throws, Draws and Rages

Eighteen encounter studies cover charges, displacement and enrages. Two material studies illustrate Calcify on a Brinecoil and a Rime root returning as Frozen expires.

| Current replacement | Previous edition |
| --- | --- |
| [method-slow-giant-b32](gameplay/mechanic-methods/method-slow-giant-b32.png) | [method-slow-giant-b31](gameplay/mechanic-methods/method-slow-giant-b31.png) |
| [petrified-to-veil-priest-rim-b32](materials/overlays/petrified-to-veil-priest-rim-b32.png) | [petrified-to-veil-priest-rim](materials/overlays/petrified-to-veil-priest-rim.png) |
| [method-slow-aim-b32](gameplay/mechanic-methods/method-slow-aim-b32.png) | [method-slow-aim](gameplay/mechanic-methods/method-slow-aim.png) |
| [method-echoing-pulse-b32](gameplay/mechanic-methods/method-echoing-pulse-b32.png) | [method-echoing-pulse](gameplay/mechanic-methods/method-echoing-pulse.png) |
| [method-triple-fan-b32](gameplay/mechanic-methods/method-triple-fan-b32.png) | [method-triple-fan-b31](gameplay/mechanic-methods/method-triple-fan-b31.png) |
| [method-cairnshadow-b32](gameplay/mechanic-methods/method-cairnshadow-b32.png) | [method-cairnshadow](gameplay/mechanic-methods/method-cairnshadow.png) |
| [method-final-verse-b32](gameplay/mechanic-methods/method-final-verse-b32.png) | [method-final-verse](gameplay/mechanic-methods/method-final-verse.png) |
| [method-in-and-out-b32](gameplay/mechanic-methods/method-in-and-out-b32.png) | [method-in-and-out](gameplay/mechanic-methods/method-in-and-out.png) |
| [method-dark-burst-b32](gameplay/mechanic-methods/method-dark-burst-b32.png) | [method-dark-burst](gameplay/mechanic-methods/method-dark-burst.png) |
| [method-parting-pool-b32](gameplay/mechanic-methods/method-parting-pool-b32.png) | [method-parting-pool](gameplay/mechanic-methods/method-parting-pool.png) |

- **Material studies** · [calcify-on-brinecoil-tail](materials/overlays/calcify-on-brinecoil-tail.png), [rime-after-frozen-ordinary](materials/overlays/rime-after-frozen-ordinary.png).
- **Rushes and Leaps** · [method-lane-charge](gameplay/mechanic-methods/method-lane-charge.png), [method-far-leap](gameplay/mechanic-methods/method-far-leap.png), [method-wall-to-wall](gameplay/mechanic-methods/method-wall-to-wall.png), [method-herd-run](gameplay/mechanic-methods/method-herd-run.png), [method-pinning-pounce](gameplay/mechanic-methods/method-pinning-pounce.png), [method-dragging-charge](gameplay/mechanic-methods/method-dragging-charge.png), [method-backline-dive](gameplay/mechanic-methods/method-backline-dive.png).
- **Throws** · [method-shove-cone](gameplay/mechanic-methods/method-shove-cone.png), [method-blast-back](gameplay/mechanic-methods/method-blast-back.png), [method-flintlift](gameplay/mechanic-methods/method-flintlift.png).
- **Draws** · [method-hook-line](gameplay/mechanic-methods/method-hook-line.png), [method-inward-draw](gameplay/mechanic-methods/method-inward-draw.png), [method-undertow-field](gameplay/mechanic-methods/method-undertow-field.png).
- **Rages** · [method-last-quarter-surge](gameplay/mechanic-methods/method-last-quarter-surge.png), [method-kin-s-wrath](gameplay/mechanic-methods/method-kin-s-wrath.png), [method-passing-fury](gameplay/mechanic-methods/method-passing-fury.png), [method-mounting-wrath](gameplay/mechanic-methods/method-mounting-wrath.png), [method-closing-bell](gameplay/mechanic-methods/method-closing-bell.png).

## Batch 33 · Musters, Spurs and the Field Folio

Fourteen encounter illustrations complete the 122-method catalog. Three flat illustrations represent the Field Folio bindings. Two overlay studies show Calcify taking priority over self-Veil and a Rime root on a pack mount.

| Current replacement | Previous edition |
| --- | --- |
| [method-mounting-wrath-b33](gameplay/mechanic-methods/method-mounting-wrath-b33.png) | [method-mounting-wrath](gameplay/mechanic-methods/method-mounting-wrath.png) |
| [method-wall-to-wall-b33](gameplay/mechanic-methods/method-wall-to-wall-b33.png) | [method-wall-to-wall](gameplay/mechanic-methods/method-wall-to-wall.png) |
| [method-slow-aim-b33](gameplay/mechanic-methods/method-slow-aim-b33.png) | [method-slow-aim-b32](gameplay/mechanic-methods/method-slow-aim-b32.png) |
| [method-closing-bell-b33](gameplay/mechanic-methods/method-closing-bell-b33.png) | [method-closing-bell](gameplay/mechanic-methods/method-closing-bell.png) |
| [method-slow-giant-b33](gameplay/mechanic-methods/method-slow-giant-b33.png) | [method-slow-giant-b32](gameplay/mechanic-methods/method-slow-giant-b32.png) |
| [method-blast-back-b33](gameplay/mechanic-methods/method-blast-back-b33.png) | [method-blast-back](gameplay/mechanic-methods/method-blast-back.png) |
| [method-hook-line-b33](gameplay/mechanic-methods/method-hook-line-b33.png) | [method-hook-line](gameplay/mechanic-methods/method-hook-line.png) |
| [method-herd-run-b33](gameplay/mechanic-methods/method-herd-run-b33.png) | [method-herd-run](gameplay/mechanic-methods/method-herd-run.png) |
| [method-undertow-field-b33](gameplay/mechanic-methods/method-undertow-field-b33.png) | [method-undertow-field](gameplay/mechanic-methods/method-undertow-field.png) |
| [method-passing-fury-b33](gameplay/mechanic-methods/method-passing-fury-b33.png) | [method-passing-fury](gameplay/mechanic-methods/method-passing-fury.png) |

- **Folio binding illustrations** · [folio-binding-places](ui/field-folio/folio-binding-places.png), [folio-binding-signs](ui/field-folio/folio-binding-signs.png), [folio-binding-answers](ui/field-folio/folio-binding-answers.png).
- **Material studies** · [calcify-over-priest-veil](materials/overlays/calcify-over-priest-veil.png), [rime-on-lancer-mount](materials/overlays/rime-on-lancer-mount.png).
- **Musters** · [method-shift-call](gameplay/mechanic-methods/method-shift-call.png), [method-raise-hands](gameplay/mechanic-methods/method-raise-hands.png), [method-steady-trickle](gameplay/mechanic-methods/method-steady-trickle.png), [method-death-brood](gameplay/mechanic-methods/method-death-brood.png), [method-rising-fallen](gameplay/mechanic-methods/method-rising-fallen.png), [method-lit-runners](gameplay/mechanic-methods/method-lit-runners.png), [method-sworn-retinue](gameplay/mechanic-methods/method-sworn-retinue.png), [method-ambush-drop](gameplay/mechanic-methods/method-ambush-drop.png).
- **Spurs** · [method-lent-heat](gameplay/mechanic-methods/method-lent-heat.png), [method-war-cadence](gameplay/mechanic-methods/method-war-cadence.png), [method-mending-rite](gameplay/mechanic-methods/method-mending-rite.png), [method-shared-feast](gameplay/mechanic-methods/method-shared-feast.png), [method-held-line](gameplay/mechanic-methods/method-held-line.png), [method-goad-and-bond](gameplay/mechanic-methods/method-goad-and-bond.png).

## Batch 34 · Field Folio answers

Sixteen encounter vignettes illustrate the sixteen Field Folio answers. Two material studies cover knee-high Rime on a sexton and the release of a petrified guard’s rope.

| Current replacement | Previous edition |
| --- | --- |
| [method-mounting-wrath-b34](gameplay/mechanic-methods/method-mounting-wrath-b34.png) | [method-mounting-wrath-b33](gameplay/mechanic-methods/method-mounting-wrath-b33.png) |
| [method-sworn-retinue-b34](gameplay/mechanic-methods/method-sworn-retinue-b34.png) | [method-sworn-retinue](gameplay/mechanic-methods/method-sworn-retinue.png) |
| [method-shared-feast-b34](gameplay/mechanic-methods/method-shared-feast-b34.png) | [method-shared-feast](gameplay/mechanic-methods/method-shared-feast.png) |
| [folio-binding-signs-b34](ui/field-folio/folio-binding-signs-b34.png) | [folio-binding-signs](ui/field-folio/folio-binding-signs.png) |
| [method-raise-hands-b34](gameplay/mechanic-methods/method-raise-hands-b34.png) | [method-raise-hands](gameplay/mechanic-methods/method-raise-hands.png) |
| [method-ambush-drop-b34](gameplay/mechanic-methods/method-ambush-drop-b34.png) | [method-ambush-drop](gameplay/mechanic-methods/method-ambush-drop.png) |
| [method-mending-rite-b34](gameplay/mechanic-methods/method-mending-rite-b34.png) | [method-mending-rite](gameplay/mechanic-methods/method-mending-rite.png) |
| [method-steady-trickle-b34](gameplay/mechanic-methods/method-steady-trickle-b34.png) | [method-steady-trickle](gameplay/mechanic-methods/method-steady-trickle.png) |
| [method-held-line-b34](gameplay/mechanic-methods/method-held-line-b34.png) | [method-held-line](gameplay/mechanic-methods/method-held-line.png) |
| [folio-binding-places-b34](ui/field-folio/folio-binding-places-b34.png) | [folio-binding-places](ui/field-folio/folio-binding-places.png) |

- **Material studies** · [rime-on-belfry-sexton](materials/overlays/rime-on-belfry-sexton.png), [petrified-rope-release](materials/overlays/petrified-rope-release.png).
- **Folio answer illustrations** · [folio-answer-study-leave](gameplay/folio-answers/folio-answer-study-leave.png), [folio-answer-study-enter](gameplay/folio-answers/folio-answer-study-enter.png), [folio-answer-study-gather](gameplay/folio-answers/folio-answer-study-gather.png), [folio-answer-study-scatter](gameplay/folio-answers/folio-answer-study-scatter.png), [folio-answer-study-interrupt](gameplay/folio-answers/folio-answer-study-interrupt.png), [folio-answer-study-brace](gameplay/folio-answers/folio-answer-study-brace.png), [folio-answer-study-turn](gameplay/folio-answers/folio-answer-study-turn.png), [folio-answer-study-hide](gameplay/folio-answers/folio-answer-study-hide.png), [folio-answer-study-hop](gameplay/folio-answers/folio-answer-study-hop.png), [folio-answer-study-kill](gameplay/folio-answers/folio-answer-study-kill.png), [folio-answer-study-bind](gameplay/folio-answers/folio-answer-study-bind.png), [folio-answer-study-cleanse](gameplay/folio-answers/folio-answer-study-cleanse.png), [folio-answer-study-purge](gameplay/folio-answers/folio-answer-study-purge.png), [folio-answer-study-post](gameplay/folio-answers/folio-answer-study-post.png), [folio-answer-study-still](gameplay/folio-answers/folio-answer-study-still.png), [folio-answer-study-flee](gameplay/folio-answers/folio-answer-study-flee.png).

## Batch 35 · Field Folio signs and health-bar states

Fifteen paired encounter studies illustrate all thirty mechanical signs. Two flat UI comparisons cover the four states of a sign beside a health bar. Two material studies show knee-high Rime on a pilgrim and the release of a petrified lantern.

| Current replacement | Previous edition |
| --- | --- |
| [folio-answer-study-still-b35](gameplay/folio-answers/folio-answer-study-still-b35.png) | [folio-answer-study-still](gameplay/folio-answers/folio-answer-study-still.png) |
| [folio-answer-study-cleanse-b35](gameplay/folio-answers/folio-answer-study-cleanse-b35.png) | [folio-answer-study-cleanse](gameplay/folio-answers/folio-answer-study-cleanse.png) |
| [method-mounting-wrath-b35](gameplay/mechanic-methods/method-mounting-wrath-b35.png) | [method-mounting-wrath-b34](gameplay/mechanic-methods/method-mounting-wrath-b34.png) |
| [method-raise-hands-b35](gameplay/mechanic-methods/method-raise-hands-b35.png) | [method-raise-hands-b34](gameplay/mechanic-methods/method-raise-hands-b34.png) |
| [folio-answer-study-enter-b35](gameplay/folio-answers/folio-answer-study-enter-b35.png) | [folio-answer-study-enter](gameplay/folio-answers/folio-answer-study-enter.png) |
| [folio-answer-study-purge-b35](gameplay/folio-answers/folio-answer-study-purge-b35.png) | [folio-answer-study-purge](gameplay/folio-answers/folio-answer-study-purge.png) |
| [folio-answer-study-hop-b35](gameplay/folio-answers/folio-answer-study-hop-b35.png) | [folio-answer-study-hop](gameplay/folio-answers/folio-answer-study-hop.png) |
| [folio-answer-study-post-b35](gameplay/folio-answers/folio-answer-study-post-b35.png) | [folio-answer-study-post](gameplay/folio-answers/folio-answer-study-post.png) |
| [folio-answer-study-bind-b35](gameplay/folio-answers/folio-answer-study-bind-b35.png) | [folio-answer-study-bind](gameplay/folio-answers/folio-answer-study-bind.png) |
| [folio-answer-study-turn-b35](gameplay/folio-answers/folio-answer-study-turn-b35.png) | [folio-answer-study-turn](gameplay/folio-answers/folio-answer-study-turn.png) |

- **Material studies** · [rime-on-pilgrim-staff](materials/overlays/rime-on-pilgrim-staff.png), [petrified-lantern-crack](materials/overlays/petrified-lantern-crack.png).
- **Sign comparisons** · [folio-signs-cast-lock](gameplay/folio-signs/folio-signs-cast-lock.png), [folio-signs-bolt-burst](gameplay/folio-signs/folio-signs-bolt-burst.png), [folio-signs-cleft-rush](gameplay/folio-signs/folio-signs-cleft-rush.png), [folio-signs-pool-hail](gameplay/folio-signs/folio-signs-pool-hail.png), [folio-signs-fling-drag](gameplay/folio-signs/folio-signs-fling-drag.png), [folio-signs-ward-mend](gameplay/folio-signs/folio-signs-ward-mend.png), [folio-signs-muster-spur](gameplay/folio-signs/folio-signs-muster-spur.png), [folio-signs-drain-rot](gameplay/folio-signs/folio-signs-drain-rot.png), [folio-signs-rage-fray](gameplay/folio-signs/folio-signs-rage-fray.png), [folio-signs-share-part](gameplay/folio-signs/folio-signs-share-part.png), [folio-signs-task-post](gameplay/folio-signs/folio-signs-task-post.png), [folio-signs-maul-hunt](gameplay/folio-signs/folio-signs-maul-hunt.png), [folio-signs-snare-veil](gameplay/folio-signs/folio-signs-snare-veil.png), [folio-signs-beam-hold](gameplay/folio-signs/folio-signs-beam-hold.png), [folio-signs-pyre-fuse](gameplay/folio-signs/folio-signs-pyre-fuse.png).
- **Sign-strip states** · [folio-sign-state-open-and-pinned](ui/field-folio/folio-sign-state-open-and-pinned.png), [folio-sign-state-idle-and-opening](ui/field-folio/folio-sign-state-idle-and-opening.png).

## Batch 36 · Ultimate signatures for six classes

Eighteen VFX references cover three specialization ultimates per class across MB-251 A.1–A.6. Two material studies cover a two-stack Calcify boundary and a draft beast recovering from Petrified under an active Rime root.

| Current replacement | Previous edition |
| --- | --- |
| [folio-signs-drain-rot-b36](gameplay/folio-signs/folio-signs-drain-rot-b36.png) | [folio-signs-drain-rot](gameplay/folio-signs/folio-signs-drain-rot.png) |
| [folio-signs-fling-drag-b36](gameplay/folio-signs/folio-signs-fling-drag-b36.png) | [folio-signs-fling-drag](gameplay/folio-signs/folio-signs-fling-drag.png) |
| [folio-answer-study-still-b36](gameplay/folio-answers/folio-answer-study-still-b36.png) | [folio-answer-study-still-b35](gameplay/folio-answers/folio-answer-study-still-b35.png) |
| [folio-signs-rage-fray-b36](gameplay/folio-signs/folio-signs-rage-fray-b36.png) | [folio-signs-rage-fray](gameplay/folio-signs/folio-signs-rage-fray.png) |
| [folio-sign-state-open-and-pinned-b36](ui/field-folio/folio-sign-state-open-and-pinned-b36.png) | [folio-sign-state-open-and-pinned](ui/field-folio/folio-sign-state-open-and-pinned.png) |
| [folio-signs-pool-hail-b36](gameplay/folio-signs/folio-signs-pool-hail-b36.png) | [folio-signs-pool-hail](gameplay/folio-signs/folio-signs-pool-hail.png) |
| [folio-signs-maul-hunt-b36](gameplay/folio-signs/folio-signs-maul-hunt-b36.png) | [folio-signs-maul-hunt](gameplay/folio-signs/folio-signs-maul-hunt.png) |
| [folio-answer-study-post-b36](gameplay/folio-answers/folio-answer-study-post-b36.png) | [folio-answer-study-post-b35](gameplay/folio-answers/folio-answer-study-post-b35.png) |
| [folio-signs-snare-veil-b36](gameplay/folio-signs/folio-signs-snare-veil-b36.png) | [folio-signs-snare-veil](gameplay/folio-signs/folio-signs-snare-veil.png) |
| [folio-signs-pyre-fuse-b36](gameplay/folio-signs/folio-signs-pyre-fuse-b36.png) | [folio-signs-pyre-fuse](gameplay/folio-signs/folio-signs-pyre-fuse.png) |

- **Material studies** · [calcify-sleeve-second-stack](materials/overlays/calcify-sleeve-second-stack.png), [petrified-to-rime-hooves](materials/overlays/petrified-to-rime-hooves.png).
- **Ultimate signatures** · [ultimate-riftcleave](vfx/ultimate-signatures/ultimate-riftcleave.png), [ultimate-hillfall](vfx/ultimate-signatures/ultimate-hillfall.png), [ultimate-hold-fast](vfx/ultimate-signatures/ultimate-hold-fast.png), [ultimate-gloaming-frenzy](vfx/ultimate-signatures/ultimate-gloaming-frenzy.png), [ultimate-tempest-circuit](vfx/ultimate-signatures/ultimate-tempest-circuit.png), [ultimate-hundred-sigils](vfx/ultimate-signatures/ultimate-hundred-sigils.png), [ultimate-dawn-chorus](vfx/ultimate-signatures/ultimate-dawn-chorus.png), [ultimate-high-noon](vfx/ultimate-signatures/ultimate-high-noon.png), [ultimate-cathedral-of-glass](vfx/ultimate-signatures/ultimate-cathedral-of-glass.png), [ultimate-last-rampart](vfx/ultimate-signatures/ultimate-last-rampart.png), [ultimate-court-in-session](vfx/ultimate-signatures/ultimate-court-in-session.png), [ultimate-litany-of-rising](vfx/ultimate-signatures/ultimate-litany-of-rising.png), [ultimate-call-in-every-debt](vfx/ultimate-signatures/ultimate-call-in-every-debt.png), [ultimate-plague-ledger](vfx/ultimate-signatures/ultimate-plague-ledger.png), [ultimate-lights-out](vfx/ultimate-signatures/ultimate-lights-out.png), [ultimate-glyphstorm](vfx/ultimate-signatures/ultimate-glyphstorm.png), [ultimate-burn-the-page](vfx/ultimate-signatures/ultimate-burn-the-page.png), [ultimate-whiteout](vfx/ultimate-signatures/ultimate-whiteout.png).

## Batch 37 · Ultimate signatures for six more classes

Seventeen VFX references cover specialization ultimates in MB-251 A.7–A.12. Blow the Kiln remains open after a provider moderation block. Two overlay studies show Calcify taking priority over Rime and a shield core relighting after Frozen expires.

| Current replacement | Previous edition |
| --- | --- |
| [ultimate-tempest-circuit-b37](vfx/ultimate-signatures/ultimate-tempest-circuit-b37.png) | [ultimate-tempest-circuit](vfx/ultimate-signatures/ultimate-tempest-circuit.png) |
| [ultimate-lights-out-b37](vfx/ultimate-signatures/ultimate-lights-out-b37.png) | [ultimate-lights-out](vfx/ultimate-signatures/ultimate-lights-out.png) |
| [ultimate-whiteout-b37](vfx/ultimate-signatures/ultimate-whiteout-b37.png) | [ultimate-whiteout](vfx/ultimate-signatures/ultimate-whiteout.png) |
| [ultimate-cathedral-of-glass-b37](vfx/ultimate-signatures/ultimate-cathedral-of-glass-b37.png) | [ultimate-cathedral-of-glass](vfx/ultimate-signatures/ultimate-cathedral-of-glass.png) |
| [folio-answer-study-still-b37](gameplay/folio-answers/folio-answer-study-still-b37.png) | [folio-answer-study-still-b36](gameplay/folio-answers/folio-answer-study-still-b36.png) |
| [ultimate-hillfall-b37](vfx/ultimate-signatures/ultimate-hillfall-b37.png) | [ultimate-hillfall](vfx/ultimate-signatures/ultimate-hillfall.png) |
| [ultimate-court-in-session-b37](vfx/ultimate-signatures/ultimate-court-in-session-b37.png) | [ultimate-court-in-session](vfx/ultimate-signatures/ultimate-court-in-session.png) |
| [ultimate-plague-ledger-b37](vfx/ultimate-signatures/ultimate-plague-ledger-b37.png) | [ultimate-plague-ledger](vfx/ultimate-signatures/ultimate-plague-ledger.png) |
| [ultimate-glyphstorm-b37](vfx/ultimate-signatures/ultimate-glyphstorm-b37.png) | [ultimate-glyphstorm](vfx/ultimate-signatures/ultimate-glyphstorm.png) |
| [ultimate-last-rampart-b37](vfx/ultimate-signatures/ultimate-last-rampart-b37.png) | [ultimate-last-rampart](vfx/ultimate-signatures/ultimate-last-rampart.png) |

- **Material studies** · [calcify-over-rime-second-stack](materials/overlays/calcify-over-rime-second-stack.png), [frozen-shield-emissive-release](materials/overlays/frozen-shield-emissive-release.png).
- **Ultimate signatures** · [ultimate-undying-canticle](vfx/ultimate-signatures/ultimate-undying-canticle.png), [ultimate-solemn-compact](vfx/ultimate-signatures/ultimate-solemn-compact.png), [ultimate-last-rites](vfx/ultimate-signatures/ultimate-last-rites.png), [ultimate-call-the-ruinmaw](vfx/ultimate-signatures/ultimate-call-the-ruinmaw.png), [ultimate-everburn](vfx/ultimate-signatures/ultimate-everburn.png), [ultimate-thousandfletch](vfx/ultimate-signatures/ultimate-thousandfletch.png), [ultimate-windless-moment](vfx/ultimate-signatures/ultimate-windless-moment.png), [ultimate-trailfire](vfx/ultimate-signatures/ultimate-trailfire.png), [ultimate-stormcrown-post](vfx/ultimate-signatures/ultimate-stormcrown-post.png), [ultimate-monsoon-post](vfx/ultimate-signatures/ultimate-monsoon-post.png), [ultimate-stormwalk](vfx/ultimate-signatures/ultimate-stormwalk.png), [ultimate-old-growth](vfx/ultimate-signatures/ultimate-old-growth.png), [ultimate-spring-returns](vfx/ultimate-signatures/ultimate-spring-returns.png), [ultimate-red-moon-hunt](vfx/ultimate-signatures/ultimate-red-moon-hunt.png), [ultimate-mews-unbarred](vfx/ultimate-signatures/ultimate-mews-unbarred.png), [ultimate-cliffbreaker](vfx/ultimate-signatures/ultimate-cliffbreaker.png), [ultimate-stoop-and-strike](vfx/ultimate-signatures/ultimate-stoop-and-strike.png).

## Batch 38 · Movement and defensive signatures

Eighteen level-zero VFX studies cover one ability per specialization in MB-251 A.1–A.6. Two material studies show a Calcify boundary on a hanging chain and Frozen returning when Petrified expires.

| Current replacement | Previous edition |
| --- | --- |
| [ultimate-last-rites-b38](vfx/ultimate-signatures/ultimate-last-rites-b38.png) | [ultimate-last-rites](vfx/ultimate-signatures/ultimate-last-rites.png) |
| [ultimate-windless-moment-b38](vfx/ultimate-signatures/ultimate-windless-moment-b38.png) | [ultimate-windless-moment](vfx/ultimate-signatures/ultimate-windless-moment.png) |
| [ultimate-stormwalk-b38](vfx/ultimate-signatures/ultimate-stormwalk-b38.png) | [ultimate-stormwalk](vfx/ultimate-signatures/ultimate-stormwalk.png) |
| [ultimate-cliffbreaker-b38](vfx/ultimate-signatures/ultimate-cliffbreaker-b38.png) | [ultimate-cliffbreaker](vfx/ultimate-signatures/ultimate-cliffbreaker.png) |
| [frozen-shield-emissive-release-b38](materials/overlays/frozen-shield-emissive-release-b38.png) | [frozen-shield-emissive-release](materials/overlays/frozen-shield-emissive-release.png) |
| [ultimate-old-growth-b38](vfx/ultimate-signatures/ultimate-old-growth-b38.png) | [ultimate-old-growth](vfx/ultimate-signatures/ultimate-old-growth.png) |
| [ultimate-trailfire-b38](vfx/ultimate-signatures/ultimate-trailfire-b38.png) | [ultimate-trailfire](vfx/ultimate-signatures/ultimate-trailfire.png) |
| [ultimate-monsoon-post-b38](vfx/ultimate-signatures/ultimate-monsoon-post-b38.png) | [ultimate-monsoon-post](vfx/ultimate-signatures/ultimate-monsoon-post.png) |
| [ultimate-mews-unbarred-b38](vfx/ultimate-signatures/ultimate-mews-unbarred-b38.png) | [ultimate-mews-unbarred](vfx/ultimate-signatures/ultimate-mews-unbarred.png) |
| [ultimate-stoop-and-strike-b38](vfx/ultimate-signatures/ultimate-stoop-and-strike-b38.png) | [ultimate-stoop-and-strike](vfx/ultimate-signatures/ultimate-stoop-and-strike.png) |

- **Material studies** · [calcify-on-lantern-chain](materials/overlays/calcify-on-lantern-chain.png), [petrified-to-frozen-shield](materials/overlays/petrified-to-frozen-shield.png).
- **Movement and defensive signatures** · [quiet-signature-guard-roll](vfx/quiet-signatures/quiet-signature-guard-roll.png), [quiet-signature-shoulder-through](vfx/quiet-signatures/quiet-signature-shoulder-through.png), [quiet-signature-shield-set](vfx/quiet-signatures/quiet-signature-shield-set.png), [quiet-signature-smoke-slip](vfx/quiet-signatures/quiet-signature-smoke-slip.png), [quiet-signature-spark-skip](vfx/quiet-signatures/quiet-signature-spark-skip.png), [quiet-signature-backflip-toss](vfx/quiet-signatures/quiet-signature-backflip-toss.png), [quiet-signature-glimmer-hop](vfx/quiet-signatures/quiet-signature-glimmer-hop.png), [quiet-signature-flarestep](vfx/quiet-signatures/quiet-signature-flarestep.png), [quiet-signature-prism-shell](vfx/quiet-signatures/quiet-signature-prism-shell.png), [quiet-signature-shieldstep](vfx/quiet-signatures/quiet-signature-shieldstep.png), [quiet-signature-zealous-stride](vfx/quiet-signatures/quiet-signature-zealous-stride.png), [quiet-signature-steadying-grace](vfx/quiet-signatures/quiet-signature-steadying-grace.png), [quiet-signature-fade-roll](vfx/quiet-signatures/quiet-signature-fade-roll.png), [quiet-signature-slick-step](vfx/quiet-signatures/quiet-signature-slick-step.png), [quiet-signature-thin-air](vfx/quiet-signatures/quiet-signature-thin-air.png), [quiet-signature-fold-step](vfx/quiet-signatures/quiet-signature-fold-step.png), [quiet-signature-flashpaper](vfx/quiet-signatures/quiet-signature-flashpaper.png), [quiet-signature-hoar-shell](vfx/quiet-signatures/quiet-signature-hoar-shell.png).

## Batch 39 · Movement, healing and defensive signatures

Eighteen level-zero VFX studies cover one ability per specialization in MB-251 A.7–A.12. Two material studies show a Calcify boundary crossing a musician’s flute and a falconer’s jess returning to self-Veil.

| Current replacement | Previous edition |
| --- | --- |
| [quiet-signature-thin-air-b39](vfx/quiet-signatures/quiet-signature-thin-air-b39.png) | [quiet-signature-thin-air](vfx/quiet-signatures/quiet-signature-thin-air.png) |
| [quiet-signature-smoke-slip-b39](vfx/quiet-signatures/quiet-signature-smoke-slip-b39.png) | [quiet-signature-smoke-slip](vfx/quiet-signatures/quiet-signature-smoke-slip.png) |
| [quiet-signature-backflip-toss-b39](vfx/quiet-signatures/quiet-signature-backflip-toss-b39.png) | [quiet-signature-backflip-toss](vfx/quiet-signatures/quiet-signature-backflip-toss.png) |
| [ultimate-cliffbreaker-b39](vfx/ultimate-signatures/ultimate-cliffbreaker-b39.png) | [ultimate-cliffbreaker-b38](vfx/ultimate-signatures/ultimate-cliffbreaker-b38.png) |
| [quiet-signature-steadying-grace-b39](vfx/quiet-signatures/quiet-signature-steadying-grace-b39.png) | [quiet-signature-steadying-grace](vfx/quiet-signatures/quiet-signature-steadying-grace.png) |
| [quiet-signature-prism-shell-b39](vfx/quiet-signatures/quiet-signature-prism-shell-b39.png) | [quiet-signature-prism-shell](vfx/quiet-signatures/quiet-signature-prism-shell.png) |
| [quiet-signature-shield-set-b39](vfx/quiet-signatures/quiet-signature-shield-set-b39.png) | [quiet-signature-shield-set](vfx/quiet-signatures/quiet-signature-shield-set.png) |
| [quiet-signature-shieldstep-b39](vfx/quiet-signatures/quiet-signature-shieldstep-b39.png) | [quiet-signature-shieldstep](vfx/quiet-signatures/quiet-signature-shieldstep.png) |
| [quiet-signature-fold-step-b39](vfx/quiet-signatures/quiet-signature-fold-step-b39.png) | [quiet-signature-fold-step](vfx/quiet-signatures/quiet-signature-fold-step.png) |
| [quiet-signature-glimmer-hop-b39](vfx/quiet-signatures/quiet-signature-glimmer-hop-b39.png) | [quiet-signature-glimmer-hop](vfx/quiet-signatures/quiet-signature-glimmer-hop.png) |

- **Material studies** · [calcify-two-stack-flute](materials/overlays/calcify-two-stack-flute.png), [petrified-veil-hawk-glove](materials/overlays/petrified-veil-hawk-glove.png).
- **Movement, healing and defensive signatures** · [quiet-signature-drifting-step](vfx/quiet-signatures/quiet-signature-drifting-step.png), [quiet-signature-sworn-ward](vfx/quiet-signatures/quiet-signature-sworn-ward.png), [quiet-signature-pall](vfx/quiet-signatures/quiet-signature-pall.png), [quiet-signature-cinder-slip](vfx/quiet-signatures/quiet-signature-cinder-slip.png), [quiet-signature-ash-husk](vfx/quiet-signatures/quiet-signature-ash-husk.png), [quiet-signature-vent](vfx/quiet-signatures/quiet-signature-vent.png), [quiet-signature-briar-tumble](vfx/quiet-signatures/quiet-signature-briar-tumble.png), [quiet-signature-bowstring-vault](vfx/quiet-signatures/quiet-signature-bowstring-vault.png), [quiet-signature-brushrunner](vfx/quiet-signatures/quiet-signature-brushrunner.png), [quiet-signature-static-drift](vfx/quiet-signatures/quiet-signature-static-drift.png), [quiet-signature-mistform](vfx/quiet-signatures/quiet-signature-mistform.png), [quiet-signature-arc-dash](vfx/quiet-signatures/quiet-signature-arc-dash.png), [quiet-signature-set-hard](vfx/quiet-signatures/quiet-signature-set-hard.png), [quiet-signature-petalfall](vfx/quiet-signatures/quiet-signature-petalfall.png), [quiet-signature-fen-leap](vfx/quiet-signatures/quiet-signature-fen-leap.png), [quiet-signature-wingcover](vfx/quiet-signatures/quiet-signature-wingcover.png), [quiet-signature-vaulting-pole](vfx/quiet-signatures/quiet-signature-vaulting-pole.png), [quiet-signature-weave](vfx/quiet-signatures/quiet-signature-weave.png).

## Batch 40 · Interrupt signatures and Kilnburst

Seventeen interrupt studies show where each ability breaks a cast. Blow the Kiln completes the 36 specialization ultimate studies. Two materials show Rime on a bird and a priest’s censer returning from Phased.

| Current replacement | Previous edition |
| --- | --- |
| [quiet-signature-wingcover-b40](vfx/quiet-signatures/quiet-signature-wingcover-b40.png) | [quiet-signature-wingcover](vfx/quiet-signatures/quiet-signature-wingcover.png) |
| [quiet-signature-brushrunner-b40](vfx/quiet-signatures/quiet-signature-brushrunner-b40.png) | [quiet-signature-brushrunner](vfx/quiet-signatures/quiet-signature-brushrunner.png) |
| [quiet-signature-pall-b40](vfx/quiet-signatures/quiet-signature-pall-b40.png) | [quiet-signature-pall](vfx/quiet-signatures/quiet-signature-pall.png) |
| [quiet-signature-set-hard-b40](vfx/quiet-signatures/quiet-signature-set-hard-b40.png) | [quiet-signature-set-hard](vfx/quiet-signatures/quiet-signature-set-hard.png) |
| [quiet-signature-bowstring-vault-b40](vfx/quiet-signatures/quiet-signature-bowstring-vault-b40.png) | [quiet-signature-bowstring-vault](vfx/quiet-signatures/quiet-signature-bowstring-vault.png) |
| [quiet-signature-vent-b40](vfx/quiet-signatures/quiet-signature-vent-b40.png) | [quiet-signature-vent](vfx/quiet-signatures/quiet-signature-vent.png) |
| [quiet-signature-ash-husk-b40](vfx/quiet-signatures/quiet-signature-ash-husk-b40.png) | [quiet-signature-ash-husk](vfx/quiet-signatures/quiet-signature-ash-husk.png) |
| [quiet-signature-sworn-ward-b40](vfx/quiet-signatures/quiet-signature-sworn-ward-b40.png) | [quiet-signature-sworn-ward](vfx/quiet-signatures/quiet-signature-sworn-ward.png) |
| [quiet-signature-mistform-b40](vfx/quiet-signatures/quiet-signature-mistform-b40.png) | [quiet-signature-mistform](vfx/quiet-signatures/quiet-signature-mistform.png) |
| [quiet-signature-weave-b40](vfx/quiet-signatures/quiet-signature-weave-b40.png) | [quiet-signature-weave](vfx/quiet-signatures/quiet-signature-weave.png) |

- **Material studies** · [rime-on-steppe-shrike](materials/overlays/rime-on-steppe-shrike.png), [phased-censer-return](materials/overlays/phased-censer-return.png).
- **Interrupt signatures** · [interrupt-rimbreaker-bash](vfx/interrupt-signatures/interrupt-rimbreaker-bash.png), [interrupt-stagger-cry](vfx/interrupt-signatures/interrupt-stagger-cry.png), [interrupt-haft-check](vfx/interrupt-signatures/interrupt-haft-check.png), [interrupt-cutting-heel](vfx/interrupt-signatures/interrupt-cutting-heel.png), [interrupt-stormheel](vfx/interrupt-signatures/interrupt-stormheel.png), [interrupt-snuffing-throw](vfx/interrupt-signatures/interrupt-snuffing-throw.png), [interrupt-glarebrand](vfx/interrupt-signatures/interrupt-glarebrand.png), [interrupt-pinpoint-glare](vfx/interrupt-signatures/interrupt-pinpoint-glare.png), [interrupt-overrule](vfx/interrupt-signatures/interrupt-overrule.png), [interrupt-objection](vfx/interrupt-signatures/interrupt-objection.png), [interrupt-shut-out](vfx/interrupt-signatures/interrupt-shut-out.png), [interrupt-shinsplitter](vfx/interrupt-signatures/interrupt-shinsplitter.png), [interrupt-choke-pearl](vfx/interrupt-signatures/interrupt-choke-pearl.png), [interrupt-gag-knot](vfx/interrupt-signatures/interrupt-gag-knot.png), [interrupt-hushing-arc](vfx/interrupt-signatures/interrupt-hushing-arc.png), [interrupt-blowback](vfx/interrupt-signatures/interrupt-blowback.png), [interrupt-numbing-word](vfx/interrupt-signatures/interrupt-numbing-word.png).
- **Kilnburst ultimate** · [ultimate-blow-the-kiln](vfx/ultimate-signatures/ultimate-blow-the-kiln.png).

## Batch 41 · Interrupt signatures and Reliquary materials

Seventeen new studies complete coverage of the 34 interrupt abilities in MB-251 Appendix A. Three Drowned Reliquary materials show Rime on Brinebone, Calcify on a Tidewarden’s shield and tail, and a Netcaster’s net breaking free of Petrified.

| Current replacement | Previous edition |
| --- | --- |
| [interrupt-choke-pearl-b41](vfx/interrupt-signatures/interrupt-choke-pearl-b41.png) | [interrupt-choke-pearl](vfx/interrupt-signatures/interrupt-choke-pearl.png) |
| [interrupt-snuffing-throw-b41](vfx/interrupt-signatures/interrupt-snuffing-throw-b41.png) | [interrupt-snuffing-throw](vfx/interrupt-signatures/interrupt-snuffing-throw.png) |
| [interrupt-shut-out-b41](vfx/interrupt-signatures/interrupt-shut-out-b41.png) | [interrupt-shut-out](vfx/interrupt-signatures/interrupt-shut-out.png) |
| [quiet-signature-bowstring-vault-b41](vfx/quiet-signatures/quiet-signature-bowstring-vault-b41.png) | [quiet-signature-bowstring-vault-b40](vfx/quiet-signatures/quiet-signature-bowstring-vault-b40.png) |
| [quiet-signature-mistform-b41](vfx/quiet-signatures/quiet-signature-mistform-b41.png) | [quiet-signature-mistform-b40](vfx/quiet-signatures/quiet-signature-mistform-b40.png) |
| [interrupt-hushing-arc-b41](vfx/interrupt-signatures/interrupt-hushing-arc-b41.png) | [interrupt-hushing-arc](vfx/interrupt-signatures/interrupt-hushing-arc.png) |
| [interrupt-haft-check-b41](vfx/interrupt-signatures/interrupt-haft-check-b41.png) | [interrupt-haft-check](vfx/interrupt-signatures/interrupt-haft-check.png) |
| [interrupt-glarebrand-b41](vfx/interrupt-signatures/interrupt-glarebrand-b41.png) | [interrupt-glarebrand](vfx/interrupt-signatures/interrupt-glarebrand.png) |
| [interrupt-cutting-heel-b41](vfx/interrupt-signatures/interrupt-cutting-heel-b41.png) | [interrupt-cutting-heel](vfx/interrupt-signatures/interrupt-cutting-heel.png) |
| [interrupt-shinsplitter-b41](vfx/interrupt-signatures/interrupt-shinsplitter-b41.png) | [interrupt-shinsplitter](vfx/interrupt-signatures/interrupt-shinsplitter.png) |

- **Material studies** · [rime-brinebone-rust-shield](materials/overlays/rime-brinebone-rust-shield.png), [calcify-tidewarden-coral](materials/overlays/calcify-tidewarden-coral.png), [petrified-netcaster-net](materials/overlays/petrified-netcaster-net.png).
- **Interrupt signatures** · [interrupt-word-of-stillness](vfx/interrupt-signatures/interrupt-word-of-stillness.png), [interrupt-dead-air](vfx/interrupt-signatures/interrupt-dead-air.png), [interrupt-choking-brand](vfx/interrupt-signatures/interrupt-choking-brand.png), [interrupt-throatful-of-ash](vfx/interrupt-signatures/interrupt-throatful-of-ash.png), [interrupt-kiln-stopper](vfx/interrupt-signatures/interrupt-kiln-stopper.png), [interrupt-recoil-shot](vfx/interrupt-signatures/interrupt-recoil-shot.png), [interrupt-whistling-head](vfx/interrupt-signatures/interrupt-whistling-head.png), [interrupt-bolas](vfx/interrupt-signatures/interrupt-bolas.png), [interrupt-snapgale](vfx/interrupt-signatures/interrupt-snapgale.png), [interrupt-parting-gust](vfx/interrupt-signatures/interrupt-parting-gust.png), [interrupt-thunderpalm](vfx/interrupt-signatures/interrupt-thunderpalm.png), [interrupt-antler-buck](vfx/interrupt-signatures/interrupt-antler-buck.png), [interrupt-sporeburst](vfx/interrupt-signatures/interrupt-sporeburst.png), [interrupt-cutting-howl](vfx/interrupt-signatures/interrupt-cutting-howl.png), [interrupt-harry](vfx/interrupt-signatures/interrupt-harry.png), [interrupt-shrill-whistle](vfx/interrupt-signatures/interrupt-shrill-whistle.png), [interrupt-heel-cut](vfx/interrupt-signatures/interrupt-heel-cut.png).

## Batch 42 · Creature overlay comparisons

Each row compares four material states on one bestiary creature.

| Creature | Frozen | Rime | Calcify | Petrified |
| --- | --- | --- | --- | --- |
| Crescent Seraph | [frozen-crescent-seraph](materials/overlays/frozen-crescent-seraph.png) | [rime-crescent-seraph](materials/overlays/rime-crescent-seraph.png) | [calcify-crescent-seraph](materials/overlays/calcify-crescent-seraph.png) | [petrified-crescent-seraph](materials/overlays/petrified-crescent-seraph.png) |
| Deepwright Arbalester | [frozen-deepwright-arbalester](materials/overlays/frozen-deepwright-arbalester.png) | [rime-deepwright-arbalester](materials/overlays/rime-deepwright-arbalester.png) | [calcify-deepwright-arbalester](materials/overlays/calcify-deepwright-arbalester.png) | [petrified-deepwright-arbalester](materials/overlays/petrified-deepwright-arbalester.png) |
| Garth Aurochs | [frozen-garth-aurochs](materials/overlays/frozen-garth-aurochs.png) | [rime-garth-aurochs](materials/overlays/rime-garth-aurochs.png) | [calcify-garth-aurochs](materials/overlays/calcify-garth-aurochs.png) | [petrified-garth-aurochs](materials/overlays/petrified-garth-aurochs.png) |
| Gravekelp Snare | [frozen-gravekelp-snare](materials/overlays/frozen-gravekelp-snare.png) | [rime-gravekelp-snare](materials/overlays/rime-gravekelp-snare.png) | [calcify-gravekelp-snare](materials/overlays/calcify-gravekelp-snare.png) | [petrified-gravekelp-snare](materials/overlays/petrified-gravekelp-snare.png) |
| Reliquary Crab | [frozen-reliquary-crab](materials/overlays/frozen-reliquary-crab.png) | [rime-reliquary-crab](materials/overlays/rime-reliquary-crab.png) | [calcify-reliquary-crab](materials/overlays/calcify-reliquary-crab.png) | [petrified-reliquary-crab](materials/overlays/petrified-reliquary-crab.png) |

| Current revision | Earlier edition |
| --- | --- |
| [interrupt-whistling-head-b42](vfx/interrupt-signatures/interrupt-whistling-head-b42.png) | [interrupt-whistling-head](vfx/interrupt-signatures/interrupt-whistling-head.png) |
| [interrupt-bolas-b42](vfx/interrupt-signatures/interrupt-bolas-b42.png) | [interrupt-bolas](vfx/interrupt-signatures/interrupt-bolas.png) |
| [interrupt-sporeburst-b42](vfx/interrupt-signatures/interrupt-sporeburst-b42.png) | [interrupt-sporeburst](vfx/interrupt-signatures/interrupt-sporeburst.png) |
| [interrupt-parting-gust-b42](vfx/interrupt-signatures/interrupt-parting-gust-b42.png) | [interrupt-parting-gust](vfx/interrupt-signatures/interrupt-parting-gust.png) |
| [petrified-netcaster-net-b42](materials/overlays/petrified-netcaster-net-b42.png) | [petrified-netcaster-net](materials/overlays/petrified-netcaster-net.png) |
| [interrupt-harry-b42](vfx/interrupt-signatures/interrupt-harry-b42.png) | [interrupt-harry](vfx/interrupt-signatures/interrupt-harry.png) |
| [interrupt-thunderpalm-b42](vfx/interrupt-signatures/interrupt-thunderpalm-b42.png) | [interrupt-thunderpalm](vfx/interrupt-signatures/interrupt-thunderpalm.png) |
| [interrupt-kiln-stopper-b42](vfx/interrupt-signatures/interrupt-kiln-stopper-b42.png) | [interrupt-kiln-stopper](vfx/interrupt-signatures/interrupt-kiln-stopper.png) |
| [interrupt-dead-air-b42](vfx/interrupt-signatures/interrupt-dead-air-b42.png) | [interrupt-dead-air](vfx/interrupt-signatures/interrupt-dead-air.png) |
| [interrupt-recoil-shot-b42](vfx/interrupt-signatures/interrupt-recoil-shot-b42.png) | [interrupt-recoil-shot](vfx/interrupt-signatures/interrupt-recoil-shot.png) |

## Batch 43 · Creature overlay release frames

The table links accepted release frames. Batch 44 supplied the three Calcify comparisons linked below.

| Creature | Frozen | Rime | Calcify | Petrified |
| --- | --- | --- | --- | --- |
| Crescent Seraph | [frozen-release-crescent-seraph](materials/overlays/frozen-release-crescent-seraph.png) | [rime-release-crescent-seraph](materials/overlays/rime-release-crescent-seraph.png) | [calcify-release-crescent-seraph](materials/overlays/calcify-release-crescent-seraph.png) | [petrified-release-crescent-seraph](materials/overlays/petrified-release-crescent-seraph.png) |
| Deepwright Arbalester | [frozen-release-deepwright-arbalester](materials/overlays/frozen-release-deepwright-arbalester.png) | [rime-release-deepwright-arbalester](materials/overlays/rime-release-deepwright-arbalester.png) | [calcify-release-deepwright-arbalester](materials/overlays/calcify-release-deepwright-arbalester.png) | [petrified-release-deepwright-arbalester](materials/overlays/petrified-release-deepwright-arbalester.png) |
| Garth Aurochs | [frozen-release-garth-aurochs](materials/overlays/frozen-release-garth-aurochs.png) | [rime-release-garth-aurochs](materials/overlays/rime-release-garth-aurochs.png) | [calcify-release-garth-aurochs](materials/overlays/calcify-release-garth-aurochs.png) | [petrified-release-garth-aurochs](materials/overlays/petrified-release-garth-aurochs.png) |
| Gravekelp Snare | [frozen-release-gravekelp-snare](materials/overlays/frozen-release-gravekelp-snare.png) | [rime-release-gravekelp-snare](materials/overlays/rime-release-gravekelp-snare.png) | [calcify-release-gravekelp-snare](materials/overlays/calcify-release-gravekelp-snare.png) | [petrified-release-gravekelp-snare](materials/overlays/petrified-release-gravekelp-snare.png) |
| Reliquary Crab | [frozen-release-reliquary-crab](materials/overlays/frozen-release-reliquary-crab.png) | [rime-release-reliquary-crab](materials/overlays/rime-release-reliquary-crab.png) | [calcify-release-reliquary-crab](materials/overlays/calcify-release-reliquary-crab.png) | [petrified-release-reliquary-crab](materials/overlays/petrified-release-reliquary-crab.png) |

| Current revision | Earlier edition |
| --- | --- |
| [petrified-deepwright-arbalester-b43](materials/overlays/petrified-deepwright-arbalester-b43.png) | [petrified-deepwright-arbalester](materials/overlays/petrified-deepwright-arbalester.png) |
| [calcify-reliquary-crab-b43](materials/overlays/calcify-reliquary-crab-b43.png) | [calcify-reliquary-crab](materials/overlays/calcify-reliquary-crab.png) |
| [rime-gravekelp-snare-b43](materials/overlays/rime-gravekelp-snare-b43.png) | [rime-gravekelp-snare](materials/overlays/rime-gravekelp-snare.png) |
| [interrupt-sporeburst-b43](vfx/interrupt-signatures/interrupt-sporeburst-b43.png) | [interrupt-sporeburst-b42](vfx/interrupt-signatures/interrupt-sporeburst-b42.png) |
| [interrupt-parting-gust-b43](vfx/interrupt-signatures/interrupt-parting-gust-b43.png) | [interrupt-parting-gust-b42](vfx/interrupt-signatures/interrupt-parting-gust-b42.png) |
| [frozen-reliquary-crab-b43](materials/overlays/frozen-reliquary-crab-b43.png) | [frozen-reliquary-crab](materials/overlays/frozen-reliquary-crab.png) |
| [calcify-gravekelp-snare-b43](materials/overlays/calcify-gravekelp-snare-b43.png) | [calcify-gravekelp-snare](materials/overlays/calcify-gravekelp-snare.png) |
| [rime-crescent-seraph-b43](materials/overlays/rime-crescent-seraph-b43.png) | [rime-crescent-seraph](materials/overlays/rime-crescent-seraph.png) |
| [petrified-reliquary-crab-b43](materials/overlays/petrified-reliquary-crab-b43.png) | [petrified-reliquary-crab](materials/overlays/petrified-reliquary-crab.png) |
| [frozen-gravekelp-snare-b43](materials/overlays/frozen-gravekelp-snare-b43.png) | [frozen-gravekelp-snare](materials/overlays/frozen-gravekelp-snare.png) |

## Batch 44 · Wards, cleanses and Calcify release

The three Calcify pairs below complete the five-creature release series from Batch 43. The ability studies cover the remaining shield wards and cleansing washes in MB-251 Appendix A.

- **Calcify release** · [calcify-release-deepwright-arbalester](materials/overlays/calcify-release-deepwright-arbalester.png), [calcify-release-garth-aurochs](materials/overlays/calcify-release-garth-aurochs.png), [calcify-release-crescent-seraph](materials/overlays/calcify-release-crescent-seraph.png).
- **Shield wards** · [ward-facet-shield](vfx/support-signatures/ward-facet-shield.png), [ward-bend-the-blow](vfx/support-signatures/ward-bend-the-blow.png), [ward-vow-of-interposition](vfx/support-signatures/ward-vow-of-interposition.png), [ward-hallowed-plate](vfx/support-signatures/ward-hallowed-plate.png), [ward-stand-between](vfx/support-signatures/ward-stand-between.png), [ward-glaze](vfx/support-signatures/ward-glaze.png), [ward-votive-mantle](vfx/support-signatures/ward-votive-mantle.png), [ward-take-the-vow](vfx/support-signatures/ward-take-the-vow.png), [ward-bear-it-for-them](vfx/support-signatures/ward-bear-it-for-them.png), [ward-ash-warden](vfx/support-signatures/ward-ash-warden.png), [ward-raincloak](vfx/support-signatures/ward-raincloak.png), [ward-static-sheath](vfx/support-signatures/ward-static-sheath.png), [ward-amber-coat](vfx/support-signatures/ward-amber-coat.png).
- **Cleansing washes** · [wash-clear-pane](vfx/support-signatures/wash-clear-pane.png), [wash-unburden](vfx/support-signatures/wash-unburden.png), [wash-shrive](vfx/support-signatures/wash-shrive.png), [wash-sweetwater](vfx/support-signatures/wash-sweetwater.png).

| Current revision | Earlier edition |
| --- | --- |
| [interrupt-parting-gust-b44](vfx/interrupt-signatures/interrupt-parting-gust-b44.png) | [interrupt-parting-gust-b43](vfx/interrupt-signatures/interrupt-parting-gust-b43.png) |
| [petrified-release-deepwright-arbalester-b44](materials/overlays/petrified-release-deepwright-arbalester-b44.png) | [petrified-release-deepwright-arbalester](materials/overlays/petrified-release-deepwright-arbalester.png) |
| [rime-release-gravekelp-snare-b44](materials/overlays/rime-release-gravekelp-snare-b44.png) | [rime-release-gravekelp-snare](materials/overlays/rime-release-gravekelp-snare.png) |
| [frozen-release-crescent-seraph-b44](materials/overlays/frozen-release-crescent-seraph-b44.png) | [frozen-release-crescent-seraph](materials/overlays/frozen-release-crescent-seraph.png) |
| [petrified-release-garth-aurochs-b44](materials/overlays/petrified-release-garth-aurochs-b44.png) | [petrified-release-garth-aurochs](materials/overlays/petrified-release-garth-aurochs.png) |
| [rime-release-deepwright-arbalester-b44](materials/overlays/rime-release-deepwright-arbalester-b44.png) | [rime-release-deepwright-arbalester](materials/overlays/rime-release-deepwright-arbalester.png) |
| [petrified-release-crescent-seraph-b44](materials/overlays/petrified-release-crescent-seraph-b44.png) | [petrified-release-crescent-seraph](materials/overlays/petrified-release-crescent-seraph.png) |
| [rime-release-reliquary-crab-b44](materials/overlays/rime-release-reliquary-crab-b44.png) | [rime-release-reliquary-crab](materials/overlays/rime-release-reliquary-crab.png) |
| [frozen-release-garth-aurochs-b44](materials/overlays/frozen-release-garth-aurochs-b44.png) | [frozen-release-garth-aurochs](materials/overlays/frozen-release-garth-aurochs.png) |
| [petrified-release-gravekelp-snare-b44](materials/overlays/petrified-release-gravekelp-snare-b44.png) | [petrified-release-gravekelp-snare](materials/overlays/petrified-release-gravekelp-snare.png) |

## Batch 45 · Healing signatures

The 22 new studies complete the individual references for the mend, bloom and tether healing forms in MB-251 Appendix A.

- **Mend** · [mend-lantern-touch](vfx/support-signatures/mend-lantern-touch.png), [mend-second-glint](vfx/support-signatures/mend-second-glint.png), [mend-facet-mend](vfx/support-signatures/mend-facet-mend.png), [mend-oathbound-touch](vfx/support-signatures/mend-oathbound-touch.png), [mend-sear-shut](vfx/support-signatures/mend-sear-shut.png), [mend-graven-prayer](vfx/support-signatures/mend-graven-prayer.png), [mend-tending-rite](vfx/support-signatures/mend-tending-rite.png), [mend-field-dressing](vfx/support-signatures/mend-field-dressing.png), [mend-sunshower](vfx/support-signatures/mend-sunshower.png), [mend-mossmend](vfx/support-signatures/mend-mossmend.png), [mend-graft](vfx/support-signatures/mend-graft.png).
- **Bloom** · [bloom-breather-call](vfx/support-signatures/bloom-breather-call.png), [bloom-daybloom](vfx/support-signatures/bloom-daybloom.png), [bloom-clear-light](vfx/support-signatures/bloom-clear-light.png), [bloom-respite-ground](vfx/support-signatures/bloom-respite-ground.png), [bloom-vesper-bell](vfx/support-signatures/bloom-vesper-bell.png), [bloom-vows-answered](vfx/support-signatures/bloom-vows-answered.png), [bloom-lullwind](vfx/support-signatures/bloom-lullwind.png), [bloom-pollen-drift](vfx/support-signatures/bloom-pollen-drift.png).
- **Tether** · [tether-lightthread](vfx/support-signatures/tether-lightthread.png), [tether-lamp-of-the-oath](vfx/support-signatures/tether-lamp-of-the-oath.png), [tether-litany-of-hours](vfx/support-signatures/tether-litany-of-hours.png).

| Current revision | Earlier edition |
| --- | --- |
| [ward-amber-coat-b45](vfx/support-signatures/ward-amber-coat-b45.png) | [ward-amber-coat](vfx/support-signatures/ward-amber-coat.png) |
| [ward-raincloak-b45](vfx/support-signatures/ward-raincloak-b45.png) | [ward-raincloak](vfx/support-signatures/ward-raincloak.png) |
| [wash-sweetwater-b45](vfx/support-signatures/wash-sweetwater-b45.png) | [wash-sweetwater](vfx/support-signatures/wash-sweetwater.png) |
| [ward-bend-the-blow-b45](vfx/support-signatures/ward-bend-the-blow-b45.png) | [ward-bend-the-blow](vfx/support-signatures/ward-bend-the-blow.png) |
| [calcify-release-crescent-seraph-b45](materials/overlays/calcify-release-crescent-seraph-b45.png) | [calcify-release-crescent-seraph](materials/overlays/calcify-release-crescent-seraph.png) |
| [ward-hallowed-plate-b45](vfx/support-signatures/ward-hallowed-plate-b45.png) | [ward-hallowed-plate](vfx/support-signatures/ward-hallowed-plate.png) |
| [ward-vow-of-interposition-b45](vfx/support-signatures/ward-vow-of-interposition-b45.png) | [ward-vow-of-interposition](vfx/support-signatures/ward-vow-of-interposition.png) |
| [ward-ash-warden-b45](vfx/support-signatures/ward-ash-warden-b45.png) | [ward-ash-warden](vfx/support-signatures/ward-ash-warden.png) |
| [ward-static-sheath-b45](vfx/support-signatures/ward-static-sheath-b45.png) | [ward-static-sheath](vfx/support-signatures/ward-static-sheath.png) |
| [ward-take-the-vow-b45](vfx/support-signatures/ward-take-the-vow-b45.png) | [ward-take-the-vow](vfx/support-signatures/ward-take-the-vow.png) |

## Batch 46 · Party protection, posts, walls and summons

The 20 new studies cover the remaining Appendix A abilities with healing or shielding functions or the post, wall or call forms.

- **support-signatures** · [rally-lattice-barrier](vfx/support-signatures/rally-lattice-barrier.png), [wall-shield-line](vfx/support-signatures/wall-shield-line.png), [lunge-cover-them](vfx/support-signatures/lunge-cover-them.png), [field-gleaming-ground](vfx/support-signatures/field-gleaming-ground.png), [field-glass-dome](vfx/support-signatures/field-glass-dome.png), [stance-unbowed](vfx/support-signatures/stance-unbowed.png), [wall-lifted-shield](vfx/support-signatures/wall-lifted-shield.png), [ward-keep-vigil](vfx/support-signatures/ward-keep-vigil.png).
- **placement-signatures** · [post-plant-standard](vfx/placement-signatures/post-plant-standard.png), [post-hanging-lamp](vfx/placement-signatures/post-hanging-lamp.png), [wall-charline](vfx/placement-signatures/wall-charline.png), [post-wake-candle](vfx/placement-signatures/post-wake-candle.png), [call-call-gnawling](vfx/placement-signatures/call-call-gnawling.png), [call-bind-coalhound](vfx/placement-signatures/call-bind-coalhound.png), [wall-razor-wire](vfx/placement-signatures/wall-razor-wire.png), [post-carve-stormpost](vfx/placement-signatures/post-carve-stormpost.png), [post-carve-rainpost](vfx/placement-signatures/post-carve-rainpost.png), [post-springpost](vfx/placement-signatures/post-springpost.png), [post-warpost](vfx/placement-signatures/post-warpost.png), [call-circle-high](vfx/placement-signatures/call-circle-high.png).

| Current revision | Earlier edition |
| --- | --- |
| [mend-field-dressing-b46](vfx/support-signatures/mend-field-dressing-b46.png) | [mend-field-dressing](vfx/support-signatures/mend-field-dressing.png) |
| [bloom-daybloom-b46](vfx/support-signatures/bloom-daybloom-b46.png) | [bloom-daybloom](vfx/support-signatures/bloom-daybloom.png) |
| [tether-litany-of-hours-b46](vfx/support-signatures/tether-litany-of-hours-b46.png) | [tether-litany-of-hours](vfx/support-signatures/tether-litany-of-hours.png) |
| [mend-sunshower-b46](vfx/support-signatures/mend-sunshower-b46.png) | [mend-sunshower](vfx/support-signatures/mend-sunshower.png) |
| [ward-raincloak-b46](vfx/support-signatures/ward-raincloak-b46.png) | [ward-raincloak-b45](vfx/support-signatures/ward-raincloak-b45.png) |
| [tether-lightthread-b46](vfx/support-signatures/tether-lightthread-b46.png) | [tether-lightthread](vfx/support-signatures/tether-lightthread.png) |
| [bloom-vesper-bell-b46](vfx/support-signatures/bloom-vesper-bell-b46.png) | [bloom-vesper-bell](vfx/support-signatures/bloom-vesper-bell.png) |
| [mend-lantern-touch-b46](vfx/support-signatures/mend-lantern-touch-b46.png) | [mend-lantern-touch](vfx/support-signatures/mend-lantern-touch.png) |
| [bloom-lullwind-b46](vfx/support-signatures/bloom-lullwind-b46.png) | [bloom-lullwind](vfx/support-signatures/bloom-lullwind.png) |
| [mend-graft-b46](vfx/support-signatures/mend-graft-b46.png) | [mend-graft](vfx/support-signatures/mend-graft.png) |

## Batch 47 · Binds, taunts and traps

The 22 new studies complete coverage of the bind, taunt and trap forms in MB-251 Appendix A.

- **Bind** · [bind-hauling-chain](vfx/control-signatures/bind-hauling-chain.png), [bind-pinning-knife](vfx/control-signatures/bind-pinning-knife.png), [bind-stand-corrected](vfx/control-signatures/bind-stand-corrected.png), [bind-wire-loop](vfx/control-signatures/bind-wire-loop.png), [bind-dust-in-the-eye](vfx/control-signatures/bind-dust-in-the-eye.png), [bind-lullaby-tap](vfx/control-signatures/bind-lullaby-tap.png), [bind-sic](vfx/control-signatures/bind-sic.png), [bind-weighted-net](vfx/control-signatures/bind-weighted-net.png), [bind-pinion](vfx/control-signatures/bind-pinion.png), [bind-livewire-lash](vfx/control-signatures/bind-livewire-lash.png), [bind-toss-prey](vfx/control-signatures/bind-toss-prey.png), [bind-drag-home](vfx/control-signatures/bind-drag-home.png), [bind-stake](vfx/control-signatures/bind-stake.png).
- **Taunt** · [taunt-iron-bellow](vfx/control-signatures/taunt-iron-bellow.png), [taunt-call-the-target](vfx/control-signatures/taunt-call-the-target.png), [taunt-writ-of-summons](vfx/control-signatures/taunt-writ-of-summons.png), [taunt-sworn-ground](vfx/control-signatures/taunt-sworn-ground.png), [taunt-mire-stomp](vfx/control-signatures/taunt-mire-stomp.png), [taunt-mask-stare](vfx/control-signatures/taunt-mask-stare.png).
- **Trap** · [trap-tripwire](vfx/control-signatures/trap-tripwire.png), [trap-gripjaw-snare](vfx/control-signatures/trap-gripjaw-snare.png), [trap-blastcask-snare](vfx/control-signatures/trap-blastcask-snare.png).

| Current revision | Earlier edition |
| --- | --- |
| [call-call-gnawling-b47](vfx/placement-signatures/call-call-gnawling-b47.png) | [call-call-gnawling](vfx/placement-signatures/call-call-gnawling.png) |
| [post-carve-rainpost-b47](vfx/placement-signatures/post-carve-rainpost-b47.png) | [post-carve-rainpost](vfx/placement-signatures/post-carve-rainpost.png) |
| [call-circle-high-b47](vfx/placement-signatures/call-circle-high-b47.png) | [call-circle-high](vfx/placement-signatures/call-circle-high.png) |
| [post-wake-candle-b47](vfx/placement-signatures/post-wake-candle-b47.png) | [post-wake-candle](vfx/placement-signatures/post-wake-candle.png) |
| [mend-graft-b47](vfx/support-signatures/mend-graft-b47.png) | [mend-graft-b46](vfx/support-signatures/mend-graft-b46.png) |
| [post-warpost-b47](vfx/placement-signatures/post-warpost-b47.png) | [post-warpost](vfx/placement-signatures/post-warpost.png) |
| [stance-unbowed-b47](vfx/support-signatures/stance-unbowed-b47.png) | [stance-unbowed](vfx/support-signatures/stance-unbowed.png) |
| [field-glass-dome-b47](vfx/support-signatures/field-glass-dome-b47.png) | [field-glass-dome](vfx/support-signatures/field-glass-dome.png) |
| [wall-lifted-shield-b47](vfx/support-signatures/wall-lifted-shield-b47.png) | [wall-lifted-shield](vfx/support-signatures/wall-lifted-shield.png) |
| [post-hanging-lamp-b47](vfx/placement-signatures/post-hanging-lamp-b47.png) | [post-hanging-lamp](vfx/placement-signatures/post-hanging-lamp.png) |

## Batch 48 · Brands and seals

The 20 new studies complete coverage of the brand and seal forms in MB-251 Appendix A.

- **Brand** · [brand-grudge-mark](vfx/brand-seal-signatures/brand-grudge-mark.png), [brand-solar-brand](vfx/brand-seal-signatures/brand-solar-brand.png), [brand-thrown-gavel](vfx/brand-seal-signatures/brand-thrown-gavel.png), [brand-name-the-debtor](vfx/brand-seal-signatures/brand-name-the-debtor.png), [brand-annul](vfx/brand-seal-signatures/brand-annul.png), [brand-slow-fuse](vfx/brand-seal-signatures/brand-slow-fuse.png), [brand-cense-the-guilty](vfx/brand-seal-signatures/brand-cense-the-guilty.png), [brand-censer-smoke](vfx/brand-seal-signatures/brand-censer-smoke.png), [brand-mourning-toll](vfx/brand-seal-signatures/brand-mourning-toll.png), [brand-long-wick](vfx/brand-seal-signatures/brand-long-wick.png), [brand-slag-slug](vfx/brand-seal-signatures/brand-slag-slug.png), [brand-draw-the-bolt](vfx/brand-seal-signatures/brand-draw-the-bolt.png), [brand-talon-brand](vfx/brand-seal-signatures/brand-talon-brand.png), [brand-glove-signal](vfx/brand-seal-signatures/brand-glove-signal.png).
- **Seal** · [seal-vortex-draw](vfx/brand-seal-signatures/seal-vortex-draw.png), [seal-thrown-coin](vfx/brand-seal-signatures/seal-thrown-coin.png), [seal-rime-seal](vfx/brand-seal-signatures/seal-rime-seal.png), [seal-brandscript](vfx/brand-seal-signatures/seal-brandscript.png), [seal-flare-up](vfx/brand-seal-signatures/seal-flare-up.png), [seal-overcharge-post](vfx/brand-seal-signatures/seal-overcharge-post.png).

| Current revision | Earlier edition |
| --- | --- |
| [bind-hauling-chain-b48](vfx/control-signatures/bind-hauling-chain-b48.png) | [bind-hauling-chain](vfx/control-signatures/bind-hauling-chain.png) |
| [bind-lullaby-tap-b48](vfx/control-signatures/bind-lullaby-tap-b48.png) | [bind-lullaby-tap](vfx/control-signatures/bind-lullaby-tap.png) |
| [trap-blastcask-snare-b48](vfx/control-signatures/trap-blastcask-snare-b48.png) | [trap-blastcask-snare](vfx/control-signatures/trap-blastcask-snare.png) |
| [bind-pinion-b48](vfx/control-signatures/bind-pinion-b48.png) | [bind-pinion](vfx/control-signatures/bind-pinion.png) |
| [mend-graft-b48](vfx/support-signatures/mend-graft-b48.png) | [mend-graft-b47](vfx/support-signatures/mend-graft-b47.png) |
| [bind-wire-loop-b48](vfx/control-signatures/bind-wire-loop-b48.png) | [bind-wire-loop](vfx/control-signatures/bind-wire-loop.png) |
| [bind-pinning-knife-b48](vfx/control-signatures/bind-pinning-knife-b48.png) | [bind-pinning-knife](vfx/control-signatures/bind-pinning-knife.png) |
| [bind-toss-prey-b48](vfx/control-signatures/bind-toss-prey-b48.png) | [bind-toss-prey](vfx/control-signatures/bind-toss-prey.png) |
| [bind-drag-home-b48](vfx/control-signatures/bind-drag-home-b48.png) | [bind-drag-home](vfx/control-signatures/bind-drag-home.png) |
| [trap-gripjaw-snare-b48](vfx/control-signatures/trap-gripjaw-snare-b48.png) | [trap-gripjaw-snare](vfx/control-signatures/trap-gripjaw-snare.png) |

## Batch 49 · Volleys, skyfalls, chains, novas, waves and leaps

The 20 new studies complete coverage of the volley, skyfall, chain, nova, wave and leap forms in MB-251 Appendix A.

- **Volley** · [volley-fanned-sigils](vfx/trajectory-signatures/volley-fanned-sigils.png), [volley-hail-quills](vfx/trajectory-signatures/volley-hail-quills.png), [volley-quickfletch](vfx/trajectory-signatures/volley-quickfletch.png), [volley-sidewind-volley](vfx/trajectory-signatures/volley-sidewind-volley.png), [volley-quiver-empty](vfx/trajectory-signatures/volley-quiver-empty.png), [volley-fling-wide](vfx/trajectory-signatures/volley-fling-wide.png).
- **Skyfall** · [skyfall-cinderfall](vfx/trajectory-signatures/skyfall-cinderfall.png), [skyfall-brimstone-gate](vfx/trajectory-signatures/skyfall-brimstone-gate.png), [skyfall-mortar-pot](vfx/trajectory-signatures/skyfall-mortar-pot.png), [skyfall-stormnail](vfx/trajectory-signatures/skyfall-stormnail.png), [skyfall-skyfall-spear](vfx/trajectory-signatures/skyfall-skyfall-spear.png).
- **Chain** · [chain-ricochet](vfx/trajectory-signatures/chain-ricochet.png), [chain-prism-split](vfx/trajectory-signatures/chain-prism-split.png), [chain-refract](vfx/trajectory-signatures/chain-refract.png), [chain-stoke](vfx/trajectory-signatures/chain-stoke.png).
- **Nova** · [nova-discharge](vfx/trajectory-signatures/nova-discharge.png), [nova-hard-freeze](vfx/trajectory-signatures/nova-hard-freeze.png), [nova-ground-out](vfx/trajectory-signatures/nova-ground-out.png).
- **Wave** · [wave-thurible-sweep](vfx/trajectory-signatures/wave-thurible-sweep.png).
- **Leap** · [leap-ridgeleap](vfx/trajectory-signatures/leap-ridgeleap.png).

| Current revision | Earlier edition |
| --- | --- |
| [brand-glove-signal-b49](vfx/brand-seal-signatures/brand-glove-signal-b49.png) | [brand-glove-signal](vfx/brand-seal-signatures/brand-glove-signal.png) |
| [brand-name-the-debtor-b49](vfx/brand-seal-signatures/brand-name-the-debtor-b49.png) | [brand-name-the-debtor](vfx/brand-seal-signatures/brand-name-the-debtor.png) |
| [brand-slow-fuse-b49](vfx/brand-seal-signatures/brand-slow-fuse-b49.png) | [brand-slow-fuse](vfx/brand-seal-signatures/brand-slow-fuse.png) |
| [bind-lullaby-tap-b49](vfx/control-signatures/bind-lullaby-tap-b49.png) | [bind-lullaby-tap-b48](vfx/control-signatures/bind-lullaby-tap-b48.png) |
| [seal-vortex-draw-b49](vfx/brand-seal-signatures/seal-vortex-draw-b49.png) | [seal-vortex-draw](vfx/brand-seal-signatures/seal-vortex-draw.png) |
| [brand-thrown-gavel-b49](vfx/brand-seal-signatures/brand-thrown-gavel-b49.png) | [brand-thrown-gavel](vfx/brand-seal-signatures/brand-thrown-gavel.png) |
| [seal-thrown-coin-b49](vfx/brand-seal-signatures/seal-thrown-coin-b49.png) | [seal-thrown-coin](vfx/brand-seal-signatures/seal-thrown-coin.png) |
| [brand-censer-smoke-b49](vfx/brand-seal-signatures/brand-censer-smoke-b49.png) | [brand-censer-smoke](vfx/brand-seal-signatures/brand-censer-smoke.png) |
| [brand-talon-brand-b49](vfx/brand-seal-signatures/brand-talon-brand-b49.png) | [brand-talon-brand](vfx/brand-seal-signatures/brand-talon-brand.png) |
| [seal-overcharge-post-b49](vfx/brand-seal-signatures/seal-overcharge-post-b49.png) | [seal-overcharge-post](vfx/brand-seal-signatures/seal-overcharge-post.png) |

## Batch 50 · Fields, slams and spins

The 21 new studies complete coverage of the field, slam and spin forms in MB-251 Appendix A.

- **Field** · [field-sigil-scatter](vfx/area-signatures/field-sigil-scatter.png), [field-burning-glass](vfx/area-signatures/field-burning-glass.png), [field-scouring-circle](vfx/area-signatures/field-scouring-circle.png), [field-gutter-smoke](vfx/area-signatures/field-gutter-smoke.png), [field-miasma-flask](vfx/area-signatures/field-miasma-flask.png), [field-gravity-well](vfx/area-signatures/field-gravity-well.png), [field-gravecloth](vfx/area-signatures/field-gravecloth.png), [field-emberling-swarm](vfx/area-signatures/field-emberling-swarm.png), [field-soot-bank](vfx/area-signatures/field-soot-bank.png), [field-bait-lure](vfx/area-signatures/field-bait-lure.png), [field-marking-smoke](vfx/area-signatures/field-marking-smoke.png), [field-thornscatter](vfx/area-signatures/field-thornscatter.png), [field-thicket-ring](vfx/area-signatures/field-thicket-ring.png).
- **Slam** · [slam-anvil-drop](vfx/area-signatures/slam-anvil-drop.png), [slam-stonewake](vfx/area-signatures/slam-stonewake.png), [slam-knellwave](vfx/area-signatures/slam-knellwave.png), [slam-stump-drop](vfx/area-signatures/slam-stump-drop.png).
- **Spin** · [spin-millwheel](vfx/area-signatures/spin-millwheel.png), [spin-spiral-gash](vfx/area-signatures/spin-spiral-gash.png), [spin-gyre-edge](vfx/area-signatures/spin-gyre-edge.png), [spin-reaping-circle](vfx/area-signatures/spin-reaping-circle.png).

| Current revision | Earlier edition |
| --- | --- |
| [chain-prism-split-b50](vfx/trajectory-signatures/chain-prism-split-b50.png) | [chain-prism-split](vfx/trajectory-signatures/chain-prism-split.png) |
| [skyfall-mortar-pot-b50](vfx/trajectory-signatures/skyfall-mortar-pot-b50.png) | [skyfall-mortar-pot](vfx/trajectory-signatures/skyfall-mortar-pot.png) |
| [volley-quickfletch-b50](vfx/trajectory-signatures/volley-quickfletch-b50.png) | [volley-quickfletch](vfx/trajectory-signatures/volley-quickfletch.png) |
| [brand-slow-fuse-b50](vfx/brand-seal-signatures/brand-slow-fuse-b50.png) | [brand-slow-fuse-b49](vfx/brand-seal-signatures/brand-slow-fuse-b49.png) |
| [volley-quiver-empty-b50](vfx/trajectory-signatures/volley-quiver-empty-b50.png) | [volley-quiver-empty](vfx/trajectory-signatures/volley-quiver-empty.png) |
| [nova-discharge-b50](vfx/trajectory-signatures/nova-discharge-b50.png) | [nova-discharge](vfx/trajectory-signatures/nova-discharge.png) |
| [chain-stoke-b50](vfx/trajectory-signatures/chain-stoke-b50.png) | [chain-stoke](vfx/trajectory-signatures/chain-stoke.png) |
| [volley-hail-quills-b50](vfx/trajectory-signatures/volley-hail-quills-b50.png) | [volley-hail-quills](vfx/trajectory-signatures/volley-hail-quills.png) |
| [wave-thurible-sweep-b50](vfx/trajectory-signatures/wave-thurible-sweep-b50.png) | [wave-thurible-sweep](vfx/trajectory-signatures/wave-thurible-sweep.png) |
| [leap-ridgeleap-b50](vfx/trajectory-signatures/leap-ridgeleap-b50.png) | [leap-ridgeleap](vfx/trajectory-signatures/leap-ridgeleap.png) |

## Batch 51 · Lances and bolts

The 21 new studies complete coverage of the lance and bolt forms in MB-251 Appendix A.

- **Lance** · [lance-sigil-knife](vfx/projectile-signatures/lance-sigil-knife.png), [lance-prism-lance](vfx/projectile-signatures/lance-prism-lance.png), [lance-zenith-lance](vfx/projectile-signatures/lance-zenith-lance.png), [lance-cumulative-sentence](vfx/projectile-signatures/lance-cumulative-sentence.png), [lance-inkfire-lance](vfx/projectile-signatures/lance-inkfire-lance.png), [lance-trailing-star](vfx/projectile-signatures/lance-trailing-star.png), [lance-furnace-dart](vfx/projectile-signatures/lance-furnace-dart.png), [lance-firing-line](vfx/projectile-signatures/lance-firing-line.png), [lance-broadhead](vfx/projectile-signatures/lance-broadhead.png), [lance-throughline](vfx/projectile-signatures/lance-throughline.png), [lance-thunderlash](vfx/projectile-signatures/lance-thunderlash.png), [lance-squall-line](vfx/projectile-signatures/lance-squall-line.png), [lance-splitting-cast](vfx/projectile-signatures/lance-splitting-cast.png), [lance-skimming-javelin](vfx/projectile-signatures/lance-skimming-javelin.png).
- **Bolt** · [bolt-lodestar-bolt](vfx/projectile-signatures/bolt-lodestar-bolt.png), [bolt-breakfrost](vfx/projectile-signatures/bolt-breakfrost.png), [bolt-cinderheart](vfx/projectile-signatures/bolt-cinderheart.png), [bolt-crucible-bolt](vfx/projectile-signatures/bolt-crucible-bolt.png), [bolt-longdraw](vfx/projectile-signatures/bolt-longdraw.png), [bolt-held-breath](vfx/projectile-signatures/bolt-held-breath.png), [bolt-parting-throw](vfx/projectile-signatures/bolt-parting-throw.png).

| Current revision | Earlier edition |
| --- | --- |
| [field-emberling-swarm-b51](vfx/area-signatures/field-emberling-swarm-b51.png) | [field-emberling-swarm](vfx/area-signatures/field-emberling-swarm.png) |
| [field-gravecloth-b51](vfx/area-signatures/field-gravecloth-b51.png) | [field-gravecloth](vfx/area-signatures/field-gravecloth.png) |
| [field-marking-smoke-b51](vfx/area-signatures/field-marking-smoke-b51.png) | [field-marking-smoke](vfx/area-signatures/field-marking-smoke.png) |
| [field-bait-lure-b51](vfx/area-signatures/field-bait-lure-b51.png) | [field-bait-lure](vfx/area-signatures/field-bait-lure.png) |
| [wave-thurible-sweep-b51](vfx/trajectory-signatures/wave-thurible-sweep-b51.png) | [wave-thurible-sweep-b50](vfx/trajectory-signatures/wave-thurible-sweep-b50.png) |
| [field-miasma-flask-b51](vfx/area-signatures/field-miasma-flask-b51.png) | [field-miasma-flask](vfx/area-signatures/field-miasma-flask.png) |
| [field-burning-glass-b51](vfx/area-signatures/field-burning-glass-b51.png) | [field-burning-glass](vfx/area-signatures/field-burning-glass.png) |
| [field-thicket-ring-b51](vfx/area-signatures/field-thicket-ring-b51.png) | [field-thicket-ring](vfx/area-signatures/field-thicket-ring.png) |
| [slam-stump-drop-b51](vfx/area-signatures/slam-stump-drop-b51.png) | [slam-stump-drop](vfx/area-signatures/slam-stump-drop.png) |
| [spin-reaping-circle-b51](vfx/area-signatures/spin-reaping-circle-b51.png) | [spin-reaping-circle](vfx/area-signatures/spin-reaping-circle.png) |

## Batch 52 · Stances and Reliquary overlays

The 17 new stance studies complete coverage of the stance form in MB-251 Appendix A.

- **Stance** · [stance-anchor-stance](vfx/stance-signatures/stance-anchor-stance.png), [stance-glint-return](vfx/stance-signatures/stance-glint-return.png), [stance-vesper-veil](vfx/stance-signatures/stance-vesper-veil.png), [stance-corona](vfx/stance-signatures/stance-corona.png), [stance-false-opening](vfx/stance-signatures/stance-false-opening.png), [stance-deadening-coat](vfx/stance-signatures/stance-deadening-coat.png), [stance-orrery](vfx/stance-signatures/stance-orrery.png), [stance-mirror-script](vfx/stance-signatures/stance-mirror-script.png), [stance-kindle-script](vfx/stance-signatures/stance-kindle-script.png), [stance-hold-the-wake](vfx/stance-signatures/stance-hold-the-wake.png), [stance-feed-the-leash](vfx/stance-signatures/stance-feed-the-leash.png), [stance-bellows](vfx/stance-signatures/stance-bellows.png), [stance-rearm](vfx/stance-signatures/stance-rearm.png), [stance-calm-centre](vfx/stance-signatures/stance-calm-centre.png), [stance-stalk](vfx/stance-signatures/stance-stalk.png), [stance-shared-sight](vfx/stance-signatures/stance-shared-sight.png), [stance-planted-stance](vfx/stance-signatures/stance-planted-stance.png).

| Current revision | Earlier edition |
| --- | --- |
| [lance-sigil-knife-b52](vfx/projectile-signatures/lance-sigil-knife-b52.png) | [lance-sigil-knife](vfx/projectile-signatures/lance-sigil-knife.png) |
| [lance-broadhead-b52](vfx/projectile-signatures/lance-broadhead-b52.png) | [lance-broadhead](vfx/projectile-signatures/lance-broadhead.png) |
| [bolt-held-breath-b52](vfx/projectile-signatures/bolt-held-breath-b52.png) | [bolt-held-breath](vfx/projectile-signatures/bolt-held-breath.png) |
| [field-thicket-ring-b52](vfx/area-signatures/field-thicket-ring-b52.png) | [field-thicket-ring-b51](vfx/area-signatures/field-thicket-ring-b51.png) |
| [lance-skimming-javelin-b52](vfx/projectile-signatures/lance-skimming-javelin-b52.png) | [lance-skimming-javelin](vfx/projectile-signatures/lance-skimming-javelin.png) |
| [bolt-longdraw-b52](vfx/projectile-signatures/bolt-longdraw-b52.png) | [bolt-longdraw](vfx/projectile-signatures/bolt-longdraw.png) |
| [lance-zenith-lance-b52](vfx/projectile-signatures/lance-zenith-lance-b52.png) | [lance-zenith-lance](vfx/projectile-signatures/lance-zenith-lance.png) |
| [lance-inkfire-lance-b52](vfx/projectile-signatures/lance-inkfire-lance-b52.png) | [lance-inkfire-lance](vfx/projectile-signatures/lance-inkfire-lance.png) |
| [bolt-cinderheart-b52](vfx/projectile-signatures/bolt-cinderheart-b52.png) | [bolt-cinderheart](vfx/projectile-signatures/bolt-cinderheart.png) |
| [lance-squall-line-b52](vfx/projectile-signatures/lance-squall-line-b52.png) | [lance-squall-line](vfx/projectile-signatures/lance-squall-line.png) |

- **Reliquary overlays** · [petrified-lurelight-lure](materials/overlays/petrified-lurelight-lure.png), [frozen-vault-eel-dart](materials/overlays/frozen-vault-eel-dart.png), [calcify-drownbloom-stem](materials/overlays/calcify-drownbloom-stem.png).

## Batch 53 · Lunges and Reliquary release cues

The 16 new lunge studies complete coverage of the lunge form in MB-251 Appendix A.

- **Lunge** · [lunge-breakline-rush](vfx/lunge-signatures/lunge-breakline-rush.png), [lunge-ram-vault](vfx/lunge-signatures/lunge-ram-vault.png), [lunge-wedge-advance](vfx/lunge-signatures/lunge-wedge-advance.png), [lunge-gloamstride](vfx/lunge-signatures/lunge-gloamstride.png), [lunge-crossfall](vfx/lunge-signatures/lunge-crossfall.png), [lunge-leaping-current](vfx/lunge-signatures/lunge-leaping-current.png), [lunge-overrun](vfx/lunge-signatures/lunge-overrun.png), [lunge-closing-cut](vfx/lunge-signatures/lunge-closing-cut.png), [lunge-turncloak](vfx/lunge-signatures/lunge-turncloak.png), [lunge-dark-arrival](vfx/lunge-signatures/lunge-dark-arrival.png), [lunge-second-shadow](vfx/lunge-signatures/lunge-second-shadow.png), [lunge-hatchet-rush](vfx/lunge-signatures/lunge-hatchet-rush.png), [lunge-bolt-borne](vfx/lunge-signatures/lunge-bolt-borne.png), [lunge-bog-rush](vfx/lunge-signatures/lunge-bog-rush.png), [lunge-thornlunge](vfx/lunge-signatures/lunge-thornlunge.png), [lunge-close-the-gap](vfx/lunge-signatures/lunge-close-the-gap.png).

| Current revision | Earlier edition |
| --- | --- |
| [stance-false-opening-b53](vfx/stance-signatures/stance-false-opening-b53.png) | [stance-false-opening](vfx/stance-signatures/stance-false-opening.png) |
| [stance-deadening-coat-b53](vfx/stance-signatures/stance-deadening-coat-b53.png) | [stance-deadening-coat](vfx/stance-signatures/stance-deadening-coat.png) |
| [stance-orrery-b53](vfx/stance-signatures/stance-orrery-b53.png) | [stance-orrery](vfx/stance-signatures/stance-orrery.png) |
| [stance-shared-sight-b53](vfx/stance-signatures/stance-shared-sight-b53.png) | [stance-shared-sight](vfx/stance-signatures/stance-shared-sight.png) |
| [calcify-drownbloom-stem-b53](materials/overlays/calcify-drownbloom-stem-b53.png) | [calcify-drownbloom-stem](materials/overlays/calcify-drownbloom-stem.png) |
| [stance-feed-the-leash-b53](vfx/stance-signatures/stance-feed-the-leash-b53.png) | [stance-feed-the-leash](vfx/stance-signatures/stance-feed-the-leash.png) |
| [stance-rearm-b53](vfx/stance-signatures/stance-rearm-b53.png) | [stance-rearm](vfx/stance-signatures/stance-rearm.png) |
| [stance-hold-the-wake-b53](vfx/stance-signatures/stance-hold-the-wake-b53.png) | [stance-hold-the-wake](vfx/stance-signatures/stance-hold-the-wake.png) |
| [stance-stalk-b53](vfx/stance-signatures/stance-stalk-b53.png) | [stance-stalk](vfx/stance-signatures/stance-stalk.png) |
| [stance-bellows-b53](vfx/stance-signatures/stance-bellows-b53.png) | [stance-bellows](vfx/stance-signatures/stance-bellows.png) |

- **Reliquary release frames** · [calcify-drownbloom-stem-b53](materials/overlays/calcify-drownbloom-stem-b53.png), [petrified-release-lurelight](materials/overlays/petrified-release-lurelight.png), [frozen-release-vault-eel](materials/overlays/frozen-release-vault-eel.png), [calcify-release-drownbloom](materials/overlays/calcify-release-drownbloom.png).

## Batch 54 · Thrusts and Foundry beast overlays

The 11 new thrust studies complete coverage of the thrust form in MB-251 Appendix A.

- **Thrust** · [thrust-splitblow](vfx/thrust-signatures/thrust-splitblow.png), [thrust-gloam-lunge](vfx/thrust-signatures/thrust-gloam-lunge.png), [thrust-dusk-brand](vfx/thrust-signatures/thrust-dusk-brand.png), [thrust-open-vein](vfx/thrust-signatures/thrust-open-vein.png), [thrust-pass-sentence](vfx/thrust-signatures/thrust-pass-sentence.png), [thrust-quick-needle](vfx/thrust-signatures/thrust-quick-needle.png), [thrust-settle-the-tally](vfx/thrust-signatures/thrust-settle-the-tally.png), [thrust-double-entry](vfx/thrust-signatures/thrust-double-entry.png), [thrust-turn-septic](vfx/thrust-signatures/thrust-turn-septic.png), [thrust-come-due](vfx/thrust-signatures/thrust-come-due.png), [thrust-gullet-snap](vfx/thrust-signatures/thrust-gullet-snap.png).

| Current revision | Earlier edition |
| --- | --- |
| [lunge-closing-cut-b54](vfx/lunge-signatures/lunge-closing-cut-b54.png) | [lunge-closing-cut](vfx/lunge-signatures/lunge-closing-cut.png) |
| [lunge-second-shadow-b54](vfx/lunge-signatures/lunge-second-shadow-b54.png) | [lunge-second-shadow](vfx/lunge-signatures/lunge-second-shadow.png) |
| [stance-shared-sight-b54](vfx/stance-signatures/stance-shared-sight-b54.png) | [stance-shared-sight-b53](vfx/stance-signatures/stance-shared-sight-b53.png) |
| [lunge-bog-rush-b54](vfx/lunge-signatures/lunge-bog-rush-b54.png) | [lunge-bog-rush](vfx/lunge-signatures/lunge-bog-rush.png) |
| [petrified-release-lurelight-b54](materials/overlays/petrified-release-lurelight-b54.png) | [petrified-release-lurelight](materials/overlays/petrified-release-lurelight.png) |
| [lunge-breakline-rush-b54](vfx/lunge-signatures/lunge-breakline-rush-b54.png) | [lunge-breakline-rush](vfx/lunge-signatures/lunge-breakline-rush.png) |
| [lunge-ram-vault-b54](vfx/lunge-signatures/lunge-ram-vault-b54.png) | [lunge-ram-vault](vfx/lunge-signatures/lunge-ram-vault.png) |
| [lunge-wedge-advance-b54](vfx/lunge-signatures/lunge-wedge-advance-b54.png) | [lunge-wedge-advance](vfx/lunge-signatures/lunge-wedge-advance.png) |
| [lunge-crossfall-b54](vfx/lunge-signatures/lunge-crossfall-b54.png) | [lunge-crossfall](vfx/lunge-signatures/lunge-crossfall.png) |
| [lunge-overrun-b54](vfx/lunge-signatures/lunge-overrun-b54.png) | [lunge-overrun](vfx/lunge-signatures/lunge-overrun.png) |

- **Foundry beast overlays and revised Lurelight** · [petrified-release-lurelight-b54](materials/overlays/petrified-release-lurelight-b54.png), [frozen-clinker-tusker](materials/overlays/frozen-clinker-tusker.png), [rime-clinker-tusker](materials/overlays/rime-clinker-tusker.png), [calcify-clinker-tusker](materials/overlays/calcify-clinker-tusker.png), [petrified-clinker-tusker](materials/overlays/petrified-clinker-tusker.png), [frozen-kiln-bear](materials/overlays/frozen-kiln-bear.png), [rime-kiln-bear](materials/overlays/rime-kiln-bear.png), [calcify-kiln-bear](materials/overlays/calcify-kiln-bear.png), [petrified-kiln-bear](materials/overlays/petrified-kiln-bear.png).

## Batch 55 · Holdfast and Groundwire arcs and Foundry beast release cues

Twelve arc studies cover the remaining Holdfast and Groundwire arc attacks in MB-251 Appendix A.

- **Arc** · [arc-mace-swing](vfx/arc-signatures/arc-mace-swing.png), [arc-shield-rake](vfx/arc-signatures/arc-shield-rake.png), [arc-maul-arc](vfx/arc-signatures/arc-maul-arc.png), [arc-back-arc](vfx/arc-signatures/arc-back-arc.png), [arc-felling-arc](vfx/arc-signatures/arc-felling-arc.png), [arc-heave](vfx/arc-signatures/arc-heave.png), [arc-standard-strike](vfx/arc-signatures/arc-standard-strike.png), [arc-haft-sweep](vfx/arc-signatures/arc-haft-sweep.png), [arc-rallying-blow](vfx/arc-signatures/arc-rallying-blow.png), [arc-carving-strike](vfx/arc-signatures/arc-carving-strike.png), [arc-back-carve](vfx/arc-signatures/arc-back-carve.png), [arc-live-notch](vfx/arc-signatures/arc-live-notch.png).

| Current revision | Earlier edition |
| --- | --- |
| [thrust-double-entry-b55](vfx/thrust-signatures/thrust-double-entry-b55.png) | [thrust-double-entry](vfx/thrust-signatures/thrust-double-entry.png) |
| [thrust-come-due-b55](vfx/thrust-signatures/thrust-come-due-b55.png) | [thrust-come-due](vfx/thrust-signatures/thrust-come-due.png) |
| [thrust-dusk-brand-b55](vfx/thrust-signatures/thrust-dusk-brand-b55.png) | [thrust-dusk-brand](vfx/thrust-signatures/thrust-dusk-brand.png) |
| [lunge-crossfall-b55](vfx/lunge-signatures/lunge-crossfall-b55.png) | [lunge-crossfall-b54](vfx/lunge-signatures/lunge-crossfall-b54.png) |
| [petrified-clinker-tusker-b55](materials/overlays/petrified-clinker-tusker-b55.png) | [petrified-clinker-tusker](materials/overlays/petrified-clinker-tusker.png) |
| [thrust-splitblow-b55](vfx/thrust-signatures/thrust-splitblow-b55.png) | [thrust-splitblow](vfx/thrust-signatures/thrust-splitblow.png) |
| [thrust-settle-the-tally-b55](vfx/thrust-signatures/thrust-settle-the-tally-b55.png) | [thrust-settle-the-tally](vfx/thrust-signatures/thrust-settle-the-tally.png) |
| [thrust-turn-septic-b55](vfx/thrust-signatures/thrust-turn-septic-b55.png) | [thrust-turn-septic](vfx/thrust-signatures/thrust-turn-septic.png) |
| [lunge-overrun-b55](vfx/lunge-signatures/lunge-overrun-b55.png) | [lunge-overrun-b54](vfx/lunge-signatures/lunge-overrun-b54.png) |
| [lunge-turncloak-b55](vfx/lunge-signatures/lunge-turncloak-b55.png) | [lunge-turncloak](vfx/lunge-signatures/lunge-turncloak.png) |

- **Foundry beast status references** · [petrified-clinker-tusker-b55](materials/overlays/petrified-clinker-tusker-b55.png), [frozen-release-clinker-tusker](materials/overlays/frozen-release-clinker-tusker.png), [rime-release-clinker-tusker](materials/overlays/rime-release-clinker-tusker.png), [calcify-release-clinker-tusker](materials/overlays/calcify-release-clinker-tusker.png), [petrified-release-clinker-tusker](materials/overlays/petrified-release-clinker-tusker.png), [frozen-release-kiln-bear](materials/overlays/frozen-release-kiln-bear.png), [rime-release-kiln-bear](materials/overlays/rime-release-kiln-bear.png), [calcify-release-kiln-bear](materials/overlays/calcify-release-kiln-bear.png), [petrified-release-kiln-bear](materials/overlays/petrified-release-kiln-bear.png).

## Batch 56 · Paladin and Talonstep arcs and Phased material pairs

Twelve arc studies cover the remaining Paladin and Talonstep arc attacks in MB-251 Appendix A.

- **Arc** · [arc-tolling-swing](vfx/arc-signatures/arc-tolling-swing.png), [arc-return-toll](vfx/arc-signatures/arc-return-toll.png), [arc-sanctus-knell](vfx/arc-signatures/arc-sanctus-knell.png), [arc-gavel-stroke](vfx/arc-signatures/arc-gavel-stroke.png), [arc-cross-stroke](vfx/arc-signatures/arc-cross-stroke.png), [arc-closing-argument](vfx/arc-signatures/arc-closing-argument.png), [arc-mending-stroke](vfx/arc-signatures/arc-mending-stroke.png), [arc-second-stroke](vfx/arc-signatures/arc-second-stroke.png), [arc-benediction-blow](vfx/arc-signatures/arc-benediction-blow.png), [arc-hatchet-chop](vfx/arc-signatures/arc-hatchet-chop.png), [arc-back-chop](vfx/arc-signatures/arc-back-chop.png), [arc-hooking-chop](vfx/arc-signatures/arc-hooking-chop.png).

| Current revision | Earlier edition |
| --- | --- |
| [arc-haft-sweep-b56](vfx/arc-signatures/arc-haft-sweep-b56.png) | [arc-haft-sweep](vfx/arc-signatures/arc-haft-sweep.png) |
| [arc-live-notch-b56](vfx/arc-signatures/arc-live-notch-b56.png) | [arc-live-notch](vfx/arc-signatures/arc-live-notch.png) |
| [calcify-release-clinker-tusker-b56](materials/overlays/calcify-release-clinker-tusker-b56.png) | [calcify-release-clinker-tusker](materials/overlays/calcify-release-clinker-tusker.png) |
| [thrust-settle-the-tally-b56](vfx/thrust-signatures/thrust-settle-the-tally-b56.png) | [thrust-settle-the-tally-b55](vfx/thrust-signatures/thrust-settle-the-tally-b55.png) |
| [rime-release-kiln-bear-b56](materials/overlays/rime-release-kiln-bear-b56.png) | [rime-release-kiln-bear](materials/overlays/rime-release-kiln-bear.png) |
| [arc-mace-swing-b56](vfx/arc-signatures/arc-mace-swing-b56.png) | [arc-mace-swing](vfx/arc-signatures/arc-mace-swing.png) |
| [arc-maul-arc-b56](vfx/arc-signatures/arc-maul-arc-b56.png) | [arc-maul-arc](vfx/arc-signatures/arc-maul-arc.png) |
| [arc-back-arc-b56](vfx/arc-signatures/arc-back-arc-b56.png) | [arc-back-arc](vfx/arc-signatures/arc-back-arc.png) |
| [arc-standard-strike-b56](vfx/arc-signatures/arc-standard-strike-b56.png) | [arc-standard-strike](vfx/arc-signatures/arc-standard-strike.png) |
| [arc-carving-strike-b56](vfx/arc-signatures/arc-carving-strike-b56.png) | [arc-carving-strike](vfx/arc-signatures/arc-carving-strike.png) |

- **Phased pairs and revised Foundry release cues** · [calcify-release-clinker-tusker-b56](materials/overlays/calcify-release-clinker-tusker-b56.png), [rime-release-kiln-bear-b56](materials/overlays/rime-release-kiln-bear-b56.png), [phased-active-sallow-prior](materials/overlays/phased-active-sallow-prior.png), [phased-active-wanefed-almoner](materials/overlays/phased-active-wanefed-almoner.png), [phased-active-vigil-shade](materials/overlays/phased-active-vigil-shade.png), [phased-active-eclipsed-herald](materials/overlays/phased-active-eclipsed-herald.png), [phased-release-sallow-prior](materials/overlays/phased-release-sallow-prior.png), [phased-release-wanefed-almoner](materials/overlays/phased-release-wanefed-almoner.png), [phased-release-vigil-shade](materials/overlays/phased-release-vigil-shade.png), [phased-release-eclipsed-herald](materials/overlays/phased-release-eclipsed-herald.png).

## Batch 57 · Vesperblade, Rogue and Hollowmask arcs and Phased material pairs

Nineteen arc studies cover the remaining Vesperblade, Rogue and Hollowmask arc attacks in MB-251 Appendix A.

- **Arc** · [arc-twin-cut](vfx/arc-signatures/arc-twin-cut.png), [arc-reverse-cut](vfx/arc-signatures/arc-reverse-cut.png), [arc-arc-cut](vfx/arc-signatures/arc-arc-cut.png), [arc-counter-arc](vfx/arc-signatures/arc-counter-arc.png), [arc-storm-gash](vfx/arc-signatures/arc-storm-gash.png), [arc-crosscut](vfx/arc-signatures/arc-crosscut.png), [arc-venom-twist](vfx/arc-signatures/arc-venom-twist.png), [arc-coated-cut](vfx/arc-signatures/arc-coated-cut.png), [arc-second-coat](vfx/arc-signatures/arc-second-coat.png), [arc-deep-dose](vfx/arc-signatures/arc-deep-dose.png), [arc-shadow-tap](vfx/arc-signatures/arc-shadow-tap.png), [arc-off-hand-tap](vfx/arc-signatures/arc-off-hand-tap.png), [arc-cosh](vfx/arc-signatures/arc-cosh.png), [arc-root-fist](vfx/arc-signatures/arc-root-fist.png), [arc-back-fist](vfx/arc-signatures/arc-back-fist.png), [arc-bramble-claw](vfx/arc-signatures/arc-bramble-claw.png), [arc-cross-claw](vfx/arc-signatures/arc-cross-claw.png), [arc-thorn-drag](vfx/arc-signatures/arc-thorn-drag.png), [arc-briar-rend](vfx/arc-signatures/arc-briar-rend.png).

| Current revision | Earlier edition |
| --- | --- |
| [arc-cross-stroke-b57](vfx/arc-signatures/arc-cross-stroke-b57.png) | [arc-cross-stroke](vfx/arc-signatures/arc-cross-stroke.png) |
| [arc-hooking-chop-b57](vfx/arc-signatures/arc-hooking-chop-b57.png) | [arc-hooking-chop](vfx/arc-signatures/arc-hooking-chop.png) |
| [arc-mending-stroke-b57](vfx/arc-signatures/arc-mending-stroke-b57.png) | [arc-mending-stroke](vfx/arc-signatures/arc-mending-stroke.png) |
| [phased-active-wanefed-almoner-b57](materials/overlays/phased-active-wanefed-almoner-b57.png) | [phased-active-wanefed-almoner](materials/overlays/phased-active-wanefed-almoner.png) |
| [arc-standard-strike-b57](vfx/arc-signatures/arc-standard-strike-b57.png) | [arc-standard-strike-b56](vfx/arc-signatures/arc-standard-strike-b56.png) |
| [arc-second-stroke-b57](vfx/arc-signatures/arc-second-stroke-b57.png) | [arc-second-stroke](vfx/arc-signatures/arc-second-stroke.png) |
| [arc-return-toll-b57](vfx/arc-signatures/arc-return-toll-b57.png) | [arc-return-toll](vfx/arc-signatures/arc-return-toll.png) |
| [arc-sanctus-knell-b57](vfx/arc-signatures/arc-sanctus-knell-b57.png) | [arc-sanctus-knell](vfx/arc-signatures/arc-sanctus-knell.png) |
| [arc-closing-argument-b57](vfx/arc-signatures/arc-closing-argument-b57.png) | [arc-closing-argument](vfx/arc-signatures/arc-closing-argument.png) |
| [phased-active-vigil-shade-b57](materials/overlays/phased-active-vigil-shade-b57.png) | [phased-active-vigil-shade](materials/overlays/phased-active-vigil-shade.png) |

- **Phased material references** · [phased-active-wanefed-almoner-b57](materials/overlays/phased-active-wanefed-almoner-b57.png), [phased-active-vigil-shade-b57](materials/overlays/phased-active-vigil-shade-b57.png), [phased-active-cinderwraith](materials/overlays/phased-active-cinderwraith.png), [phased-active-tidewraith](materials/overlays/phased-active-tidewraith.png), [phased-release-cinderwraith](materials/overlays/phased-release-cinderwraith.png), [phased-release-tidewraith](materials/overlays/phased-release-tidewraith.png).

## Batch 58 · Knifecaster, Lumenweaver and Mage darts and Unmoored material pairs

Eighteen dart studies cover the remaining Knifecaster, Lumenweaver and Mage dart attacks in MB-251 Appendix A.

- **Dart** · [dart-flick-knife](vfx/dart-signatures/dart-flick-knife.png), [dart-second-flick](vfx/dart-signatures/dart-second-flick.png), [dart-lumen-dart-1](vfx/dart-signatures/dart-lumen-dart-1.png), [dart-lumen-dart-2](vfx/dart-signatures/dart-lumen-dart-2.png), [dart-sun-dart](vfx/dart-signatures/dart-sun-dart.png), [dart-noon-dart](vfx/dart-signatures/dart-noon-dart.png), [dart-flare-lance](vfx/dart-signatures/dart-flare-lance.png), [dart-facet-dart](vfx/dart-signatures/dart-facet-dart.png), [dart-second-facet](vfx/dart-signatures/dart-second-facet.png), [dart-setting-dart](vfx/dart-signatures/dart-setting-dart.png), [dart-quill-bolt](vfx/dart-signatures/dart-quill-bolt.png), [dart-crossed-quill](vfx/dart-signatures/dart-crossed-quill.png), [dart-ember-stroke](vfx/dart-signatures/dart-ember-stroke.png), [dart-hot-stroke](vfx/dart-signatures/dart-hot-stroke.png), [dart-cinder-signature](vfx/dart-signatures/dart-cinder-signature.png), [dart-rime-quill](vfx/dart-signatures/dart-rime-quill.png), [dart-second-quill](vfx/dart-signatures/dart-second-quill.png), [dart-hoar-spike](vfx/dart-signatures/dart-hoar-spike.png).

| Current revision | Earlier edition |
| --- | --- |
| [phased-active-tidewraith-b58](materials/overlays/phased-active-tidewraith-b58.png) | [phased-active-tidewraith](materials/overlays/phased-active-tidewraith.png) |
| [arc-deep-dose-b58](vfx/arc-signatures/arc-deep-dose-b58.png) | [arc-deep-dose](vfx/arc-signatures/arc-deep-dose.png) |
| [arc-briar-rend-b58](vfx/arc-signatures/arc-briar-rend-b58.png) | [arc-briar-rend](vfx/arc-signatures/arc-briar-rend.png) |
| [arc-shadow-tap-b58](vfx/arc-signatures/arc-shadow-tap-b58.png) | [arc-shadow-tap](vfx/arc-signatures/arc-shadow-tap.png) |
| [arc-sanctus-knell-b58](vfx/arc-signatures/arc-sanctus-knell-b58.png) | [arc-sanctus-knell-b57](vfx/arc-signatures/arc-sanctus-knell-b57.png) |
| [arc-twin-cut-b58](vfx/arc-signatures/arc-twin-cut-b58.png) | [arc-twin-cut](vfx/arc-signatures/arc-twin-cut.png) |
| [arc-counter-arc-b58](vfx/arc-signatures/arc-counter-arc-b58.png) | [arc-counter-arc](vfx/arc-signatures/arc-counter-arc.png) |
| [arc-second-coat-b58](vfx/arc-signatures/arc-second-coat-b58.png) | [arc-second-coat](vfx/arc-signatures/arc-second-coat.png) |
| [arc-off-hand-tap-b58](vfx/arc-signatures/arc-off-hand-tap-b58.png) | [arc-off-hand-tap](vfx/arc-signatures/arc-off-hand-tap.png) |
| [arc-thorn-drag-b58](vfx/arc-signatures/arc-thorn-drag-b58.png) | [arc-thorn-drag](vfx/arc-signatures/arc-thorn-drag.png) |

- **Unmoored pairs and revised Tidewraith** · [phased-active-tidewraith-b58](materials/overlays/phased-active-tidewraith-b58.png), [unmoored-active-holdfast](materials/overlays/unmoored-active-holdfast.png), [unmoored-active-mage](materials/overlays/unmoored-active-mage.png), [unmoored-release-holdfast](materials/overlays/unmoored-release-holdfast.png), [unmoored-release-mage](materials/overlays/unmoored-release-mage.png).

## Batch 59 · Priest and Ashbinder darts and Veil material pairs

Seventeen dart studies cover the remaining Priest and Ashbinder dart attacks in MB-251 Appendix A.

- **Dart** · [dart-psalm-spark](vfx/dart-signatures/dart-psalm-spark.png), [dart-answering-spark](vfx/dart-signatures/dart-answering-spark.png), [dart-hymnal-flare](vfx/dart-signatures/dart-hymnal-flare.png), [dart-censer-flick](vfx/dart-signatures/dart-censer-flick.png), [dart-back-swing](vfx/dart-signatures/dart-back-swing.png), [dart-vow-giver](vfx/dart-signatures/dart-vow-giver.png), [dart-dirge-note](vfx/dart-signatures/dart-dirge-note.png), [dart-low-note](vfx/dart-signatures/dart-low-note.png), [dart-falling-cadence](vfx/dart-signatures/dart-falling-cadence.png), [dart-cinder-flick](vfx/dart-signatures/dart-cinder-flick.png), [dart-coal-flick](vfx/dart-signatures/dart-coal-flick.png), [dart-smoulder-flick](vfx/dart-signatures/dart-smoulder-flick.png), [dart-banked-flick](vfx/dart-signatures/dart-banked-flick.png), [dart-raked-coals](vfx/dart-signatures/dart-raked-coals.png), [dart-kiln-shot](vfx/dart-signatures/dart-kiln-shot.png), [dart-second-firing](vfx/dart-signatures/dart-second-firing.png), [dart-white-shot](vfx/dart-signatures/dart-white-shot.png).

| Current revision | Earlier edition |
| --- | --- |
| [dart-setting-dart-b59](vfx/dart-signatures/dart-setting-dart-b59.png) | [dart-setting-dart](vfx/dart-signatures/dart-setting-dart.png) |
| [dart-second-flick-b59](vfx/dart-signatures/dart-second-flick-b59.png) | [dart-second-flick](vfx/dart-signatures/dart-second-flick.png) |
| [dart-cinder-signature-b59](vfx/dart-signatures/dart-cinder-signature-b59.png) | [dart-cinder-signature](vfx/dart-signatures/dart-cinder-signature.png) |
| [dart-quill-bolt-b59](vfx/dart-signatures/dart-quill-bolt-b59.png) | [dart-quill-bolt](vfx/dart-signatures/dart-quill-bolt.png) |
| [arc-deep-dose-b59](vfx/arc-signatures/arc-deep-dose-b59.png) | [arc-deep-dose-b58](vfx/arc-signatures/arc-deep-dose-b58.png) |
| [dart-hot-stroke-b59](vfx/dart-signatures/dart-hot-stroke-b59.png) | [dart-hot-stroke](vfx/dart-signatures/dart-hot-stroke.png) |
| [dart-rime-quill-b59](vfx/dart-signatures/dart-rime-quill-b59.png) | [dart-rime-quill](vfx/dart-signatures/dart-rime-quill.png) |
| [dart-noon-dart-b59](vfx/dart-signatures/dart-noon-dart-b59.png) | [dart-noon-dart](vfx/dart-signatures/dart-noon-dart.png) |
| [dart-second-quill-b59](vfx/dart-signatures/dart-second-quill-b59.png) | [dart-second-quill](vfx/dart-signatures/dart-second-quill.png) |
| [dart-facet-dart-b59](vfx/dart-signatures/dart-facet-dart-b59.png) | [dart-facet-dart](vfx/dart-signatures/dart-facet-dart.png) |

- **False Opening and Votive Mantle** · [veil-active-false-opening](materials/overlays/veil-active-false-opening.png), [veil-active-votive-mantle](materials/overlays/veil-active-votive-mantle.png), [veil-release-false-opening](materials/overlays/veil-release-false-opening.png), [veil-release-votive-mantle](materials/overlays/veil-release-votive-mantle.png).

## Batch 60 · Final dart signatures and Frozen detonations

Twenty-two dart studies complete coverage of the dart attacks in MB-251 Appendix A.

- **Dart** · [dart-reed-shot](vfx/dart-signatures/dart-reed-shot.png), [dart-fletch-shot](vfx/dart-signatures/dart-fletch-shot.png), [dart-plumb-shot](vfx/dart-signatures/dart-plumb-shot.png), [dart-second-plumb](vfx/dart-signatures/dart-second-plumb.png), [dart-flagging-shot](vfx/dart-signatures/dart-flagging-shot.png), [dart-hooked-shot](vfx/dart-signatures/dart-hooked-shot.png), [dart-second-hook](vfx/dart-signatures/dart-second-hook.png), [dart-parting-barb](vfx/dart-signatures/dart-parting-barb.png), [dart-adder-head](vfx/dart-signatures/dart-adder-head.png), [dart-fork-spark](vfx/dart-signatures/dart-fork-spark.png), [dart-crackle-spark](vfx/dart-signatures/dart-crackle-spark.png), [dart-dew-flick](vfx/dart-signatures/dart-dew-flick.png), [dart-second-dew](vfx/dart-signatures/dart-second-dew.png), [dart-mending-drop](vfx/dart-signatures/dart-mending-drop.png), [dart-seed-toss](vfx/dart-signatures/dart-seed-toss.png), [dart-second-seed](vfx/dart-signatures/dart-second-seed.png), [dart-bloomseed](vfx/dart-signatures/dart-bloomseed.png), [dart-glove-dart](vfx/dart-signatures/dart-glove-dart.png), [dart-second-dart](vfx/dart-signatures/dart-second-dart.png), [dart-whistled-strike](vfx/dart-signatures/dart-whistled-strike.png), [dart-javelin-cast](vfx/dart-signatures/dart-javelin-cast.png), [dart-second-cast](vfx/dart-signatures/dart-second-cast.png).

| Current revision | Earlier edition |
| --- | --- |
| [dart-smoulder-flick-b60](vfx/dart-signatures/dart-smoulder-flick-b60.png) | [dart-smoulder-flick](vfx/dart-signatures/dart-smoulder-flick.png) |
| [dart-hymnal-flare-b60](vfx/dart-signatures/dart-hymnal-flare-b60.png) | [dart-hymnal-flare](vfx/dart-signatures/dart-hymnal-flare.png) |
| [dart-answering-spark-b60](vfx/dart-signatures/dart-answering-spark-b60.png) | [dart-answering-spark](vfx/dart-signatures/dart-answering-spark.png) |
| [veil-release-votive-mantle-b60](materials/overlays/veil-release-votive-mantle-b60.png) | [veil-release-votive-mantle](materials/overlays/veil-release-votive-mantle.png) |
| [dart-second-quill-b60](vfx/dart-signatures/dart-second-quill-b60.png) | [dart-second-quill-b59](vfx/dart-signatures/dart-second-quill-b59.png) |
| [dart-vow-giver-b60](vfx/dart-signatures/dart-vow-giver-b60.png) | [dart-vow-giver](vfx/dart-signatures/dart-vow-giver.png) |
| [dart-raked-coals-b60](vfx/dart-signatures/dart-raked-coals-b60.png) | [dart-raked-coals](vfx/dart-signatures/dart-raked-coals.png) |
| [dart-second-firing-b60](vfx/dart-signatures/dart-second-firing-b60.png) | [dart-second-firing](vfx/dart-signatures/dart-second-firing.png) |
| [dart-censer-flick-b60](vfx/dart-signatures/dart-censer-flick-b60.png) | [dart-censer-flick](vfx/dart-signatures/dart-censer-flick.png) |
| [dart-kiln-shot-b60](vfx/dart-signatures/dart-kiln-shot-b60.png) | [dart-kiln-shot](vfx/dart-signatures/dart-kiln-shot.png) |

- **Frozen detonations and revised Votive Mantle** · [veil-release-votive-mantle-b60](materials/overlays/veil-release-votive-mantle-b60.png), [frozen-shatter-reliquary-crab](materials/overlays/frozen-shatter-reliquary-crab.png), [frozen-shatter-garth-aurochs](materials/overlays/frozen-shatter-garth-aurochs.png).

## Batch 61 · Debuff materials and Reckoning Word

[snap-reckoning-word](vfx/snap-signatures/snap-reckoning-word.png) completes the illustrated L0–L3 ability rows in MB-251 Appendix A.

- Two-Stack · [calcify-two-stack-deepwright-arbalester](materials/overlays/calcify-two-stack-deepwright-arbalester.png), [calcify-two-stack-reliquary-crab](materials/overlays/calcify-two-stack-reliquary-crab.png), [calcify-two-stack-gravekelp-snare](materials/overlays/calcify-two-stack-gravekelp-snare.png), [calcify-two-stack-garth-aurochs](materials/overlays/calcify-two-stack-garth-aurochs.png), [calcify-two-stack-crescent-seraph](materials/overlays/calcify-two-stack-crescent-seraph.png), [calcify-two-stack-clinker-tusker](materials/overlays/calcify-two-stack-clinker-tusker.png), [calcify-two-stack-kiln-bear](materials/overlays/calcify-two-stack-kiln-bear.png).

- Warning · [chilled-versus-rime-deepwright-arbalester](materials/overlays/chilled-versus-rime-deepwright-arbalester.png), [chilled-versus-rime-reliquary-crab](materials/overlays/chilled-versus-rime-reliquary-crab.png), [chilled-versus-rime-gravekelp-snare](materials/overlays/chilled-versus-rime-gravekelp-snare.png), [chilled-versus-rime-garth-aurochs](materials/overlays/chilled-versus-rime-garth-aurochs.png), [chilled-versus-rime-crescent-seraph](materials/overlays/chilled-versus-rime-crescent-seraph.png), [chilled-versus-rime-clinker-tusker](materials/overlays/chilled-versus-rime-clinker-tusker.png), [chilled-versus-rime-kiln-bear](materials/overlays/chilled-versus-rime-kiln-bear.png).

- Shatter · [frozen-shatter-deepwright-arbalester](materials/overlays/frozen-shatter-deepwright-arbalester.png), [frozen-shatter-gravekelp-snare](materials/overlays/frozen-shatter-gravekelp-snare.png), [frozen-shatter-crescent-seraph](materials/overlays/frozen-shatter-crescent-seraph.png), [frozen-shatter-clinker-tusker](materials/overlays/frozen-shatter-clinker-tusker.png), [frozen-shatter-kiln-bear](materials/overlays/frozen-shatter-kiln-bear.png).

| Current revision | Earlier edition |
| --- | --- |
| [dart-reed-shot-b61](vfx/dart-signatures/dart-reed-shot-b61.png) | [dart-reed-shot](vfx/dart-signatures/dart-reed-shot.png) |
| [frozen-release-vault-eel-b61](materials/overlays/frozen-release-vault-eel-b61.png) | [frozen-release-vault-eel](materials/overlays/frozen-release-vault-eel.png) |
| [dart-second-dew-b61](vfx/dart-signatures/dart-second-dew-b61.png) | [dart-second-dew](vfx/dart-signatures/dart-second-dew.png) |
| [dart-second-cast-b61](vfx/dart-signatures/dart-second-cast-b61.png) | [dart-second-cast](vfx/dart-signatures/dart-second-cast.png) |
| [frozen-shatter-garth-aurochs-b61](materials/overlays/frozen-shatter-garth-aurochs-b61.png) | [frozen-shatter-garth-aurochs](materials/overlays/frozen-shatter-garth-aurochs.png) |
| [dart-hooked-shot-b61](vfx/dart-signatures/dart-hooked-shot-b61.png) | [dart-hooked-shot](vfx/dart-signatures/dart-hooked-shot.png) |
| [dart-fork-spark-b61](vfx/dart-signatures/dart-fork-spark-b61.png) | [dart-fork-spark](vfx/dart-signatures/dart-fork-spark.png) |
| [dart-mending-drop-b61](vfx/dart-signatures/dart-mending-drop-b61.png) | [dart-mending-drop](vfx/dart-signatures/dart-mending-drop.png) |
| [dart-whistled-strike-b61](vfx/dart-signatures/dart-whistled-strike-b61.png) | [dart-whistled-strike](vfx/dart-signatures/dart-whistled-strike.png) |
| [dart-adder-head-b61](vfx/dart-signatures/dart-adder-head-b61.png) | [dart-adder-head](vfx/dart-signatures/dart-adder-head.png) |

## Batch 62 · Four debuffs on five creatures

The material references show how each state affects the same five creature silhouettes.

- Frozen · [frozen-shift-whistler](materials/overlays/frozen-shift-whistler.png), [frozen-pit-drover](materials/overlays/frozen-pit-drover.png), [frozen-brinecoil-ebbsinger](materials/overlays/frozen-brinecoil-ebbsinger.png), [frozen-ossuary-hurler](materials/overlays/frozen-ossuary-hurler.png), [frozen-crag-bear](materials/overlays/frozen-crag-bear.png).

- Rime · [rime-shift-whistler](materials/overlays/rime-shift-whistler.png), [rime-pit-drover](materials/overlays/rime-pit-drover.png), [rime-brinecoil-ebbsinger](materials/overlays/rime-brinecoil-ebbsinger.png), [rime-ossuary-hurler](materials/overlays/rime-ossuary-hurler.png), [rime-crag-bear](materials/overlays/rime-crag-bear.png).

- Calcify · [calcify-shift-whistler](materials/overlays/calcify-shift-whistler.png), [calcify-pit-drover](materials/overlays/calcify-pit-drover.png), [calcify-brinecoil-ebbsinger](materials/overlays/calcify-brinecoil-ebbsinger.png), [calcify-ossuary-hurler](materials/overlays/calcify-ossuary-hurler.png), [calcify-crag-bear](materials/overlays/calcify-crag-bear.png).

- Petrified · [petrified-shift-whistler](materials/overlays/petrified-shift-whistler.png), [petrified-pit-drover](materials/overlays/petrified-pit-drover.png), [petrified-brinecoil-ebbsinger](materials/overlays/petrified-brinecoil-ebbsinger.png), [petrified-ossuary-hurler](materials/overlays/petrified-ossuary-hurler.png), [petrified-crag-bear](materials/overlays/petrified-crag-bear.png).

| Current revision | Earlier edition |
| --- | --- |
| [dart-second-cast-b62](vfx/dart-signatures/dart-second-cast-b62.png) | [dart-second-cast-b61](vfx/dart-signatures/dart-second-cast-b61.png) |
| [chilled-versus-rime-reliquary-crab-b62](materials/overlays/chilled-versus-rime-reliquary-crab-b62.png) | [chilled-versus-rime-reliquary-crab](materials/overlays/chilled-versus-rime-reliquary-crab.png) |
| [calcify-two-stack-gravekelp-snare-b62](materials/overlays/calcify-two-stack-gravekelp-snare-b62.png) | [calcify-two-stack-gravekelp-snare](materials/overlays/calcify-two-stack-gravekelp-snare.png) |
| [frozen-shatter-deepwright-arbalester-b62](materials/overlays/frozen-shatter-deepwright-arbalester-b62.png) | [frozen-shatter-deepwright-arbalester](materials/overlays/frozen-shatter-deepwright-arbalester.png) |
| [snap-reckoning-word-b62](vfx/snap-signatures/snap-reckoning-word-b62.png) | [snap-reckoning-word](vfx/snap-signatures/snap-reckoning-word.png) |
| [chilled-versus-rime-crescent-seraph-b62](materials/overlays/chilled-versus-rime-crescent-seraph-b62.png) | [chilled-versus-rime-crescent-seraph](materials/overlays/chilled-versus-rime-crescent-seraph.png) |
| [calcify-two-stack-reliquary-crab-b62](materials/overlays/calcify-two-stack-reliquary-crab-b62.png) | [calcify-two-stack-reliquary-crab](materials/overlays/calcify-two-stack-reliquary-crab.png) |
| [calcify-two-stack-deepwright-arbalester-b62](materials/overlays/calcify-two-stack-deepwright-arbalester-b62.png) | [calcify-two-stack-deepwright-arbalester](materials/overlays/calcify-two-stack-deepwright-arbalester.png) |
| [frozen-shatter-gravekelp-snare-b62](materials/overlays/frozen-shatter-gravekelp-snare-b62.png) | [frozen-shatter-gravekelp-snare](materials/overlays/frozen-shatter-gravekelp-snare.png) |
| [chilled-versus-rime-garth-aurochs-b62](materials/overlays/chilled-versus-rime-garth-aurochs-b62.png) | [chilled-versus-rime-garth-aurochs](materials/overlays/chilled-versus-rime-garth-aurochs.png) |

## Batch 63 · Four debuff releases on five creatures

The pairs show how each debuff ends on the five creatures, with links to the active states in the manifest.

- Frozen · [frozen-release-shift-whistler](materials/overlays/frozen-release-shift-whistler.png), [frozen-release-pit-drover](materials/overlays/frozen-release-pit-drover.png), [frozen-release-brinecoil-ebbsinger](materials/overlays/frozen-release-brinecoil-ebbsinger.png), [frozen-release-ossuary-hurler](materials/overlays/frozen-release-ossuary-hurler.png), [frozen-release-crag-bear](materials/overlays/frozen-release-crag-bear.png).

- Rime · [rime-release-shift-whistler](materials/overlays/rime-release-shift-whistler.png), [rime-release-pit-drover](materials/overlays/rime-release-pit-drover.png), [rime-release-brinecoil-ebbsinger](materials/overlays/rime-release-brinecoil-ebbsinger.png), [rime-release-ossuary-hurler](materials/overlays/rime-release-ossuary-hurler.png), [rime-release-crag-bear](materials/overlays/rime-release-crag-bear.png).

- Calcify · [calcify-release-shift-whistler](materials/overlays/calcify-release-shift-whistler.png), [calcify-release-pit-drover](materials/overlays/calcify-release-pit-drover.png), [calcify-release-brinecoil-ebbsinger](materials/overlays/calcify-release-brinecoil-ebbsinger.png), [calcify-release-ossuary-hurler](materials/overlays/calcify-release-ossuary-hurler.png), [calcify-release-crag-bear](materials/overlays/calcify-release-crag-bear.png).

- Petrified · [petrified-release-shift-whistler](materials/overlays/petrified-release-shift-whistler.png), [petrified-release-pit-drover](materials/overlays/petrified-release-pit-drover.png), [petrified-release-brinecoil-ebbsinger](materials/overlays/petrified-release-brinecoil-ebbsinger.png), [petrified-release-ossuary-hurler](materials/overlays/petrified-release-ossuary-hurler.png), [petrified-release-crag-bear](materials/overlays/petrified-release-crag-bear.png).

| Current revision | Earlier edition |
| --- | --- |
| [frozen-ossuary-hurler-b63](materials/overlays/frozen-ossuary-hurler-b63.png) | [frozen-ossuary-hurler](materials/overlays/frozen-ossuary-hurler.png) |
| [calcify-shift-whistler-b63](materials/overlays/calcify-shift-whistler-b63.png) | [calcify-shift-whistler](materials/overlays/calcify-shift-whistler.png) |
| [petrified-brinecoil-ebbsinger-b63](materials/overlays/petrified-brinecoil-ebbsinger-b63.png) | [petrified-brinecoil-ebbsinger](materials/overlays/petrified-brinecoil-ebbsinger.png) |
| [chilled-versus-rime-reliquary-crab-b63](materials/overlays/chilled-versus-rime-reliquary-crab-b63.png) | [chilled-versus-rime-reliquary-crab-b62](materials/overlays/chilled-versus-rime-reliquary-crab-b62.png) |
| [snap-reckoning-word-b63](vfx/snap-signatures/snap-reckoning-word-b63.png) | [snap-reckoning-word-b62](vfx/snap-signatures/snap-reckoning-word-b62.png) |
| [frozen-shift-whistler-b63](materials/overlays/frozen-shift-whistler-b63.png) | [frozen-shift-whistler](materials/overlays/frozen-shift-whistler.png) |
| [rime-ossuary-hurler-b63](materials/overlays/rime-ossuary-hurler-b63.png) | [rime-ossuary-hurler](materials/overlays/rime-ossuary-hurler.png) |
| [calcify-pit-drover-b63](materials/overlays/calcify-pit-drover-b63.png) | [calcify-pit-drover](materials/overlays/calcify-pit-drover.png) |
| [petrified-crag-bear-b63](materials/overlays/petrified-crag-bear-b63.png) | [petrified-crag-bear](materials/overlays/petrified-crag-bear.png) |
| [frozen-brinecoil-ebbsinger-b63](materials/overlays/frozen-brinecoil-ebbsinger-b63.png) | [frozen-brinecoil-ebbsinger](materials/overlays/frozen-brinecoil-ebbsinger.png) |

## Batch 64 · Debuffs on five Foundry, Reliquary and Moonwake creatures

The material references show how each state affects the same five creature silhouettes.

- Frozen · [frozen-deepwright-sealwright](materials/overlays/frozen-deepwright-sealwright.png), [frozen-deepwright-oathward](materials/overlays/frozen-deepwright-oathward.png), [frozen-coal-tick](materials/overlays/frozen-coal-tick.png), [frozen-interred-watchman](materials/overlays/frozen-interred-watchman.png), [frozen-sallow-prior](materials/overlays/frozen-sallow-prior.png).

- Rime · [rime-deepwright-sealwright](materials/overlays/rime-deepwright-sealwright.png), [rime-deepwright-oathward](materials/overlays/rime-deepwright-oathward.png), [rime-coal-tick](materials/overlays/rime-coal-tick.png), [rime-interred-watchman](materials/overlays/rime-interred-watchman.png), [rime-sallow-prior](materials/overlays/rime-sallow-prior.png).

- Calcify · [calcify-deepwright-sealwright](materials/overlays/calcify-deepwright-sealwright.png), [calcify-deepwright-oathward](materials/overlays/calcify-deepwright-oathward.png), [calcify-coal-tick](materials/overlays/calcify-coal-tick.png), [calcify-interred-watchman](materials/overlays/calcify-interred-watchman.png), [calcify-sallow-prior](materials/overlays/calcify-sallow-prior.png).

- Petrified · [petrified-deepwright-sealwright](materials/overlays/petrified-deepwright-sealwright.png), [petrified-deepwright-oathward](materials/overlays/petrified-deepwright-oathward.png), [petrified-coal-tick](materials/overlays/petrified-coal-tick.png), [petrified-interred-watchman](materials/overlays/petrified-interred-watchman.png), [petrified-sallow-prior](materials/overlays/petrified-sallow-prior.png).

| Current revision | Earlier edition |
| --- | --- |
| [petrified-release-crag-bear-b64](materials/overlays/petrified-release-crag-bear-b64.png) | [petrified-release-crag-bear](materials/overlays/petrified-release-crag-bear.png) |
| [frozen-release-ossuary-hurler-b64](materials/overlays/frozen-release-ossuary-hurler-b64.png) | [frozen-release-ossuary-hurler](materials/overlays/frozen-release-ossuary-hurler.png) |
| [calcify-release-pit-drover-b64](materials/overlays/calcify-release-pit-drover-b64.png) | [calcify-release-pit-drover](materials/overlays/calcify-release-pit-drover.png) |
| [petrified-release-brinecoil-ebbsinger-b64](materials/overlays/petrified-release-brinecoil-ebbsinger-b64.png) | [petrified-release-brinecoil-ebbsinger](materials/overlays/petrified-release-brinecoil-ebbsinger.png) |
| [calcify-shift-whistler-b64](materials/overlays/calcify-shift-whistler-b64.png) | [calcify-shift-whistler-b63](materials/overlays/calcify-shift-whistler-b63.png) |
| [petrified-release-ossuary-hurler-b64](materials/overlays/petrified-release-ossuary-hurler-b64.png) | [petrified-release-ossuary-hurler](materials/overlays/petrified-release-ossuary-hurler.png) |
| [frozen-release-pit-drover-b64](materials/overlays/frozen-release-pit-drover-b64.png) | [frozen-release-pit-drover](materials/overlays/frozen-release-pit-drover.png) |
| [petrified-release-shift-whistler-b64](materials/overlays/petrified-release-shift-whistler-b64.png) | [petrified-release-shift-whistler](materials/overlays/petrified-release-shift-whistler.png) |
| [rime-release-pit-drover-b64](materials/overlays/rime-release-pit-drover-b64.png) | [rime-release-pit-drover](materials/overlays/rime-release-pit-drover.png) |
| [calcify-release-shift-whistler-b64](materials/overlays/calcify-release-shift-whistler-b64.png) | [calcify-release-shift-whistler](materials/overlays/calcify-release-shift-whistler.png) |

## Batch 65 · Four debuff releases on five creatures

The pairs show how each debuff ends on the five creatures, with links to the active states in the manifest.

- Frozen · [frozen-release-deepwright-sealwright](materials/overlays/frozen-release-deepwright-sealwright.png), [frozen-release-deepwright-oathward](materials/overlays/frozen-release-deepwright-oathward.png), [frozen-release-coal-tick](materials/overlays/frozen-release-coal-tick.png), [frozen-release-interred-watchman](materials/overlays/frozen-release-interred-watchman.png), [frozen-release-sallow-prior](materials/overlays/frozen-release-sallow-prior.png).

- Rime · [rime-release-deepwright-sealwright](materials/overlays/rime-release-deepwright-sealwright.png), [rime-release-deepwright-oathward](materials/overlays/rime-release-deepwright-oathward.png), [rime-release-coal-tick](materials/overlays/rime-release-coal-tick.png), [rime-release-interred-watchman](materials/overlays/rime-release-interred-watchman.png), [rime-release-sallow-prior](materials/overlays/rime-release-sallow-prior.png).

- Calcify · [calcify-release-deepwright-sealwright](materials/overlays/calcify-release-deepwright-sealwright.png), [calcify-release-deepwright-oathward](materials/overlays/calcify-release-deepwright-oathward.png), [calcify-release-coal-tick](materials/overlays/calcify-release-coal-tick.png), [calcify-release-interred-watchman](materials/overlays/calcify-release-interred-watchman.png), [calcify-release-sallow-prior](materials/overlays/calcify-release-sallow-prior.png).

- Petrified · [petrified-release-deepwright-sealwright](materials/overlays/petrified-release-deepwright-sealwright.png), [petrified-release-deepwright-oathward](materials/overlays/petrified-release-deepwright-oathward.png), [petrified-release-coal-tick](materials/overlays/petrified-release-coal-tick.png), [petrified-release-interred-watchman](materials/overlays/petrified-release-interred-watchman.png), [petrified-release-sallow-prior](materials/overlays/petrified-release-sallow-prior.png).

| Current revision | Earlier edition |
| --- | --- |
| [petrified-coal-tick-b65](materials/overlays/petrified-coal-tick-b65.png) | [petrified-coal-tick](materials/overlays/petrified-coal-tick.png) |
| [calcify-sallow-prior-b65](materials/overlays/calcify-sallow-prior-b65.png) | [calcify-sallow-prior](materials/overlays/calcify-sallow-prior.png) |
| [frozen-deepwright-oathward-b65](materials/overlays/frozen-deepwright-oathward-b65.png) | [frozen-deepwright-oathward](materials/overlays/frozen-deepwright-oathward.png) |
| [rime-interred-watchman-b65](materials/overlays/rime-interred-watchman-b65.png) | [rime-interred-watchman](materials/overlays/rime-interred-watchman.png) |
| [frozen-release-ossuary-hurler-b65](materials/overlays/frozen-release-ossuary-hurler-b65.png) | [frozen-release-ossuary-hurler-b64](materials/overlays/frozen-release-ossuary-hurler-b64.png) |
| [calcify-deepwright-sealwright-b65](materials/overlays/calcify-deepwright-sealwright-b65.png) | [calcify-deepwright-sealwright](materials/overlays/calcify-deepwright-sealwright.png) |
| [frozen-coal-tick-b65](materials/overlays/frozen-coal-tick-b65.png) | [frozen-coal-tick](materials/overlays/frozen-coal-tick.png) |
| [petrified-interred-watchman-b65](materials/overlays/petrified-interred-watchman-b65.png) | [petrified-interred-watchman](materials/overlays/petrified-interred-watchman.png) |
| [rime-coal-tick-b65](materials/overlays/rime-coal-tick-b65.png) | [rime-coal-tick](materials/overlays/rime-coal-tick.png) |
| [petrified-deepwright-sealwright-b65](materials/overlays/petrified-deepwright-sealwright-b65.png) | [petrified-deepwright-sealwright](materials/overlays/petrified-deepwright-sealwright.png) |

## Batch 66 · Debuffs on five Reliquary and Moonwake creatures

The material references show how each state affects the same five creature silhouettes.

- Frozen · [frozen-cistern-mugger](materials/overlays/frozen-cistern-mugger.png), [frozen-pallweaver](materials/overlays/frozen-pallweaver.png), [frozen-sallow-leech-keeper](materials/overlays/frozen-sallow-leech-keeper.png), [frozen-scriptorium-lector](materials/overlays/frozen-scriptorium-lector.png), [frozen-cloister-pard](materials/overlays/frozen-cloister-pard.png).

- Rime · [rime-cistern-mugger](materials/overlays/rime-cistern-mugger.png), [rime-pallweaver](materials/overlays/rime-pallweaver.png), [rime-sallow-leech-keeper](materials/overlays/rime-sallow-leech-keeper.png), [rime-scriptorium-lector](materials/overlays/rime-scriptorium-lector.png), [rime-cloister-pard](materials/overlays/rime-cloister-pard.png).

- Calcify · [calcify-cistern-mugger](materials/overlays/calcify-cistern-mugger.png), [calcify-pallweaver](materials/overlays/calcify-pallweaver.png), [calcify-sallow-leech-keeper](materials/overlays/calcify-sallow-leech-keeper.png), [calcify-scriptorium-lector](materials/overlays/calcify-scriptorium-lector.png), [calcify-cloister-pard](materials/overlays/calcify-cloister-pard.png).

- Petrified · [petrified-cistern-mugger](materials/overlays/petrified-cistern-mugger.png), [petrified-pallweaver](materials/overlays/petrified-pallweaver.png), [petrified-sallow-leech-keeper](materials/overlays/petrified-sallow-leech-keeper.png), [petrified-scriptorium-lector](materials/overlays/petrified-scriptorium-lector.png), [petrified-cloister-pard](materials/overlays/petrified-cloister-pard.png).

| Current revision | Earlier edition |
| --- | --- |
| [petrified-release-interred-watchman-b66](materials/overlays/petrified-release-interred-watchman-b66.png) | [petrified-release-interred-watchman](materials/overlays/petrified-release-interred-watchman.png) |
| [frozen-release-coal-tick-b66](materials/overlays/frozen-release-coal-tick-b66.png) | [frozen-release-coal-tick](materials/overlays/frozen-release-coal-tick.png) |
| [frozen-release-sallow-prior-b66](materials/overlays/frozen-release-sallow-prior-b66.png) | [frozen-release-sallow-prior](materials/overlays/frozen-release-sallow-prior.png) |
| [calcify-release-deepwright-oathward-b66](materials/overlays/calcify-release-deepwright-oathward-b66.png) | [calcify-release-deepwright-oathward](materials/overlays/calcify-release-deepwright-oathward.png) |
| [rime-release-coal-tick-b66](materials/overlays/rime-release-coal-tick-b66.png) | [rime-release-coal-tick](materials/overlays/rime-release-coal-tick.png) |
| [petrified-release-deepwright-sealwright-b66](materials/overlays/petrified-release-deepwright-sealwright-b66.png) | [petrified-release-deepwright-sealwright](materials/overlays/petrified-release-deepwright-sealwright.png) |
| [rime-release-sallow-prior-b66](materials/overlays/rime-release-sallow-prior-b66.png) | [rime-release-sallow-prior](materials/overlays/rime-release-sallow-prior.png) |
| [frozen-release-deepwright-sealwright-b66](materials/overlays/frozen-release-deepwright-sealwright-b66.png) | [frozen-release-deepwright-sealwright](materials/overlays/frozen-release-deepwright-sealwright.png) |
| [petrified-release-sallow-prior-b66](materials/overlays/petrified-release-sallow-prior-b66.png) | [petrified-release-sallow-prior](materials/overlays/petrified-release-sallow-prior.png) |
| [calcify-release-interred-watchman-b66](materials/overlays/calcify-release-interred-watchman-b66.png) | [calcify-release-interred-watchman](materials/overlays/calcify-release-interred-watchman.png) |

## Batch 67 · Four debuff releases on five creatures

The pairs show how each debuff ends on the five creatures, with links to the active states in the manifest.

- Frozen · [frozen-release-cistern-mugger](materials/overlays/frozen-release-cistern-mugger.png), [frozen-release-pallweaver](materials/overlays/frozen-release-pallweaver.png), [frozen-release-sallow-leech-keeper](materials/overlays/frozen-release-sallow-leech-keeper.png), [frozen-release-scriptorium-lector](materials/overlays/frozen-release-scriptorium-lector.png), [frozen-release-cloister-pard](materials/overlays/frozen-release-cloister-pard.png).

- Rime · [rime-release-cistern-mugger](materials/overlays/rime-release-cistern-mugger.png), [rime-release-pallweaver](materials/overlays/rime-release-pallweaver.png), [rime-release-sallow-leech-keeper](materials/overlays/rime-release-sallow-leech-keeper.png), [rime-release-scriptorium-lector](materials/overlays/rime-release-scriptorium-lector.png), [rime-release-cloister-pard](materials/overlays/rime-release-cloister-pard.png).

- Calcify · [calcify-release-cistern-mugger](materials/overlays/calcify-release-cistern-mugger.png), [calcify-release-pallweaver](materials/overlays/calcify-release-pallweaver.png), [calcify-release-sallow-leech-keeper](materials/overlays/calcify-release-sallow-leech-keeper.png), [calcify-release-scriptorium-lector](materials/overlays/calcify-release-scriptorium-lector.png), [calcify-release-cloister-pard](materials/overlays/calcify-release-cloister-pard.png).

- Petrified · [petrified-release-cistern-mugger](materials/overlays/petrified-release-cistern-mugger.png), [petrified-release-pallweaver](materials/overlays/petrified-release-pallweaver.png), [petrified-release-sallow-leech-keeper](materials/overlays/petrified-release-sallow-leech-keeper.png), [petrified-release-scriptorium-lector](materials/overlays/petrified-release-scriptorium-lector.png), [petrified-release-cloister-pard](materials/overlays/petrified-release-cloister-pard.png).

| Current revision | Earlier edition |
| --- | --- |
| [petrified-cistern-mugger-b67](materials/overlays/petrified-cistern-mugger-b67.png) | [petrified-cistern-mugger](materials/overlays/petrified-cistern-mugger.png) |
| [frozen-pallweaver-b67](materials/overlays/frozen-pallweaver-b67.png) | [frozen-pallweaver](materials/overlays/frozen-pallweaver.png) |
| [frozen-scriptorium-lector-b67](materials/overlays/frozen-scriptorium-lector-b67.png) | [frozen-scriptorium-lector](materials/overlays/frozen-scriptorium-lector.png) |
| [petrified-release-sallow-prior-b67](materials/overlays/petrified-release-sallow-prior-b67.png) | [petrified-release-sallow-prior-b66](materials/overlays/petrified-release-sallow-prior-b66.png) |
| [calcify-release-interred-watchman-b67](materials/overlays/calcify-release-interred-watchman-b67.png) | [calcify-release-interred-watchman-b66](materials/overlays/calcify-release-interred-watchman-b66.png) |
| [calcify-cistern-mugger-b67](materials/overlays/calcify-cistern-mugger-b67.png) | [calcify-cistern-mugger](materials/overlays/calcify-cistern-mugger.png) |
| [rime-cloister-pard-b67](materials/overlays/rime-cloister-pard-b67.png) | [rime-cloister-pard](materials/overlays/rime-cloister-pard.png) |
| [petrified-pallweaver-b67](materials/overlays/petrified-pallweaver-b67.png) | [petrified-pallweaver](materials/overlays/petrified-pallweaver.png) |
| [calcify-sallow-leech-keeper-b67](materials/overlays/calcify-sallow-leech-keeper-b67.png) | [calcify-sallow-leech-keeper](materials/overlays/calcify-sallow-leech-keeper.png) |
| [frozen-sallow-leech-keeper-b67](materials/overlays/frozen-sallow-leech-keeper-b67.png) | [frozen-sallow-leech-keeper](materials/overlays/frozen-sallow-leech-keeper.png) |

## Batch 68 · Debuffs on five Reliquary and Moonwake creatures

The material references show how each state affects the same five creature silhouettes.

- Frozen · [frozen-vigil-pavisier](materials/overlays/frozen-vigil-pavisier.png), [frozen-watch-horn-sentry](materials/overlays/frozen-watch-horn-sentry.png), [frozen-charnel-precentor](materials/overlays/frozen-charnel-precentor.png), [frozen-shroud-matron](materials/overlays/frozen-shroud-matron.png), [frozen-duskgaunt](materials/overlays/frozen-duskgaunt.png).

- Rime · [rime-vigil-pavisier](materials/overlays/rime-vigil-pavisier.png), [rime-watch-horn-sentry](materials/overlays/rime-watch-horn-sentry.png), [rime-charnel-precentor](materials/overlays/rime-charnel-precentor.png), [rime-shroud-matron](materials/overlays/rime-shroud-matron.png), [rime-duskgaunt](materials/overlays/rime-duskgaunt.png).

- Calcify · [calcify-vigil-pavisier](materials/overlays/calcify-vigil-pavisier.png), [calcify-watch-horn-sentry](materials/overlays/calcify-watch-horn-sentry.png), [calcify-charnel-precentor](materials/overlays/calcify-charnel-precentor.png), [calcify-shroud-matron](materials/overlays/calcify-shroud-matron.png), [calcify-duskgaunt](materials/overlays/calcify-duskgaunt.png).

- Petrified · [petrified-vigil-pavisier](materials/overlays/petrified-vigil-pavisier.png), [petrified-watch-horn-sentry](materials/overlays/petrified-watch-horn-sentry.png), [petrified-charnel-precentor](materials/overlays/petrified-charnel-precentor.png), [petrified-shroud-matron](materials/overlays/petrified-shroud-matron.png), [petrified-duskgaunt](materials/overlays/petrified-duskgaunt.png).

| Current revision | Earlier edition |
| --- | --- |
| [frozen-release-cistern-mugger-b68](materials/overlays/frozen-release-cistern-mugger-b68.png) | [frozen-release-cistern-mugger](materials/overlays/frozen-release-cistern-mugger.png) |
| [petrified-release-pallweaver-b68](materials/overlays/petrified-release-pallweaver-b68.png) | [petrified-release-pallweaver](materials/overlays/petrified-release-pallweaver.png) |
| [petrified-release-sallow-leech-keeper-b68](materials/overlays/petrified-release-sallow-leech-keeper-b68.png) | [petrified-release-sallow-leech-keeper](materials/overlays/petrified-release-sallow-leech-keeper.png) |
| [calcify-release-cistern-mugger-b68](materials/overlays/calcify-release-cistern-mugger-b68.png) | [calcify-release-cistern-mugger](materials/overlays/calcify-release-cistern-mugger.png) |
| [calcify-release-interred-watchman-b68](materials/overlays/calcify-release-interred-watchman-b68.png) | [calcify-release-interred-watchman-b67](materials/overlays/calcify-release-interred-watchman-b67.png) |
| [rime-release-pallweaver-b68](materials/overlays/rime-release-pallweaver-b68.png) | [rime-release-pallweaver](materials/overlays/rime-release-pallweaver.png) |
| [petrified-release-cloister-pard-b68](materials/overlays/petrified-release-cloister-pard-b68.png) | [petrified-release-cloister-pard](materials/overlays/petrified-release-cloister-pard.png) |
| [frozen-release-pallweaver-b68](materials/overlays/frozen-release-pallweaver-b68.png) | [frozen-release-pallweaver](materials/overlays/frozen-release-pallweaver.png) |
| [frozen-release-cloister-pard-b68](materials/overlays/frozen-release-cloister-pard-b68.png) | [frozen-release-cloister-pard](materials/overlays/frozen-release-cloister-pard.png) |
| [petrified-release-scriptorium-lector-b68](materials/overlays/petrified-release-scriptorium-lector-b68.png) | [petrified-release-scriptorium-lector](materials/overlays/petrified-release-scriptorium-lector.png) |
