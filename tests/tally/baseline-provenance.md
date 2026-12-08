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
