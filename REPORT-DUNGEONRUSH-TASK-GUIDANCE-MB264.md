# MB-264 — Task guidance and interaction feedback

**Implementation tip for independent review:** `9ed1f91fc69837bf6cd53160a782e24e195da719` on `codex/dungeonrush-task-guidance-astra-t750u-20261208`. Base: `11f3289de1924f90084de998847c5034d304c948`. The launch receipt records `gpt-6.2-astra`, effort `max`; no other session was launched. The report-only commit above the implementation is identified in the handoff's `proof/REVIEW-TIP.txt`.

Players now see the task, where to go, what action will work there, and what changed when they act. In the Steppe camp, the horn and rake have distinct names and distances; the panel tells the player to approach either one, use the current binding, or leave. Accepting replaces the choice with its name and the route ahead. In Emberfall, a player can skip the pledge, follow the slag-valve marker, see the valve close as they stand beside it, and then see the grade, earned thread and newly opened route. These two paths were exercised using actual keyboard input in Chrome.

## What was missing on the launch tip

| Surface | Finding | Change |
| --- | --- | --- |
| Find | The screenshot had a task sentence and a small `G` plus a noun. The waypoint led out of camp during the choice; the screen overlay hid on-screen targets, leaving the two world rings unnamed. | The existing world beacon and HUD share the local player's display target. Pledge posts have separate names; nearby and off-screen targets show distance and shape. Pins move clear of HUD panels and point back to their target. The party's route can still bypass optional jobs. |
| Accept | A usable object could show a bare noun or generic delivery prompt. An intro banner could return after the choice. | The action bar shows the real binding, verb and object at the host's interaction range. Empty-handed deliveries and redundant font presses do not offer an action. Confirmed choices retire the old card; completed lessons and item pickups, set-downs and deliveries have named feedback. |
| Progress | Most room instructions were static and most readings were anonymous counts. The pack beat never updated its meter. The pilgrim's resolve looked like route progress. | The mission panel keeps the current instruction visible. Counts have units; the bar uses real station work, stage charge, eligible kills or actual distance, as appropriate. The pilgrim distinguishes waiting for a hero, blocked by enemies and walking. A wrong bell tells the player to listen for the next call. |
| Resolve | Full and Partial had anonymous banners. Lapse had none. A cleared room could still say to fight enemies during their retreat. | The existing authoritative `beatResolve` supplies a named Full, Partial or Lapsed toast. The panel retains the grade while showing the next room. A beat that has reverted to combat first shows how many required enemies remain. A pledge never grants a room grade or token. |

## Coverage and scope

The shared surfaces consume MB-249's six scripts, including all 24 ordinary objective rooms. Start/rest pledges and lessons remain optional; boss and miniboss panels pair the director's boss goal with the authored mechanic. There is no new quest inventory or menu.

- **Field jobs:** stop the Steppe carts, shore stones, pull stake-lines and build the cairn; sneak past the Tallowgate chain, weigh crates, relight lamps and raise the gate; present the Crags offering, undo knots, escort the pilgrim and compare the two sides of the weighing.
- **Sealed jobs:** cross the slag pours, jam bellows, hunt the foreman and pour slag; replay bell notes, raise the font, deliver the bell and silence the choir; clear Moonwake packs, feed forces into the moving moonlight, free keepers and maintain beacons. The choir points at a live singer rather than a nearer guard. Hidden scale readings and hard-band bell sequences remain concealed.
- **Shared decisions:** MB-249 §§5.2, 5.3 and 5.12 supply the stand/use distinction, the prompt above the action bar, the current objective, meter, markers and announcer. MB-264 adds an explicit Lapse outcome per John's brief. Existing rings, threat cues, clock, Field Tally, rewards, budgets and grade rules remain in place. No scene, VFX, art or balance pass was performed.
- **LAN:** rules revision **11** distinguishes these interaction semantics from baseline revision 9 and MB-261 revision 10. Old inputs can otherwise select a different item at a receptacle. LAN protocol remains **11**; the existing event and snapshot shapes are sufficient. English and Simplified Chinese cover every new string.

## Files changed

| Area | Files |
| --- | --- |
| Encounter state, eligibility, waypoints | `src/run/director.ts`, `src/run/beats/encounter.ts`, `src/run/beats/parts.ts`, `src/run/beats/interact.ts`, `src/run/beats/guidance.ts` |
| Prompt, panel and feedback | `src/ui/beatLabels.ts`, `src/ui/taskGuidance.ts`, `src/ui/hud/frames.ts`, `src/ui/hud/runPanel.ts`, `src/ui/hud/announcer.ts`, `src/ui/hud/hud.ts` |
| Markers and presentation | `src/ui/hud/overlays.ts`, `src/ui/styles.ts`, `src/view/index.ts` |
| Catalogs and recording compatibility | `src/i18n/locales/en.ts`, `src/i18n/locales/zh-CN.ts`, `src/net/contentHash.ts` |
| Verification | `tests/run/task-guidance.test.ts`, `tests/lan/server.test.ts`, `scripts/check-task-guidance.mjs` |

## Verification

All commands ran in this worktree, except the explicitly identified scratch integration below. The handoff proof directory contains logs, eleven screenshots, browser measurements, and the Pages build receipt.

| Command / scope | Result |
| --- | --- |
| `npm run typecheck` | Passed. |
| `npm run i18n:report` | 1,203/1,203 UI entries in each language, zero catalog issues. The existing zh-CN preview's 505 pending content entries are unrelated to task UI. |
| `node --import tsx --test tests/run/task-guidance.test.ts .cache/mb261-contract/pledge.test.ts tests/i18n/zh-CN.test.ts tests/i18n/messages.test.ts tests/tally/baseline.test.ts tests/lan/replica.test.ts` | 44/44 passed, including all 11 MB-264 loop regressions, five earlier MB-261 contract tests exported unchanged from `9eefa09`, real one- and five-seat replication and the unchanged seed-422 combat/wire fixtures. No fixture was rebaselined. |
| `node --import tsx --test --test-name-pattern='eight real director slots\|tap opens the route\|wrong notes lapse\|undo\|solo winches\|empty room net\|wipe in an arena\|forces gate: a careless party' tests/run/beat-scripts.test.ts tests/run/director.test.ts` | 12/12 passed: six route scripts, matching/failed bell calls, stand jobs, force gating, partial resolution and wipe recovery. |
| `node --import tsx --test --test-name-pattern='task interaction rules\|serialized protocol 11 lobby\|fingerprints distinguish' tests/lan/server.test.ts tests/tally/baseline.test.ts tests/lan/replica.test.ts` | 3/3 passed after the rules revision change, including rejected older joins and recordings. |
| `npm run build:pages` and `npm run verify:pages` | Passed locally; 72 files verified, zero LAN/server code in the Pages bundle. No deployment. |
| `node scripts/check-task-guidance.mjs <proof-directory>` | **11/11 browser samples.** Real Steppe find / approach / press G / named confirmation / next route in zh-CN and EN; 1280×720 and 390×844. Real Emberfall standing progress and Full resolution in zh-CN. Checks include viewport bounds, both pledge labels, panel occlusion, no stale choice card, browser errors and missing translations. The final implementation's Pages runtime matched the tested gzip byte for byte (SHA-256 `d16be7cec8055b8d2a5084e2e7ca358fb2d96fa5997d0ab974a2920115d95fe5`). |

No full numeric, balance, or extended playtest suite was used as a gate.

## MB-261 coordination and remaining acceptance

**The physical approach is a separate dependency.** MB-261's final candidate examined here is `22b66260a1fb41d8992624ce0b10184604921784`, not the earlier `9eefa09`. Neither sibling commit is an ancestor of MB-264. MB-264 uses the same pledge label and `playerObjectivePos` interfaces. It shows whichever positions the host actually exposes; it does not relocate pledge stations. The official main reference observed during this work had advanced independently of the launch base.

Running MB-261's final six tests unchanged on standalone MB-264 gave **4 pass / 2 fail**. At its reported field seed, the direct approach to the **Firebreak Rake** and the **Crags Ink shrine** can hit the solid prop before reaching the prompt. Do not sign off those two approaches on MB-264 alone. The keyboard horn proof and other common objective paths above do work on the standalone implementation.

For the integrator, `proof/mb261-merge-preview.txt` lists the textual conflicts. `proof/REVIEW-ONLY-MB261-ON-MB264.patch` records an isolated joint rehearsal **against the exact MB-264 implementation tip**. It retains MB-261's entry-side reach correction, ungraded finished pledge and unchanged six regression tests; it retains MB-264's marker, meter, announcer and receipt behavior. The proposed combined revision 12 distinguishes both standalone recording formats; recheck the revision at real integration time. In a source export under this worktree's ignored `.cache`, all **17/17** joint guidance/pledge tests and **1/1** joined rules test passed. This is integration evidence only: the patch was not applied to either branch. It is not an independent review or approval to land.

John's visual and play acceptance remains open. Chrome checks cover the named player paths and two viewport sizes; no physical controller, native zh-CN editorial sign-off, or all-room human walkthrough is claimed. Seeded optional pocket rewards and bespoke boss mechanics retain their existing behavior; they have not been given separate quest stages.

**Publication:** local implementation and report only. No fast-forward, push, PR, merge to a branch, or deployment. The primary checkout, MB-261 and all other protected worktrees, sessions and tmux sockets were left alone. No external contact. Neither `node_modules` nor `_handoff/` is committed. Independent review and John's acceptance are required before landing.
