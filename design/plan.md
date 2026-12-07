# DungeonRush — build plan (OpenGame Full Track, realtime-3d)

Single source of truth for every builder. The type contract is `src/core/types.ts`; this file is the design intent behind it.

## Pitch
A browser, third-person, timed dungeon-run action game. Pick a role (tank / damage / healer), take a **Seal** of a chosen
**Depth** into a dungeon instance, fight through pulled packs and locked wave arenas, defeat a mini-boss and a three-phase
final boss before the clock runs out. Beat the timer to deepen your Seal; spend loot, shards and talent points between runs.
Solo-complete: AI fills the four remaining seats to form one tank, one healer and three damage dealers (Party mode) or you go fully alone with solo scaling
(Solo mode). An adaptive director nudges difficulty to how the run is going.

Methods are borrowed from instanced timed-dungeon and action-RPG design in general. **All names, prose, art, UI and
encounters are original.** See "Hard bans".

## Style direction (pin this in every visual decision)
Stylised low-poly dark fantasy, chunky readable silhouettes built from primitives, warm key light against cold fill,
soft fog, selective bloom on emissive "signal" hues. Luminance hierarchy: ground < walls/props < heroes < telegraphs and
signals. Party = cool/bright identity colours (tank steel-blue, damage violet-magenta, healer gold-white); hostiles = theme
hue; danger telegraphs = saturated orange-red; friendly ground effects = teal/gold. No third-party art, models, textures or
audio — everything is procedural (geometry, GLSL, canvas textures, WebAudio synthesis).

## Core rules
- **Seal & Depth**: a run is (dungeon, depth ≥ 1). Enemy hp ×1.20 and damage ×1.13 per depth above 1 (TUNING.run; tuned so gear and talents are needed to climb).
  Affixes (original run modifiers) join at depth 3, 6 and 10 (1, 2, 3 affixes), chosen deterministically per (dungeon, depth).
- **Timer**: each dungeon has a par time (≈ 8–9 min). The clock starts when the party leaves the start room or first enters combat.
  Finishing in time upgrades the Seal: +1, or +2 with ≥ 20% of the clock left, or +3 with ≥ 40% left. Overtime still completes
  the dungeon (reduced rewards, no Seal upgrade).
- **Death rules**: every party-member death removes 10 s from the clock and counts toward the **death limit**
  (13 / 10 / 8 in Party; 8 / 6 / 5 in Solo, at depths 1–4 / 5–9 / 10+). Exceeding it fails the run (Seal breaks, consolation rewards). A downed member
  respawns beside a living ally after 8 s at 40% hp (out-of-combat: 3 s). If the whole party is down it is a **wipe**:
  +15 s penalty, party revives at the checkpoint (current room entry), the current room's enemies reset.
- **Enemy forces**: every hostile has a forces value; the boss door needs forcesRequired (≈ 85% of the dungeon's total trash).
- **Rooms** in order: start → corridor packs (idle until pulled; packs link) → wave arena (doors lock, N waves from portals)
  → pack hall → mini-boss → second arena → final boss. Clearing a room opens its exit and sets the checkpoint.
- **Dynamic difficulty**: (1) party scaling — Solo uses TUNING.run.soloHpMult/soloDmgMult and smaller wave budgets;
  (2) adaptive — a rolling performance score (recent deaths, party hp trend, clear speed vs par) moves a value in
  [−0.2, +0.2] that scales wave budgets and enemy attack cadence. Shown on the results screen.

## Roles (one class each; names original)
| Role | Class | Fantasy | Resource |
|---|---|---|---|
| tank | **Holdfast** | shield + mace vanguard: holds threat, blocks, interrupts, gap-closes with a shield charge | Grit (built by hitting / being hit) |
| dps | **Vesperblade** | twin-blade skirmisher: primers + detonators, dash-through, burst ultimate | Verve (regenerates, spent on abilities) |
| healer | **Lumenweaver** | ranged light-caster: smart heals, healing ground, wards + cleanse, mass revive ultimate | Glow (regenerates) |

Every class has 7 slots: `basic` (LMB, 3-step chain via comboNext, finisher is stronger), `heavy` (RMB), `a1` (Q), `a2` (E),
`a3` (R), `ult` (F), `dodge` (Space — dash with i-frames, 2 charges; healer blinks). Each class has at least one interrupt,
one primer and one detonator (skill combos work across the party: any primer, any detonator), one mobility tool.
Talents: 3 branches × 4 tiers = 12 nodes per class (stat nodes, ability modifiers, added effects). 1 point per level, level cap 20.
Gear: 4 slots (weapon, armor, charm, relic), rarities common→mythic, item level from run depth, shard upgrades, salvage.

## Combat model (sim)
- Ability = wind-up (telegraph visible, lock-in 0.2 s before release) → release (effects) → optional channel → recovery.
  Hostile abilities are data with honest telegraphs: what the decal shows is exactly what gets hit.
- Stagger: damage carries stagger; when accumulated stagger ≥ poise the target is staggered (stun ~1.2 s, interrupts,
  takes +25% damage). Bosses have high poise and their stagger is the "break" window.
- Threat: damage × threatMult, heals split threat, taunt forces target. Tank companions actually tank.
- Interrupts cancel interruptible wind-ups/channels and lock the ability for 3 s.
- Dodge i-frames emit a `dodged` event (perfect-dodge feedback).
- Skill combos: primer statuses (sunder / ignite / chill / mark / shock) + detonate effects → `combo` event, bonus effects.

## Authored balance baselines (depth 1, before party-size multipliers)
- Player power 100. Tank 1700 hp / 30% armor; Damage 1050 hp / 10%; Healer 950 hp / 8%. Move speed 6 m/s.
- Sustained output: damage role ≈ 110–130 dps single target, tank ≈ 55–65, healer ≈ 40 dps + ≈ 90 hps.
  Basic chain hits ≈ 0.35 / 0.4 / 0.7 × power; abilities 1.0–2.6 × power; ultimates ≈ 5–6 × power total.
- Trash: minion 110 hp, normal 300 hp, elite 900 hp. Normal melee hit ≈ 30 (≈ every 1.6 s), elite ≈ 55;
  avoidable telegraphed abilities 100–170; unavoidable party-wide pulses stay under 8% of the squishiest hp per second.
- Mini-boss ≈ 12 000 hp (≈ 45–60 s). Final boss ≈ 30 000 hp (≈ 2.5–3 min incl. phase transitions).
- The five-seat Party uses larger health pools for trash and bosses. Shared blows and intermission adds scale with the living party; per-target unavoidable pressure is capped for a single healer.
- Solo mode multiplies hostile hp/damage by TUNING.run.soloHpMult / soloDmgMult (bosses: soloBossHpMult), bosses scale
  party-shaped mechanics (shared hits, add counts, pulses) to the living party size, and the solo player carries the
  visible **Lone Vigil** passive (sustain, resilience, a death-save) in place of a party.

## Content roster (ids are fixed — modules reference each other by these)
**dg.emberfall — Emberfall Foundry** (molten forge; fire/physical). Trash: `mob.ember.thrall` (melee grunt),
`mob.ember.slinger` (ranged lobber), `mob.ember.acolyte` (caster: interruptible bolt + interruptible ally empower/heal),
`mob.ember.hound` (minion leaper), `mob.ember.crusher` (elite brute: cone slam + ring pound), `mob.ember.bomber`
(minion: runs in, telegraphed self-detonation). Mini-boss `boss.dross` **Kiln-Warden Dross**. Final boss `boss.vharn`
**Vharn the Unquenched** (3 phases).

**dg.reliquary — The Drowned Reliquary** (flooded crypt; frost/shadow). Trash: `mob.tide.husk` (melee, chills),
`mob.tide.spitter` (ranged kiter), `mob.tide.chanter` (caster: interruptible big channel + ally shield),
`mob.tide.leech` (minion swarm, lifesteal), `mob.tide.sentinel` (elite: sweeping line attack, frontal guard),
`mob.tide.wisp` (minion floater: leaves frost pools). Mini-boss `boss.abbot` **The Silt Abbot**. Final boss `boss.ysolde`
**Ysolde of the Still Water** (3 phases).

Forces values: minion 1, normal 2, caster 3, elite 6, bosses 0.

## Hard bans
- No story, prose, names, art, UI chrome, encounter names or expressive structure from World of Warcraft, Diablo, or any
  reference repo / esc.html. Do not use their affix names (e.g. Fortified, Tyrannical, Bolstering, Raging, Sanguine,
  Bursting, Volcanic, Quaking, Explosive, Necrotic, Grievous, Teeming, Storming, Spiteful, Entangling, Afflicted,
  Incorporeal), class/spec/ability names (e.g. Paladin, Death Knight, Demon Hunter, Barbarian, Necromancer, Bloodlust,
  Heroism, Whirlwind as a proper noun), terms "Mythic+", "Keystone", "Greater Rift", "Nephalem", or their NPC/boss/zone names.
- No Unreal Engine code or structure. No Theatre.js. No third-party assets. esc.html is never copied or committed.
- No new npm dependencies without the parent's approval. No git add / commit / push by subagents.

## 3C invariants (realtime-3d) — asserted by window.__omGame.runSelfTests()
1. All entity positions/velocities are finite and inside walkable cells (no wall tunnelling, dashes stop at walls).
2. The camera never ends a frame inside a solid cell; boom shortens instead (smoothly), horizon stays level.
3. Hit confirmation ≤ 1 frame: a damage event produces flash + number + sound the same frame; hit-stop always restores
   time scale to 1 (overlapping hits: only the newest restores).
4. Every run state is reachable and leavable: hub → run → (complete | failed) → hub; pause works; pointer-lock loss pauses.
5. Telegraph honesty: the resolved telegraph shape in abilityStart equals the hit shape at release.

## Module ownership
| Path | Owner | Entry point |
|---|---|---|
| src/core/* | parent (frozen contract) | types.ts, math.ts, registry.ts, stats.ts, tuning.ts |
| src/sim/** , tests/sim | SIM | `createWorld({layout, seed}): IWorld` |
| src/data/** , src/meta/** , tests/meta | CONTENT | `registerClassContent()`, `meta: IMeta` |
| src/ai/** , tests/ai | AI | `registerAi()`, `getNav(world)`, `createCompanionBrain(role)`, `createAutoplayBrain(role, getRun)` |
| src/bosses/** , tests/bosses | BOSS | `registerBosses()`, `BOSS_INFO` |
| src/run/** , tests/run | RUN | `registerRunContent()`, `listDungeons()`, `buildLayout()`, `createDirector()`, `affixesFor()`, `timeLimitFor()` |
| src/view/** , src/input/** | VIEW | `createView(): IView`, `createInput(): IInput` |
| src/ui/** | UI | `createUi(): IUi` |
| src/audio/** | AUDIO | `createAudio(): IAudio` |
| src/main.ts, src/content.ts, src/game/** , scripts/** , tests/integration | parent | app shell, session, headless bot runs, browser playtest |

## Verification (gates)
- `npm run typecheck`, `npm test` (headless sim/unit tests + full bot playthroughs for all three roles and solo mode),
  `npm run build`, `npm run playtest` (headless Chrome: boots, starts a run, plays with real inputs, runs self-tests, screenshots).
- P0 = errors, freezes, broken self-tests, unreachable win/lose/restart. P1 = feel/readability/HUD. P2 = polish.
- Automated checks raise the floor; they are not human play. Human/device acceptance is reported as not done unless a real
  person plays.
