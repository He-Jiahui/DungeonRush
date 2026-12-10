import { activeProject } from '../objects/project';
import rows from '../data/skill-axes';
import type { AbilityDef, ActionState, EffectDef, VfxSpec } from '../core/types';
import type { WeaponAction } from '../core/weaponAction';

export type Phase = 'windup' | 'release' | 'channel' | 'recovery' | 'pulse';
export interface BattleKey {
  key: string;
  phase: Phase;
  at: number;
  effect: EffectDef;
}
export const anchors = ['caster', 'weapon', 'handR', 'handL', 'target', 'ground', 'projectile'] as const;
export interface AxisClip {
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
}
export const axes = new Map(rows.map((axis) => [axis.id, axis]));
for (const axis of activeProject.axes) {
  const base = axes.get(axis.id);
  axes.set(axis.id, { ...axis, rules: axis.rules ?? base?.rules, flows: axis.flows ?? base?.flows });
}
export const effectKeys = new WeakMap<object, string>();
export function applyAxis(def: AbilityDef, axis = axes.get(def.id)): AbilityDef {
  if (!axis) return def;
  const release: EffectDef[] = [],
    pulses: EffectDef[] = [],
    timed: BattleKey[] = [];
  for (const key of axis.events) {
    effectKeys.set(key.effect, key.key);
    if (key.phase === 'release' && key.at === 0) release.push(key.effect);
    else if (key.phase === 'pulse') pulses.push(key.effect);
    else timed.push(key);
  }
  return {
    ...def,
    ...axis.rules,
    flows: axis.flows,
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
