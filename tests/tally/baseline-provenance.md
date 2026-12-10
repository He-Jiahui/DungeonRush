# Seed 422: gear-v2 and MB-242 integration baseline

`gear-v2-aem-goldens.json` preserves the Darwin capture from merge commit `3ec91613038b04b734c394abce53ea6d1b62bf5c`, made before the seed-242 opener fix. The producer, serialization, canonicalization and tally observer did not change to establish this baseline. The separate seed-242 formation change produces the same seed-422 capture byte for byte. Keep the original expectations with their corresponding rules:

| Source revision | Combat fixture | Wire fixture |
| --- | --- | --- |
| `8a8940d` | `goldens-aem.json` | `wire-v10-aem.json` |
| `df49b20` | `gear-v2-goldens.json` | `wire` in the same file, protocol 11 |
| `3ec9161` | `gear-v2-aem-goldens.json` | `wire` in the same file, protocol 11 |

Both extracted parent trees reproduced their original Solo and party results, meters, event counts and hashes, and their wire fixtures. In each tree, the same session harness and seed drove a second comparison of the actors **before** the first combat step. The integrated run starts with all party members' stats exactly as in `df49b20` (player power 90 and HP 1,085 versus 100 and 1,050 on `8a8940d`). Every equipped move on every member of the opening pack matches `8a8940d`. Its two Hounds have Bite alone and its Acolyte has Stoke and Flick. The gear-only parent equips Pounce on both Hounds and Bolt on the Acolyte.

These differences appear in actual events: the integrated Solo player's opening Toss hits for 63 as on the gear parent (60 on the mechanics parent). The Hounds bite instead of pouncing, as on the mechanics parent. In party, the opening tank chain hits for 32 as on the gear parent (30 on the mechanics parent). The integrated simulator therefore has a different combat transcript from both parents. Across the entire run the result, damage meters, ordered event hash and event count match with the tally observer attached and detached, in both modes. The integrated capture contains 7,641 Solo events and 19,958 party events.

For the lobby check, each serialized snapshot was parsed and applied to a `NetSession`. At each of 362 deliveries the replica matched the live host on every replicated entity field (12,614 entity comparisons), run state, projectiles and zones. The completion result also matched the host. All three runs sent one start, 362 snapshots and one completion. The integrated protocol-11 hash is `4e368a1715c70c776d1765f52a31a9413a86fc5eaf1bc3f6e4c24d47b914fef7`; the replay reproduced the merge capture with the same protocol and different combat state from the gear-only parent. This documents the tested route and platform. It does not define a numeric balance target.

## December 10 compatibility check

Replaying the tree at `3ec9161` on Windows reproduced both full combat records and the archived protocol-11 wire record exactly. A second capture used the checkout based on `5c0a50f`, including the in-progress protocol-12 snapshot receipts. Both captures used seed 422, Depth 1 Emberfall, the starter DPS and the same baseline driver.

| Capture | Solo events | Solo clear | Party events | Party clear |
|---|---:|---:|---:|---:|
| Archived rules at `3ec9161` | 7,641 | 407.07 s | 19,958 | 305.22 s |
| December 10 checkout | 7,578 | 412.28 s | 20,379 | 303.72 s |

Within each revision, attaching or detaching the tally observer produced identical results, meters, event counts and ordered event hashes in both modes. In the newer simulation the first subscribed event was `gatherTell` in both modes. The old trace began with `abilityStart`. The first Solo Toss still dealt 63 damage at the same position, and the newer damage event also recorded contact coordinates, incoming yaw, primary target, cast ID and simulation tick/time. The archived hashes distinguish both these new fields and the changed sequence of combat events.

Three controlled runs used identical December 10 combat code with the protocol constant set to 11, protocol 12 without receipts, and protocol 12 with prompt `seenSnapshot` acknowledgements. All three produced one start, 362 snapshots, one completion and the same outgoing envelope hash `5ba703a93c1806c37d7b01359bdeafa3fb2b5778f319d4cb87ebf522b10a3dc9`. In each run the mirror matched the host tick and phase at every delivery, and all 12,024 per-entity checks of position, health and life state passed. The hash covers `runStart`, `snap` and `complete`. The handshake protocol number is recorded separately. Delayed, skipped and invalid receipt behavior has a separate test in `tests/lan/server.test.ts` named `a loading browser has a bounded snapshot queue and resumes from current full state`.

## Grey Wolf integration

The current fixture, `greywolf-goldens.json`, records the same seed and input at `17c64b5`. `8419aa4` is the pre-migration reference. Replaying its checked-in combat code with and without the observer produced 7,578 solo events in 412.2833 s and 20,379 party events in 303.7167 s. Both runs finished in time with zero party deaths.

At `17c64b5`, the solo route finished in 407.3333 s with 7,536 events. The first 70 damage and healing records matched on tick, caster, target, ability and amount. The first different death was at tick 5910 (enemy 39 instead of 40). Switching only the fallback destination for AI evasion of a ring to the former “away from caster” destination reproduced the former solo event count and duration. Reverting only skill resolution, movement queries, effect evaluation or the new relic interaction had no effect. The current AI can move toward the ring's safe centre. The party run retained its 20,379 events and clear time.

The current observer-on and observer-off captures agreed on the complete ordered event hash, end state and meters. The current protocol-12 fixture contains one start, 362 frames and one completion. An independent mirror matched the host's positions, vitality and life states across all 12,024 entity comparisons. Replaying the same rules with protocol 11, protocol 12 without receipts, and protocol 12 with 361 receipts reproduced the same frame hash `1822c9a439fbd8d7d7f2c91f6e129501e20f81cff768e19c1e6a18e272660930`.
