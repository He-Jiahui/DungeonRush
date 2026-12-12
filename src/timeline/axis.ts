import { activeProject } from '../objects/project';
import rows from '../data/skill-axes';
import {battles} from '../objects/battleAssets';
import type { AbilityDef, ActionState, EffectDef, SimEvent, VfxSpec } from '../core/types';
import type { WeaponAction } from '../core/weaponAction';

export type Phase = 'windup' | 'release' | 'channel' | 'recovery' | 'pulse';
export type TrackKind = 'motion' | 'fx' | 'battle' | 'presentation' | 'timing';
export interface TimingWindow {
  key: string; kind: 'timing'; track?: string; at: number; duration: number;
  action: 'link' | 'dodge' | 'buffer';
}
/** An authored timeline lane. Muted lanes are skipped by combat, presentation and replay alike. */
export interface AxisTrack {
  id: string;
  name: string;
  kind: TrackKind;
  color?: string;
  muted?: boolean;
}
/** Optional presentation lane, anchored to settled damage rather than the release clock. */
export interface HitFeedback {
  holdMs?: number;
  shake?: number;
  sound?: 'stone' | 'metal' | 'body' | 'spirit' | 'off';
  number?: 'bold' | 'quiet';
}
export interface BattleKey {
  feedback?: HitFeedback;
  eventAsset?:{kind:'battle';id:string};
  presentation?: boolean;
  key: string;
  phase: Phase;
  at: number;
  effect: EffectDef;
  track?: string;
}
/** Live playback, editor replay and LAN restoration must agree on which beat actually landed. */
export function clipTrigger(event: SimEvent): AxisClip['trigger'] | undefined {
  switch (event.type) {
    case 'abilityStart': return 'start';
    case 'abilityRelease': return 'release';
    case 'abilityPulse': return 'pulse';
    case 'projectileSpawn': return 'projectile';
    case 'damage': case 'heal': {
      if (!(event.amount > 0)) return;
      if (event.abilityId && axes.get(event.abilityId)?.primaryHitOnly &&
          (event.type === 'heal' || event.dot || event.pulseIndex !== undefined || event.primary === false)) return;
      return 'hit';
    }
  }
}
/** A clip wholly inside the windup follows the real cast duration, including haste or an instant proc. */
export function windupClipRate(clip: AxisClip, axis: SkillAxis | undefined, event: SimEvent): number {
  if (event.type !== 'abilityStart' || !axis?.windup || clip.at + clipSpan(clip) > axis.windup + .0001) return 1;
  return event.castTime > 0 ? axis.windup / event.castTime : 0;
}
export const anchors = ['caster', 'weapon', 'handR', 'handL', 'target', 'ground', 'projectile'] as const;
export interface AxisClip {
  /** FX instances per trigger, with start-to-start spacing in seconds. */
  count?: number;
  interval?: number;
  yawStep?: number;
  gain?: number;
  attributes?: Record<string,[number,number,number]|string|boolean>;
  poseLayer?: 'full'|'upper'|'additive';
  bones?: string[];
  parameters?: Record<string,number>;
  presentation?: boolean;
  key: string;
  kind: 'motion' | 'fx';
  asset: string;
  trigger: 'start' | 'release' | 'hit' | 'pulse' | 'projectile';
  event?: string;
  at: number;
  duration: number;
  anchor: (typeof anchors)[number];
  offset: [number, number, number];
  yaw: number;
  scale: number;
  speed: number;
  trim: number;
  blend: number;
  transition?: 'linear' | 'smooth';
  track?: string;
}
export const maxFxCount = 64;
export function clipSpan(clip: AxisClip): number {
  return clip.duration + ((clip.count ?? 1) - 1) * (clip.interval ?? clip.duration);
}
/** All instances share the authored key so one replay entry restores the entire sequence. */
export function fxInstances(clip: AxisClip): AxisClip[] {
  if (!clip.count || clip.count === 1) return [clip];
  const { count, interval = clip.duration, yawStep = 0, ...base } = clip;
  return Array.from({ length: Math.min(maxFxCount, count) }, (_, i) => ({
    ...base, at: clip.at + i * interval, yaw: clip.yaw + i * yawStep,
  }));
}
export type SkillRules = Pick<AbilityDef, 'name' | 'description' | 'cooldown'> &
  Partial<
    Pick<
      AbilityDef,
      | 'icon'
      | 'school'
      | 'charges'
      | 'cost'
      | 'gain'
      | 'moveMult'
      | 'tracking'
      | 'interruptible'
      | 'telegraph'
      | 'tags'
      | 'sfx'
      | 'comboNext'
      | 'comboWindow'
      | 'cancelsRecovery'
      | 'cancelsWindup'
      | 'feel'
      | 'pattern'
      | 'severity'
      | 'circuit'
      | 'hudTags'
    >
  >;
export interface SkillAxis {
  display?:{name?:string;description?:string;iconAsset?:string};
  powerEnvelope?:import('../objects/curve').CurveKey[];
  sourceGain?: number;
  rules?: SkillRules;
  flows?: import('./flows').SkillFlow[];
  targeting?: AbilityDef['targeting'];
  range?: number;
  version: 1;
  id: string;
  windup: number;
  recovery: number;
  channel?: AbilityDef['channel'];
  motion?: WeaponAction;
  visual: VfxSpec;
  source: { family: string; key: string; placement: string } | null;
  events: BattleKey[];
  clips: AxisClip[];
  tracks?: AxisTrack[];
  windows?: TimingWindow[];
  /** Reserve hit clips for the first direct HP loss. Per-target effects still play on every recipient. */
  primaryHitOnly?: boolean;
}
export const trackKindNames: Record<TrackKind, string> = { motion: '角色动作', fx: '特效', battle: '战斗事件', presentation:'基础演出',timing:'战斗时序' };
/** Axes authored before lanes existed read as one default lane per kind. */
export function axisTracks(axis: SkillAxis): AxisTrack[] {
  return (
    axis.tracks ??
    (['motion', 'fx', 'battle'] as const).map((kind) => ({ id: kind, name: trackKindNames[kind], kind }))
  );
}
export const itemKind = (item: AxisClip | BattleKey | TimingWindow): TrackKind =>
  'kind' in item && item.kind === 'timing' ? 'timing' : item.presentation ? 'presentation' : 'asset' in item ? item.kind : 'battle';
/** An item without a lane belongs to the first lane of its kind. */
export function trackOf(axis: SkillAxis, item: AxisClip | BattleKey | TimingWindow): AxisTrack | undefined {
  const kind = itemKind(item);
  return axisTracks(axis).find((t) => t.kind === kind && (item.track === undefined || t.id === item.track));
}
export function liveClips(axis: SkillAxis): AxisClip[] {
  if (!axis.tracks?.some((t) => t.muted)) return axis.clips;
  return axis.clips.filter((c) => !trackOf(axis, c)?.muted);
}
export function liveEvents(axis: SkillAxis): BattleKey[] {
  const events=axis.tracks?.some(t=>t.muted)?axis.events.filter(k=>!trackOf(axis,k)?.muted):axis.events;
  if(!events.some(k=>k.eventAsset))return events;
  return events.map(k=>{
    if(!k.eventAsset)return k;
    const asset=battles.get(k.eventAsset.id);
    if(!asset)throw Error('找不到战斗事件资产 '+k.eventAsset.id);
    return {...k,effect:structuredClone(asset.effect)};
  });
}
export const axes = new Map(rows.map((axis) => [axis.id, axis]));
for (const axis of activeProject.axes) {
  const base = axes.get(axis.id);
  axes.set(axis.id, { ...axis, rules: axis.rules ?? base?.rules, flows: axis.flows ?? base?.flows });
}
export const effectKeys = new WeakMap<object, string>();
export function simulationKey(key: BattleKey): BattleKey {
  if (!key.feedback) return key;
  const { feedback, ...rules } = key;
  return rules;
}

// Editor drafts replace the axis on edit/undo. Don't retain drafts or scan the lane per victim.
const feedbackIndex = new WeakMap<SkillAxis, Map<string, HitFeedback>>();
export function feedbackFor(hit: { abilityId?: string; timelineKey?: string }): HitFeedback | undefined {
  if (!hit.abilityId || !hit.timelineKey) return;
  const axis = axes.get(hit.abilityId);
  if (!axis) return;
  let index = feedbackIndex.get(axis);
  if (!index) {
    index = new Map();
    for (const key of axis.events) if (key.feedback) index.set(key.key, key.feedback);
    feedbackIndex.set(axis, index);
  }
  return index.get(hit.timelineKey);
}
export function applyAxis(def: AbilityDef, axis = axes.get(def.id)): AbilityDef {
  if (!axis) return def;
  const release: EffectDef[] = [],
    pulses: EffectDef[] = [],
    timed: BattleKey[] = [];
  for (const key of liveEvents(axis)) {
    effectKeys.set(key.effect, key.key);
    if (key.phase === 'release' && key.at === 0) release.push(key.effect);
    else if (key.phase === 'pulse') pulses.push(key.effect);
    else timed.push(simulationKey(key));
  }
  return {
    ...def,
    ...axis.rules,
    flows: axis.flows,
    ...(axis.display ? {display:axis.display} : {}),
    ...(axis.powerEnvelope?{powerEnvelope:axis.powerEnvelope}:{}),
    timingWindows: axis.windows?.filter(w=>!trackOf(axis,w)?.muted),
    ...(axis.targeting ? { targeting: axis.targeting } : {}),
    ...(axis.range !== undefined ? { range: axis.range } : {}),
    castTime: axis.windup,
    recovery: axis.recovery,
    channel: axis.channel,
    motion: axis.motion && { ...axis.motion, windup: axis.windup * 60, recover: axis.recovery * 60 },
    vfx: axis.visual,
    effects: release,
    channelEffects: pulses.length || def.channelEffects ? pulses : undefined,
    timedEffects: timed.length ? timed : undefined,
  };
}
export function phaseTime(action: ActionState, axis: SkillAxis): number {
  const duration =
    action.phase === 'windup'
      ? axis.windup
      : action.phase === 'channel'
        ? (axis.channel?.duration ?? 0)
        : axis.recovery;
  const elapsed = action.duration > 0 ? Math.min(1, action.t / action.duration) * duration : duration;
  return (
    elapsed +
    (action.phase === 'windup' ? 0 : axis.windup) +
    (action.phase === 'recovery' ? (axis.channel?.duration ?? 0) : 0)
  );
}
export function eventTime(axis: SkillAxis, key: BattleKey): number {
  return (
    key.at +
    (key.phase === 'windup' ? 0 : axis.windup) +
    (key.phase === 'recovery' ? (axis.channel?.duration ?? 0) : 0) +
    (key.phase === 'pulse' ? (axis.channel?.interval ?? 0) : 0)
  );
}
export function clipTime(axis: SkillAxis, clip: AxisClip): number {
  return (
    clip.at +
    (clip.trigger === 'start' ? 0 : axis.windup) +
    (clip.trigger === 'pulse' ? (axis.channel?.interval ?? 0) : 0)
  );
}
