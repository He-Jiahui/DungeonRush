# DESIGN-DUNGEONRUSH-AI-ENEMY-MECHANICS — companions that play their seat, packs that ask questions, tells you can read, and a Field Folio

| | |
| --- | --- |
| Package | MB-249, thread t642u, DungeonRush requirement 11 |
| Kind | Design only. No product code is changed by this document. |
| Branch | `claude/dungeonrush-ai-enemy-mechanics-t642u-20261207` |
| Written against | official local main `021a70656854e801337bfdc56ec70290f851de8f` |
| Date | 2026-12-07 |
| Implementer | Astra, as a follow-up package (section 9) |
| Decisions | AEM-D1 to AEM-D34 (section 10); open questions Q1 to Q10 (section 11) |
| Pattern library | **122 rows**, MP-001 to MP-122 (section 5) |

How the required contents map to sections: **A** companion behaviour trees is section 4; **B** the mechanic pattern
library is section 5; **C** pack recipes is section 6; **D** telegraphs is section 7; **E** health-bar icons and the
codex is section 8; **F** implement packaging is section 9; **G** decisions and open questions are sections 10 and 11.

## 0. Summary

John asked for five things. This is what the design gives for each.

1. **Companions that look competent and still leave the player a job.** A shared, host-side **Party Slate** gives the
   three seat trees one picture of the fight: pressure, the next few seconds of incoming hits, and who owns which
   duty. The Tank tree leads the route when no human is the tank, pulls, merges a second pack only when eleven gates
   all pass, turns cleaves away from the party and plans its defensives against forecast hits. The Damage tree
   interrupts and controls by an ownership matrix, kills in a sensible order, stacks and spreads on marks, and
   dodges with a deliberate slip rate. The Healer tree shields and reduces damage before a forecast hit, not after
   it. Player agency is protected by three rules: **your target, your kick** (the human always gets first go at a
   cast, companions cover only in its last 0.45 s), **the near slot is yours** (in soaks, stations and tasks
   companions take the far positions), and **the first clutch is yours** (companions hold their group cooldowns for
   the second big hit unless the first would kill).
2. **Mistakes that fall as Seal Depth rises, with hard limits.** One formula, linear from Depth 1 to Depth 15, gives
   every slip its rate (section 4.5). A companion never slips on a Knell telegraph, on a hit that would kill it, or
   on a duty whose failure hits the whole party. Tests prove that guarantee with zero tolerance.
3. **Richer packs.** A library of **122 original mechanic patterns** in 24 families, each with a stable id, an
   answer, a telegraph class, a severity, a sign token and composition tags. Fourteen **pack recipes** combine them
   under an **ask budget**, an **interrupt budget** and a conflict table, selected by Seal Depth band and by where
   the pack stands in the dungeon. "Big elites" are a spawn-time **Great** rank with ten authored kits; they need
   no new tier. Bosses gain patterns only from Depth 3 as **depth verses**, so Depth 1 and 2 play as they do today.
4. **Telegraphs.** Sixteen telegraph classes and four severities (**Brush, Strike, Breaker, Knell**) with tested
   lead-time floors. Depth never shortens a warning. Companions may not react to anything a human cannot see.
5. **Signs and a codex.** Thirty flat **sign** tokens sit beside hostile health bars, at most three on a nameplate,
   ordered by what is happening now, then by severity, then by the viewer's seat. The **Field Folio** is opened
   from a new hub tab and from Settings (and so from the pause menu). It is organised three ways (**Places, Signs,
   Answers**), fills in by discovery, and uses tabs and segments only.

Nothing here needs a new network protocol. The companion logic runs on the host. Signs, telegraph classes and
Folio entries are derived on each client from content definitions that the content hash already covers.

## 1. Grounding: what was verified at `021a706` before writing

Every statement below was read in the tree at the starting tip. File and line references are to that tip.

| # | Fact | Where |
| --- | --- | --- |
| G1 | Companions only **follow**. `chooseAnchor` picks the nearest human and companions hold `FORMATION` around them. Only the autoplay brain leads (`lead()`: objective, then nearest hostile, then an unvisited room). | `src/ai/party.ts:164`, `:1196` |
| G2 | The party tree is one reactive selector: busy, evade, road goal, regroup, combat (healer or fighter), travel. Each brain has its own blackboard; members coordinate only through claims written on hostiles (`interruptClaimBy`, 0.6 s). | `src/ai/party.ts` |
| G3 | **Any** companion interrupts **any** interruptible cast as soon as it is 0.2 s old. Nothing is held for the player. | `tryInterrupt`, `src/ai/party.ts:369` |
| G4 | There is no mistake model. Companions see a hostile telegraph 0.12 s after it starts (`REACTION`) and walk to the nearest safe spot. | `src/ai/danger.ts` |
| G5 | The AI kit is derived from effect structure. It has **no slot for control** (stun, root, silence, pull), does not see damage reduction cast on an ally, and does not see interrupts or taunts inside custom effects. `priest.votary` has no interrupt. | `src/ai/kit.ts:48-74`, `:157` |
| G6 | A tank already stands opposite the party centroid, but only against big targets. Melee flank by seat. | `meleeSpot` |
| G7 | Defensives fire on health thresholds (tank 0.7 or 0.5, others 0.35). A tank braces 0.6 s before a hit worth 10% of its health. Nothing is planned ahead. | `tryDefensive`, `tryBrace` |
| G8 | Enemy tiers are `minion, normal, elite, miniboss, boss`. The party's stuns, roots and silences do nothing to minibosses and bosses. | `src/core/types.ts`, `src/sim/world.ts:41` |
| G9 | Packs are rolled from a `SpawnTable` against a forces budget; an elite is paid first; the body cap per pack is `min(7, maxCount)`. Emberfall packs cost 5 to 11 forces, waves 6 to 12. | `src/run/encounters.ts`, `src/run/blueprint.ts` |
| G10 | A fight never holds more than 14 hostile bodies (`BODY_CAP`). One blueprint-authored patrol confined to its room in V1; one enemy-called pack per fight, none in Solo. Calls and summons are 2 s interruptible casts. | `src/sim/gathering.ts` |
| G11 | Existing fairness tests: a hit above 110 needs at least 1.0 s of warning (0.6 s when quickened); above 60 needs 0.6 s; unavoidable party-wide damage is at most 8% per second of 950 health and must be interruptible; bosses never stun or root; slows stay short. | `tests/bosses/fairness.test.ts`, `src/ai/roster.ts:7` |
| G12 | Boss scripts are phases of weighted deck cards with an enrage timer; shared boss statuses are ward, enrage, quicken, spread and stack; hazard patterns are lanes, fans, marks, sweeps, ripples, rain and a shrinking ring. | `src/bosses/brain.ts`, `src/bosses/mechanics.ts` |
| G13 | `PROTOCOL = 9`. Replicated entity keys include `defId`, `tier`, `tags`, `statuses`, `abilities` and `action`, and exclude `custom` and `threat`. Sim events (`abilityStart` with cast time, telegraph and interruptible flag) are on the wire. The content hash covers abilities, statuses, classes, enemies, affixes, blueprints and the player/run tuning blocks under `RULES_REVISION = 5`. | `src/net/protocol.ts`, `replicate.ts`, `contentHash.ts:16` |
| G14 | The hub has seven tabs built as `.dr-tabs` buttons with `role="tab"`. Settings is one builder shared by the hub tab and the pause sub-page. The pause menu has pages `root, settings, howto, ledger`. | `src/ui/screens/hub.ts:37`, `settings.ts`, `pause.ts:11` |
| G15 | Hostile health bars are a billboard layer; status glyphs come from a 4 by 4 canvas atlas with 14 tiles in use. There is no `src/ui/glyphs` on main. | `src/view/billboards.ts` |
| G16 | No bestiary or codex exists in data or UI. The worldview design left a player-facing bestiary to "a separate design" that "would use the same labels". | MB-243 design, Q8 |
| G17 | Seal Depth is capped at 999. Enemy health grows 1.2 times and damage 1.13 times per depth. Run modifiers unlock at Depth 3 and 6. The death limit changes at Depth 5 and 10. The time limit ignores depth. | `src/core/tuning.ts`, `src/run/scaling.ts` |
| G18 | `zh-CN` ships with status `preview`. Every English fallback inside a preview locale needs a recorded reason. Content text is keyed `kind:id.field` over thirteen content kinds. | `src/i18n/pending.ts`, `src/i18n/types.ts:4` |
| G19 | Field Tally credits four signals (damage, heal, interrupt, cleanse) and sends modes by index in `MODES`. | `src/tally/types.ts:1` |
| G20 | The beatability test fights each founding boss at Depth 1 with one autoplay brain and two companion brains and requires a kill with at most three deaths. | `tests/bosses/ai-party.test.ts` |

## 2. Names

All names in this document are original to DungeonRush. External games were read for methods only (section 12).

| Name | Meaning |
| --- | --- |
| **Party Slate** | The host-side picture of the fight that all companion brains share. Never replicated. |
| **Forecast** | The Slate's list of hits expected in the next 3 s, per member. |
| **Pressure** | One number, 0 to about 1.5, for how hard the party is being pushed (section 4.1). |
| **Waymaking** | The Tank tree's route, pull and merge logic. |
| **Merge** | The tank pulling a second idle pack into a running fight. |
| **Turn the Blade** | The tank holding a cleaving enemy so its front arc holds no ally. |
| **Fore-ward** | A shield or damage reduction placed before a forecast hit. |
| **Slip** | A deliberate companion mistake. **Drill** is the 0-to-1 skill value that Seal Depth sets. Internal terms, never shown to players, and unrelated to the "Fight slip" card that follows a boss or arena. |
| **Fatal guard** | The rule that removes every slip from Knell, lethal and party-fail events. |
| **Cover point** | The moment in a hostile cast after which a companion may take a kick that was held for the human. |
| **Mechanic pattern** | One reusable enemy behaviour with an answer. Ids `MP-001` to `MP-122`. |
| **Sign** | A flat icon for a pattern family, shown beside a health bar and in the Folio. Token ids `mech.sign.*`. |
| **Answer** | The verb a player performs against a pattern. Token ids `mech.answer.*`. Sixteen exist. |
| **Tell class** | The shape language of a warning. Sixteen exist. |
| **Brush, Strike, Breaker, Knell** | The four severities, from "ignore it if you must" to "this ends the pull". |
| **Band** | A Seal Depth range: Band 1 is Depth 1-2, Band 2 is 3-5, Band 3 is 6-9, Band 4 is 10 and deeper. |
| **Duty** | A spawn-time overlay that makes one ordinary body the pack's special. Nine exist. |
| **Great** | A spawn-time rank that makes an elite a "big elite". Ten kits exist. |
| **Ask budget** | The cap on how much a pack may demand of the party at once. |
| **Depth verse** | A boss deck card that only enters the deck from a given Band. |
| **Field Folio** | The codex. Its three bindings are **Places**, **Signs** and **Answers**; one creature's page is a **Leaf**. |

## 3. Ground rules inherited from sibling packages

These bind every section that follows. Where a sibling is unsettled the dependent text is marked PROVISIONAL.

| Rule | Source | Effect here |
| --- | --- | --- |
| No new tier. `mob.*` health is exactly 110, 300 or 900; toughness comes from armor, poise and statuses. | MW-D8 | Great is a spawn-time rank on elite definitions (AEM-D14). |
| The 33 founding ids and names never change. | MW-D1 | Duties and Great kits add no text to a creature's name. |
| Control on a party member needs a ground tell of at least 1.0 s or an interruptible cast of at least 1.6 s; it is cleansable and never chains (`st.cc_grace`, 6 s, 8 s in Solo); slows are at most 45%; bosses and boss adds never use it. | MW-D10, G11 | Family S and every row tagged `bind` obey it. One control source per pack. |
| One blueprint-authored patrol confined to its room in V1; one enemy-called pack per fight, at most 14 bodies, no chaining in Solo. | MW-D13, G10 | Merge gates 3 and 8 (section 4.2.3). |
| No boss mechanic changes in version 1; a boss never summons a trash id. | MW-D18 | Bosses change only from Band 2, by depth verses (AEM-D16, Q3). |
| Par times and budgets unchanged; bot clear time within 10%. | MW-D21 | The density dial adds bodies and thins each one; forces, time limits and Band 1 pack totals do not move (AEM-D17, Q2). |
| `plane:'ground'` only on attacks marked low. | MW-D19 | Only rows with the `hop` answer are low. |
| Ordered damage zones; **Bared** is the only vulnerability zone, a fixed 1.2; armor and `taken` form Guard; shields soak before Guard. No enemy applies Bared in version 1. | DF section 3, DF-D17 | "Vulnerability stack" rows use stacking `damageTakenMult` mul status modifiers in Guard, never Bared (AEM-D20). |
| Graphic first; shape carries meaning and colour confirms; open frame means act now, closed frame with a pin means cannot act, cracked frame means opportunity; hostile is sharp-cornered `#FF5A36`, friendly is rounded `#5FD6B4`; icons on a 64 grid, at most three flat tones and one accent, readable at 16 px. | MB-246 sections 3.0, 4.0; G-D9, G-D14 | Sections 7 and 8. PROVISIONAL until the shell at `a1e9a54` reaches main. |
| No native dropdown or `select` anywhere; choices are tabs or segments. | John, t670u | The Folio uses `.dr-tabs` and `.dr-seg` only (section 8.3). |
| Companions use a spec's default loadout; all 36 specs are companion-ready. | MS-D12 | The ownership matrix is written against default loadouts (section 4.4). |
| Field Tally is not redesigned. | MB-245 | Section 9.8 only lists tags a later Tally package could read. |
| Five-seat LAN, protocol 9, host authority. | MB-238 | No protocol bump (AEM-D30). |

## 4. Companion behaviour trees (required contents A)

### 4.1 Structure: one Slate, three seat trees

The existing design stays: a behaviour tree outside, utility selection inside (G2). Three things are added.

**The Party Slate.** One object per world, on the host, rebuilt every 0.1 s (the existing perception interval) by
whichever companion brain ticks first in that frame. It is plain data, it is not replicated, and it draws its
randomness from a stream seeded by `makeRng(hashString('slate') ^ worldSeed)`, so adding it shifts no existing
random draw. It holds:

| Field | Content |
| --- | --- |
| `band`, `drill` | The run's Seal Depth band and the Drill value from it (section 4.5). |
| `pressure` | One number for how hard the party is pushed (below). |
| `phase` | The fight phase: `Lull, Opening, Steady, Spike, Recovery, Burn`. |
| `forecast[]` | Hits expected in the next 3 s: target (a member or the party), time left, expected damage after Guard, severity, pattern id, whether it can be avoided, the answers. |
| `duties[]` | Who owns what: each hostile cast's kick order, soak slots, station bearings, task plates, kite paths, each with a deadline. |
| `wedges[]` | The front and rear arcs of every engaged cleaving body: the places nobody but the tank may stand. |
| `slipLedger` | Every slip rolled, taken or suppressed, with the reason. Used for caps and for tests. |
| `way` | The tank's route state: next pack, gather point, merge candidate, the reason a merge was refused. |

**Pressure.** A weighted sum, recomputed with the Slate and smoothed over 1 s:

```
pressure   = 0.40 × tankLoad + 0.25 × partyHurt + 0.20 × healerDry + 0.15 × bodyLoad

tankLoad   = clamp(damage the tank took in the last 4 s ÷ (0.40 × tank max health), 0, 1.5)     // 10% of health per second = 1.0
partyHurt  = clamp((1 − mean health fraction of living members) ÷ 0.5, 0, 1.5)
healerDry  = clamp(1 − lowest healer resource fraction ÷ 0.6, 0, 1)                              // 0 when no healer seat is filled
bodyLoad   = clamp(engaged load ÷ loadCap, 0, 1.5)
engaged load = Σ body weight: minion 0.5, normal 1, Duty body 2, elite 3, Great elite 6, miniboss or boss 8
loadCap    = 9, 10, 11, 12 for Bands 1 to 4 in a party of five; multiply by 0.6 and round up in a party of three
```

Below 0.35 is **low**, above 0.70 is **high**.

**Fight phase.** `Lull`: nothing engaged. `Opening`: the first 4 s of a pull. `Spike`: the Forecast holds a Breaker
or Knell within 2 s. `Recovery`: mean party health below 60% and no Spike. `Burn`: a boss below 25% health (the
existing `BURN_PHASE`). `Steady`: everything else. Spike wins over Recovery, Recovery over Burn.

**The Forecast** is built from what is already on screen: hostile actions with a telegraph (today's
`collectThreats`), hostile casts that have a pattern but no ground shape (the target is the caster's current target
or a marked member), armed zones, marks that burst on expiry, and Omen timers once a human can see them. Damage is
estimated by one new pure function, `estimateHit(attacker, ability, target)`, which runs the unified damage zones
(MB-248) without a critical roll. It must not copy the formula: it calls the same code with the roll disabled.

**The shared root.** Every seat runs the same reactive selector; only two branches differ by seat.

```
SeatRoot (reactive selector, first match wins, re-evaluated every tick)
├─ Committed      yield a commitment on a Knell, lethal or party-fail forecast                                   (unchanged)
├─ FatalGuard     a Knell or lethal forecast on me: walk, dodge, immunity. No slip ever.  (new)
├─ HeldDuty       I own a Slate duty with a deadline: soak slot, station, plate, kite     (new)
├─ Sidestep       non-fatal danger: walk or dodge out. The slip model applies here.       (was: evade)
├─ RoadGoal       road-scene errand                                                       (unchanged)
├─ Regroup        too far from the anchor                                                 (unchanged)
├─ SeatCombat     Tank: HoldTheLine · Damage: WorkThePack · Healer: KeepThemUp            (rebuilt)
└─ Travel         Tank with no human tank: Waymaking · everyone else: Follow              (rebuilt)
```

```
HoldTheLine (selector)                      WorkThePack (selector)                  KeepThemUp (utility selector)
├─ PlanGuard     defensives vs forecast     ├─ TakeKick    my turn in a kick order  ├─ Raise        revive            1.50
├─ CallKick      kicks the matrix gives me  ├─ BindIt      control duty             ├─ ForeWard     shield before hit 1.30
├─ GatherLoose   a body is on a non-tank    ├─ SelfGuard   defensive vs forecast    ├─ GroupGuard   party reduction   1.25
├─ TurnTheBlade  clear the wedges           ├─ PickPrey    kill order (utility)     ├─ GroundMend   ground heal       1.10
├─ WalkItOut     kite or drag               ├─ OpenWindow  hold or spend burst      ├─ Lift         single heal       1.00
├─ MergeCheck    pull a second pack         └─ Rotation    primers, detonators,     ├─ Unbind       cleanse           0.75-1.40
└─ Strike        threat rotation                           basics (unchanged)       ├─ TakeKick     kick, third call  0.90
                                                                                    └─ Chip         attack            0.20
```

The healer's selector keeps today's hysteresis (inertia 0.08, minimum commitment 0.35 s, override margin 0.3).
The numbers on the right are base weights; each is multiplied by a need term defined in section 4.8.

**Kit additions (AEM-D13).** The kit builder gains two slots and one fallback, because the trees above need them:

- `controls`: abilities that stun, root, silence, slow, pull or push, with kind, duration and radius, derived from
  the statuses and displacement effects they apply.
- `guardsAlly`: abilities that put damage reduction or a redirect on another member, and reduction zones.
- When an ability's interrupt, taunt, control or guard is hidden inside a custom effect, the kit reads the
  ability's `hudTags` (`interrupt, taunt, group_taunt, crowd_control, silence, damage_reduction,
  group_damage_reduction`) as a fallback. Those tags stop being "presentation only"; a test asserts that every
  ability whose structure shows one of these effects also carries the tag, and the reverse.

### 4.2 Waymaking: route, pull and merge (Tank)

#### 4.2.1 Who leads (AEM-D2, AEM-D3)

| Party | Who picks the route and starts pulls |
| --- | --- |
| A human holds the tank seat | The human. Companions follow in formation as today and never pull. |
| No human holds the tank seat (offline with a Damage or Healer character, or a LAN party whose tank seat is a companion) | The companion tank, by Waymaking. A setting, **Companion lead** with segments **Auto** and **Follow me**, lets the player switch it off; the default is Auto. |
| Solo | Nobody: there are no companions. |

When the tank leads, the others follow the tank instead of the nearest human, except the healer, who keeps the
existing 8 to 12 m band behind the tank.

**The leash keeps the human in charge of the pace.** The tank walks no more than 12 m ahead of the rearmost living
human and stops and faces back when that human is more than 18 m behind. It never starts a pull unless every living
human is within 14 m and above 60% health. A human who stops, stops the party. A human who runs ahead and pulls is
followed: the tank picks the pack up as it does today.

#### 4.2.2 Route and pull

1. **Next pack.** The nearest idle pack on the way to the run's objective position, where "on the way" means a
   detour of at most 8 m of path. Packs marked optional are taken only when the forces still on the required path
   would leave the run short of the forces requirement, nearest first.
2. **Patrols.** If a patrol's path would reach the chosen fight within 6 s, the tank waits at a spot 3 m outside
   every aggro radius and pulls the patrol first.
3. **Waits before a pull**, each at most 6 s unless the run is behind pace: a healer below 35% resource; a member
   down (until the 8 s return); the tank's shortest defensive more than 4 s away when the pack holds an elite.
   "Behind pace" means the elapsed share of the time limit exceeds the forces share by more than 10 points.
4. **The signal (AEM-D6).** Before every pull the tank performs **Point**: a 0.8 s, zero-damage ability that can
   be cast while walking and draws a friendly lane from the tank to the pack's centre. Before a boss it lasts
   1.2 s. It is an ordinary ability, so its start event and action already cross the wire; no new message is
   needed. It gives a human a beat to read the plan and to stop the tank by falling back out of the leash.
5. **The pull.** Open with a ranged pull, a charge or a taunt, whichever the kit has. Then back up to the
   **gather point**: 4 to 6 m toward cleared ground and at least 3 m outside every other idle pack's aggro radius.
   If the pack has two or more bodies that will not walk (rooted, ranged or casting), the gather point is their
   centre instead, and stragglers are pulled or taunted in.
6. **Opening.** For the first 1.5 s, or until the tank has struck or taunted every body, companion Damage seats
   use single-target abilities only. Humans are never throttled.

#### 4.2.3 Merge (AEM-D4)

A merge is the tank pulling a second idle pack into a fight that is going well. **All eleven gates must pass**; the
Slate records the first one that fails.

| # | Gate | Value |
| --- | --- | --- |
| 1 | Lead | No human is the tank, and Companion lead is Auto. |
| 2 | Kind of fight | Not a sealed arena. No miniboss, boss or Great elite is engaged or in the candidate. |
| 3 | Bodies | Engaged plus candidate is at most 10 bodies (4 of the 14 stay free for calls, summons and broods); at most 8 if either pack holds a Caller Duty or a Steady Trickle nest. |
| 4 | Pressure is low | Below the merge line for 2.5 s without a break. The line is 0.30, 0.34, 0.38, 0.42 for Bands 1 to 4, plus 0.08 when the run is behind pace. |
| 5 | The fight is mostly won | Engaged health is at most 40% of what the pack started with, or the engaged load is at most 3. |
| 6 | Projected load | `pressure + 0.6 × candidate load ÷ loadCap` is at most 0.55, and engaged load plus candidate load is at most `loadCap`. |
| 7 | Party state | Nobody is down, nobody is below 50% health, every healer has at least 45% resource, and the tank has a defensive ready or due within 4 s. |
| 8 | Count | Fewer than 1 extra pack in this fight in Bands 1 and 2, fewer than 2 in Bands 3 and 4. A pack that enemies called in counts as one. |
| 9 | Conflicts and timing | The two packs together pass the conflict table (section 6.5), including "one control source per fight", and the Forecast holds no Breaker or Knell within 3 s. |
| 10 | Humans | Every living human is within 14 m of the tank, above 60% health, and carries no held duty (a mark, a soak, a station). |
| 11 | Ground | The path to the candidate crosses no hostile field, and the standing ground has at least 6 m of clean floor around the party's centre. |

**Scoring.** Among candidates that pass, the tank takes the one with the lowest projected load; ties go to the one
nearest the route. Candidates are idle packs within 22 m of path with no closed door between.

**Hard stops.** While the tank is walking to a merge, gates 2, 7, 9, 10 and 11 are re-checked every Slate rebuild.
If one fails the tank turns back at once. Once the candidate is engaged the merge is done and the gates no longer
matter; the tank's defensive plan takes over.

**Sealed arenas (AEM-D5).** The run director already starts the next wave when two bodies remain or 6 s have
passed. Version 1 leaves that alone: the tank has nothing to pull in a sealed room.

### 4.3 Threat and Turn the Blade

**Threat.** The Slate tracks, for every engaged body, the tank's threat divided by the highest non-tank threat.

- Below 1.2 on any body: the tank's next ability is its widest threat ability.
- A body targets a non-tank: `GatherLoose`. One loose body takes a single taunt; two or more take the group taunt;
  a body more than 8 m away takes a pull, a charge or a ranged taunt. The reaction delay is SD-T1 (section 4.5).
- One single-target taunt is kept ready whenever the pack holds a Backline Dive or Marked Prey carrier.
- A companion Damage seat that reaches 90% of the tank's threat on its target while every taunt is on cooldown
  switches target for 2 s, or uses a threat-shedding ability if its kit has one. Humans are never asked to stop.

**Turn the Blade.** Every engaged body whose patterns are tagged `cleft` (family T, and Cleaving Blow) gets a
**front wedge** on the Slate: its facing, plus and minus the widest half-angle among its cone and line abilities
plus 15 degrees, out to that ability's reach plus 2 m. A body tagged `rear` also gets a rear wedge.

- **The tank's bearing.** The tank stands so that the pack's cleavers face directly away from the party's centre.
  All cleavers in one pull are stacked on one spot, so they face one way. If a wall is within 3 m behind the tank
  on that bearing, the nearest bearing with open floor is used.
- **Hysteresis.** The tank moves only when the best bearing is more than 20 degrees from its own, and never while a
  cleaver is winding up. A wedge is never swept through an ally: the tank turns the short way round only if that
  arc is empty, otherwise the long way.
- **Everyone else.** Wedges are no-stand ground for Damage and Healer seats at all times, not only while a tell is
  showing. Melee stand on the flanks, 60 to 120 degrees off the facing; nobody stands directly behind a `rear`
  body. When a human is the tank, companions read the wedges from wherever the human has turned the pack.
- **What the tank cannot solve.** Turned Head (MP-106) picks its own facing. Every seat reads that wedge as a
  normal telegraph.
- **Measure.** In a settled fight (4 s after the pull) no companion other than the tank stands in a front wedge in
  at least 95% of ticks (test, section 9.5).

**Walk It Out.** The tank moves the fight, not only itself, in six cases: Notched Guard at four stacks (kite in an
arc for 3 s, or spend a defensive if the floor is foul); Passing Fury with no purge (kite); Trailing Wake (walk the
carrier along a wall); Held Line and Ward Stone (drag the others out of the ring, or the bearer off the stone);
Parting Pool and Dark Burst carriers near death (drag them to the edge); Steady Trickle (fight off the nest's path).

### 4.4 Interrupt and control ownership

#### 4.4.1 Three rules

1. **Your target, your kick (AEM-D7).** A hostile cast is **held for a human** when a human has an interrupt ready,
   stands within its reach plus 4 m, and either is targeting the caster or the cast's pattern is marked
   player-primary `kick`. Companions do not touch a held cast before its **cover point**: 0.45 s before it would
   finish (0.8 s for a Knell). After the cover point a companion covers it with the cover chance of section 4.9.
   A Knell cast and any cast whose landing would kill someone is always covered.
2. **One kick per cast.** The Slate gives each cast an ordered list of companions; only the first acts, the next
   steps up if the first is stunned, silenced, out of reach or on cooldown. This replaces today's 0.6 s claim.
3. **Keep one for the worst.** A companion does not spend its last ready kick on a Strike or support cast while a
   caster of a Breaker or Knell pattern is alive in the fight and could cast again before that kick returns.

#### 4.4.2 The matrix

"First" is the seat that kicks when no human holds the cast. "Held for the human" shows where rule 1 applies by
default even when the human is not targeting the caster.

| Hostile cast | Examples | Held for the human | First | Second | Third |
| --- | --- | --- | --- | --- | --- |
| Lethal signature (Knell) | Final Verse (MP-008) | Yes, cover point 0.8 s, always covered | Damage, nearest ready | second Damage | Tank, then Healer |
| Party-wide damage | Rising Dirge (MP-006), Wearing Chorus (MP-083) | Rising Dirge only | ranged Damage | melee Damage | Tank |
| Targeted damage | Slow Aim (MP-001), Forked Verdict (MP-002) | Slow Aim only | melee Damage in reach | ranged Damage | Tank |
| Calls and summons | Shift Call (MP-040), Raise Hands (MP-041) | Yes for Shift Call | Tank | Damage | Healer |
| Group amp | War Cadence (MP-049), Shared Feast (MP-051) | Yes for War Cadence | Tank | Damage | Healer |
| Single support | Lent Heat (MP-048), Mending Rite (MP-050), Lent Shell (MP-035) | No | Tank | Damage, only under rule 3 | none |
| Control on the party | Hushing Word (MP-097), Unmooring Howl (MP-099), Averted Eyes (MP-075), Stone Creep (MP-091) | Yes for Unmooring Howl | nearest ready, any seat | next nearest | next nearest |
| Channelled drain | Tithe Drain (MP-092) | No | the drained member if it can; else nearest | Tank | none |
| Warded cast | Cast Ward (MP-034) | Yes | all Damage break the ward; the kick goes to whoever will have one ready at the predicted break | Tank | Healer |
| Fuse | Lit Runners (MP-045) | No | ranged Damage | any seat in reach | none |

A companion healer kicks only as third call, and never during a Spike. `priest.votary` has no interrupt and is
left out of every order; the matrix moves the others up.

#### 4.4.3 Control duties

The party's hard control does nothing to minibosses and bosses (G8), and by AEM-D34 nothing to Great elites. On
ordinary bodies it is a second interrupt: a stun or a silence stops a cast whether or not it is interruptible.

| Duty | Who | With what |
| --- | --- | --- |
| Stop an uninterruptible cast on a normal-tier body (Heavy Blow on a Duty body, Pinning Pounce wind-up) | Damage with a stun or silence ready | stun first, silence second |
| Lit Runners, Sworn Chase adds | ranged Damage, then any seat | root or slow, then kill |
| Backline Dive, Marked Prey leapers | Tank taunt first; Damage root or stun if the taunt is down | |
| A body walking at the healer | Tank; Damage root as second call | |
| Crimp Hold, Pinned Guard (free a held member) | every seat with a stun or a stagger tool | stagger damage counts |
| Purge duties (Passing Fury, Lent Shell, Returning Hide) | the first seat with a purge; Healer before Damage | |

Control is never chained by companions on one body: a second control is applied only after the first ends.

### 4.5 Ground dodging and the mistake model

#### 4.5.1 Drill and the slip formula (AEM-D10)

```
drill(depth)       = clamp((depth − 1) ÷ 14, 0, 1)                  // 0 at Depth 1, 1 from Depth 15 on
value(kind, depth) = floor + (base − floor) × (1 − drill(depth))    // base at Depth 1, floor from Depth 15 on
```

The same line gives every chance and every delay below. It is linear so that a player, a tester or John can check
any cell by hand. **Caps:** no slip chance is ever above its Depth 1 value (the highest is 25%); every value stops
falling at Depth 15; no reaction is ever faster than 0.12 s, today's `REACTION`.

| Id | Slip (a chance per eligible event) | Depth 1 | Depth 3 | Depth 6 | Depth 10 | Depth 15 | Depth 30 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SL-T1 | Tank: skips a brace on a Strike hit | 12% | 10.6% | 8.4% | 5.6% | 2% | 2% |
| SL-T2 | Tank: clipped by Strike ground | 10% | 8.9% | 7.1% | 4.9% | 2% | 2% |
| SL-T3 | Tank: clipped by Breaker ground (never when lethal) | 3% | 2.6% | 1.9% | 1.1% | 0% | 0% |
| SL-D1 | Damage: clipped by Strike ground | 24% | 21.3% | 17.2% | 11.8% | 5% | 5% |
| SL-D2 | Damage: clipped by Breaker ground (never when lethal) | 8% | 6.9% | 5.1% | 2.9% | 0% | 0% |
| SL-D3 | Damage: lets a Strike or support cast finish | 18% | 15.9% | 12.6% | 8.4% | 3% | 3% |
| SL-D4 | Damage: lets a Breaker cast finish (never when lethal) | 6% | 5.1% | 3.9% | 2.1% | 0% | 0% |
| SL-D5 | Damage: late to a Strike soak or spread | 10% | 8.9% | 7.1% | 4.9% | 2% | 2% |
| SL-D6 | Damage: skips a personal defensive on a Strike or Breaker hit | 20% | 17.7% | 14.3% | 9.7% | 4% | 4% |
| SL-H1 | Healer: clipped by Strike ground | 18% | 16% | 13% | 9% | 4% | 4% |
| SL-H2 | Healer: clipped by Breaker ground (never when lethal) | 5% | 4.3% | 3.2% | 1.8% | 0% | 0% |
| SL-H3 | Healer: wastes a heal (overheal or second-best target) | 12% | 10.6% | 8.4% | 5.6% | 2% | 2% |
| SL-H4 | Healer: skips a fore-ward on a Strike hit | 25% | 22.1% | 17.9% | 12.1% | 5% | 5% |
| SL-H5 | Healer: skips a fore-ward on a Breaker hit (never when lethal) | 8% | 6.9% | 5.1% | 2.9% | 0% | 0% |
| SL-K | Any seat: any Knell telegraph, any lethal hit, any party-fail duty | 0% | 0% | 0% | 0% | 0% | 0% |

| Id | Delay (seconds added before the companion acts) | Depth 1 | Depth 3 | Depth 6 | Depth 10 | Depth 15 | Depth 30 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| SD-R1 | Reaction to a Strike or Brush tell | 0.32 s | 0.30 s | 0.26 s | 0.21 s | 0.15 s | 0.15 s |
| SD-R2 | Reaction to a Breaker tell | 0.25 s | 0.23 s | 0.21 s | 0.17 s | 0.13 s | 0.13 s |
| SD-R3 | Reaction to a Knell tell (fixed) | 0.12 s | 0.12 s | 0.12 s | 0.12 s | 0.12 s | 0.12 s |
| SD-T1 | Tank: picks up a loose body | 0.90 s | 0.81 s | 0.67 s | 0.48 s | 0.25 s | 0.25 s |
| SD-T2 | Tank: starts turning a cleave away | 0.80 s | 0.71 s | 0.59 s | 0.41 s | 0.20 s | 0.20 s |
| SD-D1 | Damage: interrupt reaction after the cover point | 0.30 s | 0.27 s | 0.24 s | 0.18 s | 0.12 s | 0.12 s |
| SD-H1 | Healer: triage decision | 0.55 s | 0.49 s | 0.41 s | 0.29 s | 0.15 s | 0.15 s |
| SD-H2 | Healer: cleanse | 1.40 s | 1.25 s | 1.02 s | 0.72 s | 0.35 s | 0.35 s |
| SD-H3 | Healer: group cooldown timing error (plus or minus) | 0.50 s | 0.44 s | 0.36 s | 0.24 s | 0.10 s | 0.10 s |

Cover margins (ready and in reach): ordinary 0.45 − SD-D1 ≥ 0.15 s; Knell 0.80 − 0.12 = 0.68 s. Fatal covers always use 0.12 s. Reserve a ready kick; readiness includes range, GCD and cast travel. For a channel use the last interruptible instant before the final damaging tick.

Strike floors are deliberately above zero: at Depth 15 and beyond a companion still clips an ordinary pool about
one time in twenty or twenty-five, which keeps it looking like a player. Breaker floors are zero.

#### 4.5.2 Fatal guard (AEM-D11)

A slip is not rolled at all, and `FatalGuard` runs instead of `Sidestep`, when any of these holds:

1. The tell's severity is **Knell**.
2. **Lethal for me:** the predicted health loss after shield absorption and Guard is at least 90% of current health.
3. **Party-fail:** the duty's failure hits the whole party at Breaker strength or more (an empty Counted Circle, an
   unlit Snuff the Lights spot, or an empty Many Bowls plate; `partyFail` is the `party-fail` tag on Breaker-or-higher `enter` duties. Missing Ring the Three leaves the ward intact, without a party hit).
4. **The party is already in trouble:** a member is down, mean party health is below 50%, or the phase is Recovery.

Under `FatalGuard` the companion reacts after 0.12 s, takes the nearest safe spot, uses its dodge or its mobility
if walking is too slow, and uses an immunity if nothing else works. If no safe answer exists (the pattern leaves
none for that member), it braces with its strongest defensive. The guarantee is on intent: the companion never
**chooses** to miss. A test (section 9.5) runs every Knell pattern and every lethal case at Depths 1 to 20 over
2,000 seeds each and requires zero slips taken, with each suppression logged in the ledger as `fatal`.

#### 4.5.3 What a slip looks like

A slip is never "stand still and ignore it". One of three shapes is drawn from the Slate's private generator:

| Shape | Share | Behaviour |
| --- | ---: | --- |
| **Late start** | 50% | The companion keeps doing its rotation until the time left is 60% of the time it needs to walk out, then leaves. It is clipped at the edge unless its dodge is ready, in which case it dodges and survives untouched. |
| **Long way** | 30% | It leaves on time but picks the second-best safe spot. |
| **Early roll** | 20% | It dodges too soon, so the untouchable frames end before the hit. |

Further parameters, all scaled by the same formula from Depth 1 to Depth 15:

| Parameter | Depth 1 | Depth 15+ |
| --- | ---: | ---: |
| Jitter on the chosen safe spot (radius) | 0.6 m | 0.15 m |
| Margin walked past the edge of a shape | 0.4 m | 0.9 m |
| Tracking shapes: the late-dodge point is missed by | 0.20 s | 0.05 s |

**Slip budget (caps on the result, not the roll).** One ground slip per member per 8 s. On one telegraph instance,
at most two companions slip in Bands 1 and 2 and at most one in Bands 3 and 4. A member whose slips have cost it
more than 35% of its maximum health in the last 30 s does not slip. A suppressed roll is logged with its reason.

**Not a slip:** a companion that could not get out (rooted, held, boxed in) is not counted; a companion whose
reaction delay made it late on a tell shorter than the floors in section 7.2 indicates an authoring error and
fails the lead-time test.

#### 4.5.4 Where depth comes from (AEM-D12)

The run's Seal Depth, read once when the brains are created. The autoplay brain (demo, proof bots) and any
companion brain created without a depth (every existing headless test) run with Drill 1 and all floors at zero:
no slips, today's reactions. Existing tests therefore keep their results.

### 4.6 Soak, stack and spread

The Slate assigns positions; brains walk to them under `HeldDuty`. Humans are treated as fixed: the assignment
works around wherever they are.

| Pattern kind | Assignment |
| --- | --- |
| Gather on a mark (Shared Blow (MP-059)) | Every companion within reach walks to the bearer. A bearer that is a companion walks toward the party's centre, never through a wedge or a field. A member carrying a spread mark is excluded and stays out. |
| Counted plate (Counted Circle (MP-060)) | The plate needs N bodies. Companions fill N minus 1 slots on the far side from the nearest human. **The near slot is the human's** until the cover point, 0.7 s before the plate lands (AEM-D8). |
| One body per plate (Many Bowls (MP-061), Snuff the Lights (MP-068), Ring the Three (MP-070)) | Plates are sorted by distance from the nearest human; companions take them far to near, and the nearest plate is left for the human until the cover point. |
| Tank-only soak (Tank's Portion (MP-062)) | The tank. If the tank is down, a member with an immunity ready. Everyone else leaves. |
| Rotation (Soak Relay (MP-063)) | Members who are Spent are excluded. Order: tank, then the human's slot, then Damage seats by seat order. |
| Spread on marks (Parting Burst (MP-064), Echoing Pulse (MP-009), Standing Arcs (MP-065)) | Companions get bearings spaced evenly round the party's centre, far enough apart for the pattern's radius plus 1 m. They move; the human is not expected to. |
| Pair apart (Twin Brand (MP-066)) | A branded companion goes to the side opposite the other bearer. |
| Tank walks out (Tank's Mark (MP-080)) | The tank leaves on the bearing away from the party and returns. Melee companions hold their ground. |
| Stations (Two Marks (MP-072), Near and Far (MP-073), Counted Order (MP-074)) | Each mark gives a destination or a time; companions go on their own mark and never copy the human. |
| Placement (Seeded Ground (MP-016), Place the Seals (MP-071), Lingering Hail (MP-115), Tracking Ray (MP-110)) | Companions carry their drop to the nearest room edge, each to a different stretch of wall, and come back. |
| Carry (Carry the Calm (MP-069)) | A companion picks it up only if no human has done so after 3 s (2 s in Band 3, 1 s in Band 4). |

When two asks collide the order is: fatal, party-fail, lethal for me, station, soak, spread, damage.
Arrival on a Strike-strength soak or spread can slip (SL-D5): the companion arrives late and takes or causes the
smaller penalty. A Breaker-strength duty is always reached if the floor allows it.

### 4.7 Defensive cooldowns by phase and forecast

Each kit defensive is sorted once into a size: **Small** (cooldown up to 12 s: stances, dodge shields),
**Medium** (13 to 30 s), **Major** (longer, or an ultimate, or an immunity), **Ally** (cast on another member),
**Group** (affects the party). `PlanGuard` and `SelfGuard` use `estimateHit` to pick **the smallest defensive that
leaves the member at 35% health or more after the hit**, and press it so that it covers the hit, not earlier than
0.6 s before.

| Forecast | Tank | Damage | Healer |
| --- | --- | --- | --- |
| Strike on me that I cannot avoid | Small if it would leave me under 60% | Small if under 40% | Small if under 40% |
| Breaker on me (family O) | Medium; Major if Medium leaves me under 35%; ask for an Ally guard | Medium or Major | Medium; Fore-ward on self |
| Double Beat (MP-082) | one Medium pressed 0.3 s before the first hit, long enough for both | none | Ally guard on the tank before the first hit |
| Party-wide Breaker (Heavy Peal (MP-007), an unkicked Rising Dirge (MP-006), Echoing Pulse (MP-009)) | Group defensive if the kit has one | Small | Group guard, by the clutch rule below |
| Survivable only with a cooldown (Tank's Portion (MP-062), Pinned Guard (MP-081)) | Major | immunity if the kit has one | Group and Ally on the target |
| Notched Guard (MP-078) at four stacks | kite; Medium if the floor is foul | none | Ally guard if the tank cannot kite |
| Last-Quarter Surge (MP-054), Passing Fury (MP-056) | Small and Medium rolled in turn; kite if both are down | none | Ally guard on the tank |
| Recovery phase | self-heal or Small | personal threshold rises from 35% to 45% | throughput first |
| Burn phase | Major kept for the third enrage stack | offensive cooldowns | Group guard on each party-wide hit |

Rules that apply to every row:

- **The first clutch is yours (AEM-D9).** On a party-wide Breaker, when a human has a Group defensive or a Group
  heal ready, companions hold theirs for that hit and plan them for the next one. They overlap only if the Forecast
  says someone would drop below 25% without it (15% in Band 1).
- A defensive is never spent on a hit the companion is about to walk out of. A companion that slips does not
  suddenly brace either: a slip means it did not see the hit coming.
- Shields are compared at face value against the hit before Guard, and reductions against the hit after Guard,
  because shields soak before Guard under the unified formula. On a well-armored tank a reduction is worth more
  than a shield of the same nominal size; `estimateHit` makes that visible to the choice.
- Today's health thresholds (G7) stay as the fallback when the Forecast was wrong.
- Slips SL-T1 and SL-D6 apply to Strike and non-lethal Breaker rows only.

### 4.8 Healer triage and its mistake model

**Effective health.** `eff(m) = (health − forecast health loss (shields consumed once before Guard) on m in the next 2 s) ÷ max health`, floored
at 0. All triage works on `eff`, so the healer answers the hit that is coming, not the one that landed.

**Need.** `need(m) = (1 − eff(m)) × seatWeight × phaseWeight` with seat weights tank 1.15, the healer itself 1.10,
a human 1.10, others 1.00. Today's hysteresis thresholds are kept (tank 0.28 on, 0.06 off; others 0.20 and 0.06).

| Phase | Healer behaviour |
| --- | --- |
| Lull | Top everyone to 90% with the cheapest heal; revive; no cooldowns. |
| Opening | A Fore-ward on the tank as the pull lands; then Chip until someone needs a heal. |
| Steady | Heal the highest need. Do not top above 85%. Chip when no need is above its threshold. |
| Spike | Fore-ward the forecast target 0.5 to 1.5 s before the hit. Top forecast targets to 95%. Place a ground heal where the party will stand, not where it stands. Group guard by the clutch rule. No Chip, no kick. |
| Recovery | Lowest `eff` first. Group heals if three or more members are under 70%. No slips. |
| Burn | As Steady, with a Group guard on every party-wide hit and no resource saving. |

**Resource.** Below 30% resource the healer enters a thrift mode: only its best heal per point, no topping above
70%, no Chip that costs resource. The Slate's `healerDry` term rises, which slows the tank (section 4.2).

**Cleansing (`Unbind`).** The weight depends on the pattern behind the status:

| Status from | Rule | Weight |
| --- | --- | ---: |
| Control on a member (root, silence, hold, freeze, stone) | At once; tank first, then healer, then Damage | 1.40 |
| Cleansable Rot (MP-087), Hushed Healing (MP-089), School Brand (MP-084) before a hit of that school | After delay SD-H2 | 1.10 |
| Spilling Rot (MP-088) | Only once the bearer is 5 m clear of everyone, or at 60% of its duration | 1.10 |
| Gnawing Mark (MP-086) | Heal the bearer above 80% instead when no cleanse is ready | 0.90 |
| Stone Creep (MP-091) stacks | At two stacks | 1.20 |
| Slows and minor debuffs | Only in Steady, only when nothing else is needed | 0.75 |

**Revive.** A cast revive is started only when no Breaker is forecast within its cast time. The revive ultimate is
kept for a death during a Spike or a boss fight.

**The healer's mistakes** use the formula of section 4.5.1. In words:

- **Delayed decision (SD-H1).** After a member crosses a need threshold, the healer waits this long before it
  reacts: 0.55 s at Depth 1, 0.15 s from Depth 15.
- **Wasted heal (SL-H3).** With this chance per heal, the heal goes to the second-highest need or lands on someone
  another effect has already topped up.
- **Missed Fore-ward (SL-H4, SL-H5).** With this chance the shield before a forecast hit is not placed and the
  healer answers after the hit instead.
- **Slow cleanse (SD-H2)** and **mistimed Group guard (SD-H3).**

None of them is rolled when any member's `eff` is under 35%, when a lethal hit or Knell is forecast within 2 s on the
member concerned, in Recovery, or when a member is down. The healer's ground slips (SL-H1, SL-H2) follow
section 4.5.

### 4.9 Non-goals: what the companions must leave to the player

**Never, at any depth:**

- A companion never chooses the route or starts a pull when a human is the tank.
- A companion never starts a boss fight before every living human is within 10 m and Point has finished.
- A companion never acts for the human's character, never moves it, and never issues it instructions in text.
- Companions do not learn, do not adapt to the individual player, and do not read inputs: they see the world.
- Companions never reach perfect play on Strike-strength events (the floors of section 4.5.1).
- There is no command wheel, ping system or companion chatter in this package.

**Held for the human, and shared more as depth rises (AEM-D7, AEM-D8).** A duty is *held* when the rules of
sections 4.4.1 and 4.6 say so. After the cover point a companion covers it with this chance:

| Held duty | Band 1 (Depth 1-2) | Band 2 (3-5) | Band 3 (6-9) | Band 4 (10+) |
| --- | ---: | ---: | ---: | ---: |
| Kick on a Strike-strength or support cast | 0% | 35% | 70% | 90% |
| Kick on a Breaker-strength cast | 50% | 75% | 90% | 100% |
| The near soak slot, the near plate or station, when failing it is Strike strength | 0% | 35% | 70% | 90% |
| The same, when failing it is Breaker strength but not party-fail | 50% | 75% | 90% | 100% |
| Anything Knell, lethal or party-fail (the fatal guard) | 100% | 100% | 100% | 100% |
| Picking up a carry task: seconds a companion waits for a human | 3 s | 3 s | 2 s | 1 s |
| Overlapping the human's first Group cooldown: only if someone would fall below | 15% | 25% | 25% | 25% |

At low depth the player's own misses land, and they are survivable because low-depth numbers are small: that is
how the game teaches. At high depth a miss would end the pull, so the companions share the duty; what stays the
player's is the time before the cover point (about 69% of a minimum Knell cast), the nearest slot of every soak, and the route when they tank.

**What is never held:** casts that are not the human's target and not marked player-primary; soak slots beyond the
nearest; every duty when no human is within reach of it.

**The budget that keeps kicks scarce.** Packs are built so that interruptible casts arrive faster than companions
alone can stop them from Band 3 on (the interrupt budget, section 6.4). The human's kick is needed, not ornamental.

### 4.10 Observability

Nothing in this section is shown to players, and Field Tally is not redesigned.

| Hook | What it gives |
| --- | --- |
| `DR_AI_TRACE=1` (Node) or `?aitrace` (browser, development builds) | Per companion, a ring of the last 256 decisions: time, branch path, reason code. |
| `sendAction('aiDump')` on the automation hook | The current Slate as JSON: pressure terms, phase, forecast, duties, wedges, the tank's route state and the gate that last refused a merge. |
| Slip ledger | Every slip roll: member, kind, chance, roll, result (`taken`, `suppressed:fatal`, `suppressed:budget`, `suppressed:trouble`). Tests read it. |
| Run counters in the Slate | Kicks by human, by companion, covered after the cover point, held and not covered; merges attempted and refused, by gate; forecast hits that landed, and landed unforecast. |
| Development overlay | Draws wedges, the gather point, duty lines and the leash radius. Not in release builds. |

**Tags a later Tally package could read** (noted only, see section 9.8): a damage signal could carry the
pattern's severity and whether the hit was avoidable; an interrupt signal could carry whether it was taken before
or after the cover point.

## 5. Mechanic pattern library (required contents B)

### 5.1 How to read the tables

The library has **122 patterns** in 24 families. A pattern is a method, not a monster: one behaviour with one
answer, reusable on any body. Ids are stable and are never reused or renumbered (AEM-D21).

- **Carriers.** T ordinary trash, S a Duty body (the pack's special), E elite, G Great elite, B boss.
- **Int.** Whether an interrupt stops it. *Cond.* means it becomes interruptible once a condition is met.
- **Tell.** The telegraph classes of section 7.1, then the severity, then the lead band of section 7.2:
  L0 standing (always visible while active), L1 Brush, L2 Strike, L3 Breaker, L4 Knell.
- **Signs.** Health-bar icon tokens; the full id adds the prefix `mech.` (so `sign.cast` is `mech.sign.cast`). The
  first token is the one shown when only one fits.
- **Tags.** Composition tags that the pack recipes and the conflict table read. `pp:kick`, `pp:soak`, `pp:post`,
  `pp:clutch` and `pp:task` mark the duties that are player-primary (section 4.9).
- **Band · Stage.** The lowest Seal Depth band in which the pattern may appear, and the implement stage that
  delivers it (section 9.1).
- ***Today:*** names something already in the game at `021a706` that the pattern describes. Binding it is metadata
  only: the existing ability keeps its id, numbers and behaviour.

Counts: 21 interruptible, 2 conditional, 99 not. Severity: 15 Brush, 61 Strike, 42 Breaker,
4 Knell. Lowest band: 33 in Band 1, 45 in Band 2, 36 in Band 3, 8 in Band 4. Stage: 61 in Stage 1, 48 in Stage 2, 13 in Stage 3.
51 rows describe something that exists today; 19 are player-primary.

| Family | Name | Covers | Rows | Ids |
| --- | --- | --- | ---: | --- |
| A | Singled Out | targeted strikes on one member | 5 | MP-001 to MP-005 |
| B | Whole-Party Blows | group bursts, novas and rings | 8 | MP-006 to MP-013 |
| C | Fouled Ground | pools, carpets and floor waves | 7 | MP-014 to MP-020 |
| D | Rushes and Leaps | charges and gap-closers | 7 | MP-021 to MP-027 |
| E | Throws | knockbacks and knock-ups | 3 | MP-028 to MP-030 |
| F | Draws | pull-ins | 3 | MP-031 to MP-033 |
| G | Wards | shields, stances and immunities | 6 | MP-034 to MP-039 |
| H | Musters | called packs and summoned bodies | 8 | MP-040 to MP-047 |
| I | Spurs | interruptible buffs, amps and heals | 6 | MP-048 to MP-053 |
| J | Rages | enrages and timers | 5 | MP-054 to MP-058 |
| K | Shared Burdens | soaks and shared damage | 5 | MP-059 to MP-063 |
| L | Partings | spread and split damage | 3 | MP-064 to MP-066 |
| M | Clearing Tasks | co-op zone and plate tasks | 5 | MP-067 to MP-071 |
| N | Stations | position assignments | 5 | MP-072 to MP-076 |
| O | Tank Trials | heavy blows and tank stacks | 6 | MP-077 to MP-082 |
| P | Frays | party-wide vulnerability stacks | 3 | MP-083 to MP-085 |
| Q | Blights | damage over time, debuffs and dispels | 7 | MP-086 to MP-092 |
| R | Hunts | fixation | 3 | MP-093 to MP-095 |
| S | Binds | control on party members | 5 | MP-096 to MP-100 |
| T | Cleaves | frontal cones and lines | 6 | MP-101 to MP-106 |
| U | Turning Lights | rotating blades, walls and rays | 5 | MP-107 to MP-111 |
| V | Skyfall | floor bombing | 5 | MP-112 to MP-116 |
| W | Shaped Ground | terrain, cover and anchors | 3 | MP-117 to MP-119 |
| X | Last Words | death effects | 3 | MP-120 to MP-122 |

### 5.2 Coverage of the compositions John listed

| John's item | Rows that deliver it |
| --- | --- |
| Special with trash: crowd control | Cast Net (MP-096), Hushing Word (MP-097), Shroud Web (MP-098), Second Chill (MP-090) |
| Special: calls adds | Shift Call (MP-040), Raise Hands (MP-041), Ambush Drop (MP-047) |
| Special: interruptible targeted high damage | Slow Aim (MP-001), Forked Verdict (MP-002) |
| Special: interruptible area high damage | Rising Dirge (MP-006), Wearing Chorus (MP-083) |
| Special: interruptible group buffs and amps | War Cadence (MP-049), Lent Heat (MP-048), Mending Rite (MP-050), Shared Feast (MP-051) |
| Special: targets Damage seats or the healer | Mender's Due (MP-004), Weak Link (MP-005), Backline Dive (MP-027), Long Lance (MP-003) |
| Special: charge | Lane Charge (MP-021), Far Leap (MP-022), Pinning Pounce (MP-025) |
| Special: knockback | Shove Cone (MP-028), Blast Back (MP-029), Hook Line (MP-031) |
| Special: high shields | Lent Shell (MP-035), Facing Guard (MP-036), Returning Hide (MP-037), Standing Ward (MP-038) |
| Big elite: uninterruptible high damage and area damage | Heavy Blow (MP-077), Heavy Peal (MP-007), Pressure Wave (MP-010), Double Beat (MP-082) |
| Big elite: high shields | Standing Ward (MP-038), Cast Ward (MP-034), Warded While Attended (MP-039) |
| Big elite: charge | Wall-to-Wall (MP-023), Dragging Charge (MP-026) |
| Big elite: large ground | Seeded Ground (MP-016), Creeping Floor (MP-017), Checker Fall (MP-019), Trailing Wake (MP-015) |
| Big elite: strong control | Unmooring Howl (MP-099), Stone Creep (MP-091), Pinned Guard (MP-081), Flintlift (MP-030) |
| Big elite: targeted | Mender's Due (MP-004), Weak Link (MP-005), Turning Sweep (MP-104) |
| Big elite: tank group soak | Tank's Portion (MP-062), Counted Circle (MP-060) |
| Big elite: vulnerability stacks | Notched Guard (MP-078), Wearing Chorus (MP-083), School Brand (MP-084) |
| Big elite: damage over time and debuffs | Gnawing Mark (MP-086), Cleansable Rot (MP-087), Spilling Rot (MP-088), Hushed Healing (MP-089) |
| Big elite: mixed kits | The ten Great kits of section 6.3 |
| Boss: enrage | Family J |
| Boss: group soak and shared damage | Family K |
| Boss: co-op tasks | Family M |
| Boss: positioning assignments | Family N, and Twin Brand (MP-066) |
| Boss: large area damage | Family B |
| Boss: strategic dodgeable areas | Checker Fall (MP-019), Crossing Wall (MP-108), Safe Stone (MP-116), Triple Fan (MP-105), Sweeping Spoke (MP-107) |
| Boss: targeted | Turned Head (MP-106), Tank's Mark (MP-080), Tracking Ray (MP-110), Sworn Chase (MP-093) |
| Boss: floor bombing | Family V |
| Boss: combinations | The notes column, the conflict table (section 6.5) and the depth verses (section 6.7) |

### 5.3 Family A: Singled Out (targeted strikes on one member) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-001 | **Slow Aim** | A long aimed cast at one non-tank member. Interrupt it; if it lands, the target braces or steps off the aim line. | S E | Yes | Cast + Tether · Breaker · L3 | `sign.cast` `sign.bolt` | `kick` `aim` `single` `pp:kick` | 1 · 1 | The baseline interruptible targeted-damage special. Pairs with Wide Sweep so the kicker must leave the safe arc. *Today:* `e.acolyte.bolt`, `e.cantor.reproach`. |
| MP-002 | **Forked Verdict** | The bolt forks to every ally within 5 m of its target. Interrupt, or the target steps clear of the group. | S E | Yes | Cast + Mark · Breaker · L3 | `sign.cast` `sign.bolt` `sign.part` | `kick` `aim` `part` | 2 · 2 | Punishes tight stacks. Never in the same pack as Shared Blow. |
| MP-003 | **Long Lance** | An aim lane locks on the farthest member for 1.0-1.2 s, then a piercing shot. Sidestep; do not line up behind one another. | T S | No | Lane · Strike · L2 | `sign.bolt` | `aim` `lane` `ranged` | 1 · 1 | Uninterruptible shooter special; the first lane a new player meets. *Today:* `road shot moves`. |
| MP-004 | **Mender's Due** | Aims at whoever healed most in the last 6 s. The lane tracks until 0.2 s before release: break line of sight or brace. | S E G | No | Tether + Lane · Breaker · L3 | `sign.bolt` `sign.hunt` | `aim` `healer` | 2 · 2 | The healer-targeted special. With Backline Dive it makes a pack that hunts the back row. |
| MP-005 | **Weak Link** | Marks the lowest-health member; the mark bursts on them alone after 2.5 s, harder the lower they are. Heal or shield them above half. | S E G B | No | Mark · Breaker · L3 | `sign.bolt` | `aim` `heal-check` | 2 · 2 | A healing check, not a dodge. Stacks well with Gnawing Mark. |

### 5.4 Family B: Whole-Party Blows (group bursts, novas and rings) — 8 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-006 | **Rising Dirge** | An interruptible channel that pulses the whole party every second. Interrupt it; otherwise the healer spends a cooldown. | S E | Yes | Cast · Breaker · L3 | `sign.cast` `sign.burst` | `kick` `pulse` `channel` `pp:kick` | 1 · 1 | The baseline interruptible group-damage special. *Today:* `e.chanter.dirge`. |
| MP-007 | **Heavy Peal** | An uninterruptible party-wide hit after a long wind-up. Answer with group damage reduction or shields. | G B | No | Cast + Omen · Breaker · L3 | `sign.lock` `sign.burst` | `pulse` `unavoidable` `pp:clutch` | 2 · 1 | Counts against the unavoidable budget (8% of the squishiest health per second). |
| MP-008 | **Final Verse** | A long interruptible cast; if it completes, the party takes a near-lethal blast. Interrupt it (a Cast Ward may have to be broken first). | G B | Cond. | Cast + Omen · Knell · L4 | `sign.cast` `sign.burst` | `kick` `lethal` `signature` `pp:kick` | 1 · 1 | Existing boss signatures bind here at Breaker strength in Bands 1-2 and at Knell strength from Band 3. *Today:* `boss.*.litany`, `.pyre`, `.knell`, `.hymn`, `.heart`. |
| MP-009 | **Echoing Pulse** | Three pulses; each member adds damage to neighbours within 5 m. Spread before the first lands. | E G B | No | Cast + Mark · Strike · L2 | `sign.burst` `sign.part` | `pulse` `part` | 2 · 2 | Opposite demand to Shared Blow: schedule them at least 6 s apart. |
| MP-010 | **Pressure Wave** | A burst around the caster (7-7.5 m, 1.4 s). Melee step out; ranged ignore it. | E G B | No | Nova · Breaker · L3 | `sign.burst` | `nova` `melee-out` | 1 · 1 | Follows Inward Draw naturally. |
| MP-011 | **Hollow Ring** | A ring that spares only the ground next to the caster. Move in. | E G B | No | Band · Breaker · L3 | `sign.burst` | `donut` `melee-in` | 2 · 1 | Read against Pressure Wave: same caster, opposite answer. *Today:* `ring shapes in boss scripts`, `e.crusher.quake`. |
| MP-012 | **In-and-Out** | Pressure Wave then Hollow Ring (or the reverse) 1.2 s apart. Out, then in. | G B | No | Nova + Band · Breaker · L3 | `sign.burst` | `nova` `donut` `sequence` | 3 · 2 | The second shape is drawn dimmed until the first fires. |
| MP-013 | **Cairnshadow** | A blast that line of sight blocks. Stand in the marked shadow wedge behind cover. | G B | No | Cast + Wedge · Knell · L4 | `sign.lock` `sign.burst` `sign.hold` | `los` `lethal` `needs:cover` | 3 · 3 | Only in rooms that declare at least two cover props. Pairs with Toppled Cover. |

### 5.5 Family C: Fouled Ground (pools, carpets and floor waves) — 7 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-014 | **Slick Patch** | A small pool arms under a random member in 1.0 s and lasts 6 s. Step out. | T S | No | Ring + Field · Strike · L2 | `sign.pool` | `ground` `pool` | 1 · 1 | The baseline ground special. *Today:* `e.wisp.mire`. |
| MP-015 | **Trailing Wake** | Leaves fouled ground wherever it walks. The tank walks it along a wall, not through the party. | S E G | No | Field · Strike · L2 | `sign.pool` | `ground` `tank-path` | 2 · 2 | A route-planning mechanic for the tank; bad to merge with Held Line. |
| MP-016 | **Seeded Ground** | A pool drops under every member at once. Group loosely at an edge, then move off together. | E G B | No | Mark + Field · Strike · L2 | `sign.pool` | `ground` `bait` `pp:post` | 2 · 2 | Placement is the skill. Combines with Lingering Hail to drain floor space. |
| MP-017 | **Creeping Floor** | Fouled ground advances from one side of the room over about 25 s. Fight ahead of it. | G B | No | Field · Strike · L2 | `sign.pool` | `ground` `soft-timer` | 3 · 3 | A soft timer on a single pull. |
| MP-018 | **Dead Lane** | A lane is marked for 1.1 s, then burns for 4-6 s, splitting the floor. | T S E | No | Lane + Field · Strike · L2 | `sign.pool` | `ground` `lane` | 1 · 1 | Cuts melee off from the back row; keep the party on one side. |
| MP-019 | **Checker Fall** | Floor sectors erupt in two beats, A then B. Stand in B, cross to A after it fires. | G B | No | Field · Breaker · L3 | `sign.pool` `sign.hail` | `ground` `sequence` | 3 · 2 | Sector B is drawn dimmed until A fires. |
| MP-020 | **Low Swell** | A floor shockwave ring expands from the caster. Hop it, dodge through it, or out-range it. | E G B | No | Band · Strike · L2 | `sign.pool` | `ground` `low` | 1 · 1 | Uses the existing low-attack flag; never the only answer. *Today:* `low attacks (plane: ground)`. |

### 5.6 Family D: Rushes and Leaps (charges and gap-closers) — 7 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-021 | **Lane Charge** | Marks a lane for 1.0-1.1 s, then charges it. Sidestep; the charger is exposed afterwards. | S E G | No | Lane · Strike · L2 | `sign.rush` | `rush` `lane` `opening` | 1 · 1 | The baseline charge special. The exposed window is the burst cue for damage dealers. *Today:* `e.templar charge`, `road charge moves`. |
| MP-022 | **Far Leap** | Leaps onto its current target; the landing circle shows for 1.0 s. | T S E | No | Ring · Strike · L2 | `sign.rush` | `rush` `backline` | 1 · 1 | Keep the back row loosely apart so one leap hits one body. *Today:* `e.hound.pounce`. |
| MP-023 | **Wall-to-Wall** | Three charges in a row; each lane shows 1.0 s before it is run. | E G B | No | Lane · Breaker · L3 | `sign.rush` | `rush` `sequence` | 3 · 2 | Later lanes are drawn dimmed until their turn. |
| MP-024 | **Herd Run** | Several bodies run one marked lane 0.4 s apart. The lane stays dangerous until the last has passed. | T S | No | Lane · Strike · L2 | `sign.rush` | `rush` `herd` | 2 · 2 | Open rooms only (scene contract: a 12 m run). |
| MP-025 | **Pinning Pounce** | A pounce with a 1.0 s landing circle that roots its victim for 1.0 s (cleansable). | T S | No | Ring · Strike · L2 | `sign.rush` `sign.snare` | `rush` `bind` | 2 · 2 | Obeys the control rules (announced, cleansable, never chained). |
| MP-026 | **Dragging Charge** | The charge carries the first member it touches to the lane end. The tank stands first in the lane. | E G | No | Lane · Breaker · L3 | `sign.rush` `sign.drag` | `rush` `intercept` `tank` | 3 · 2 | An intercept job for the tank; the lane end must not be a pool. |
| MP-027 | **Backline Dive** | Fades and reappears behind the healer or the farthest member. Peel it: taunt, root or stun. | T S | No | Body + Ring · Strike · L2 | `sign.veil` `sign.hunt` | `dive` `healer` `peel` | 2 · 1 | The damage-dealer and healer targeted special for skirmishers. *Today:* `phase trait`. |

### 5.7 Family E: Throws (knockbacks and knock-ups) — 3 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-028 | **Shove Cone** | A cone that pushes 3-4 m for light damage. Keep open floor behind you, not pools or idle packs. | T S E | No | Wedge · Strike · L2 | `sign.fling` | `throw` `cone` | 1 · 1 | The baseline knockback special. Dangerous beside any Fouled Ground row. |
| MP-029 | **Blast Back** | A burst that throws everyone 6 m from the caster. Stand with a wall close behind, or use knockback immunity. | E G B | No | Nova · Strike · L2 | `sign.fling` | `throw` `nova` `pp:post` | 2 · 2 | Positioning is the answer; the hit itself is light. |
| MP-030 | **Flintlift** | Marked circles launch whoever stands in them (1.2 s airborne, unable to act). | S E | No | Ring · Strike · L2 | `sign.fling` | `throw` `airborne` `bind` | 3 · 3 | Counts as control: a cleansable launch with a 1.0 s ground tell and control grace. |

### 5.8 Family F: Draws (pull-ins) — 3 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-031 | **Hook Line** | A lane pull: the first member caught is dragged 6 m to the caster. Sidestep, or let the tank take it. | T S G | No | Lane · Strike · L2 | `sign.drag` | `draw` `lane` | 1 · 1 | The baseline pull special. |
| MP-032 | **Inward Draw** | Pulls the whole party up to 6 m toward the caster, then starts a Pressure Wave. Run out at once and keep a dodge for it. | E G B | No | Nova · Breaker · L3 | `sign.drag` `sign.burst` | `draw` `combo` | 2 · 2 | The pull is drawn in the hostile hue (it does not hurt); the wave is drawn as danger. |
| MP-033 | **Undertow Field** | A steady pull toward a damaging core for 6 s. Keep walking out. | G B | No | Field · Strike · L2 | `sign.drag` `sign.pool` | `draw` `field` | 3 · 3 | Stacks badly with any Stations row; schedule apart. |

### 5.9 Family G: Wards (shields, stances and immunities) — 6 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-034 | **Cast Ward** | The caster wards itself for about a quarter of its health; its cast cannot be interrupted until the ward breaks. Burst the ward, then interrupt. | S E G B | Cond. | Cast · Breaker · L3 | `sign.ward` `sign.cast` | `ward` `kick` `burst-check` `pp:kick` | 2 · 1 | The cast bar frame is closed while warded and opens when the ward breaks. |
| MP-035 | **Lent Shell** | An interruptible support cast that shields an ally for about a quarter of its health. Interrupt or purge it. | S | Yes | Cast · Strike · L2 | `sign.cast` `sign.ward` | `ward` `support` | 1 · 1 | The baseline high-shield support. *Today:* `e.chanter.veil`. |
| MP-036 | **Facing Guard** | Takes far less from the front. Flank it, or stagger it to break the stance. | T S E G | No | Body · Brush · L0 | `sign.ward` | `ward` `flank` `stagger` | 1 · 1 | Shooters shelter behind it; kill them first or turn the guard. |
| MP-037 | **Returning Hide** | For 3-4 s it returns half of what it takes to its attackers. Stop hitting it, or purge it. | S E | No | Body · Strike · L2 | `sign.ward` `sign.rot` | `ward` `reflect` | 2 · 1 | A discipline check on damage dealers. *Today:* `st.road.penance`. |
| MP-038 | **Standing Ward** | Starts with a shield worth about 30% of its health; breaking it staggers the bearer. | E G | No | Body · Brush · L0 | `sign.ward` | `ward` `burst-check` `opening` | 2 · 1 | The baseline high-shield elite. The stagger is a burst window. *Today:* `affix.aegis`. |
| MP-039 | **Warded While Attended** | Cannot be harmed while its retinue lives. Kill the retinue. | G B | No | Body + Tether · Brush · L0 | `sign.ward` `sign.muster` | `ward` `kill-order` | 2 · 1 | A tether joins each attendant to the warded body. *Today:* `st.boss.ward intermissions`. |

### 5.10 Family H: Musters (called packs and summoned bodies) — 8 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-040 | **Shift Call** | A 2.0 s interruptible call that brings the nearest idle pack. Interrupt it or kill the caller first. | S | Yes | Cast + Tether · Breaker · L3 | `sign.cast` `sign.muster` | `muster` `kick` `chain` `pp:kick` | 1 · 1 | The baseline call-adds special. Never used in Solo. *Today:* `mw.call`. |
| MP-041 | **Raise Hands** | A 2.0 s interruptible summon of two or three small bodies. | S E G | Yes | Cast + Ring · Strike · L2 | `sign.cast` `sign.muster` | `muster` `kick` | 1 · 1 | Summoned bodies are worth no forces. *Today:* `mw.summon`. |
| MP-042 | **Steady Trickle** | A rooted nest or standard spawns one small body every 6 s until destroyed. Kill it first, or drag the fight off it. | S G | No | Aura · Brush · L0 | `sign.muster` | `muster` `priority` `rooted` | 3 · 2 | A kill-order mechanic the tank can solve by position. |
| MP-043 | **Death Brood** | Splits into smaller bodies when it dies (their spots show 1.5 s ahead). Save area damage for the split. | E | No | Ring · Brush · L1 | `sign.muster` `sign.pyre` | `muster` `on-death` | 2 · 1 | Skipped in Solo. *Today:* `split trait`. |
| MP-044 | **Rising Fallen** | Falls into a pile and stands again unless the pile is broken within 4 s. | T | No | Ring · Brush · L1 | `sign.muster` | `muster` `reassemble` | 1 · 1 | Cheap bodies that still need a finishing hit. *Today:* `reassemble trait`. |
| MP-045 | **Lit Runners** | Summoned bombers run at members and burst (an interruptible fuse). Kill, bind or kite them. | T S B | Yes | Body + Nova · Strike · L2 | `sign.fuse` | `muster` `bomber` | 1 · 1 | A good job for ranged damage dealers. *Today:* `e.bomber.fuse`. |
| MP-046 | **Sworn Retinue** | Calls a fixed retinue at health thresholds. Any attendant alive after 20 s lends the caller 10% damage. | G B | No | Omen + Ring · Strike · L2 | `sign.muster` `sign.spur` | `muster` `threshold` `dps-check` | 3 · 2 | The Omen track shows the threshold as a tick on the health bar. *Today:* `PhaseScript.adds`. |
| MP-047 | **Ambush Drop** | Hidden bodies drop or rise when the pack is pulled; each landing is marked 1.2 s ahead. | T S | No | Ring · Strike · L2 | `sign.veil` `sign.muster` | `muster` `ambush` | 2 · 1 | The tank reads the pull as larger than it looks. *Today:* `ambush packs and waves`. |

### 5.11 Family I: Spurs (interruptible buffs, amps and heals) — 6 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-048 | **Lent Heat** | An interruptible cast that gives one ally haste and damage for 8 s. Interrupt or purge it. | S | Yes | Cast · Strike · L2 | `sign.cast` `sign.spur` | `spur` `support` | 1 · 1 | A low-priority interrupt: spend it only when no stronger cast is due. *Today:* `e.acolyte.stoke`. |
| MP-049 | **War Cadence** | A channelled aura: allies within 10 m deal 25% more while it plays. Interrupt, stagger or kill the player. | S E | Yes | Cast + Aura · Breaker · L3 | `sign.cast` `sign.spur` | `spur` `channel` `amp` `pp:kick` | 2 · 1 | The baseline interruptible group-amp special. |
| MP-050 | **Mending Rite** | An interruptible heal on the lowest ally (15-25% of its health). | S E | Yes | Cast · Strike · L2 | `sign.cast` `sign.mend` | `spur` `heal` | 1 · 1 | Wasted damage if it lands; never lethal. |
| MP-051 | **Shared Feast** | Allies within 10 m heal by half the damage they deal for 6 s. Interrupt, purge, or hold defensives. | S E G | Yes | Cast + Aura · Breaker · L3 | `sign.cast` `sign.mend` `sign.drain` | `spur` `heal` | 3 · 2 | Turns party damage taken into enemy healing: the tank spends a cooldown. |
| MP-052 | **Held Line** | An aura: allies within 6 m take 20% less. Drag the others out of the ring, or kill the bearer first. | S E | No | Aura · Brush · L0 | `sign.spur` `sign.ward` | `spur` `aura` `tank-path` | 2 · 1 | Drawn in the hostile hue, never in danger colours. *Today:* `aura trait`. |
| MP-053 | **Goad and Bond** | Goads its beasts (faster, harder). When it dies the beasts are Unleashed. Choose the kill order. | S | Yes | Cast · Strike · L2 | `sign.cast` `sign.spur` `sign.rage` | `spur` `bond` `kill-order` | 2 · 2 | Either order works; the choice is the mechanic. *Today:* `bond trait`. |

### 5.12 Family J: Rages (enrages and timers) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-054 | **Last-Quarter Surge** | Below a quarter health it hits harder and faster. Finish it quickly or control it; the tank braces. | T E G | No | Body · Strike · L2 | `sign.rage` | `rage` `low-hp` | 2 · 1 | Uneven kills make several surges overlap. *Today:* `affix.cornered`. |
| MP-055 | **Kin's Wrath** | When an ally dies the survivors gain a stacking buff. Bring them down together. | T S E | No | Body · Brush · L0 | `sign.rage` | `rage` `on-death` `even-kill` | 2 · 1 | Rewards cleave; punishes single-target tunnelling. *Today:* `affix.kinship`. |
| MP-056 | **Passing Fury** | A 10 s enrage that can be purged. Otherwise the tank kites or holds a defensive through it. | E G | No | Body · Breaker · L3 | `sign.rage` | `rage` `purge` `tank` | 2 · 2 | A purge duty: the first healer or damage dealer with one takes it. |
| MP-057 | **Mounting Wrath** | Soft enrage: after the timer the boss gains 8% damage every 10 s. | B | No | Omen · Brush · L0 | `sign.rage` | `rage` `timer` | 1 · 1 | Existing rule, unchanged. *Today:* `st.boss.enrage`. |
| MP-058 | **Closing Bell** | Hard enrage: at a fixed time the boss starts an unstoppable final cast. The Omen track counts the last 30 s. | B | No | Omen + Cast · Knell · L4 | `sign.rage` `sign.lock` | `rage` `timer` `lethal` | 4 · 3 | Band 4 and deeper only. |

### 5.13 Family K: Shared Burdens (soaks and shared damage) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-059 | **Shared Blow** | A marked member takes a blow split among everyone inside the mark. Gather on them. | E G B | No | Mark · Breaker · L3 | `sign.share` | `soak` `mark` | 1 · 1 | The baseline group soak. *Today:* `st.boss.stack`. |
| MP-060 | **Counted Circle** | A ground circle needs a set number of members inside when it lands (pips show the count), or the whole party is hit. | G B | No | Plate · Breaker · L3 | `sign.share` | `soak` `count` `party-fail` `pp:soak` | 2 · 1 | One slot is held for the human at low depth. |
| MP-061 | **Many Bowls** | Several small circles each want exactly one body. An empty bowl hits the party; a crowded one splashes. | B | No | Plate · Breaker · L3 | `sign.share` `sign.post` | `soak` `assign` `party-fail` `pp:post` | 3 · 2 | Companions take the far bowls and leave the nearest to the human. |
| MP-062 | **Tank's Portion** | A soak that only the tank, or a member under a major defensive, survives. Tank in, others out. | G B | No | Plate · Breaker · L3 | `sign.share` `sign.maul` | `soak` `tank` | 2 · 2 | The plate carries the tank glyph. |
| MP-063 | **Soak Relay** | Three soaks in a row; each soaker is Spent for 8 s and cannot take the next. Rotate. | B | No | Plate + Mark · Breaker · L3 | `sign.share` | `soak` `rotation` `pp:soak` | 4 · 3 | Spent members show a closed-frame mark. |

### 5.14 Family L: Partings (spread and split damage) — 3 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-064 | **Parting Burst** | Marked members burst in a 4 m circle when the mark ends. Spread out. | E G B | No | Mark · Breaker · L3 | `sign.part` | `part` `mark` | 1 · 1 | The baseline spread. *Today:* `st.boss.spread`. |
| MP-065 | **Standing Arcs** | Damage arcs between members within 5 m of each other for 6 s. Hold the spread. | G B | No | Tether · Strike · L2 | `sign.part` | `part` `sustained` | 3 · 2 | Forces ranged play for melee for a few seconds. |
| MP-066 | **Twin Brand** | Two branded members hurt more the closer they are. Go to opposite sides. | G B | No | Mark + Tether · Strike · L2 | `sign.part` `sign.post` | `part` `pair` | 3 · 2 | The tether thins as they separate. |

### 5.15 Family M: Clearing Tasks (co-op zone and plate tasks) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-067 | **Washing Pool** | A friendly-rimmed pool appears; anyone carrying the stacking debuff steps in to clear it. The pool shrinks with each use. | G B | No | Plate · Brush · L1 | `sign.task` | `task` `cleanse-zone` | 2 · 1 | The shared answer to every Frays row. |
| MP-068 | **Snuff the Lights** | Several marked spots must each be stood on for 2 s inside the window; every spot left lit pulses the party. | G B | No | Plate · Breaker · L3 | `sign.task` | `task` `occupy` `party-fail` `pp:task` | 3 · 2 | Companions take the far spots. |
| MP-069 | **Carry the Calm** | One member picks up an aura that suppresses a hazard and walks it to where the party needs it. | B | No | Plate + Aura · Strike · L2 | `sign.task` | `task` `carry` `pp:post` | 4 · 3 | The carrier is the human when the human is nearest; companions only pick it up after 3 s. |
| MP-070 | **Ring the Three** | Three plates must be occupied in the same 1.5 s to break the boss ward. | B | No | Plate · Brush · L1 | `sign.task` `sign.ward` | `task` `simultaneous` `pp:task` | 3 · 2 | Timing, not damage. |
| MP-071 | **Place the Seals** | Each member drops a seal where they stand when the mark ends; overlapping seals fuse into lasting ground. Drop them at the edge, apart. | G B | No | Mark + Field · Strike · L2 | `sign.task` `sign.pool` | `task` `placement` `pp:post` | 3 · 2 | Careless seals cost floor for the rest of the fight. |

### 5.16 Family N: Stations (position assignments) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-072 | **Two Marks** | Half the party is marked one way, half the other; the floor splits to match. Stand on your side. | B | No | Mark + Field · Breaker · L3 | `sign.post` | `station` `polarity` `pp:post` | 3 · 2 | The two marks differ by shape (hatched and dotted), never by colour alone. |
| MP-073 | **Near and Far** | Members marked Near must be within 6 m of the boss, members marked Far beyond 12 m, when the cast ends. | G B | No | Mark + Band · Breaker · L3 | `sign.post` | `station` `range` | 3 · 2 | Two rings on the floor show the two distances. |
| MP-074 | **Counted Order** | Members carry one to five pips; hits land in pip order every 1.5 s. Each steps out, or soaks, on their count. | B | No | Mark · Strike · L2 | `sign.post` `sign.part` | `station` `sequence` | 4 · 3 | Pips are shapes, not digits. |
| MP-075 | **Averted Eyes** | Anyone facing the caster when the cast ends is Unmoored for 2 s. Turn away, or interrupt. | S E G | Yes | Cast + Body · Strike · L2 | `sign.cast` `sign.snare` | `station` `gaze` `bind` | 3 · 2 | Obeys the control rules: an interruptible cast of at least 1.6 s, cleansable. |
| MP-076 | **Stand Fast** | Moving when the cast ends triggers the hit. Stop moving and stop casting. | E G B | No | Cast · Strike · L2 | `sign.lock` | `station` `still` | 3 · 2 | The cast bar carries the stillness glyph. |

### 5.17 Family O: Tank Trials (heavy blows and tank stacks) — 6 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-077 | **Heavy Blow** | A big single hit on its target after a 1.2-1.5 s body tell. The tank braces; anyone else who holds its attention dodges. | E G B | No | Body + Wedge · Breaker · L3 | `sign.maul` | `tank` `buster` | 1 · 1 | The baseline tank hit. Existing tankbuster-tagged abilities bind here. *Today:* `tankbuster tag`. |
| MP-078 | **Notched Guard** | Each basic hit stacks 8% damage taken on its target for 10 s. Stacks fall while it cannot reach its target for 3 s: the tank kites at four stacks, or spends a defensive. | E G B | No | Body · Strike · L2 | `sign.maul` `sign.fray` | `tank` `stacks` `kite` | 2 · 1 | The one-tank answer to a swap mechanic. |
| MP-079 | **Cleaving Blow** | A heavy frontal cone on the tank that hits everyone in the arc. The tank faces it away from the party. | E G B | No | Wedge · Breaker · L3 | `sign.maul` `sign.cleft` | `tank` `frontal` | 1 · 1 | The reason Turn the Blade exists. *Today:* `e.crusher.slam`. |
| MP-080 | **Tank's Mark** | The tank is marked and bursts in a 6 m circle after 4 s. The tank walks out of the party and back. | G B | No | Mark · Breaker · L3 | `sign.maul` `sign.part` | `tank` `bomb` | 3 · 2 | Melee must not follow the tank out. |
| MP-081 | **Pinned Guard** | A ground circle warns for 1.0 s before an elite seizes its target for 3 s while winding a heavy hit. Cleanse the hold, stagger it, or the target spends a major defensive. | G | No | Ring + Tether + Body · Breaker · L3 | `sign.maul` `sign.snare` | `tank` `grapple` `stagger-check` `bind` | 4 · 3 | Counts as control; never used by bosses or their adds. |
| MP-082 | **Double Beat** | Two hits 1.0 s apart; the second is half again as strong if the first landed unmitigated. One defensive must cover both. | E G B | No | Body · Breaker · L3 | `sign.maul` | `tank` `combo` | 3 · 2 | Teaches early, not late, defensives. |

### 5.18 Family P: Frays (party-wide vulnerability stacks) — 3 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-083 | **Wearing Chorus** | Each party-wide pulse leaves a stack (10% damage taken, 12 s). End the source before the stacks pile up. | S E G B | Yes | Cast · Strike · L2 | `sign.cast` `sign.fray` | `fray` `stacks` `pulse` | 2 · 1 | The baseline party vulnerability stack. |
| MP-084 | **School Brand** | A stacking weakness to one damage school; that school hurts more per stack. Cleansable. | S E G | No | Mark · Strike · L2 | `sign.fray` `sign.rot` | `fray` `school` | 3 · 2 | Schedule before a big hit of the same school. *Today:* `StatusDef.schoolVulnerability`. |
| MP-085 | **Shared Fray** | A carrier's stacks also count for everyone within 4 m of them. Stay apart while stacked. | G B | No | Mark + Aura · Strike · L2 | `sign.fray` `sign.part` | `fray` `proximity` | 4 · 3 | Conflicts with every Shared Burdens row on purpose. |

### 5.19 Family Q: Blights (damage over time, debuffs and dispels) — 7 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-086 | **Gnawing Mark** | A bleed that lasts until its bearer is healed above 80% or cleansed. | T S E G | No | Body · Brush · L0 | `sign.rot` | `blight` `heal-check` | 2 · 1 | A healing-throughput check. *Today:* `affix.gnaw`. |
| MP-087 | **Cleansable Rot** | A strong damage-over-time effect on one or two members. Cleanse it. | S E G B | No | Mark · Strike · L2 | `sign.rot` | `blight` `dispel` | 1 · 1 | The baseline dispel duty. |
| MP-088 | **Spilling Rot** | Bursts in a 4 m circle when it is cleansed or expires. The bearer steps out first, then is cleansed. | E G B | No | Mark · Strike · L2 | `sign.rot` `sign.part` | `blight` `dispel` `part` | 3 · 2 | A healer who cleanses at once hurts the group. |
| MP-089 | **Hushed Healing** | Cuts healing taken by 20-40% for 6 s (cleansable). | S E | Yes | Cast · Strike · L2 | `sign.cast` `sign.rot` | `blight` `heal-cut` | 2 · 2 | Dangerous before a tank hit. *Today:* `st.e.litany`. |
| MP-090 | **Second Chill** | The first application chills; a second one freezes for 1.2 s. Do not take the second. | S E | Yes | Cast + Wedge · Strike · L2 | `sign.cast` `sign.snare` `sign.rot` | `blight` `build-up` `bind` | 2 · 2 | The first hit is a warning, not a mistake. *Today:* `st.frozen`. |
| MP-091 | **Stone Creep** | Stacks that end in being turned to stone. Break line of sight, interrupt the stare, or cleanse the stacks. | E G | Yes | Cast + Wedge · Breaker · L3 | `sign.cast` `sign.snare` `sign.rot` | `blight` `build-up` `bind` | 3 · 2 | Travels only with stone creatures. *Today:* `st.calcifying`, `st.petrified`. |
| MP-092 | **Tithe Drain** | A 3 s interruptible channel on one target that heals the caster by what it deals. | S E | Yes | Tether · Strike · L2 | `sign.cast` `sign.drain` | `blight` `drain` `channel` | 1 · 1 | Breaking line of sight also ends it. *Today:* `road drain moves`. |

### 5.20 Family R: Hunts (fixation) — 3 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-093 | **Sworn Chase** | An add ignores threat and chases one non-tank for 8 s. The victim kites; the others kill or bind it. | T S B | No | Tether + Mark · Strike · L2 | `sign.hunt` | `hunt` `fixate` | 2 · 1 | The baseline fixation. |
| MP-094 | **Slow Giant** | An unstoppable large body walks at a marked member; contact is a heavy hit. Kite it around the room while the party burns it. | G B | No | Tether + Body · Breaker · L3 | `sign.hunt` `sign.lock` | `hunt` `kite` `dps-check` | 4 · 3 | Needs room: open floor of at least 16 m. |
| MP-095 | **Marked Prey** | The caller marks one member and every skirmisher in the pack leaps there. The marked member steps onto the tank. | S E | Yes | Cast + Mark · Strike · L2 | `sign.cast` `sign.hunt` `sign.rush` | `hunt` `pack-focus` | 3 · 2 | Turns a spread pack into a cleave target if answered well. |

### 5.21 Family S: Binds (control on party members) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-096 | **Cast Net** | A 2.2 m circle roots whoever is inside for 1.5 s after a 1.0 s mark. | S | No | Ring · Strike · L2 | `sign.snare` | `bind` `root` | 1 · 1 | The baseline control special. |
| MP-097 | **Hushing Word** | An interruptible cast that silences its target for 2 s (cleansable). | S | Yes | Cast · Strike · L2 | `sign.cast` `sign.snare` | `bind` `silence` `kick` | 2 · 1 | Aimed at healers and casters first. |
| MP-098 | **Shroud Web** | A field that slows by 40% for 5 s and deals no damage. | T S | No | Ring + Field · Brush · L1 | `sign.snare` `sign.pool` | `bind` `slow` `ground` | 1 · 1 | Drawn in the hostile hue; it sets up other hits. |
| MP-099 | **Unmooring Howl** | A 1.8 s interruptible cast; everyone within 7.5 m is Unmoored for 2 s (cleansable). | E G | Yes | Cast + Nova · Breaker · L3 | `sign.cast` `sign.snare` | `bind` `kick` `pp:kick` | 3 · 2 | The strong control of great elites. *Today:* `st.unmoored`. |
| MP-100 | **Crimp Hold** | A lunge that grabs a non-tank and holds them for 2.5 s. Stagger or stun the grabber, or cleanse the held member. | S E | No | Lane · Strike · L2 | `sign.snare` `sign.rush` | `bind` `grapple` | 3 · 2 | Counts as control: 1.0 s tell, cleansable, never chained. |

### 5.22 Family T: Cleaves (frontal cones and lines) — 6 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-101 | **Wide Sweep** | A 160-200 degree frontal swing after 1.0-1.3 s. Everyone but the tank stays behind it. | T S E G B | No | Wedge · Strike · L2 | `sign.cleft` | `cleft` `frontal` | 1 · 1 | The baseline cleave. |
| MP-102 | **Long Furrow** | A line 10-14 m long through the tank. Never stand behind the tank. | T S E G B | No | Lane · Strike · L2 | `sign.cleft` | `cleft` `lane` | 1 · 1 | Catches healers who hide behind the tank. *Today:* `e.thrall.cleave`, `e.sentinel.sweep`. |
| MP-103 | **Rear Kick** | A rear cone punishes whoever stands directly behind. Melee stand at the flanks. | E G | No | Wedge · Strike · L2 | `sign.cleft` | `cleft` `rear` | 2 · 2 | With Wide Sweep it leaves two flank pockets. |
| MP-104 | **Turning Sweep** | A cone that follows its target until 0.2 s before release. Step out late or dodge through. | E G B | No | Wedge · Breaker · L3 | `sign.cleft` | `cleft` `tracking` | 2 · 1 | Walking out early is futile; companions dodge late. *Today:* `AbilityDef.tracking`. |
| MP-105 | **Triple Fan** | Three cones, left, centre and right, half a second apart. Step into a sector after it fires. | G B | No | Wedge · Breaker · L3 | `sign.cleft` | `cleft` `sequence` | 3 · 2 | Later cones are drawn dimmed. *Today:* `boss cone fans`. |
| MP-106 | **Turned Head** | The boss turns to a random member (a tether shows who) and cleaves there. Everyone clears that wedge. | G B | No | Tether + Wedge · Breaker · L3 | `sign.cleft` `sign.bolt` | `cleft` `random-facing` | 3 · 2 | The tank cannot solve it; every member reads it. *Today:* `CardAim random`. |

### 5.23 Family U: Turning Lights (rotating blades, walls and rays) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-107 | **Sweeping Spoke** | A blade of lanes turns around the boss. Walk with it. | G B | No | Spoke · Breaker · L3 | `sign.beam` | `beam` `rotation` | 2 · 1 | The baseline rotating blade. *Today:* `rotatingSweep`. |
| MP-108 | **Crossing Wall** | A wall crosses the room with one gap. Find the gap. | B | No | Wall · Breaker · L3 | `sign.beam` | `beam` `wall` `gap` | 2 · 1 | At Band 4 and deeper it is Knell strength. *Today:* `tideSweep`. |
| MP-109 | **Counter Spokes** | Two blades turn opposite ways; the safe pockets shrink. | B | No | Spoke · Breaker · L3 | `sign.beam` | `beam` `rotation` | 4 · 3 | Band 4 and deeper. |
| MP-110 | **Tracking Ray** | A beam follows one member slowly and fouls the ground behind it. That member walks it along the edge. | G B | No | Tether + Lane · Strike · L2 | `sign.beam` `sign.pool` `sign.hunt` | `beam` `kite` `pp:post` | 3 · 2 | A placement duty for the chased member. |
| MP-111 | **Closing Ring** | The safe floor shrinks each time it runs in the final phase. | B | No | Band · Strike · L2 | `sign.beam` `sign.pool` | `beam` `arena-denial` | 2 · 1 | Existing rule. *Today:* `shrinkRing`. |

### 5.24 Family V: Skyfall (floor bombing) — 5 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-112 | **Scattered Hail** | Many small circles land at random spots. | E G B | No | Hail · Strike · L2 | `sign.hail` | `hail` `random` | 1 · 1 | The baseline floor bombing. *Today:* `rain`. |
| MP-113 | **Aimed Hail** | A circle under every member plus a few extras. Keep moving; do not overlap. | G B | No | Hail + Mark · Strike · L2 | `sign.hail` `sign.part` | `hail` `aimed` | 1 · 1 | Stand apart so two circles never cover one escape. *Today:* `rainOnParty`. |
| MP-114 | **Marching Hail** | A row of impacts walks across the room. Cross behind it. | G B | No | Hail · Breaker · L3 | `sign.hail` | `hail` `sweep` | 3 · 2 | Read like Crossing Wall, but with gaps in time. |
| MP-115 | **Lingering Hail** | Impacts leave pools. Bait them to the edges. | G B | No | Hail + Field · Strike · L2 | `sign.hail` `sign.pool` | `hail` `ground` `bait` | 2 · 1 | Floor space is the resource. *Today:* `rain with pools`. |
| MP-116 | **Safe Stone** | The whole floor erupts except one or two marked safe circles. | B | No | Plate + Field · Knell · L4 | `sign.hail` `sign.task` | `hail` `inverse` `lethal` | 3 · 2 | The safe circles carry the friendly rim. |

### 5.25 Family W: Shaped Ground (terrain, cover and anchors) — 3 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-117 | **Toppled Cover** | The boss topples scenery, making cover and blocking paths. | B | No | Lane · Strike · L2 | `sign.hold` | `shape` `terrain` | 2 · 1 | Changes navigation; companions re-plan paths. *Today:* `road boss topple`. |
| MP-118 | **Ward Stone** | The bearer takes 80% less while within 5 m of a stone. The tank drags it off. | E G B | No | Aura + Tether · Brush · L0 | `sign.hold` `sign.ward` | `shape` `tank-path` | 3 · 2 | A positioning call for whoever tanks. |
| MP-119 | **Unlit Quarter** | Foes inside an unlit region cannot be struck from more than 6 m outside it. Fight in the light, or bring light in. | T S E | No | Aura · Brush · L0 | `sign.hold` `sign.veil` | `shape` `los` | 2 · 2 | Binds to the existing unlit overlay. *Today:* `unlit overlay`. |

### 5.26 Family X: Last Words (death effects) — 3 rows

| Id | Name | What it does and the answer | Carriers | Int. | Tell · severity · lead | Signs | Tags | Band · Stage | Notes and combinations |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MP-120 | **Dark Burst** | A ring closes on the corpse 1.6 s after death. Step off the body. | T S E | No | Ring · Strike · L2 | `sign.pyre` | `on-death` | 2 · 1 | Existing rule. *Today:* `affix.lastgasp`, `gust death zone`. |
| MP-121 | **Parting Pool** | Leaves a pool for 8 s where it dies. The tank drags kills away from where the party stands. | T S | No | Ring + Field · Strike · L2 | `sign.pyre` `sign.pool` | `on-death` `ground` | 2 · 1 | Kill it at the edge of the fight. |
| MP-122 | **Killer's Mark** | Marks whoever killed it: the next hit on them from its pack is half again as strong. Brace, or let the tank land the last hit. | S E | No | Mark · Strike · L2 | `sign.pyre` `sign.bolt` | `on-death` `aim` | 3 · 3 | A reason not to kill in the wrong order. |

## 6. Packs and waves (required contents C)

### 6.1 The fourteen pack recipes

A recipe says what kinds of bodies stand together. The spawn table of the room still says which creatures fill
those places, so recipes are scene-agnostic (section 6.8). "Trash" means minion and normal bodies.

| Id | Name | John's composition | Bodies (party of five, before the density dial) | Lowest band | Typical place |
| --- | --- | --- | --- | :---: | --- |
| PR-01 | **Rabble** | normal trash cluster | 4 to 6 trash, no Duty | 1 | everywhere |
| PR-02 | **Keyed Rabble** | special with trash | 3 to 5 trash and 1 Duty body | 1 | everywhere |
| PR-03 | **Twin Keys** | special with trash, harder | 2 to 4 trash and 2 Duty bodies with different Duties | 2 | middle |
| PR-04 | **Led Pack** | elite with normal | 1 elite and 2 to 4 trash | 1 | middle, threshold |
| PR-05 | **Hinge Pack** | strong mechanic with normal | 1 **hinge** and 3 to 5 trash. A hinge is a Duty body or elite whose pattern makes the rest of the pack stronger or safer until it is answered: Cast Ward (MP-034), War Cadence (MP-049), Held Line (MP-052), Steady Trickle (MP-042), Shared Feast (MP-051), Returning Hide (MP-037) | 2 | middle, threshold |
| PR-06 | **Escort** | special with elite | 1 elite, 1 or 2 Duty bodies, up to 3 trash | 2 | middle, threshold |
| PR-07 | **Lone Great** | big elite, solo | 1 Great elite | 2 | threshold |
| PR-08 | **Great and Retinue** | big elite, small pack | 1 Great elite and 2 to 4 trash; in Band 4 it may be two Greats with different kits, first two patterns each, and no trash (reject pairs over budget) | 3 | threshold |
| PR-09 | **Rounds** | (patrol) | 3 or 4 walking bodies, at most 1 Duty | 1 | middle |
| PR-10 | **Drop** | (ambush) | 2 or 3 visible and 2 to 4 hidden, revealed by Ambush Drop (MP-047) | 2 | middle |
| PR-11 | **Tide** | normal trash cluster, swarm form | 8 to 10 minions in pairs and 1 Caller or nest | 3 | middle |
| PR-12 | **Gauntlet** | (sealed arena) | waves: Rabble, then Keyed Rabble, then Led Pack or Escort; from Band 3 the last wave may be a Hinge Pack or a Lone Great | 1 | arenas |
| PR-13 | **Court** | (miniboss) | the miniboss and its authored court, unchanged | 1 | miniboss rooms |
| PR-14 | **Boss** | boss | the boss, with depth verses from Band 2 (section 6.7) | 1 | the last room |

A blueprint may name a recipe on a pack (`PackSpec.recipe`). Where it does not, the director draws one by dungeon
phase and band (section 6.6). Existing authored flags map directly: `elite` to Led Pack, `patrol` to Rounds,
`ambush` to Drop, `court` to Court. PR-09 is eligible only on the authored patrol route. Renormalise eligible weights after filtering.

### 6.2 Duties: how an ordinary body becomes the pack's special (AEM-D15)

A **Duty** is a spawn-time overlay on a normal-tier body. It adds one pattern ability, the pattern's sign beside
the health bar, a small Duty crest, 1.5 times health and one more force. It adds no words to the creature's name,
so the frozen roster names are untouched. A creature that already has the pattern natively needs no overlay: the
overlay is how packs get specials before every worldview creature exists.

| Duty id | Name | John's kind | Pattern, Band 1 | Added choices from Band 2 | From Band 3 | Roles that may carry it |
| --- | --- | --- | --- | --- | --- | --- |
| `duty.binder` | **Binder** | crowd control | Cast Net (MP-096) or Shroud Web (MP-098) | Hushing Word (MP-097), Second Chill (MP-090) | Crimp Hold (MP-100) | controller, caster |
| `duty.caller` | **Caller** | calls adds | Shift Call (MP-040) or Raise Hands (MP-041) | Ambush Drop (MP-047) | Steady Trickle (MP-042) | caller, summoner, caster |
| `duty.marksman` | **Marksman** | interruptible targeted high damage | Slow Aim (MP-001) | Forked Verdict (MP-002) | Marked Prey (MP-095) | caster, shooter |
| `duty.dirger` | **Dirger** | interruptible area high damage | Rising Dirge (MP-006) | Wearing Chorus (MP-083) | with Cast Ward (MP-034) | caster |
| `duty.drummer` | **Drummer** | interruptible group buff or amp | Lent Heat (MP-048) or Mending Rite (MP-050) | War Cadence (MP-049), Goad and Bond (MP-053) | Shared Feast (MP-051) | caster, warcaster |
| `duty.stalker` | **Stalker** | targets Damage seats or the healer | Long Lance (MP-003) | Mender's Due (MP-004), Weak Link (MP-005), Backline Dive (MP-027) | Killer's Mark (MP-122) | shooter, skirmisher |
| `duty.runner` | **Runner** | charge | Lane Charge (MP-021) or Far Leap (MP-022) | Pinning Pounce (MP-025), Herd Run (MP-024) | Dragging Charge (MP-026) (elites only) | charger, skirmisher, frontliner |
| `duty.heaver` | **Heaver** | knockback | Shove Cone (MP-028) or Hook Line (MP-031) | Blast Back (MP-029) (elites only) | Flintlift (MP-030) | brute, frontliner |
| `duty.shellbearer` | **Shellbearer** | high shields | Lent Shell (MP-035) or Facing Guard (MP-036) | Returning Hide (MP-037), Held Line (MP-052), Standing Ward (MP-038) (elites only) | Ward Stone (MP-118) (elites only) | bulwark, guardian, caster |

Rules: the director picks the Duty first, then a body in the pack whose worldview role is in the last column, then
the pattern for the band. One body carries one Duty. Binder is the pack's single control source. Caller is
never drawn in Solo. An elite may carry a Duty too; it then gains no health, only the pattern.

**Where worldview creatures carry a pattern natively (PROVISIONAL, MB-243).** The 60 creatures of the worldview
design are not in the tree at this tip. When they land, each one's signature should be bound to a pattern instead
of an overlay. Suggested bindings, by the role the worldview gives them: Shift Whistler and Watch-Horn Sentry to
Shift Call (MP-040); Brinecoil Netcaster to Cast Net (MP-096); Brinecoil Ebbsinger to Rising Dirge (MP-006); Scriptorium Lector
to Hushing Word (MP-097); Saddlebound Lancer and Clinker Tusker to Lane Charge (MP-021); Vigil Pavisier to Facing Guard (MP-036);
Pallweaver to Shroud Web (MP-098); Gravekelp Snare to Crimp Hold (MP-100); Ossuary Hurler to Long Lance (MP-003); Charnel Precentor
to War Cadence (MP-049); Cloister Pard to Pinning Pounce (MP-025); Kindling to Lit Runners (MP-045); Sallow Leech-Keeper to
Tithe Drain (MP-092); Parapet Grotesque to Stone Creep (MP-091); Garth Aurochs to Herd Run (MP-024); Pit Drover to
Goad and Bond (MP-053); Brinecoil Tidewarden to Lent Shell (MP-035); Umbral Whisperer to Averted Eyes (MP-075).

**Worldview traits already in the sim** map one to one: `split` is Death Brood (MP-043), `bond` is Goad and Bond (MP-053),
`reassemble` is Rising Fallen (MP-044), `aura` is Held Line (MP-052), `phase` is Backline Dive (MP-027), `mw.call` is
Shift Call (MP-040) and `mw.summon` is Raise Hands (MP-041).

### 6.3 Great elites: the "big elite" without a new tier (AEM-D14, AEM-D34)

A **Great** elite is an ordinary elite definition spawned with a rank. The definition keeps its 900 health, so the
worldview's bands and tests still hold. The rank gives, at spawn:

| Property | Value |
| --- | --- |
| Health | 2.5 times the elite's (through the existing spawn health multiplier) |
| Damage | 1.15 times |
| Size | 1.35 times, with a Great crest left of the health bar |
| Forces | 14 (an elite is 6) |
| Poise | 2 times; a stagger still works and is the party's burst window |
| Movement | cannot be knocked back or pulled |
| Hard control | the party's stuns, roots and silences do not land (as on a miniboss); slows do |
| Kit | one of ten authored kits below, shown as signs |
| Marker | the entity tags `rank.great` and `kit.<name>`, which are replicated today |

A kit lists four patterns in order. A Great fields the first two in Band 2, three in Band 3 and all four in
Band 4. The last column is the ask weight (section 6.4) at two, three and four patterns.

| Kit id | Name | Character | First two (Band 2) | Third (Band 3) | Fourth (Band 4) | Ask |
| --- | --- | --- | --- | --- | --- | --- |
| `great.anvilhand` | **Anvilhand** | A tank trial: heavy hits and a stacking guard break | Heavy Blow (MP-077), Notched Guard (MP-078) | Pressure Wave (MP-010) | Last-Quarter Surge (MP-054) | 3 · 5 · 6 |
| `great.tollstand` | **Tollstand** | A warded body that makes the party soak | Standing Ward (MP-038), Counted Circle (MP-060) | Wide Sweep (MP-101) | Tank's Portion (MP-062) | 2 · 3 · 5 |
| `great.hailwright` | **Hailwright** | Floor bombing and one blow nobody can stop | Scattered Hail (MP-112), Heavy Peal (MP-007) | Lingering Hail (MP-115) | Checker Fall (MP-019) | 3 · 4 · 6 |
| `great.bellowsbreath` | **Bellowsbreath** | Throws, bait pools and the strongest howl | Blast Back (MP-029), Seeded Ground (MP-016) | Unmooring Howl (MP-099) | Low Swell (MP-020) | 2 · 4 · 5 |
| `great.lanebreaker` | **Lanebreaker** | Charges in rows | Lane Charge (MP-021), Rear Kick (MP-103) | Wall-to-Wall (MP-023) | Dragging Charge (MP-026) | 2 · 4 · 6 |
| `great.rollkeeper` | **Rollkeeper** | A retinue that guards its keeper | Warded While Attended (MP-039), Raise Hands (MP-041) | Passing Fury (MP-056) | Sworn Retinue (MP-046) | 1 · 3 · 4 |
| `great.marrowtithe` | **Marrowtithe** | Bleeds, rot and stolen health | Gnawing Mark (MP-086), Cleansable Rot (MP-087) | Weak Link (MP-005) | Shared Feast (MP-051) | 1 · 3 · 5 |
| `great.stillgaze` | **Stillgaze** | A facing wall that turns its watchers to stone | Facing Guard (MP-036), Long Furrow (MP-102) | Stone Creep (MP-091) | Double Beat (MP-082) | 1 · 3 · 5 |
| `great.wakewalker` | **Wakewalker** | Ground that follows it and pulls you in | Trailing Wake (MP-015), Hook Line (MP-031) | Inward Draw (MP-032) | Creeping Floor (MP-017) | 2 · 4 · 5 |
| `great.clampwright` | **Clampwright** | A mixed kit that hunts the back row | Turning Sweep (MP-104), Wearing Chorus (MP-083) | Mender's Due (MP-004) | Pinned Guard (MP-081) | 3 · 5 · 7 |

Any elite may take any kit, with two limits: a kit with a charge needs a body that walks, and Stillgaze is offered
only to stone creatures. A Great never carries a Duty as well. A kit holds at most one control pattern.

### 6.4 The ask budget and the interrupt budget (AEM-D18)

**Ask weight** of a pattern: Brush 0, Strike 1, Breaker 2, Knell 4. A pack's ask is the sum over the distinct
patterns its bodies carry.

| Limit | Band 1 | Band 2 | Band 3 | Band 4 |
| --- | ---: | ---: | ---: | ---: |
| Ask per pack (and per arena wave) | 3 | 4 | 6 | 8 |
| Breaker patterns per pack | 1 | 1 | 2 | 3 |
| Knell patterns per pack | 0 | 0 | 0 | 0 (bosses only) |
| **Interrupt budget:** interruptible casts a pack may start per 10 s, party of five | 1 | 2 | 3 | 4 |
| The same, party of three | 1 | 1 | 2 | 2 |
| Distinct patterns a boss may run in one phase | 4 | 5 | 6 | 7 |

The interrupt budget is enforced by cast cooldowns and by a shared pack timer, not by removing bodies. The design
target, to be measured in Stage 1, is that four companions alone stop between two and three casts per 10 s once
slips, reach and rule 3 of section 4.4.1 are counted. From Band 3 a pack asks for more than that, which is what
makes the human's kick matter.

In Solo every limit is that of the band below (Band 1 stays Band 1), Caller is never drawn, and control durations
keep the worldview's Solo factor.

### 6.5 The conflict table

The director rejects a draw, and the tank refuses a merge (gate 9), when the union of patterns breaks a rule.

| # | Rule |
| --- | --- |
| C1 | One control source per fight: at most one pattern tagged `bind` among all engaged bodies. |
| C2 | A gather pattern (`soak`) and a spread pattern (`part`) from different bodies must not be able to resolve within 6 s of each other. On one body the script orders them. |
| C3 | A throw (family E) or a draw (family F) is allowed with fouled ground (family C) only if the room has 120 degrees of clean exit arc. |
| C4 | Stand Fast (MP-076) never overlaps any tell whose answer is `leave`. Averted Eyes (MP-075) never overlaps Turned Head (MP-106). |
| C5 | At most one `tank-path` pattern per fight (Trailing Wake (MP-015), Held Line (MP-052), Ward Stone (MP-118)): the tank can walk only one way. |
| C6 | Cairnshadow (MP-013), Slow Giant (MP-094) and Herd Run (MP-024) are drawn only in rooms that afford them (section 6.8). |
| C7 | At most one muster source that keeps adding bodies (Steady Trickle (MP-042), Sworn Retinue (MP-046)) per fight; Shift Call (MP-040) never in a pack within call range of a Great elite. |
| C8 | Returning Hide (MP-037) and Kin's Wrath (MP-055) never in the same pack (one says stop, the other says kill together). |
| C9 | Two patterns that both target the healer (Mender's Due (MP-004), Backline Dive (MP-027), Hushing Word (MP-097)) only from Band 3. |
| C10 | No pattern may appear in a combination before the party has met it alone in this run (the first-meet rule, AEM-D19), in Bands 1 and 2. |

### 6.6 Selection by Seal Depth and by place in the dungeon

**Dungeon phase.** A corridor pack's phase comes from its room's position: **Approach** is the first third of the
rooms, **Threshold** the last third before the boss, **Middle** the rest.

**Recipe weights** (percent; each row sums to 100):

| Phase | Band | Weights |
| --- | :---: | --- |
| Approach | 1 | Rabble 60, Keyed Rabble 40 |
| Approach | 2 | Keyed Rabble 45, Rabble 35, Led Pack 20 |
| Approach | 3 | Keyed Rabble 40, Led Pack 25, Rabble 20, Twin Keys 15 |
| Approach | 4 | Keyed Rabble 35, Led Pack 30, Twin Keys 25, Rabble 10 |
| Middle | 1 | Keyed Rabble 40, Rabble 30, Led Pack 25, Rounds 5 |
| Middle | 2 | Keyed Rabble 30, Led Pack 20, Rabble 15, Twin Keys 10, Hinge Pack 10, Escort 5, Rounds 5, Drop 5 |
| Middle | 3 | Keyed Rabble 20, Twin Keys 15, Led Pack 15, Hinge Pack 15, Rabble 10, Escort 10, Rounds 5, Drop 5, Tide 5 |
| Middle | 4 | Hinge Pack 20, Keyed Rabble 15, Twin Keys 15, Escort 15, Led Pack 10, Tide 10, Rabble 5, Rounds 5, Drop 5 |
| Threshold | 1 | Led Pack 60, Keyed Rabble 40 |
| Threshold | 2 | Led Pack 30, Hinge Pack 25, Escort 25, Lone Great 20 |
| Threshold | 3 | Escort 30, Lone Great 25, Great and Retinue 25, Hinge Pack 20 |
| Threshold | 4 | Great and Retinue 45, Escort 25, Hinge Pack 15, Lone Great 15 |

**The first-meet rule (AEM-D19).** The run keeps the set of patterns the party has faced. In Bands 1 and 2 a
recipe that would combine two patterns the party has not yet met alone is re-drawn as Keyed Rabble carrying one of
them. Each dungeon therefore teaches before it tests.

### Band 1 founding native exceptions (John t726u, December 8, 2026)

Only the following authored formations may exceed §6.4 and C10. Match the entire final body multiset, dungeon, depth, site and any listed seed. No overlay, extra pattern or other conflict is exempt. MP-011 is retained below its library band **only** as the listed native quake. The first-meet exemption covers only unseen members of that exact pattern set; the encounter never teaches those patterns as solitary exposures. All §9.5 tolerances remain unchanged.

| Room / phase / authored site | Depth and seed | Exact final members | Native patterns | Ask (over 3) | Breakers (over 1) |
| --- | --- | --- | --- | ---: | ---: |
| gallery@65,81 / Middle / authored elite in Shift Court | 1, 2; any seed | 1 × `mob.ember.crusher`, 2 × `mob.ember.slinger` | MP-079, MP-011 | 4 (+1) | 2 (+1) |
| gallery@79,73 / Middle / authored elite in Shift Court | 1, 2; any seed | 1 × `mob.ember.crusher`, 2 × `mob.ember.slinger` | MP-079, MP-011 | 4 (+1) | 2 (+1) |
| crucible#wave6 / Threshold / PR-12 final Led wave | 1, 2; any seed | 1 × `mob.ember.crusher`, 2 × `mob.ember.slinger` | MP-079, MP-011 | 4 (+1) | 2 (+1) |
| gallery@65,81 / Middle / authored elite in Shift Court | 1; 242 | 1 × `mob.ember.crusher`, 2 × `mob.ember.thrall`, 1 × `mob.ember.acolyte` | MP-079, MP-011, MP-102, MP-001, MP-048 | 8 (+5) | 3 (+2) |
| gallery@79,73 / Middle / authored elite in Shift Court | 1; 242 | 1 × `mob.ember.crusher`, 2 × `mob.ember.slinger`, 1 × `mob.ember.acolyte` | MP-079, MP-011, MP-001, MP-048 | 7 (+4) | 3 (+2) |

Native bindings: `mob.ember.crusher`: `e.crusher.slam` → MP-079, `e.crusher.quake` → MP-011; `mob.ember.thrall`: `e.thrall.cleave` → MP-102; `mob.ember.acolyte`: `e.acolyte.bolt` → MP-001, `e.acolyte.stoke` → MP-048; `mob.ember.slinger`: no registered ask. Seed 242 depth 1 Gallery anchors correspond to packs 1004 and 1005 respectively. Optional pack 1006 is excluded.

On official main `a2e923f`, the Crucible has six streams; only stream 6 is the founding elite. Three other authored formations need C10 alone. The exact sites follow (one-based wave indices; depths 1–2, any seed). All have ask 3/3, Breakers 1/1, zero excess on both. Only the two named patterns may co-occur before being taught; the exception does not confer discovery.

- `dg.emberfall` Approach `bellows#wave1`: 1 × `mob.ember.acolyte`, 1 × `mob.ember.slinger`; `e.acolyte.bolt` → MP-001, `e.acolyte.stoke` → MP-048.
- `dg.emberfall` Approach `bellows#wave2`: 1 × `mob.ember.acolyte`, 1 × `mob.ember.slinger`; `e.acolyte.bolt` → MP-001, `e.acolyte.stoke` → MP-048.
- `dg.emberfall` Approach `bellows#wave3`: 1 × `mob.ember.acolyte`, 1 × `mob.ember.slinger`; `e.acolyte.bolt` → MP-001, `e.acolyte.stoke` → MP-048.
- `dg.reliquary` Threshold `choir#wave1`: 1 × `mob.tide.chanter`; `e.chanter.dirge` → MP-006, `e.chanter.veil` → MP-035.
- `dg.reliquary` Threshold `choir#wave2`: 1 × `mob.tide.chanter`; `e.chanter.dirge` → MP-006, `e.chanter.veil` → MP-035.
- `dg.reliquary` Threshold `choir#wave3`: 1 × `mob.tide.chanter`; `e.chanter.dirge` → MP-006, `e.chanter.veil` → MP-035.
- `dg.reliquary` Threshold `choir#wave4`: 1 × `mob.tide.chanter`; `e.chanter.dirge` → MP-006, `e.chanter.veil` → MP-035.
- `dg.moonwake` Middle `scriptorium@52,125`: 1 × `mob.moon.templar`, 1 × `mob.moon.cantor`, 1 × `mob.moon.vigilant`; `e.templar.charge` → MP-021, `e.cantor.reproach` → MP-001.
- `dg.moonwake` Middle `scriptorium@44,139`: 1 × `mob.moon.templar`, 1 × `mob.moon.cantor`, 1 × `mob.moon.vigilant`; `e.templar.charge` → MP-021, `e.cantor.reproach` → MP-001.

**The density dial (AEM-D17).** Today's packs are sparse: a corridor pack for a party of five is 3 to 5 bodies and
the cap is 7. The dial adds bodies and thins each one, so a pull reads as a crowd while the pack's total health
and damage stay where the par times were measured.

| Knob | Today | Band 1 | Band 2 | Band 3 | Band 4 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `bodyMult`: trash bodies per pack, against today | 1.00 | 1.25 | 1.40 | 1.55 | 1.70 |
| `packCap`: most bodies in one pack | 7 | 8 | 9 | 10 | 10 |
| `packHealthMult`: pack total health and damage, on top of depth scaling | 1.00 | 1.00 | 1.05 | 1.10 | 1.15 |
| Per-body health and damage factor for trash (`packHealthMult ÷ bodyMult`) | 1.00 | 0.80 | 0.75 | 0.71 | 0.68 |
| Typical corridor pack, party of five | 3-5 | 4-6 | 4-7 | 5-8 | 5-9 |
| Share of packs with at least one Duty | — | 40% | 55% | 70% | 80% |
| Great elites per dungeon | 0 | 0 | 1 | 1 or 2 | 2 |
| Share of added bodies that are minions, in pairs | — | 60% | 60% | 50% | 40% |

- Elites, Great elites and Duty bodies are not multiplied and not thinned.
- Density preserves ordinary trash forces (rank exceptions: +1 for Duty, 14 for Great): each thinned body is worth its forces divided by `bodyMult`, through the existing
  spawn-time forces override. The forces percentage and the forces requirement therefore do not move.
- The time limit is unchanged. Band 1 is health-neutral by construction; Bands 2 to 4 add 5% per band, and the
  bot clear-time gate (within 10%, from the worldview package) is re-run at Depths 1, 4, 8 and 12.
- The fight-wide cap of 14 bodies is unchanged.
- In a party of three `packCap` is 7, 7, 8, 8.

All of these numbers live in one tuning block (`TUNING.density`) so Astra can move them without touching code.

### 6.7 Bosses: depth verses (AEM-D16)

A **depth verse** is one extra deck card, bound to a library pattern, that joins a boss's deck from a given band.
Depths 1 and 2 are untouched, so today's beatability test (G20) and the worldview's "no boss mechanic changes"
hold where they were measured. Each boss gets one verse per band from 2 to 4 (planned later-stage assignments):

| Boss | From Band 2 (Depth 3) | From Band 3 (Depth 6) | From Band 4 (Depth 10) |
| --- | --- | --- | --- |
| `boss.dross` | Seeded Ground (MP-016) | Tank's Portion (MP-062) | In-and-Out (MP-012) |
| `boss.vharn` | Lingering Hail (MP-115) | Counted Circle (MP-060) | Closing Bell (MP-058) |
| `boss.abbot` | Washing Pool (MP-067) | Snuff the Lights (MP-068) | Soak Relay (MP-063) |
| `boss.ysolde` | Cleansable Rot (MP-087) | Two Marks (MP-072) | Counter Spokes (MP-109) |
| `boss.bellwarden` | Heavy Peal (MP-007) | Stand Fast (MP-076) | Closing Bell (MP-058) |
| `boss.eclipsed` | Hollow Ring (MP-011) | Safe Stone (MP-116) | Counted Order (MP-074) |
| `boss.cinderhorn` | Blast Back (MP-029) | Wall-to-Wall (MP-023) | Slow Giant (MP-094) |
| `boss.unbridled` | Echoing Pulse (MP-009) | Turned Head (MP-106) | Shared Fray (MP-085) |
| `boss.wickless` | Lit Runners (MP-045) | Snuff the Lights (MP-068) | Carry the Calm (MP-069) |
| `boss.burgrave` | Warded While Attended (MP-039) | Sworn Retinue (MP-046) | Many Bowls (MP-061) |
| `boss.hosteller` | Shared Blow (MP-059) | Place the Seals (MP-071) | Soak Relay (MP-063) |
| `boss.halflit` | Sweeping Spoke (MP-107) | Tracking Ray (MP-110) | Counter Spokes (MP-109) |

These are starting assignments. Before binding one, Astra checks the boss's existing deck for a card that already
does the same job, in which case the existing card is bound to the pattern (metadata only) and the next eligible, nonduplicate row in the
same family is used as the verse; exhausted families are OPEN (Q-r2-verses). Q-r2-fairness: Heavy Peal and Closing Bell conflict with the existing interruptibility rule; do not ship these verses pending resolution. The remaining rules are: no stun or root from a boss, summoned
bodies are boss adds and never trash ids, unavoidable party-wide damage stays under 8% of the reference health per
second, and Knell verses (Closing Bell (MP-058), Safe Stone (MP-116)) meet the Knell lead floor.

Existing boss content is also **bound** to patterns in Stage 1, with no behaviour change: the signature casts to
Final Verse (MP-008), the ward intermissions to Warded While Attended (MP-039), the enrage to Mounting Wrath (MP-057), spread and
stack marks to Parting Burst (MP-064) and Shared Blow (MP-059), and the hazard patterns to Sweeping Spoke (MP-107),
Crossing Wall (MP-108), Scattered Hail (MP-112), Aimed Hail (MP-113) and Closing Ring (MP-111).

### 6.8 The scene contract (PROVISIONAL, MB-244)

Patterns and recipes never name a scene. A pattern may declare **needs**; a room declares what it **affords**,
computed once from its layout:

| Token | A room affords it when |
| --- | --- |
| `open:12`, `open:16` | it holds a clear disc of that diameter in metres |
| `run:12` | it holds a clear straight lane 12 m long and 3 m wide |
| `cover:2` | it has at least two props that block line of sight |
| `edge` | it has at least 20 m of wall the party can stand against |
| `exit:120` | from its centre, 120 degrees of arc lead to clear floor |

If the room does not afford a drawn pattern, the director draws the next pattern in the same Duty row or Great
kit. Exhaustion rejects the choice; retry another eligible recipe and fall back to ordinary Rabble. New scenes need to do nothing except have a layout.

## 7. Telegraphs (required contents D)

### 7.1 Sixteen tell classes

Every pattern is announced through one or more of these. The first twelve are ground or world shapes and are drawn
at the exact size the sim will hit, as today. Token ids are `mech.tell.<class>`; the Folio uses them as glyphs.

| Class | What it marks | How it is drawn | How time is shown |
| --- | --- | --- | --- |
| **Ring** `ring` | a ground circle that will be hit | a rim and a fill that grows from the centre to the rim | the fill reaching the rim |
| **Wedge** `wedge` | a cone from a body | a rim and a fill that grows from the point outward | the fill reaching the rim |
| **Lane** `lane` | a straight strip | a rim and a fill that runs along the strip from its source | the fill reaching the rim |
| **Band** `band` | a ring with a safe middle, or a wave that travels outward | inner and outer rims | the fill reaching the rim |
| **Nova** `nova` | a circle fixed on its caster | a rim with short ticks pointing outward, moving with the caster | the fill reaching the rim |
| **Field** `field` | ground that stays dangerous | a diagonal hatch with a steady rim | steady (no countdown) |
| **Mark** `mark` | a marker on a member | a glyph over the head and a small ring at the feet | the feet ring closing |
| **Tether** `tether` | a line joining two bodies | a line of sharp segments | steady (no countdown) |
| **Plate** `plate` | ground that wants bodies on it | a rounded, dashed rim in the friendly hue with chevrons pointing in | the dashed rim closing to solid |
| **Spoke** `spoke` | lanes turning about a centre | lanes, a curved arrow for the direction, and a faint copy of the next half second | the fill reaching the rim |
| **Wall** `wall` | a wall crossing the room | a lane with its gap bracketed in the friendly hue | the fill reaching the rim |
| **Hail** `hail` | many small rings | rings, each with a shadow dot that shrinks to the centre as the impact nears | the fill reaching the rim |
| **Cast** `cast` | a cast bar with no ground shape | the cast bar: open frame when it can be interrupted, closed frame with a pin when it cannot, the sign glyph at its left end | the bar filling |
| **Body** `body` | the creature itself | a pose and a glow on the limb or weapon | steady (no countdown) |
| **Aura** `aura` | a standing ring around a body | a thin steady ring in the hostile hue with its sign, never filled like danger | steady (no countdown) |
| **Omen** `omen` | a cue on the boss frame | a tick on the boss health bar for a threshold, or an arc closing round the boss crest for a timer | the arc closing, or the health bar reaching the tick |

Details that the one-line drawings leave out: **Lane**: a charge adds chevron notches along both edges. **Band**: a travelling wave shows a faint copy of where it will end. **Field**: it fades during its last second. **Mark**: the glyph is the answer token (gather, scatter, post, pips for a count). **Tether**: it thins with distance when distance is the answer. **Plate**: empty sockets on the rim fill as members step in. **Body**: used alone only for Brush and Strike.

**The shared grammar** (from the graphic UI design; PROVISIONAL on MB-246 reaching main). Hostile shapes have
sharp corners and the hostile hue `#FF5A36` over a dark underlay. Anything the party should stand **in** has
rounded corners and the friendly hue `#5FD6B4`. Meaning is carried by the corner shape, the rim and the glyph;
colour only confirms it. A harmless set-up (a pull that does no damage, a slowing web, an enemy aura) uses the
hostile hue as an outline only, with no fill.

### 7.2 Four severities and their lead times (AEM-D22, AEM-D23)

Severity is an authored label about intent. It is checked against the pattern's damage at Depth 1 on the
reference member of 950 health that the existing fairness test already uses.

| Severity | Means | Depth 1 damage on the 950 reference | Hard floor: first frame of the tell to the hit (tested) | Target for new content | Floor when quickened or enraged |
| --- | --- | --- | ---: | ---: | ---: |
| **Brush** | Costs little; often a set-up for something else | up to 60, or none | 0.5 s | 0.6 to 1.0 s | 0.5 s |
| **Strike** | A real mistake, survivable | 61 to 330 | 0.6 s; 1.0 s when above 110 (today's rule) | 0.8 to 1.4 s | 0.6 s |
| **Breaker** | Needs an answer: a cooldown, a kick, a place to stand. Party-fail penalties qualify; control follows its own MW-D10 tell and grace rules at any severity. | 331 to 760 | 1.0 s | 1.2 to 2.0 s | 0.6 s (today's rule); 0.8 s for new content |
| **Knell** | Kills or wipes if unanswered | above 760, or lethal by design | 2.0 s; 2.6 s when it is a cast | 2.0 to 3.5 s | 1.4 s |

Lead band codes used in section 5: **L0** standing (visible the whole time it is active), **L1** to **L4** the
four rows above.

Rules that go with the table:

- **Depth never shortens a warning.** Deeper runs raise damage, density and combinations. Lead times, tell sizes
  and tell colours within a given authored severity are the same at Depth 1 and Depth 30. Adaptive aggression may shorten cooldowns, never leads.
- **The existing fairness tests stay as they are.** The floors above are additional and never weaker.
- **Interruptible casts** last at least 1.2 s; a cast that is held for the human lasts at least 1.6 s, so the
  human normally has more than a second before the cover point; a control cast lasts at least 1.6 s (worldview rule).
- **Existing channels:** Dirge and Reproach retain their 1.0 s wind-up. Measure the held window through the last interruptible damage tick, not just the wind-up; report both under Q5. Check authored band overrides against their lead floors (including Band 3+ signatures); apply Q5 binding downgrade if the existing cast is shorter than 2.6 s.
- **A way out must exist.** For every pattern whose answer is `leave`, the lead must be at least the Depth 1
  reaction delay (0.32 s) plus the time a member at the shape's centre needs to walk out at base speed, unless the
  shape can be dodged through. A test computes this from the shape (section 9.5).
- **Sequences show their future (AEM-D25).** When a pattern fires shapes in an order (In-and-Out (MP-012),
  Checker Fall (MP-019), Wall-to-Wall (MP-023), Triple Fan (MP-105)), later shapes are drawn from the start as dim outlines at
  40% with one, two or three pips for their order, and become full tells on their own lead. Measure each hazard floor from its full tell; a dim preview is additional notice.
- **Existing abilities** are bound to the severity their Depth 1 damage gives. If an existing ability's lead is
  under the floor for that severity, Stage 1 reports it and binds it one severity lower instead of changing the
  ability; the report goes to John (Q5).

**How severity is drawn: the rim ladder.** Token ids `mech.rim.<severity>`.

| Severity | Rim | Fill | Extra |
| --- | --- | --- | --- |
| Brush | one thin rim | none, or 35% | nothing |
| Strike | one rim | grows to the rim | nothing |
| Breaker | two rims | grows to the rim | four inward teeth on the rim, and the pattern's sign at the centre of the shape |
| Knell | three rims | grows to the rim | teeth all round, the sign at the centre, and a **countdown ladder**: five rungs along the rim (and beside the cast bar) that go dark one by one, each a fifth of the lead; the screen edge pulses once when it starts |

With reduced motion on (G-D9) fills do not animate: the rim count, the teeth and the ladder still show, and the
ladder's rungs switch off without easing. The screen-edge pulse becomes a static border for the lead.

**Sound (optional, Stage 2).** One cue per severity when a tell starts, from the existing effects set: none for
Brush, a tick for Strike, a thud for Breaker, a low bell for Knell. No new assets are required for Stage 1.

**Text.** A tell carries no words. The only text near a tell is what the graphic UI rules already allow in combat:
the cast name on a cast bar and the boss name. In the Folio, a pattern's method line follows the emphasis rules of
that design: magnitudes bold, the trigger underlined, at most two emphasised fragments per line, and in zh-CN
weight and underline only.

### 7.3 What companions may see (AEM-D24)

**The same-page rule:** a companion may act only on what a human at the same spot could see at that moment, and
everything a companion acts on must be drawn for humans.

| Information | A human sees it | A companion may use it |
| --- | --- | --- |
| A ground tell or cast bar | from its first frame | from its first frame plus its reaction delay (SD-R1 to SD-R3); never earlier |
| Who a random target will be | when the mark or tether appears | at that moment, not before |
| A boss's next deck card | never | never |
| Omen timers and thresholds | on the boss frame | yes |
| Hidden bodies before an Ambush Drop | no | no: the tank counts only visible bodies when it judges a pull |
| A faded or veiled body | no | no: it cannot be targeted or planned around |
| An enemy's cooldowns | no | no. Rule 3 of section 4.4.1 uses only "this caster is alive and has that pattern", which the signs show |
| How hard a hit will be | roughly, from the severity rim | precisely, from `estimateHit`. This is the one place a companion knows more; it only affects which defensive it presses |
| A tell behind the camera | not directly | yes. To close the gap, Breaker and Knell tells outside the view get a rim-coloured pointer at the screen edge with the pattern's sign (new, Stage 2) |

**How this meets the mistake model.** Reaction delays come first and slips second: a companion that reacted in
time can still slip, and a companion cannot slip on something it has not yet "seen". Because leads never shrink
with depth while Drill rises, companions get better with depth through their own reactions alone. No pattern may
rely on a companion's delay to be fair: the "way out" rule above is computed with the slowest delay.

## 8. Health-bar signs and the Field Folio (required contents E)

### 8.1 The token set (AEM-D26)

All tokens are flat glyphs under the graphic UI icon rules: a 64 by 64 grid, 4-unit margins and strokes, at most
three flat tones and one accent, readable at 16 px, shipped at 16, 24, 32 and 48 px, original procedural vector
paths, no emoji and no bitmaps. This document proposes the tokens and their meanings; the drawings below are
briefs for the art track, which produces the final paths.

**Signs** (`mech.sign.<token>`): thirty, plus `mech.sign.more` (three pips in a row) for overflow.

| Token | Brief | Says | Families |
| --- | --- | --- | --- |
| `cast` | an open frame with a gap in its top edge | it has a cast worth stopping | A B G H I N P Q R S |
| `bolt` | one arrowhead pointing at a dot | it aims at one member | A T X |
| `burst` | a ring with four outward spikes | it hits the whole party or everything near it | B F |
| `cleft` | a quarter-pie wedge | it cleaves in front (or behind) | O T |
| `pool` | a flat ellipse, hatched | it fouls the ground | C F M S U V X |
| `rush` | two chevrons in a row | it charges or leaps | D R S |
| `fling` | a chevron pushing a dot along an arc | it throws members | E |
| `drag` | a hook | it pulls members to it | D F |
| `ward` | a slab with a chamfered top | it shields itself or others | G I M W |
| `muster` | three pips in a triangle | it brings more bodies | G H |
| `spur` | a chevron rising over a bar | it strengthens its allies | H I |
| `mend` | a droplet with a notch rising from it | it heals its allies | I |
| `drain` | a droplet with an arrow leaving it | it steals health | I Q |
| `rage` | three rising teeth | it enrages | I J |
| `lock` | a closed frame with a pin | its big cast cannot be interrupted | B J N R |
| `share` | two chevrons closing on a dot | gather to split it | K |
| `part` | two chevrons leaving a dot | spread out for it | A B L N O P Q V |
| `task` | a rounded plate with a socket | the party must do a floor task | M V |
| `post` | a stake with a pennon | members get places to stand | K L N |
| `maul` | a block dropping on a bar | it hits its target very hard | K O |
| `fray` | a bar with stacked notches | it stacks damage taken | O P |
| `rot` | a dot with three ticks below it | it leaves a lasting harm to cleanse or heal | G P Q |
| `hunt` | a loop that ends in a point | it chases one member | A D R U |
| `snare` | a closed knot | it binds: root, silence, hold, stone | D N O Q S |
| `beam` | a line with a turning arrow | it sweeps a blade, wall or ray | U |
| `hail` | three falling diamonds | it bombs the floor | C V |
| `hold` | a standing stone | terrain matters: cover, stones, dark | B W |
| `pyre` | a cross over a small ring | it does something when it dies | H X |
| `fuse` | a dot with a short lit line | it runs at you and bursts | H |
| `veil` | a dashed half circle | it hides, fades or ambushes | D H W |

**Rank crests:** `mech.rank.duty` (one small chevron) and `mech.rank.great` (two stacked chevrons), drawn left of
the health bar where the elite crest sits today.

**Answers** (`mech.answer.<token>`): sixteen. They appear on Marks, in the Folio and on the pause-screen inspect.

| Token | Brief | Means |
| --- | --- | --- |
| `leave` | an arrow leaving a filled shape | get out of the marked ground |
| `enter` | an arrow entering a rounded shape | stand inside the marked ground |
| `gather` | three dots closing together | stack on the marked member |
| `scatter` | three dots moving apart | spread away from each other |
| `interrupt` | a bar snapped in two | interrupt the cast |
| `brace` | a slab in front of a dot | use a defensive, a shield or a heal before it lands |
| `turn` | a curved arrow round a dot | move or face the enemy so it points elsewhere |
| `hide` | a dot behind a block | break line of sight |
| `hop` | a dot arcing over a line | jump over it |
| `kill` | a dot with a cross through it | kill this body first |
| `bind` | a dot inside a knot | root, stun, slow or taunt it |
| `cleanse` | a dot shedding a tick | remove the harm from a member |
| `purge` | a slab shedding a tick | strip the buff from the enemy |
| `post` | a dot on a stake | go to your assigned place |
| `still` | a dot inside a square | stop moving and stop casting |
| `flee` | a dot ahead of a loop | keep away from what is chasing you |

**Tell classes** (`mech.tell.*`, sixteen) and **severity rims** (`mech.rim.*`, four) complete the set:
31 + 2 + 16 + 16 + 4 = **69 tokens**.

**Relation to the cue glyphs of the graphic UI branch (PROVISIONAL, MB-246).** That branch has twelve
`cue.mech.*` glyphs for the moment of a cast. Signs are standing facts about a body; cues are "now". Where both
mean the same thing they share one drawing: `sign.muster` with
`cue.mech.add`, `sign.rage` with `cue.mech.enrage`, `sign.share` with
`cue.mech.soak` and `cue.mech.stack`, `sign.part` with `cue.mech.spread`, `sign.maul` with `cue.mech.tankbuster`,
`sign.fray` with `cue.mech.vulnerable`, `answer.leave` with `cue.mech.avoid`, `answer.hop` with `cue.mech.low`,
`answer.interrupt` with `cue.mech.interrupt`. If that branch lands first, `mech` registers as a pack there and aliases
those matching tokens. If this package lands first, it ships `src/ui/glyphs/mech.ts` on its own and the alias is made
when the branch arrives.

### 8.2 The sign strip beside a health bar (AEM-D27)

| Where | Most signs | Size |
| --- | ---: | ---: |
| Nameplate of plain trash | 1, and only while it is the viewer's target or is using that pattern | 16 px |
| Nameplate of a Duty body | 2 | 16 px |
| Nameplate of an elite, a Great elite or a miniboss | 3, after the rank crest | 16 px |
| Target frame | 5 | 24 px |
| Boss frame | 6: the current phase's signs lit, later phases dim | 24 px |

**Order when a body has more patterns than places:**

1. **Live first.** A pattern that is casting or active right now.
2. **Severity,** Knell down to Brush.
3. **The viewer's seat.** A tank sees `maul, cleft, fray, rage, ward` first; a healer `rot, burst, drain, snare,
   share`; a Damage seat `cast, muster, spur, ward, hunt`. Each client orders for its own player; nothing is sent.
4. **Library order,** so the strip is stable.

**Stacking.** Two patterns with the same sign show it once. If signs remain after the last place, the last place
shows `sign.more`. The Folio always shows all of them.

**States,** using the frame grammar of the graphic UI design:

| State | Drawn as |
| --- | --- |
| Idle | the bare glyph at 80% |
| Live and you can act (an interruptible cast, a soak to enter) | brightened, in an **open** frame |
| Live and it cannot be stopped | in a **closed** frame with a pin |
| An opening (ward just broken, cast locked out, stagger) | in a **cracked** frame for as long as the opening lasts |

No digits and no words appear on the strip. Nameplate signs hide beyond 30 m. A setting, **Enemy signs** with
segments **All / Elites and specials / Off**, defaults to All. In the frames built from DOM every glyph has an
`aria-label` with the sign's name.

**How a client knows the signs.** From content it already has: the body's definition id gives its abilities, each
ability names its pattern, each pattern names its signs; a Duty or Great overlay is read from the entity's tags.
All of those are replicated today. Nothing new is sent.

**On main today** the nameplate glyph atlas is 4 by 4 with 14 tiles in use. The fallback, if the graphic UI shell
is not on main when Astra starts, is to grow that atlas to 8 by 8 and draw the 33 nameplate glyphs into it.

### 8.3 The Field Folio

#### 8.3.1 Entry points (AEM-D28)

| From | How | Lands on |
| --- | --- | --- |
| The hub (the game's entry screen) | a new tab **Folio**, between Records and Settings | the last binding and Leaf viewed |
| Settings (hub tab and pause sub-page) | a panel **Field Folio** with a button **Open the Folio** and the Folio entries and Enemy signs settings | from the hub: the Folio tab. From pause: the pause Folio page |
| The pause menu | a button **Folio** on the root page, and the route through Settings above | the current dungeon in **Places**, on the creature the player last targeted |

Back from the pause Folio returns to the page it was opened from. The automation hook's `hubSelect` accepts
`tab: 'folio'`. The Folio is read-only everywhere.

#### 8.3.2 Structure: three bindings

The Folio is one set of facts bound three ways. The top level is a `.dr-tabs` strip; every further choice is a
`.dr-seg` segment strip that scrolls sideways when it is long. There is no dropdown, no `select` and no text
search (John, t670u).

```
┌ Folio ─────────────────────────────────────────────────────────────────────────────┐
│ [ Places ] [ Signs ] [ Answers ]                                   12 of 31 met     │
├─────────────────────────────────────────────────────────────────────────────────────┤
│ ( Emberfall )( Reliquary )( Moonwake )( Steppe )( Tallowgate )( Crags )             │
│                                                                                     │
│  Trash           Specials         Elites          Great kits       Bosses          │
│  ▣ Foundry Thrall ▣ Kiln Acolyte  ▣ Slag Crusher  ▢ ? ? ?          ▣ …             │
│  ▣ Cinder Hound   ▢ ? ? ?                                          ▢ ? ? ?         │
├──────────────────────────────── Leaf ───────────────────────────────────────────────┤
│  Kiln Acolyte        normal · caster · (kind) · (faction)      met 14 · felled 9    │
│  signs:  [cast] [bolt] [spur]                                                       │
│  ┌ sign ┬ pattern ────── ┬ answer ───────── ┬ tell ──────── ┬ from ┐                │
│  │ cast │ Slow Aim       │ interrupt, brace │ Cast · ║║     │ ●○○○ │  one-line method│
│  │ spur │ Lent Heat      │ interrupt, purge │ Cast · ║      │ ●○○○ │  one-line method│
│  │  ?   │ deeper         │                  │               │ ○●○○ │                │
│  └──────┴────────────────┴──────────────────┴───────────────┴──────┘                │
│  can carry:  Marksman · Dirger · Drummer                                            │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

| Binding | First level | Second level | What a page shows |
| --- | --- | --- | --- |
| **Places** | a segment per dungeon | Leaves grouped by column: Trash, Specials (bodies that natively carry a pattern or have been met with a Duty), Elites, Great kits, Bosses | one **Leaf** |
| **Signs** | the thirty signs as a grid of glyph buttons | the patterns under that sign | each pattern's row, and the creatures the player has met carrying it |
| **Answers** | the sixteen answers as a grid of glyph buttons | the patterns that take that answer, ordered by severity | the same rows, so "what do I interrupt?" has one page |

**A Leaf** has these fields and no others:

| Field | Source |
| --- | --- |
| Name and silhouette | the enemy definition |
| Tier crest; worldview labels (kind, faction, role) | the enemy definition (MB-243 labels) |
| Where it is found | the dungeons whose spawn tables or scripts name it |
| Sign strip, complete | its patterns |
| Mechanic rows: sign, pattern name, answer glyphs, tell class glyph with the severity rim, frame for interruptible (open), not (closed with pin) or conditional (cracked), the lowest band as four pips, and the one-line method | the pattern library |
| Can carry | the Duties its role allows (for normal bodies) or "any Great kit" (for elites) |
| Met and felled counts; the shallowest depth it was met at | the profile |
| One field note | the definition's existing description line. No new lore is written |

A Great kit has a Leaf of its own in the **Great kits** column (its four patterns in band order); a Duty is shown
inside the Leaves of the bodies that carried it.

**A seat marker.** Rows whose answer falls to the viewer's current seat (the tank's `turn` and `brace`, the
healer's `cleanse`, anyone's `interrupt`) carry a small seat glyph. It follows the class picked on Play; it is
not a filter and there is no control for it.

#### 8.3.3 How this differs from a dungeon journal (methods only)

Boss guides in other games were read for the idea that a game can explain its own encounters. Nothing of their
structure is reused. A typical journal is a tree of bosses, each with an overview, a nested list of abilities per
phase, a loot list, a difficulty switch and a model viewer. The Folio differs on every structural point:

| Typical journal | Field Folio |
| --- | --- |
| Indexed by instance, then boss | Three bindings of the same facts: by place, by sign, by answer |
| Bosses only | Every body, starting with trash; bosses are one column |
| Abilities as named spells with prose | Rows that point at a shared pattern: one sign, one answer, one tell, one line |
| Everything visible from the start | Fills in by meeting, seeing and felling (section 8.3.4) |
| Loot, lore, portraits, model viewer | None of them |
| A difficulty switch | Four band pips on each row; nothing to switch |
| Role filter | A passive seat marker |
| Menus and search | Tabs and segments only |

All names, glyphs and layouts are original to DungeonRush.

#### 8.3.4 Discovery (AEM-D29)

**Known from the start:** the three bindings; all thirty signs, sixteen answers, sixteen tell classes and four
severities with their names and meanings (the language itself is never locked); for each dungeon, how many Leaves
exist in each column, as blank cards.

| Thing | State | Reached when | Shows |
| --- | --- | --- | --- |
| Leaf | **Unmet** | at the start | a blank card with the tier crest |
| | **Met** | one fought your party while you were alive | name, silhouette, labels, where found, and the rows you have Seen |
| | **Known** | you have felled 10 (trash), 3 (a body with a Duty, or an elite), or 1 (Great, miniboss, boss); or attempted a boss 3 times | every row up to the deepest band you have played in that dungeon |
| Mechanic row | **Unseen** | | nothing, or a "deeper" row with its band pips if it belongs to a band you have not reached |
| | **Seen** | the pattern started within 40 m of you while you were alive | the full row |
| | **Answered** | you were credited with its answer once: an interrupt on it or felling its carrier for `kill` | the row with an answered tick. Stage 3 extends this to `leave`, `enter`, `gather` and `scatter` |
| Duty, Great kit | Unmet, then Met on first sight | as for a Leaf | its patterns as rows |

- **Storage.** A new profile field, additive, with no version bump (the profile's own stated practice for
  additive fields): `folio: { leaves: { [defId]: { s, met, felled, depth } }, rows: { [defId|patternId]: 1 | 2 },
  kits: { [overlayId]: 1 } }`. Load-time validation fills a missing field with empties. At most a few hundred
  small entries.
- **When it is written.** At the end of a run, where rewards are applied, from a per-run set the client collects
  from sim events it already receives (`abilityStart`, `interrupted`, deaths; no credited cleanse/purge event exists on the wire). A LAN client collects
  from its replicated events, for its own profile. Autoplay and demo runs write nothing.
- **A setting,** **Folio entries** with segments **Discovered / Everything**, default Discovered. Everything
  shows all Leaves and rows without changing what has been discovered (Q7).
- **New marks.** A Leaf or row discovered in the last run shows a small "new" pip until viewed, like new gear.

## 9. Implement packaging for Astra (required contents F)

This section is the contract. Astra can execute it without asking John again; where a choice remains it is a
numbered decision with a default (section 10).

### 9.1 Stages

Each stage lands as its own series of commits with `npm run check` green. Nothing is pushed to origin.

| Stage | Work package | Content |
| --- | --- | --- |
| 1 | **AEM-1a Library** | Types and registries for patterns, overlays and recipes; all 122 pattern definitions as data; binding of existing abilities, statuses, affixes and boss cards to patterns (metadata only, 51 rows have something to bind); content hash and rules revision; the lead-time and binding tests. |
| 1 | **AEM-1b Companions** | The Slate, the Forecast and `estimateHit`; kit additions; the shared root; Waymaking with Point and the eleven merge gates; Turn the Blade; the ownership matrix; the slip model and fatal guard; defensive planning; healer triage. All tests of section 9.5, group A. |
| 1 | **AEM-1c Signs and Folio** | The 69 tokens as glyph definitions (art briefs become paths in the art track; placeholders are allowed if they follow the icon rules); the sign strip; the severity rim on ground tells; the Folio with discovery; three settings; i18n keys. |
| 1 | **AEM-1d Packs** | The 15 originally unbound Stage 1 patterns plus any displaced by the r2 binding audit (new carriers must implement the actual pattern), as abilities; the nine Duties; recipes PR-01, PR-02, PR-04, PR-07, PR-09, PR-12, PR-13, PR-14; the Great rank and the six kits whose first two patterns are Stage 1 (Anvilhand, Tollstand, Hailwright, Rollkeeper, Marrowtithe, Stillgaze); the density dial; the ask and interrupt budgets; the conflict table; the first-meet rule. |
| 2 | **AEM-2** | The 48 Stage 2 patterns; the other four kits and every kit's third pattern; recipes PR-03, PR-05, PR-06, PR-08, PR-10; depth verses for Bands 2 and 3; room affordances; screen-edge pointers; severity sounds. |
| 3 | **AEM-3** | The 13 Stage 3 patterns; PR-11; Band 4 verses and fourth kit patterns; twin Greats; Answered ticks for movement answers. |

A pattern that is defined as data but not yet built as an ability is simply never drawn by the director.

### 9.2 Files and modules expected to change

| Path | Change |
| --- | --- |
| `src/core/types.ts` | New types of section 9.3; `AbilityDef.pattern`, `StatusDef.pattern`, `EnemyDef.patterns`; three `Settings` fields; `Profile.folio`; `PackSpec.recipe`, `WaveSpec.recipe`; `DeckCard.minBand` |
| `src/core/registry.ts` | `registerPattern / allPatterns`, `registerOverlay / allOverlays`, `registerRecipe / allRecipes` |
| `src/core/tuning.ts` | `TUNING.slips`, `TUNING.merge`, `TUNING.density`, `TUNING.asks`, `TUNING.tells` (every number in this document) |
| `src/mechanics/patterns.ts` (new) | The 122 definitions, generated from or checked against `PATTERNS-INDEX.json` |
| `src/mechanics/overlays.ts`, `recipes.ts`, `conflicts.ts`, `bands.ts` (new) | Duties and Great kits; the fourteen recipes; the conflict rules; `bandOf(depth)` |
| `src/mechanics/abilities/*.ts` (new) | Enemy abilities and statuses that implement patterns, one file per family |
| `src/ai/slate.ts`, `forecast.ts`, `slips.ts`, `duties.ts`, `waymaking.ts` (new) | Section 4 |
| `src/ai/party.ts` | The shared root; seat branches call the new modules; `createCompanionBrain(role, { depth })` |
| `src/ai/danger.ts` | `Threat` gains `severity`, `patternId`, `avoidable`; per-brain reaction delay |
| `src/ai/kit.ts` | `controls`, `guardsAlly`, the `hudTags` fallback, defensive sizes |
| `src/ai/enemyBrain.ts` | Overlay abilities join ability selection; the pack cast timer for the interrupt budget |
| `src/sim/world.ts` | Hard-control immunity also for the `rank.great` tag. Spawn options carry overlay abilities, size, poise and immunity before enemy brain construction |
| `src/core/damage.ts` | Export the no-roll evaluation that `estimateHit` calls |
| `src/bosses/brain.ts`, `mechanics.ts` | Deck cards filtered by `minBand`; `HazardDef.pattern`; plate and counted-soak hazards on `spawnHazard` |
| `src/run/director.ts`, `encounters.ts`, `blueprint.ts`, `scaling.ts`, `layout.ts` | Band; recipe draw; overlays at spawn; density; first-meet set; room affordances |
| `src/game/session.ts`, `src/server/runHost.ts` | Register and attach Point; pass live objective/forces/clock access, run depth and the lead setting to companion brains |
| `src/net/contentHash.ts` | Hash boss deck/minBand descriptors, patterns, overlays, recipes and the new tuning blocks; `RULES_REVISION` 5 to 6 |
| `src/view/billboards.ts`, `fx.ts`, `decals.ts` | Sign strip and rank crest; atlas growth if needed; rims, teeth, ladder, plate and dim-preview drawing |
| `src/main.ts`, `src/meta/profile.ts` | Expose development `aiDump`; sanitize all three settings at load |
| `src/ui/glyphs/mech.ts` (new) | The 69 glyph definitions |
| `src/ui/hud/frames.ts` | Sign strips on the target and boss frames |
| `src/ui/screens/folio.ts` (new), `hub.ts`, `state.ts`, `settings.ts`, `pause.ts` | The Folio; hub tab `folio`; the settings panel; pause page `folio` |
| `src/meta/folio.ts` (new), `profile.ts` | Discovery collection and commit; validation of `Profile.folio` |
| `src/i18n/types.ts`, `content.ts`, `locales/en.ts`, `locales/zh-CN.ts`, `pending.ts` | Content kinds `pattern` and `overlay`; keys of section 9.6 |
| `tests/ai/*`, `tests/mechanics/*` (new), `tests/run/*`, `tests/ui/*`, `tests/lan/*`, `tests/i18n/*`, `tests/meta/*` | Section 9.5 |

Not touched: `src/net/protocol.ts` (the protocol number stays 9), `src/tally/*`, the founding roster's ids and
names, `tests/worldview/roster.json`.

### 9.3 Data schemas

```ts
// ── patterns ────────────────────────────────────────────────────────────────────────────────────────────
export type TellClass  = 'ring'|'wedge'|'lane'|'band'|'nova'|'field'|'mark'|'tether'|'plate'|'spoke'|'wall'|'hail'|'cast'|'body'|'aura'|'omen';
export type Severity   = 'brush'|'strike'|'breaker'|'knell';
export type AnswerVerb = 'leave'|'enter'|'gather'|'scatter'|'interrupt'|'brace'|'turn'|'hide'|'hop'|'kill'|'bind'|'cleanse'|'purge'|'post'|'still'|'flee';
export type Carrier    = 'trash'|'duty'|'elite'|'great'|'boss';
export type Band       = 1|2|3|4;

export interface PatternDef {
  id: string;                         // 'MP-001'. Stable for ever; never reused.
  family: string;                     // 'A' … 'X'
  name: string;                       // English; i18n key  pattern:MP-001.name
  description: string;                // the one-line method; i18n key  pattern:MP-001.description
  carriers: Carrier[];
  interruptible: 'yes'|'no'|'conditional';
  tells: TellClass[];
  severity: Severity;
  severityByBand?: Partial<Record<Band, Severity>>; // authored overrides only
  answers: AnswerVerb[];
  signs: string[];                    // 'mech.sign.cast', …; the first is the primary sign
  tags: string[];                     // composition tags read by recipes and conflicts
  minBand: Band;
  stage: 1|2|3;
  playerPrimary?: 'kick'|'soak'|'post'|'clutch'|'task';
  partyFail?: boolean;                // failing the duty hits the whole party at Breaker strength or more
  needs?: string[];                   // room affordances: 'open:12', 'run:12', 'cover:2', 'edge', 'exit:120'
}

// bindings: where a pattern lives in content
interface AbilityDef { pattern?: string; severity?: Severity /* override for this binding */ }
interface StatusDef  { pattern?: string }                 // standing patterns: stances, auras, run-modifier statuses
interface EnemyDef   { patterns?: string[] }              // patterns not tied to one ability (traits, passives)
interface HazardDef  { pattern?: string }
interface DeckCard   { minBand?: Band }                   // a depth verse

// ── telegraphs (derived, never authored twice) ──────────────────────────────────────────────────────────
export interface TellInfo { classes: TellClass[]; severity: Severity; lead: number /* seconds, from the ability */ }
export function tellOf(ability: AbilityDef): TellInfo | null;      // null when the ability has no pattern
// AbilityDef.telegraph keeps holding the exact sim shape, as today.

// ── overlays: Duties and Great kits ─────────────────────────────────────────────────────────────────────
export interface OverlayDef {
  id: string;                         // 'duty.binder', 'great.anvilhand'
  rank: 'duty'|'great';
  name: string; description: string;  // i18n kind 'overlay'
  roles?: CreatureRole[];             // Duties: worldview roles that may carry it
  choices: { pattern: string; ability?: string; status?: string; minBand: Band; elitesOnly?: boolean }[];
  fields: 1|2|3|4;                    // how many choices one body fields: Duties 1; Great kits by band (2, 3, 4)
  hpMult: number; dmgMult: number; poiseMult?: number; scale?: number;
  forces: { add: number } | { set: number };
  tags: string[];                     // 'rank.duty' | 'rank.great', 'kit.<name>'
}

// ── recipes ─────────────────────────────────────────────────────────────────────────────────────────────
export interface PackRecipe {
  id: string;                         // 'PR-01'
  name: string;
  minBand: Band;
  slots: { kind: 'trash'|'duty'|'hinge'|'elite'|'great'|'hidden'; min: number; max: number }[];
  flags?: ('patrol'|'ambush'|'court'|'arena')[];
}
interface PackSpec { recipe?: string }                    // absent = drawn by phase and band
interface WaveSpec { recipe?: string }

// ── tuning (one block per table in this document) ───────────────────────────────────────────────────────
TUNING.slips   = { drillFullAt: 15, rates: { 'SL-D1': [0.24, 0.05], … }, delays: { 'SD-R1': [0.32, 0.15], … },
                   budget: { perMemberGap: 8, perTellByBand: [2, 2, 1, 1], damageShare30s: 0.35 }, cover: { … } };
TUNING.merge   = { lineByBand: [0.30, 0.34, 0.38, 0.42], behindPaceBonus: 0.08, projectedMax: 0.55, bodies: 10, … };
TUNING.density = { bodyMult: [1.25, 1.40, 1.55, 1.70], packCap: [8, 9, 10, 10], packHealthMult: [1.00, 1.05, 1.10, 1.15], … };
TUNING.asks    = { weight: { brush: 0, strike: 1, breaker: 2, knell: 4 }, perPack: [3, 4, 6, 8], kicksPer10s: [1, 2, 3, 4], … };
TUNING.tells   = { floor: { brush: 0.5, strike: 0.6, breaker: 1.0, knell: 2.0 }, knellCast: 2.6, heldCast: 1.6, … };

// ── glyph tokens ────────────────────────────────────────────────────────────────────────────────────────
export interface GlyphDef { id: string; label: LabelKey; paths: { d: string; tone: 0|1|2|'accent' }[] }   // 64 × 64 grid

// ── settings and save ───────────────────────────────────────────────────────────────────────────────────
interface Settings { companionLead: 'auto'|'follow'; enemySigns: 'all'|'elite'|'off'; folioEntries: 'found'|'all' }
interface Profile  { folio: { leaves: Record<string, { s: 0|1|2; met: number; felled: number; depth: number }>;
                              rows: Record<string, 1|2>;          // key: defId + '|' + patternId
                              kits: Record<string, 1> } }

// ── Folio view model (derived at open time, never stored) ───────────────────────────────────────────────
export interface FolioRow  { patternId: string; state: 'unseen'|'deeper'|'seen'|'answered' }
export interface FolioLeaf { defId: string; state: 'unmet'|'met'|'known'; dungeons: string[]; rows: FolioRow[]; canCarry: string[] }
```

`PATTERNS-INDEX.json` in the handoff directory holds all 122 rows in this shape (plus the names of existing
content each row describes). Astra should generate `src/mechanics/patterns.ts` from it, or check against it in a
test, so that the ids and names in this document and in the product cannot drift.

### 9.4 Integration points in `src/ai` and `src/bosses`

| Today | Becomes |
| --- | --- |
| `createCompanionBrain(role)` | `createCompanionBrain(role, opts?)` with `opts.depth`, `opts.lead` and live `getRun`. Without a depth: Drill 1, no slips (AEM-D12) |
| root selector in `party.ts`: busy, evade, road goal, regroup, combat, travel | `FatalGuard` and `HeldDuty` are inserted after busy, which releases commitments for fatal duties; `evade` becomes `Sidestep` and consults `slips.ts` |
| `tryInterrupt` with a 0.6 s claim | `duties.kickFor(self)`: the Slate's order, the hold for humans, the cover point and cover chance |
| `selectTarget` | unchanged for assist; `PickPrey` adds weights from pattern tags (`priority`, `kill-order`, `even-kill`, `reflect`) |
| `meleeSpot` (opposite the centroid for big targets) | reads the Slate's wedges for every cleaver; the tank's bearing rule of section 4.3 |
| `tryDefensive`, `tryBrace` | `PlanGuard` and `SelfGuard` against the Forecast; the old thresholds remain as fallback |
| healer utility actions and `needOf` | new actions `ForeWard`, `GroupGuard`; `need` computed on effective health; `Unbind` weights by pattern |
| `lead()` in the autoplay brain | generalised into `waymaking.ts`; the autoplay brain keeps its current behaviour through it |
| `chooseAnchor` (nearest human) | returns the leading tank when a companion tank leads |
| `collectThreats` and `REACTION` | same sources; each threat carries severity and pattern; the delay is per brain |
| `kit.ts` | two new slots and the tag fallback; nothing removed |
| `enemyBrain.ts` archetypes | unchanged; an overlay's ability is offered to `pickAbility` as a signature; a pack-level timer spaces interruptible casts |
| boss `DeckCard` | optional `minBand`; the deck filter skips cards above the run's band |
| `spawnHazard` and the hazard patterns | reused for families K, M, N, U and V; two new hazard kinds: a plate that counts bodies when it lands, and a preview-dimmed sequence |
| `spawnHostile` in the director | applies an overlay: health and damage multipliers, forces, tags, the added ability |

### 9.5 Test plan

**Group A: companions (`tests/ai`)**

| Test | Asserts |
| --- | --- |
| `slip-curve` | Every row of section 4.5.1 at Depths 1, 3, 6, 10, 15 and 30 equals the table; every value is non-increasing in depth; nothing is above its Depth 1 value or below its floor; a 10,000-trial seeded run of each slip is within 1.5 points of its rate. |
| `fatal-guard` | For every Knell pattern and for a lethal version of every pattern with a `leave`, `enter` or `interrupt` answer: 2,000 seeds at each depth from 1 to 20, **zero** slips taken; each suppression is in the ledger as `fatal`. Party-fail duties likewise; include a companion midway through a channel. |
| `slip-budget` | The per-member gap, the per-tell cap by band and the 35% damage cap each suppress as specified. |
| `no-depth-no-slip` | A brain created without a depth never slips and reacts in 0.12 s; the existing `tests/bosses/ai-party` results are unchanged. |
| `arena` / `waymaking-pull` | Existing idle-pack case uses Follow me or no objective; with Auto, a real objective and a healthy nearby human healer, Point precedes a companion tank pull. |
| `merge-gates` | One scenario per gate in which only that gate fails: no merge, and the Slate names the gate. One scenario in which all pass: the merge happens. Hard stops turn the tank back. Never in Solo, never with a human tank, never in an arena, never past 10 bodies. |
| `leash` | The tank stops at 18 m, does not pull beyond 14 m, and Point precedes every pull by its full duration. |
| `kick-ownership` | A held cast is untouched before its cover point at every band; cover chance matches section 4.9 over 5,000 seeds; a Knell cast is always covered; one kick per cast; rule 3 holds; a party with `priest.votary` still covers. |
| `turn-the-blade` | Against each cleaving body in the roster, in a settled fight, no companion but the tank is in a front wedge in at least 95% of ticks; the tank never sweeps a wedge through an ally. |
| `soak-spread` | Counted Circle is filled with the near slot left until the cover point; Many Bowls takes far plates first; spread bearings keep the pattern's radius plus 1 m; a spread carrier never joins a soak. |
| `plan-guard` | The smallest sufficient defensive is chosen; nothing is pressed on a hit being dodged; the first-clutch rule holds and is overridden when someone would fall below the stated health. |
| `healer-triage` | Fore-ward lands before a forecast Breaker; Spilling Rot is not cleansed inside the group; no healer mistake is rolled under the stated conditions; thrift mode engages below 30% resource. |
| `kit-coverage` | For all 36 specs: every ability whose structure shows an interrupt, taunt, control or guard has the matching tag and kit slot, and the reverse. |
| `determinism` | The same seed gives the same slip ledger and the same run digest twice; Slate creation and all slip rolls consume zero parent draws; adding the Slate changes no digest of a run without companions. |

**Group B: patterns, tells and packs (`tests/mechanics`, `tests/run`, `tests/bosses`)**

| Test | Asserts |
| --- | --- |
| `library` | 122 definitions; ids unique and equal to `PATTERNS-INDEX.json`; every sign, answer and tell token exists; every pattern has at least one tell, one answer and one sign. |
| `leads` | Every ability bound to a pattern has a derivable tell and a lead at or above its severity floor, also when quickened; held casts are at least 1.6 s; Knell casts at least 2.6 s. |
| `way-out` | For every `leave` pattern the lead covers 0.32 s plus the walk out from the centre, or the shape can be dodged through. |
| `control-rules` | Every `bind` pattern is announced as the worldview requires, is cleansable, applies the grace status, and is never bound to a boss or boss add. |
| existing `fairness` | Unchanged and still green, for Stage 1 (verse fairness unresolved under Q-r2-fairness). |
| `recipes` | 5,000 seeded draws per dungeon, band and phase: every pack meets its ask limit, its Breaker limit, the interrupt budget, the conflict table, the body cap, `packCap` and density-neutral ordinary forces plus the declared Duty/Great exceptions; Solo rules hold; the first-meet rule holds in Bands 1 and 2. |
| `density` | At Band 1 the pack's summed health and summed damage equal today's within rounding; density preserves ordinary forces at every band; test Duty +1 and Great 14 separately. |
| `overlays` | A Duty body has the role its Duty requires; a Great body is an elite definition with 900 base health, the tags, the immunity and the forces value; the worldview label test is still green. |
| `verses` | No verse is in a deck below its band; Depth 1 and 2 decks equal today's. |
| `beatability` | The existing six cases unchanged. Behind `DR_TEST_DEPTHS=1`: each boss at Depths 4, 8 and 12 with depth-aware companions, no wipe. |
| `clear-time` | The bot clear time of each dungeon at Depths 1, 4, 8 and 12 is within 10% of the same-depth baseline at `021a706`; trim the encounter on a miss, never widen the gate. |

**Group C: signs, Folio, i18n, LAN**

| Test | Asserts |
| --- | --- |
| `sign-strip` | The order rule (live, severity, seat, library) and the caps; duplicates collapse; overflow shows `sign.more`. |
| `folio-open-paths` | Hub tab to Folio; hub Settings to Folio; pause root to Folio and back to root; pause Settings to Folio and back to Settings; `hubSelect({ tab: 'folio' })`. |
| `folio-no-select` | The Folio's DOM and the three new settings contain no `select` element; choices have `role="tab"` or sit in a `radiogroup`. |
| `folio-discovery` | Unmet to Met to Known at the stated counts; Seen and Answered rows; "deeper" rows; the Everything setting changes the view and not the save; an old save loads with an empty Folio. |
| `folio-autoplay` | A demo run writes nothing to the Folio. |
| i18n strict | Every new key exists in English; every new key in zh-CN has a preview draft or a `pending` entry with a reason; the locale stays `preview`. |
| `lan-signs` | A replica derives the same sign strip as the host from replicated state alone; `PROTOCOL` is still 9; peers with different rules revisions are refused as today. |
| `lan-folio` | A client's Folio is updated from its replicated events. |

### 9.6 Internationalisation: preview keys only

English is the source. zh-CN stays `preview`; promotion waits for MB-241. Two new content kinds, `pattern` and
`overlay`, give the keys `pattern:MP-001.name`, `pattern:MP-001.description`, `overlay:great.anvilhand.name` and
so on. The keys below get zh-CN preview drafts now. The 122 pattern names, their method lines and the ten kit
names enter `pending` with the reason "MB-249 pattern text: translated with the MB-241 pass", so they fall back to
English visibly and are tracked.

| Key | English | zh-CN preview draft |
| --- | --- | --- |
| `hub.folio` | Folio | 图录 |
| `pause.folio` | Folio | 图录 |
| `folio.title` | Field Folio | 战地图录 |
| `folio.binding.places` | Places | 地点 |
| `folio.binding.signs` | Signs | 标识 |
| `folio.binding.answers` | Answers | 应对 |
| `folio.progress` | {n} of {total} met | 已遭遇 {n}/{total} |
| `folio.column.trash` | Trash | 杂兵 |
| `folio.column.specials` | Specials | 特殊敌人 |
| `folio.column.elites` | Elites | 精英 |
| `folio.column.greats` | Great kits | 大精英招式组 |
| `folio.column.bosses` | Bosses | 首领 |
| `folio.state.unmet` | Unmet | 未遭遇 |
| `folio.state.met` | Met | 已遭遇 |
| `folio.state.known` | Known | 已熟知 |
| `folio.row.deeper` | Appears deeper | 更深层出现 |
| `folio.row.answered` | Answered | 已应对 |
| `folio.leaf.met` | met {n} | 遭遇 {n} |
| `folio.leaf.felled` | felled {n} | 击败 {n} |
| `folio.leaf.firstDepth` | first met at Depth {n} | 初遇于封印深度 {n} |
| `folio.leaf.canCarry` | Can carry | 可担任 |
| `folio.leaf.found` | Found in | 出没于 |
| `folio.new` | New | 新 |
| `folio.int.yes` | Can be interrupted | 可打断 |
| `folio.int.no` | Cannot be interrupted | 不可打断 |
| `folio.int.cond` | Can be interrupted once its condition is met | 满足条件后可打断 |
| `settings.folio.title` | Field Folio | 战地图录 |
| `settings.folio.open` | Open the Folio | 打开图录 |
| `settings.folio.entries` | Folio entries | 图录条目 |
| `settings.folio.entries.found` | Discovered | 已发现 |
| `settings.folio.entries.all` | Everything | 全部 |
| `settings.signs` | Enemy signs | 敌方标识 |
| `settings.signs.all` | All | 全部 |
| `settings.signs.elite` | Elites and specials | 精英与特殊敌人 |
| `settings.signs.off` | Off | 关闭 |
| `settings.lead` | Companion lead | 同伴带路 |
| `settings.lead.auto` | Auto | 自动 |
| `settings.lead.follow` | Follow me | 跟随我 |
| `rank.duty` | Duty | 特职 |
| `rank.great` | Great | 大精英 |
| `severity.brush` | Brush | 擦碰 |
| `severity.strike` | Strike | 打击 |
| `severity.breaker` | Breaker | 破势 |
| `severity.knell` | Knell | 危殆 |
| `answer.leave` | Leave | 离开 |
| `answer.enter` | Enter | 进入 |
| `answer.gather` | Gather | 集合 |
| `answer.scatter` | Scatter | 分散 |
| `answer.interrupt` | Interrupt | 打断 |
| `answer.brace` | Brace | 减伤 |
| `answer.turn` | Turn | 转向 |
| `answer.hide` | Hide | 卡视野 |
| `answer.hop` | Hop | 跳过 |
| `answer.kill` | Kill first | 优先击杀 |
| `answer.bind` | Bind | 控制 |
| `answer.cleanse` | Cleanse | 净化 |
| `answer.purge` | Purge | 破除增益 |
| `answer.post` | Take your post | 就位 |
| `answer.still` | Stand still | 静止 |
| `answer.flee` | Keep away | 远离 |
| `sign.cast` | Cast | 施法 |
| `sign.bolt` | Aim | 瞄准 |
| `sign.burst` | Burst | 群伤 |
| `sign.cleft` | Cleave | 顺劈 |
| `sign.pool` | Ground | 地面 |
| `sign.rush` | Rush | 冲锋 |
| `sign.fling` | Throw | 击退 |
| `sign.drag` | Draw | 拉拽 |
| `sign.ward` | Ward | 护盾 |
| `sign.muster` | Muster | 召援 |
| `sign.spur` | Spur | 增益 |
| `sign.mend` | Mend | 治疗 |
| `sign.drain` | Drain | 汲取 |
| `sign.rage` | Rage | 狂暴 |
| `sign.lock` | Locked cast | 锁定施法 |
| `sign.share` | Share | 分摊 |
| `sign.part` | Part | 离群 |
| `sign.task` | Task | 机关 |
| `sign.post` | Stations | 站位 |
| `sign.maul` | Heavy blow | 重击 |
| `sign.fray` | Fray | 易伤 |
| `sign.rot` | Blight | 持续伤害 |
| `sign.hunt` | Hunt | 追击 |
| `sign.snare` | Bind | 束缚 |
| `sign.beam` | Turning light | 扫射 |
| `sign.hail` | Skyfall | 轰炸 |
| `sign.hold` | Terrain | 地形 |
| `sign.pyre` | Last word | 死亡效果 |
| `sign.fuse` | Fuse | 自爆 |
| `sign.veil` | Veil | 隐匿 |
| `sign.more` | More | 更多 |
| `tell.ring` | Ring | 圆圈 |
| `tell.wedge` | Wedge | 扇形 |
| `tell.lane` | Lane | 直线 |
| `tell.band` | Band | 环带 |
| `tell.nova` | Nova | 自身周围 |
| `tell.field` | Field | 残留 |
| `tell.mark` | Mark | 标记 |
| `tell.tether` | Tether | 连线 |
| `tell.plate` | Plate | 站位圈 |
| `tell.spoke` | Spoke | 转轮 |
| `tell.wall` | Wall | 推墙 |
| `tell.hail` | Hail | 落点 |
| `tell.cast` | Cast | 施法 |
| `tell.body` | Body | 起手 |
| `tell.aura` | Aura | 光环 |
| `tell.omen` | Omen | 预兆 |
| `overlay:duty.binder.name` | Binder | 缚者 |
| `overlay:duty.caller.name` | Caller | 呼援者 |
| `overlay:duty.marksman.name` | Marksman | 瞄手 |
| `overlay:duty.dirger.name` | Dirger | 挽歌者 |
| `overlay:duty.drummer.name` | Drummer | 鼓手 |
| `overlay:duty.stalker.name` | Stalker | 伏击者 |
| `overlay:duty.runner.name` | Runner | 冲锋者 |
| `overlay:duty.heaver.name` | Heaver | 掀击者 |
| `overlay:duty.shellbearer.name` | Shellbearer | 持盾者 |

Sign, answer, tell and severity labels are used as `aria-label` text and in the Folio; they never appear on the
combat HUD. A native review of the drafts is pending, as for the rest of the preview locale.

### 9.7 LAN, Pages and saves

- **LAN.** No protocol change (AEM-D30). Companion brains, the Slate and the director's draws run on the host.
  Clients derive signs, tells and Folio rows from definitions and replicated state. The rules revision goes from 5
  to 6, so a peer on an older build is refused at join, as for any content change. Should a later stage need new
  wire state, it must share the next protocol bump with the graphic UI package (G-D15) and say so first.
- **Pages (offline).** Everything works without a server. The Folio needs no network.
- **Saves.** `Profile.folio` and three settings are additive with defaults. No version bump. An older build
  opening a newer save drops the Folio, which loses nothing but discovery marks.

### 9.8 Field Tally

Not changed. The Slate's counters are for tests and debugging only. If a later Tally package wants them, three
things are ready to read without a new signal: the pattern id on a damage source (through the ability), the
severity and "avoidable" flag of that pattern, and the Slate's cover-point time for an interrupt. A new mode, if
ever added, must be appended at the end of the mode list because modes travel by index.

### 9.9 Non-goals of the implement, and the publication rule

- No new enemy tier, no change to founding ids or names, no change to any existing ability's numbers in Stage 1.
- No boss behaviour change at Depths 1 and 2.
- No change to the time limits, the forces requirement, the death limits or the rewards.
- No redesign of Field Tally, of the damage formula, of the graphic UI shell or of the worldview labels.
- No final art: the tokens ship as vector definitions that follow the icon rules; polish belongs to the art track.
- No zh-CN promotion.
- No command wheel, ping, chat or voice for companions.
- **Do not push to origin. Do not force-push. Do not merge into official local main. Do not open a pull request.**
  Publication is Mac Bot's decision after review.

## 10. Numbered decisions (required contents G)

Each has a recommended default that Astra implements unless John says otherwise.

**Companions**

| Id | Decision (recommended default) | Alternative |
| --- | --- | --- |
| AEM-D1 | The Party Slate is host-side shared state for companion brains, rebuilt every 0.1 s, never replicated, with its own forked random stream. | Each brain keeps private state and coordinates through claims on hostiles, as today. |
| AEM-D2 | A companion tank leads the route and the pulls when no human holds the tank seat. Setting **Companion lead**: Auto (default) or Follow me. | Companions always follow (today). See Q1. |
| AEM-D3 | The leash: 12 m ahead at most, stop at 18 m, no pull unless every living human is within 14 m and above 60% health. | A fixed formation distance only. |
| AEM-D4 | A merge needs all eleven gates of section 4.2.3; at most 1 extra pack per fight in Bands 1-2 and 2 in Bands 3-4; packs called by enemies count. | No merging; or merging on pressure alone. |
| AEM-D5 | Sealed arenas keep the director's wave timing; the tank does not call waves early in version 1. | An early-wave call when pressure is low. See Q9. |
| AEM-D6 | The tank announces every pull with **Point**, an ordinary 0.8 s ability (1.2 s before a boss), so no new wire message is needed. | A new replicated intent field (needs a protocol bump). |
| AEM-D7 | **Your target, your kick.** Held casts are untouched by companions before the cover point: 0.45 s before the end, 0.8 s for a Knell. | Companions kick at once (today). |
| AEM-D8 | **The near slot is yours.** Companions take the far soak slots, plates and stations; the nearest is held until 0.7 s before it resolves. | Companions fill slots by distance alone. |
| AEM-D9 | **The first clutch is yours.** Companions hold group cooldowns for the second party-wide Breaker unless someone would fall below 25% (15% in Band 1). | Companions press group cooldowns whenever forecast. |
| AEM-D10 | Slips follow one linear formula from Depth 1 to Depth 15. Strike floors stay above zero; Breaker floors are zero. | A curved formula; or zero floors everywhere from Depth 20. See Q6. |
| AEM-D11 | The fatal guard: no slip on a Knell tell, a lethal hit, a party-fail duty, or while the party is in trouble. | A small non-zero rate on lethal events at low depth. Rejected: John's rule is zero. |
| AEM-D12 | A brain created without a run depth (autoplay, demo, existing headless tests) has Drill 1 and no slips. | Slips at a default depth; would change existing test results. |
| AEM-D13 | The AI kit gains control and ally-guard slots and reads `hudTags` as a fallback for effects hidden in custom code; a test keeps tags and structure in step. | Rewrite the custom effects as structural effects. |

**Enemies and packs**

| Id | Decision (recommended default) | Alternative |
| --- | --- | --- |
| AEM-D14 | **Great** is a spawn-time rank on elite definitions (2.5 times health, 1.15 times damage, 14 forces, tags `rank.great` and `kit.*`). No new tier. | A new tier between elite and miniboss. Conflicts with MW-D8. |
| AEM-D15 | **Duties** are spawn-time overlays on normal bodies, chosen by worldview role; creatures that carry a pattern natively need none. | Nine new special creatures per dungeon. Waits on MB-243 creatures and new names. |
| AEM-D16 | Bosses gain library patterns only as **depth verses** from Band 2; Depths 1 and 2 are unchanged. | No boss changes at any depth (MW-D18 read strictly). See Q3. |
| AEM-D17 | The **density dial**: more, thinner trash bodies at every band; pack health and damage unchanged in Band 1 and plus 5% per band after; forces and time limits unchanged. | Keep today's body counts and only swap in Duties. See Q2. |
| AEM-D18 | The **ask budget** (3, 4, 6, 8) and the **interrupt budget** (1, 2, 3, 4 per 10 s) bound every pack and wave. | No budget; rely on authored tables. |
| AEM-D19 | The **first-meet rule**: in Bands 1 and 2 a pattern is met alone before it is combined. | No ordering. |
| AEM-D20 | Stacking vulnerability on the party is a stacking damage-taken modifier in the Guard zone. No enemy applies Bared. | Enemy-applied Bared. Conflicts with DF-D17. |
| AEM-D21 | Pattern ids `MP-001` to `MP-122` are permanent. A retired pattern keeps its id; a new one takes the next number. | Renumber by family. |
| AEM-D22 | Severity is authored and checked at Depth 1 against the 950 reference; the companion's lethal check uses live numbers. | Severity computed from live damage each hit. |

**Telegraphs**

| Id | Decision (recommended default) | Alternative |
| --- | --- | --- |
| AEM-D23 | Lead floors by severity (0.5, 0.6, 1.0, 2.0 s), never shortened by depth; existing fairness tests stay. | Leads that shrink with depth. |
| AEM-D24 | The same-page rule: companions act only on what a human could see, after a reaction delay never under 0.12 s. | Companions read sim state freely. |
| AEM-D25 | Sequenced shapes are previewed dim, with order pips, from the start. | Each shape appears only on its own lead. |

**Signs and Folio**

| Id | Decision (recommended default) | Alternative |
| --- | --- | --- |
| AEM-D26 | Tokens live in a new `mech.*` namespace (69 tokens) and alias the graphic UI branch's `cue.mech.*` drawings where the meaning is the same. | Extend `cue.mech.*` in place. PROVISIONAL on MB-246. |
| AEM-D27 | Sign strip caps (1, 2, 3 on nameplates; 5 target frame; 6 boss frame) and order: live, severity, viewer's seat, library. | Show every sign. |
| AEM-D28 | The Folio opens from a hub tab, from the Settings panel and from the pause menu; tabs and segments only. | Settings only. |
| AEM-D29 | Discovery: Leaves go Unmet, Met, Known; rows go Unseen, Seen, Answered; the sign language is known from the start; stored in an additive profile field. | Everything visible from the start. See Q7. |

**Packaging**

| Id | Decision (recommended default) | Alternative |
| --- | --- | --- |
| AEM-D30 | No protocol bump. `RULES_REVISION` goes from 5 to 6. | A bump shared with the graphic UI package. |
| AEM-D31 | Three stages; Stage 1 is four work packages (library, companions, signs and Folio, packs). | One package. |
| AEM-D32 | Two new i18n content kinds (`pattern`, `overlay`); zh-CN preview drafts for chrome and tokens; pattern text is pending until the MB-241 pass. | Translate all pattern text now. |
| AEM-D33 | Field Tally is untouched. | Add an "avoidable damage" mode now. |
| AEM-D34 | Great elites ignore the party's stuns, roots and silences (as minibosses do) but can be staggered and slowed. | Half-duration control on Great elites; needs a new sim rule. |

## 11. Open questions for John

None of these blocks Astra: the default stands until answered.

| # | Question | Default |
| --- | --- | --- |
| Q1 | Should a companion tank lead by default when the player is a Damage or Healer character (AEM-D2)? | Yes (Auto), with the leash, Point, and a setting to turn it off. |
| Q2 | The density dial gives more, thinner bodies from Depth 1. The worldview package said budgets stay unchanged (MW-D21). The dial keeps forces, pack health and time limits where they are at Band 1 but does change body counts. Accept? | Yes. If no: set every `bodyMult` to 1.00 and keep the rest. |
| Q3 | Depth verses change boss decks from Depth 3. The worldview package said no boss mechanic changes in version 1 (MW-D18). Accept from Band 2? | Yes. If no: verses wait, and bosses only get their existing cards bound to patterns. |
| Q4 | Should Depths 1 and 2 show a Great elite at all? | No. One knob (`greatAtBand1`) would add a single Anvilhand with its two Band 1 patterns. |
| Q5 | If an existing ability's lead is under the floor for the severity its damage implies, bind it one severity lower, or lengthen its tell? | Bind lower and report the list. |
| Q6 | Should Strike slips reach zero at very deep seals? | No: floors of 2 to 5% from Depth 15 keep companions looking like players. |
| Q7 | Should the Folio have the **Everything** setting that shows undiscovered entries? | Yes, off by default. |
| Q8 | In Band 1 companions never cover a Strike-strength kick or soak slot the player misses. Is that the right amount of teaching? | Yes; the miss is survivable there by the ask budget. |
| Q9 | In sealed arenas, should the party be able to call the next wave early when pressure is low? | No in version 1. |
| Q10 | Names: **Field Folio** (tab label **Folio**), **Signs**, **Duty**, **Great**, and the severity names **Brush, Strike, Breaker, Knell**. | As written. |
| Q-r2-fairness | No Fable replacement named for Heavy Peal / Closing Bell versus boss fairness. Which eligible verses replace them? | PROVISIONAL: implement uses Fable r1 chosen alternative until John answers. Stage 1 adds no verses. |
| Q-r2-verses | Burgrave has no later eligible boss ward; Hosteller next eligible is Counted Circle; Halflit next is Crossing Wall, already bound. Confirm substitutes where no eligible distinct row exists. | PROVISIONAL: implement uses Fable r1 chosen alternative until John answers. |
| Q-r2-names | Reviewer flags Breaker, Knell and Duty; rename these Q10 choices? Lesser lexical echoes are not exact collisions. | PROVISIONAL: implement uses Fable r1 chosen alternative until John answers. |

## 12. Sibling alignment and intellectual property

### 12.1 Where each sibling stands and how this design meets it

| Sibling | State at `021a706` | How this design aligns | Status |
| --- | --- | --- | --- |
| MB-243 monster worldview (t631u) | Labels (kind, faction, role) are on main. The 60 new creatures and their traits are design only. | Uses the labels in Duties and the Folio. Obeys MW-D1, D8, D10, D13, D19. Departs from MW-D18 and MW-D21 only from Band 2, by decision (Q2, Q3). Native bindings for the 60 creatures are suggested, not required. | Aligned; creature bindings **PROVISIONAL (MB-243)** |
| MB-235 / MB-241 multispec (t627u) | 12 classes and 36 companion-ready specs on main. zh-CN is preview. | The ownership matrix is written against default loadouts; the kit gaps found (no control slot, hidden ally guards, `priest.votary` without an interrupt) are handled. zh-CN stays preview. | Aligned |
| MB-244 new scenes (t632u) | Wilderness scenes on main. | Recipes and patterns name no scene; rooms expose affordances computed from layout. | **PROVISIONAL (MB-244)** for the affordance tokens |
| MB-239 / MB-246 graphic UI (t633u) | Design settled; the shell and glyph packs are on side branch `a1e9a54`, not on main. | Follows the frame grammar, the icon rules, the emphasis rules, reduced motion and "tooltips only when paused". New `mech.*` tokens alias `cue.mech.*`. | **PROVISIONAL (MB-246)** for registration and aliasing |
| MB-247 sets and specials (t633u) | Design settled at `4c8ea57`. | No dependency. Gear triggers on interrupts, cleanses and staggers keep working: companions and humans emit the same events. | Aligned |
| MB-240 / MB-248 damage formula (t636u) | On main. | `estimateHit` calls the pipeline; vulnerability stacks live in Guard; no enemy applies Bared; shields are valued before Guard. | Aligned |
| MB-238 five-seat LAN | Protocol 9 on main. | No new wire shape. Rules revision 6. | Aligned; no bump |
| MB-245 Field Tally (t626u) | On main. | Untouched; section 9.8 lists what a later package could read. | Aligned |
| John, t670u | No native dropdowns. | The Folio and the three settings use tabs and segments; a test forbids `select`. | Aligned |

### 12.2 Methods only

Group-content conventions that many games share were studied as methods: threat and taunts, interrupts, soaks,
spreads, cleaves, floor hazards, enrage timers, and the idea of an in-game encounter guide. From those, this
document takes ideas only. Every pattern name, monster overlay name, ability name, sign, answer, tell class,
severity name, recipe name, kit name and codex term here was invented for DungeonRush. No story, prose, art,
interface layout, ability name or expressive structure was copied from World of Warcraft, Diablo, `esc.html` or
any reference repository, and none of those was open while the library was written. Astra should keep to the same
rule when turning patterns into abilities: implement from the method line, name from this document.

## 13. Risks

| Risk | Mitigation |
| --- | --- |
| A leading tank takes the game out of a Damage or Healer player's hands. | The leash, Point, the Follow me setting, and the rule that a human's own pull is always followed. |
| Thinner, more numerous bodies shift the balance toward area damage. | Band 1 is health-neutral; the clear-time gate; every number in `TUNING.density`. |
| Slips cluster and look stupid, or cause a wipe. | The slip budget, the fatal guard, the "party in trouble" suppression, and the ledger tests. |
| Sign strips clutter nameplates in a ten-body pull. | Caps by rank, trash shows a sign only when targeted or acting, 30 m cut-off, the Enemy signs setting. |
| Reading `hudTags` ties AI behaviour to presentation data. | The `kit-coverage` test keeps tags and effect structure in step for all 36 specs. |
| Duties make a frozen-roster creature behave differently between runs. | The Duty crest and sign on its bar; the Folio's "Can carry" row. |
| The Slate adds per-tick cost on the host. | Rebuilt at 10 Hz, bounded lists (14 bodies, 5 members), no pathfinding inside it. |
| 122 patterns is a lot to build. | Data first: all rows exist as definitions in Stage 1; the director draws only what is built; 51 rows bind to existing content. |
| Depth verses unbalance a boss. | One verse per band, behind the band gate; beatability runs at Depths 4, 8 and 12. |

## 14. Out of scope

Product code; starting Astra; final glyph art; rewriting the damage formula; zh-CN promotion; origin push, Pages
deploy, merge, pull request or force-push; any change to Field Tally; companion chatter, pings or a command wheel;
new enemy tiers; new story or lore text; text search or dropdowns in any new interface.

## 15. Revision history

| Rev | Date | Change |
| --- | --- | --- |
| r1 | 2026-12-07 | First complete design: sections 0 to 14, 122 patterns, AEM-D1 to AEM-D34, Q1 to Q10. |
| r2 | 2026-12-08 | Address Opus review A FAIL + B PASS WITH NOTES; see R2-FINDINGS-PLAN.md; no AEM-D/Q answer flips. |
| r3 | 2026-12-08 | John t726u: enumerate the Band 1 native exceptions in §6; no other budgets or decisions changed. |
