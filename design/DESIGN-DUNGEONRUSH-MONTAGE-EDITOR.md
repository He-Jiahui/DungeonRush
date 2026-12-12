# Skill Montage and the asset editor — design, 2026-12-12

Baseline `fae4f230` on `main`. This replaces the phase-locked skill axis (`SkillAxis` v1) with a
montage-granular asset, a deterministic logic layer, and an editor whose structure follows the
Unreal asset-editor model while its surface follows Warcraft III World Editor conventions.

## 0. Standing constraints

1. **Personal-project PR iron law comes first.** No pull request, push or publication to any Unreal
   Engine repository or fork, or to any repository not owned by He-Jiahui. This design authorizes no
   push and no pull request at all: work stays in local git.
2. **Unreal is a reference for ideas only.** Follow `~/.codex/UE-REFERENCE-EULA.md` and the
   `unreal-engine-reference` skill. Do not open, paste, translate or mirror Unreal Engine source.
   Everything below is specified from how the tools are *operated* (sections, slots, notifies,
   details panels), then designed for this project's own architecture: a fixed 60 Hz deterministic
   sim, JSON assets, a host-authoritative LAN. File layout, type shapes and control flow here are
   DungeonRush's own; keep them that way while implementing.
3. **Warcraft III is a reference for interaction conventions only** (tree plus field table, the
   Event / Condition / Action sentence list, a module bar). Copy no Blizzard art, icons, fonts,
   sounds, names or strings. All icons and CSS are original.
4. Editor UI strings stay Simplified Chinese like the rest of the editor; code, comments and reports
   stay English.

## 1. What is wrong today

A skill is one `SkillAxis` (`src/timeline/axis.ts:100`). Its time structure is not authored, it is
assumed: `windup` → an instantaneous release → optional `channel{duration,interval}` → `recovery`.
Everything interesting hangs off that skeleton as a skill-wide scalar:

| Skill-wide today | Where | Consequence |
|---|---|---|
| `windup`, `recovery`, `channel` | `axis.ts:107-110`, executed by `src/sim/abilities.ts:244-468` | exactly one strike point; no multi-stage skill, no loop, no charge-and-hold |
| `motion: WeaponAction` (one clip, one `contact`, one `link`/`dodge`/`buffer`) | `src/core/weaponAction.ts:8` | one animation per skill; cancel windows are three numbers |
| `rules.moveMult / tracking / interruptible / telegraph` | `axis.ts:76-99` | true for the whole cast or not at all |
| `visual: VfxSpec` | `axis.ts:112` | presentation inferred from five enums |
| battle keys bound to a `phase` | `axis.ts:21-29` | of 1,186 keys only four sit anywhere but offset 0 of release/pulse (audit, 2026-12-12) |
| FX clips bound to a sim event kind | `axis.ts:63` | "on hit" cannot say *which* hit |
| flow edges with five fixed conditions | `src/timeline/flows.ts:16-27` | no authored logic inside or between skills |

The editor (`src/timeline/editor.ts`, 1,993 lines) mirrors this: a sequencer whose lanes are
phase-relative, plus a details panel dominated by skill-wide fields.

## 2. Goals and non-goals

Goals

- **Montage granularity.** Any number of named sections with their own length, play rate, time
  scaling and successor; slot tracks holding any number of animation segments; any number of notify
  tracks holding instant notifies and duration notify states at arbitrary times; branching points;
  curves; blend in and out. Nothing that has a time is a skill-wide scalar.
- **Authored logic.** Conditions on every notify, event-driven triggers per montage, instance
  variables, reusable notify classes. Deterministic and bounded.
- **One runtime.** The sim executes montages only. v1 data upgrades losslessly and plays
  tick-for-tick identically.
- **Editor follows the Unreal model**: content browser → asset classes → one asset editor per class
  in tabs → viewport, details, timeline, class defaults versus instance overrides, reference viewer.
- **Surface follows the Warcraft III World Editor**: module bar, category tree, two-column field
  table with modified values highlighted, modal value dialogs, sentence-style trigger editor.

Non-goals

- No change to combat numbers, RNG order, event order or tuning. Existing skills must not play
  differently after migration.
- No visual node-graph editor. Logic is the sentence list (section 7).
- No general scripting language, no `eval`, no user JavaScript.
- No new art. No retiming of existing skills beyond what the lossless upgrade produces.

## 3. Concept map

| Montage idea | DungeonRush v2 | v1 origin |
|---|---|---|
| Montage asset | `SkillMontage` (`version: 2`), one per ability id | `SkillAxis` |
| Class defaults | `defaults`: identity and economy only | `rules`, `display`, `targeting`, `range` |
| Section | `Section` on one shared ruler | implicit windup / channel / recovery |
| Section link, loop | `Section.next`, `Section.loops` | none |
| Slot and slot track | `SlotTrack` (`full`, `upper`, `additive`, optional bone mask) | `AxisClip.poseLayer` |
| Animation segment | `Segment` inside a slot track | `motion` (WeaponAction) and motion `AxisClip`s |
| Notify (instant) | `Notify` without `duration` | `BattleKey`, cosmetic effects |
| Notify state (duration) | `Notify` with `duration` | `TimingWindow`, channel, skill-wide rules |
| Branching point | sim notify of class `Branch` / `Jump`, resolved on the sim tick | none |
| Notify class | `NotifyClass` asset, native or authored | `battleAssets` (`src/objects/battleAssets.ts`) |
| Montage events (started, interrupted, blending out, ended, notify begin/end) | trigger events (section 7.1) | none |
| Curve | `CurveTrack`, sampled by name | `powerEnvelope` |
| Blend in / out | `blendIn`, `blendOut`, per-segment `blendIn`/`blendOut` | `AxisClip.blend`, `FlowEdge.blend` |
| Animation graph state machine | Combo Graph asset (existing flow graph, conditions upgraded to section 7 expressions) | `SkillFlow` |

## 4. Data model

New module `src/montage/` owns the model, upgrade, validation, compile and runtime. `src/timeline/`
keeps only editor UI and shrinks as panels move. Times stay **seconds** in data (v1 values remain
bit-identical; the editor displays and snaps to frames at 60 Hz). All positions are on one ruler
starting at 0.

```ts
export interface SkillMontage {
  version: 2;
  id: string;
  defaults: MontageDefaults;      // nothing in here has a time
  length: number;                 // seconds; end of the last section
  sections: Section[];            // sorted by start, contiguous, sections[0].start === 0
  entry?: string;                 // section id; default sections[0]
  slots: SlotTrack[];
  tracks: NotifyTrack[];          // ordered lanes; order is execution order for equal times
  notifies: Notify[];
  curves?: CurveTrack[];
  variables?: VariableDecl[];
  triggers?: Trigger[];
  blendIn?: number; blendOut?: number;
  look?: VfxSpec;                 // legacy inferred presentation; removed per skill by "bake"
  source?: SkillAxis['source'];
  primaryHitOnly?: boolean;
}

export interface MontageDefaults {
  display?: { name?: string; description?: string; iconAsset?: string };
  name: string; description: string; icon?: string; school?: School;
  cooldown: number; charges?: number; cost?: number; gain?: number;
  targeting?: UseTargeting; range?: number;
  tags?: string[]; hudTags?: readonly HudRoleTag[]; feel?: FeelTier; sfx?: string;
  pattern?: string; severity?: Severity; circuit?: { radius: number; maxTargets: number };
  cancels?: ('recovery' | 'windup')[];   // which windows of *other* skills this skill may cut
  flows?: SkillFlow[];
}

export interface Section {
  id: string; name: string;
  start: number;
  /** Legacy consumers (AI, HUD, prediction) read this. Free sections leave it unset. */
  tag?: 'windup' | 'channel' | 'recovery';
  rate?: number;                          // authored play rate, default 1
  timeScale?: 'haste' | 'weapon' | 'fixed'; // which stats stretch it; default 'fixed'
  minSeconds?: number;                    // floor after scaling (advertised hostile windups)
  next?: string | null;                   // default: the following section; null ends the montage
  loops?: number;                         // max passes when `next` forms a cycle; required then
}

export interface SlotTrack {
  id: string; name: string;
  slot: 'full' | 'upper' | 'additive';
  bones?: string[];
  muted?: boolean;
  segments: Segment[];
}
export interface Segment {
  key: string; asset: string;             // motion asset id
  at: number; duration: number;           // placement on the ruler
  from: number; to: number;               // normalized source range, 0..1; stretched to `duration`
  loop?: boolean;
  blendIn?: number; blendOut?: number; transition?: 'linear' | 'smooth';
  parameters?: Record<string, number>;
}

export interface NotifyTrack { id: string; name: string; color?: string; muted?: boolean }

export interface Notify {
  key: string;                            // stable; becomes `timelineKey` on emitted events
  track: string;
  class: string;                          // notify class id, native or authored
  /** Ruler-bound by default. Event-bound notifies play relative to a sim event instead. */
  on?: { event: 'hit' | 'pulse' | 'projectile'; source?: string /* notify key; any when unset */ };
  at: number;                             // ruler seconds, or offset after `on.event`
  duration?: number;                      // present = notify state
  params?: Record<string, Value>;         // instance overrides of the class parameters
  when?: Expr[];                          // all must hold, evaluated at fire time
  payload?: { key: string; effect?: EffectDef; eventAsset?: { kind: 'battle'; id: string } }[];
}

export interface CurveTrack { id: string; name: string; keys: CurveKey[] }   // `src/objects/curve.ts`
export interface VariableDecl { name: string; type: ValueType; initial: Value }
export interface Trigger {
  id: string; name: string; comment?: string; enabled?: boolean;
  events: EventRef[]; conditions: Expr[]; actions: Action[];
}
```

Validation (`src/montage/validate.ts`, also run by the project server before it writes) rejects:
non-contiguous or unsorted sections; a cyclic `next` chain without `loops`; a notify outside
`[0, length]`; a state crossing the end; an unknown class, section, variable, track or asset; a sim
notify with a view-only class in its payload; expression type errors; a logic budget overflow
(section 7.4); more than one `Commit` on any acyclic path from entry to end.

### 4.1 Native notify classes

Authority is a property of the class, never of the instance. **Sim** classes run on the host tick
and may change outcomes. **View** classes run from replicated state and events and may not.

| Class | Kind | Authority | Replaces |
|---|---|---|---|
| `Commit` 释放点 | instant | sim | the implicit release: flow release, `abilityRelease`, resource gain, combo arming |
| `Effects` 战斗效果 | instant | sim | `BattleKey`; ordered `payload`; cast echo applies per notify |
| `Pulse` 周期脉冲 | state | sim | `channel.interval` and pulse keys; `params.interval` |
| `HitWindow` 判定窗口 | state | sim | new: active frames sampling a hit volume (`src/sim/hitVolume.ts`), `payload` on contact, `params.rehit` |
| `Telegraph` 预警 | state | sim | `rules.telegraph` |
| `Tracking` 转向跟随 | state | sim | `rules.tracking` and the 0.2 s facing lock |
| `MoveScale` 移动倍率 | state | sim | `rules.moveMult`; optional curve name |
| `Interruptible` 可被打断 | state | sim | `rules.interruptible` |
| `CancelWindow` 可取消 | state | sim | `WeaponAction.link` / `dodge`, `TimingWindow`; `params.by` = link, dodge, or a tag list |
| `InputBuffer` 输入缓冲 | state | sim | `WeaponAction.buffer`, `TimingWindow` buffer |
| `StatusWindow` 状态窗口 | state | sim | new: apply a status at begin, remove at end (super armour, i-frames, guard) |
| `RootMotion` 位移 | state | sim | new: displacement along a curve; reuses dash movement rules |
| `Jump` 跳转 | instant | sim | new: go to a section |
| `Branch` 分支点 | instant | sim | new: first matching `{when, to}` wins, else fall through |
| `SetVariable` 设置变量 | instant | sim | new |
| `Emit` 自定义事件 | instant | sim | new: raises a named event for triggers |
| `Fx` 特效 | instant or state | view | FX `AxisClip` (anchor, offset, yaw, scale, speed, trim, attributes) |
| `Sound`, `Camera`, `HitPause` | instant | sim-emitted, cosmetic | existing `soundCue`, `camera`, `hitPause` effects, same execution path as today |

An authored `NotifyClass` asset is `{ id, name, kind: 'instant' | 'state', parameters: VariableDecl[],
onBegin?: Action[], onTick?: Action[], onEnd?: Action[] }`. It is always sim authority and may use
the full action library. The existing battle-effect library becomes the first authored classes.

## 5. Runtime

### 5.1 Compile

`compileMontage(m)` (`src/montage/compile.ts`) produces an immutable program once per registration:
sections with resolved successor indexes, sim notifies sorted by `(at, track order, array order)`,
states as begin/end pairs, per-class parameter blocks, type-checked expression closures. The sim
never walks raw JSON. `applyAxis` becomes `applyMontage` and still returns an `AbilityDef`; see 6.2.

### 5.2 Cursor

`ActionState` gains `section: number`. `t` and `duration` keep their meaning but are now per
section: scaled seconds elapsed and scaled length. `phase` stays, derived from the current section's
`tag` (untagged sections report the tag of the nearest tagged predecessor, else `windup` before
`Commit` and `recovery` after), so AI, HUD and prediction keep working unchanged.

Per sim tick, for an entity with an action (replaces the body of `advanceActions`):

1. `previous = t; t += dt`. Section-local authored time is `t * authoredLength / duration`, the
   same mapping `timedEffects` uses now.
2. End every state whose end lies in `(previous, t]`, then begin every state and fire every instant
   notify whose `at` lies in `(previous, t]`, all in compiled order. A notify fires only if its
   track is not muted and every `when` holds.
3. Tick active states (`Pulse` intervals, `HitWindow` sampling, `Tracking`, `Telegraph` refresh).
4. If a `Jump`, a `Branch` or a trigger action requested a section, or `t >= duration - 1e-9`:
   end states that do not cover the destination, enter the destination section (`t = 0`, compute
   `duration` from `rate`, `timeScale`, `minSeconds`), fire its notifies at offset 0, and continue
   with the remaining time budget **only** where v1 did (zero-length sections chain in the same
   tick; a positive-length section starts fresh, exactly like `release` → `toRecovery`).
5. At most 8 section entries per entity per tick; the ninth ends the action and emits a dev-only
   diagnostic event. `loops` bounds cycles independently.

Leaving a state's range by a jump fires its end. Entering a range midway fires its begin. A
cancelled or interrupted action ends all active states in compiled order and fires no further
notifies, matching today's "a cancelled action loses remaining keys".

### 5.3 What stays exactly as it is

Cost and cooldown on acceptance; `beginStrike` / `finishStrike` bookkeeping (now keyed to section
tags); `lockSelections` at start and at `Commit`; hostile cone and line origin pinning at `Commit`;
echo; `gearBank`; circuit dashes inside `Pulse`; the pressure-hit minimum windup (becomes
`minSeconds` at upgrade); request buffering and priorities in `processRequests`. Do not reorder any
of it. `w.newSerial()`, `w.withCast`, `w.withChannelPulse` are called at the same points.

Cast modifiers (`statusCast`, `gearCast`) currently return a rewritten `AbilityDef`. They keep
doing so. A modified def that differs from the registered one in timing or effects is compiled
through the same `montageFromDef` path (5.5) and cached by def identity, so an instant proc or an
effect swap behaves as today. Investigate both functions before choosing anything cleverer.

### 5.4 Replication and determinism

`section` is added to replicated action state. That changes the wire: bump the protocol version in
`src/net/protocol.ts` and `RULES_REVISION` in `src/net/contentHash.ts` once, in the phase that
switches the runtime. Instance variables, trigger state and active-state sets live in `w.rt(e)` on
the host only; the view learns about them through emitted events. The interpreter uses only world
state and `w.rng`; no wall clock, no `Math.random`, no unordered iteration. Client prediction keeps
predicting only the entry section, as it predicts only windup today.

### 5.5 Upgrade from v1

`upgradeAxis(axis: SkillAxis): SkillMontage` and `montageFromDef(def: AbilityDef): SkillMontage`
(for abilities with no axis, room casts, and modified casts) are pure and total:

- Sections: `windup` (tag windup, `timeScale: 'haste'`, `minSeconds` where the pressure rule
  applies), then `channel` if present (tag channel), then `recovery` (tag recovery, `timeScale:
  'weapon'` when a weapon motion exists, else `fixed`). Zero-length sections are kept, not dropped.
- `Commit` at the windup end, followed on the same instant by one `Effects` notify whose payload is
  the zero-offset release keys in array order (preserving batch echo), then one `Effects` per timed
  key at its phase-relative time. Pulse keys become the payload of one `Pulse` state spanning the
  channel section. Presentation keys keep their track.
- `rules.moveMult`, `tracking`, `interruptible`, `telegraph` become states over the sections where
  they act today. `motion.link`, `dodge`, `buffer` and authored `windows` become `CancelWindow` and
  `InputBuffer` states computed from the same frame arithmetic `inWindow` and `processRequests` use.
- `motion` becomes two segments on a `full` slot track: source `[0, contact]` over the windup and
  `[contact, 1]` over the rest. Motion clips become segments; FX clips become `Fx` notifies, ruler
  bound for `start` and `release`, event bound for `hit`, `pulse`, `projectile`.
- `visual` is carried as `look`. `rules` identity and economy fields move to `defaults`;
  `cancelsRecovery` / `cancelsWindup` become `defaults.cancels`; `comboNext` / `comboWindow` stay
  as a one-edge flow.

Project overlays (`src/objects/server-project.json`), imported packs and LAN peers may still hand
over v1; they go through `upgradeAxis` at load. The editor writes v2 only.

## 6. Compatibility gates

### 6.1 Sim parity (hard gate)

Before touching the runtime, record a baseline with the v1 path: for every registered ability and a
fixed fixture matrix (seed 242; scenarios hit, miss, interrupted mid-windup, interrupted
mid-channel, hasted, cancelled into dodge, chained into `comboNext`), the SHA-256 of the ordered
non-empty event batches. Store one hash per ability and scenario in
`tests/fixtures/montage-parity.json`. `tests/sim/montage-parity.test.ts` replays the same matrix on
the montage runtime and requires equality for every ability. Also keep the audit's burst fixture
hash `970fc5b3…e777` unchanged and `tests/sim/determinism.test.ts` green.

The v1 execution path is deleted only in the commit where this test passes for all abilities. No
fixture is regenerated to make a failure pass; a real difference is a bug in the upgrade or runtime.

### 6.2 `AbilityDef` stays the read model

Hundreds of readers (AI, tooltips, damage copy, balance scripts, tally) use `castTime`, `recovery`,
`channel`, `effects`, `channelEffects`, `timedEffects`, `moveMult`, `interruptible`, `motion`.
`applyMontage` keeps filling them as **derived summaries** of the default path through the montage
(entry, following `next`, first pass of any loop): `castTime` = time to `Commit`; `channel` = the
first `Pulse` state; `recovery` = remaining path after it; `effects` = payload at `Commit`; and so
on. For an upgraded v1 montage these must equal the v1 values exactly
(`tests/data/montage-summary.test.ts` over all axes). The sim reads `def.montage` (the compiled
program) and nothing else for execution.

### 6.3 Test baseline

`npm run check` already fails 135 tests on this tree (audit). Record the failing set first
(`.cache/montage/base/check.log`). The bar for every phase is: no test that passed at baseline
fails, and typecheck and both builds stay green.

## 7. Logic

One library, `src/montage/logic/library.ts`, declares every event, function and action once: id,
value types, Chinese sentence template with numbered holes, and the implementation. The interpreter,
the validator and the trigger editor's sentence rendering and parameter dialogs are all generated
from it, so they cannot disagree.

### 7.1 Events

Montage started · section entered / left (which) · notify fired, state began / ended (which) ·
notify hit a unit / hit nothing / was blocked (which notify; hit unit bound) · `Commit` passed ·
interrupted · cancelled by (ability) · blending out · ended · ability input pressed / released
while this montage plays · resource crossed (threshold) · target died · custom event (`Emit`) ·
timer expired (name).

"Input released" needs hold state in the intent stream. If `Intent` (`src/core/types.ts:895`) lacks
it, add one replicated bit per ability slot in the same protocol bump as 5.4.

### 7.2 Values and functions

Types: number, boolean, text (enum-like), unit, point, unit group. Expressions are a JSON tree
`{ fn, args } | { var } | literal`. Functions cover: arithmetic and comparison; and / or / not;
caster, target, hit unit, triggering unit; a unit's health, health fraction, resource, stat, team,
tier, status stacks, flags (reuse `EffectCondition` evaluation for these), facing, position;
distance and angle between; units in a shape; count of a group; montage time, section, loop count;
charge and cooldown state of an ability; a curve's value at montage time; seeded random integer and
real (`w.rng`); variable read.

### 7.3 Actions

Run effect(s) (any `EffectDef`, or a battle-effect asset) on a chosen target or group · jump to
section · set next section · set section play rate · end montage · set variable · raise custom
event · start / stop named timer · if / then / else · for each unit in group · refund cooldown or
resource · grant or consume charges · apply / remove status · play FX / sound / camera (emits the
existing cosmetic events) · enable / disable a trigger of this montage.

There is no free-running "wait". Delays are named timers, which die with the montage instance
unless created with `outlive: true`; that keeps every pending continuation inspectable and bounded.

### 7.4 Budgets

Per trigger run: 256 action steps, nesting depth 8, 64 units per group. Per montage: 32 triggers,
32 variables, 16 timers. Exceeding a static bound is a validation error; exceeding a dynamic bound
aborts that trigger run and emits a dev-only diagnostic event. Never throw from the sim tick.

### 7.5 Combo Graph

`FlowEdge.condition` becomes `when?: Expr[]` from the same library (`always/hit/miss/resource/
wounded` upgrade mechanically). Edges may also name a section of the target montage to enter.

## 8. Editor structure (Unreal model)

One page, `public/skill-timeline.html` kept as the URL, rebuilt as a shell plus asset editors.

- **Content browser.** Docked tree on the left and the existing drawer (Ctrl+Space). Assets are
  typed: 技能蒙太奇, 动作序列, 通知类, 战斗效果, 特效, 音效, 曲线, 连招图, 单位, 状态. Search,
  class filter, favourites, drag an asset onto any compatible lane or reference field, context menu
  (open, duplicate, rename, delete, 查找引用, export with dependencies).
- **Asset editors in tabs.** Double-click opens the editor for that class; the tab shows a dirty
  mark; 保存 saves the asset, 全部保存 saves every dirty one through the existing project server.
  Undo and redo are per tab, one transaction per gesture.
- **Class defaults versus overrides.** Native (shipped) assets are the parent; the project overlay
  holds overrides. A field differing from the parent is highlighted, and 重置为默认 restores it.
  Notify instances override notify-class parameters the same way.
- **Montage editor** panels: toolbar · viewport with preview scene controls (existing
  formation, distance, scenario, quality) · 资产细节 (the `defaults`) · 细节 (selected section,
  segment, notify, trigger sentence) · 蒙太奇片段 (section chain: click a section then its
  successor to link; 默认链接; 清除; preview one chain or all) · timeline · 变量 · 触发器 list
  for this montage (opens the trigger editor on double-click) · event log.
- **Timeline rows**, top to bottom: ruler (frames) · 蒙太奇 (section headers; drag a header to move
  a boundary, ripple by default, Alt for no ripple; right-click 新建片段 / 删除 / 重命名) · one row
  per slot track (segments: drag, trim either end, slip source range, blend handles) · one row per
  notify track (diamonds for instants, bars for states with draggable ends; right-click 添加通知 ›
  class list, 添加通知状态 ›, 复制 / 粘贴 / 删除, 新建通知轨道) · 事件响应 (event-bound notifies,
  drawn under the notify they answer to with a connector) · 时序 (read-only derived bars: legacy
  phase tags, cancel and buffer windows, active hit windows, the `Commit` line) · curve rows.
  Snapping to frames, sections, notify edges; multi-select; box select; zoom and pan; playhead
  scrub with sim-accurate preview.
- **Preview** drives the real sim through `src/timeline/preview.ts` with the draft montage, so
  branches, loops and triggers run for real. Scenario presets add: hold input N frames, release at
  frame N, target below X% health, so every branch is reachable without a playtest.
- **Other editors**: notify class editor (parameter table plus begin / tick / end action lists);
  trigger editor (section 9.3); Combo Graph (existing canvas, sentence conditions); the existing
  unit, FX, status and battle-effect pages re-homed as asset editors with the field table.
- **Reference viewer** (对象管理器): what an asset uses and what uses it, from `assetLinks.ts`.

## 9. Editor surface (Warcraft III conventions)

### 9.1 Chrome

Classic desktop tool: light system-grey panels, 1 px bevels, small fixed-size controls, native-style
tree and list views, real menus, a status bar. Replace the dark palette in
`public/skill-timeline.css` with a token set for this look; the 3D viewport and timeline wells stay
dark so content reads. No animation beyond focus and selection.

```
┌ 文件(F)  编辑(E)  视图(V)  模块(M)  资产(A)  窗口(W)  帮助(H) ──────────────────────────────────┐
│ [新建][打开][保存][全部保存] │ [撤销][重做] │ [对象 F5][蒙太奇 F6][触发器 F7][特效 F8]            │
│                              [连招图 F9][导入管理器 F10][对象管理器 F11] │ [测试技能 Ctrl+F9]     │
├ ⚔ tank.slam* │ ⚔ mage.bolt1 │ ✦ fx/charge ──────────────────────────────────────────────────────┤
│┌ 资产 ────────────┐┌ 视口 ─────────────────────────────┐┌ 细节 ───────────────────────────────┐│
││[技能][动作][通知]…││                                   ││ 名称              │ 值              ││
││ ▾ 标准           ││                                   ││ 片段名            │ 挥击            ││
││   ▾ 坦克         ││                                   ││ 起始              │ 12 帧           ││
││      ⚔ 盾击      ││                                   ││ 播放速率          │ 1.00            ││
││ ▾ 自定义         ││                                   ││ 时间缩放          │ 武器            ││
││      ⚔ 盾击(改)  ││                                   ││ 下一片段          │ 收招            ││
│└──────────────────┘│ ▶ ■ ◀│ │▶  帧 12/34  1×  ☐循环     │├ 蒙太奇片段 ─────────────────────────┤│
│                    └───────────────────────────────────┘│ [蓄力] → [挥击] → [收招]             ││
│┌ 时间轴 ───────────────────────────────────────────────────────────────────────────────────────┐│
││ 标尺       0     5     10    15    20    25    30                                              ││
││ 蒙太奇     ▏蓄力            ▏挥击         ▏收招                    ▏                            ││
││ 全身       [bash 0→.48      ][bash .48→1                          ]                            ││
││ 上身                                                                                            ││
││ 通知 1                      ◆释放点 ◆打断·伤害                                                   ││
││ 通知 2                      ▬判定窗口▬                                                           ││
││ 通知 3     ▬预警▬▬▬▬▬▬▬▬▬▬▬▬              ▬可取消:连招▬▬  ▬可取消:闪避▬                          ││
││ 事件响应                      ◇命中 › accent/physical   ◇命中 › ring                             ││
││ 时序       ░windup░░░░░░░░░░│░recovery░░░░░░░░░░░░░░░░░░░░                                      ││
│└────────────────────────────────────────────────────────────────────────────────────────────────┘│
│ 已修改 3 个对象 │ 帧 12 │ 片段 挥击 │ 服务器 本机                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 9.2 Field table (every details panel)

Two columns, 名称 and 值, grouped under collapsible category rows. Values that differ from the
parent or class default are drawn in the highlight colour. Enter or double-click opens a small
modal typed to the field: number with range, enumeration list, asset picker, shape editor, curve
editor, expression builder. Ctrl+D toggles display names and raw data keys. Ctrl+C / Ctrl+V copy a
whole object or a field value; right-click offers 重置为默认. Every field in `SkillMontage`,
`Section`, `Segment`, `Notify` and every `EffectDef` variant is reachable this way from the schema;
there is no hand-built form per type. One implementation (`src/editor/fieldTable.ts`) serves all
editors; `src/objects/dataInspector.ts` is the starting point.

### 9.3 Trigger editor

```
┌ 触发器 ────────────────┐┌ 注释 ──────────────────────────────────────────────┐
│ ▾ ▣ tank.slam          ││ 命中残血目标后接终结段                              │
│     ▸ 命中追击          │├────────────────────────────────────────────────────┤
│     ▸ 被打断退还冷却     ││ ▾ 事件                                             │
│ ▾ ▣ 通知类              ││     通知 <打断·伤害> 命中了单位                      │
│     ▸ 震地              ││ ▾ 条件                                             │
│ ▾ ▣ 变量                ││     (<命中单位> 的生命百分比) 小于 <30>              │
│     追击 : 布尔 = 假    ││ ▾ 动作                                             │
│                        ││     设置变量 <追击> = <真>                          │
│                        ││     跳转到片段 <终结>                                │
└────────────────────────┘└────────────────────────────────────────────────────┘
```

Each line is the library's sentence template with its holes underlined. Clicking a hole opens a
dialog offering the legal sources for that type: 预设, 变量, 函数, 值. New lines come from a
categorised picker. Lines reorder by drag, disable individually, copy and paste. 变量 (Ctrl+B)
opens the variable table. A read-only 查看数据 shows the JSON. Notify `when` lists and Combo Graph
edge conditions use the same condition widget.

## 10. View

`phaseTime(action, axis)` becomes `montageTime(action, montage)` = current section start plus
section-local authored time; every view consumer (`src/view/characterMotion.ts`,
`src/view/actors.ts`, `src/view/vfx/axisEffects.ts`, `src/view/vfx/skillTimeline.ts`) uses it. Pose
comes from slot tracks: sample each unmuted segment covering the montage time, layer `full` then
`upper` then `additive`, cross-fade by blend handles. Event-bound `Fx` notifies resolve their
source by the `timelineKey` already carried on sim events. `look` keeps driving the inferred layer
exactly as `visual` does now. 烘焙为通知 in the editor converts one skill's inferred layer into
explicit notifies and removes `look`; it is per skill and manual, never bulk, because inferred and
baked output are not guaranteed pixel-identical. `tests/sim/timeline-gesture.test.ts` and
`scripts/check-timeline-lan.ts` must stay green.

## 11. Delivery phases

Each phase is one or more commits that leave `main` shippable, landed per the
`dungeonrush-mainline` skill, with its gate recorded in the commit body.

| # | Phase | Gate |
|---|---|---|
| 0 | Baselines: parity recorder and fixture, failing-test list | fixture reproducible twice from a clean tree |
| 1 | `src/montage/` model, schema, validator, `upgradeAxis`, `montageFromDef`, summaries | every axis upgrades and validates; summary test equal to v1 |
| 2 | Compile and sim runtime; delete the v1 path; protocol and revision bump | 6.1 parity for all abilities; determinism; LAN checks |
| 3 | View on montage time; slot sampling; event-bound FX | gesture and LAN timeline checks; screenshots of the audit's four skills at D−1…D+5 |
| 4 | Editor shell: module bar, tabs, content tree, field table, theme | existing `check-editor-*.mjs` adapted and green |
| 5 | Montage editor: sections, slots, notify tracks, states, section panel, preview scenarios | Playwright script authors showcase A end to end and saves through the server |
| 6 | Logic library, interpreter, triggers, notify classes, trigger editor, Combo Graph conditions | showcase B and C; budget and determinism tests |
| 7 | On-disk migration of `src/data/skill-axes` to v2, README editor chapter, dead code removal | `npm run check` at or better than baseline; Pages build and verify |

### Showcase skills (acceptance, authored as fixtures and openable in the editor)

- **A. Three-hit string in one montage**: three `HitWindow` states with different volumes, a
  `CancelWindow` after each, and a `Branch` after the second hit that enters a finisher section
  only when that hit connected.
- **B. Hold to charge**: a charge section that loops on itself (bounded by `loops`), a variable
  counting passes, exit on input release or at the bound, damage scaled by the variable, move speed
  changing mid-charge through `MoveScale`.
- **C. Channel with consequences**: a `Pulse` state whose interval shortens through a section play
  rate change halfway, and a trigger that refunds half the cooldown when interrupted before the
  third pulse.

None of these can be expressed in v1. Each needs a sim test asserting its event sequence.

## 12. Risks

- **Parity is the whole risk of phase 2.** The quirks in `release`, `toRecovery` and `timedEffects`
  (zero-length chaining, channel offset subtraction for late release keys, echo batching, strike
  finish points) are behaviour. Port them deliberately; the fixture decides.
- **Cast modifiers** rewriting defs (5.3) are the likeliest source of parity failures. Read them
  first.
- **Wire change** (5.4): one bump, one phase. Old clients must fail the handshake cleanly.
- **Editor rewrite size.** `editor.ts` is one 2k-line file. Move behaviour panel by panel behind the
  new shell rather than rewriting in place; the old lanes can be deleted only in phase 5.
- **Other live sessions** commit to `main` and work in sibling worktrees. Rebase, never reset; touch
  only files this design names or implies.

## Decisions

- Phase 0 measures clean `48d046c5`. `npm run check` passed typecheck, then failed 135 of
  2,028 tests. The file/title multiset is in `tests/fixtures/montage-baseline-failures.txt`;
  compare with `node scripts/montage-failures.mjs tests/fixtures/montage-baseline-failures.txt LOG`.
- Seed 242 uses an isolated arena per ability and case. Kit and point skills use a player;
  encounter casts use a hostile. Miss moves the opponent away (after acquisition for mandatory
  enemy locks). A guaranteed instantaneous hit cannot be forced to miss. Interrupts target
  the midpoint of an existing section; absent channels and continuations are no-ops. The chain
  repeats the root input. Drain immediately on acceptance, then once per tick through the cast
  and a 1.5 s delivery tail (3 s for combos), hashing nonempty batches including sim ticks.
  Two independent runs over 808 x 7 cases gave fixture SHA-256
  `ea93d79e24b1e45f0dc367373cd5e93f45b13eed3a95ce454148b390e60ed770`.
  Freeze the v1 summaries separately over all 814 axes including room casts, using a neutral
  base definition and canonical object keys. Neither test writes fixtures.
- Phase 1: `seconds` retains an imported section's exact span while its endpoints agree. Subtracting
  adjacent starts changed 301 recoveries and two channels. `section` disambiguates boundary keys,
  including zero-length sections. A cosmetic tail is an instant `Fx` with delay and lifetime, never
  extra recovery. The `$repeat` flow stores the combo edge; `Commit` preserves explicit window
  presence, including the 14 skills with a window but no successor. Frame-based input expiry is
  a property of the queued skill, not a restriction on which inputs the current action accepts.
- Phase 2: host programs are non-enumerable so the read model remains serializable. An unchanged
  loadout clone (including economy adjustments) shares the program, while changed timing or payloads
  recompile. Pulse and displacement integrate the final tick before state cleanup. A held-slot mask
  occupies spare input flag bits in the same protocol change as the replicated section. A bounded
  back edge exhausted without a jump continues to the next physical section.
- Phase 3: the upgraded `$weapon` track is consumed inside the locomotion mixer so a moving
  character keeps stepping, a batched release presents contact once, and the channel gesture
  still overlays the strike. Applying it again as a raw full-body pose broke all three. Other
  authored tracks layer in full, upper, additive order. Imported FX keep their start/release
  anchors for delayed tails and reconnect; new ruler FX use the replicated section clock.
- Phase 4: the server still owns one ETag and one atomic project PUT. Save overlays the selected
  record on the acknowledged snapshot; Save All publishes the whole draft to that local server.
  A flow or curve belongs to its skill. A pending project-wide import, deletion or replacement
  must use Save All. The drawer remains available when the docked tree folds on narrow screens.
- Phase 5: an editor projection may carry a lossless `montage` for history, packages and existing
  reference tools. The server stores the v2 document itself, never the projection wrapper. The
  first hit does not qualify for A's finisher; the condition names the second window, not a
  cast-wide hit flag. The authoring check starts blank and uses a temporary project overlay.
- Phase 6: a class stores parameters per active instance, while variables and timers belong to a
  single cast. Nested events share the initiating trigger's budget. Closing a cast transfers only
  explicitly surviving timers to the world scheduler. A rate change rescales the unconsumed
  fraction of a live pulse. Graph hit tests with an empty key read the confirmed cast hit;
  named tests read the individual notify. Empty ability references mean the current skill.
  Hold previews bind the draft to the preview actor's first skill slot, even for unequipped drafts.
- Phase 7: the public `axes` compatibility map exposes plain v1 read models. A copy can be edited
  and reimported without silently preferring an embedded, stale v2 document. Editor history holds
  the full v2 draft explicitly. Project envelopes and object envelopes keep their original versions;
  the editor writes v2 skills in project snapshots, single exports and dependency packs. Summary
  verification now reads the migrated JSON itself, without passing it through a second upgrade.
  Conditional FX need host-only state. Evaluate those guards on the host, send the existing
  `objectFx` event with the cue key and omit it from speculative view playback. FX guards cannot
  draw from the combat RNG. Unconditional effects still use the view clock and combat events.
