import type { AbilityDef, ActionPhase, EffectDef, HitVolumeEffect, Vec2, VfxSpec } from '../core/types';
import type { CurveKey } from '../objects/curve';
import type { AxisClip, HitFeedback, SkillAxis, SkillRules } from '../timeline/axis';
import type { SkillFlow } from '../timeline/flows';

export type ValueType = 'number' | 'boolean' | 'text' | 'unit' | 'point' | 'group';
export type Value = number | boolean | string | Vec2 | number[];
export type Expr = Value | { var: string } | { fn: string; args: Expr[]; disabled?: boolean };
export interface VariableDecl { name: string; type: ValueType; initial: Value }
export interface EventRef { event: string; key?: string; threshold?: number; disabled?: boolean }
export interface Action {
  action: string; args?: Expr[]; then?: Action[]; else?: Action[]; disabled?: boolean;
  effects?: EffectDef[]; battle?: string; outlive?: boolean;
}
export interface Trigger {
  id: string; name: string; comment?: string; enabled?: boolean;
  events: EventRef[]; conditions: Expr[]; actions: Action[];
}
export interface NotifyClass {
  id: string; name: string; kind: 'instant' | 'state'; parameters: VariableDecl[];
  onBegin?: Action[]; onTick?: Action[]; onEnd?: Action[];
}
export interface Section {
  id: string; name: string; start: number; tag?: ActionPhase;
  rate?: number; timeScale?: 'haste' | 'weapon' | 'fixed'; minSeconds?: number;
  next?: string | null; loops?: number;
  /** Exact imported span, only used when it still adds up to the next boundary. */
  seconds?: number;
}
export interface Segment {
  key: string; asset: string; at: number; duration: number; from: number; to: number;
  loop?: boolean; blendIn?: number; blendOut?: number; transition?: 'linear' | 'smooth';
  parameters?: Record<string, number>;
}
export interface SlotTrack {
  id: string; name: string; slot: 'full' | 'upper' | 'additive'; bones?: string[];
  muted?: boolean; segments: Segment[];
}
export interface NotifyTrack { id: string; name: string; color?: string; muted?: boolean }
export interface Payload {
  feedback?: HitFeedback;
  key: string; effect?: EffectDef; eventAsset?: { kind: 'battle'; id: string };
  track?: string; presentation?: boolean;
}
export interface Notify {
  key: string; track: string; class: string; at: number; duration?: number;
  /** Disambiguate a shared boundary, especially when several sections have zero length. */
  section?: string;
  on?: { event: 'hit' | 'pulse' | 'projectile'; source?: string };
  params?: Record<string, Value | string[]>; when?: Expr[]; payload?: Payload[];
  branches?: { when: Expr[]; to: string }[];
  volume?: Pick<HitVolumeEffect, 'layers' | 'anchor' | 'follow' | 'affects' | 'splitDamage'>;
  telegraph?: AbilityDef['telegraph'];
  fx?: Omit<AxisClip, 'key' | 'kind' | 'track' | 'at' | 'trigger' | 'event' | 'duration'>;
}
export interface CurveTrack { id: string; name: string; keys: CurveKey[] }
export interface MontageDefaults extends Omit<SkillRules, 'moveMult' | 'tracking' | 'interruptible' | 'telegraph' |
  'comboNext' | 'comboWindow' | 'cancelsWindup' | 'cancelsRecovery'> {
  display?: AbilityDef['display']; targeting?: AbilityDef['targeting']; range?: number;
  cancels?: ('recovery' | 'windup')[]; flows?: SkillFlow[];
}
export interface SkillMontage {
  version: 2; id: string; defaults: MontageDefaults; length: number; sections: Section[]; entry?: string;
  slots: SlotTrack[]; tracks: NotifyTrack[]; notifies: Notify[]; curves?: CurveTrack[];
  variables?: VariableDecl[]; triggers?: Trigger[]; blendIn?: number; blendOut?: number;
  look?: VfxSpec; source?: SkillAxis['source']; sourceGain?: number; primaryHitOnly?: boolean;
}

export const nativeClasses = {
  Commit: ['释放点', 'instant'], Effects: ['战斗效果', 'instant'], Pulse: ['周期脉冲', 'state'],
  HitWindow: ['判定窗口', 'state'], Telegraph: ['预警', 'state'], Tracking: ['转向跟随', 'state'],
  MoveScale: ['移动倍率', 'state'], Interruptible: ['可被打断', 'state'], CancelWindow: ['可取消', 'state'],
  InputBuffer: ['输入缓冲', 'state'], StatusWindow: ['状态窗口', 'state'], RootMotion: ['位移', 'state'],
  Jump: ['跳转', 'instant'], Branch: ['分支点', 'instant'], SetVariable: ['设置变量', 'instant'],
  Emit: ['自定义事件', 'instant'], Fx: ['特效', 'both'], Sound: ['声音', 'instant'],
  Camera: ['镜头', 'instant'], HitPause: ['打击停顿', 'instant'],
} as const;
export type NativeClass = keyof typeof nativeClasses;
export const sectionEnd = (m: SkillMontage, i: number) => m.sections[i + 1]?.start ?? m.length;
export function sectionSpan(m: SkillMontage, i: number) {
  const { start, seconds } = m.sections[i], end = sectionEnd(m, i);
  return seconds !== undefined && start + seconds === end ? seconds : end - start;
}
export function successor(m: SkillMontage, i: number) {
  const { next } = m.sections[i];
  return next === undefined ? (i + 1 < m.sections.length ? i + 1 : -1) : m.sections.findIndex(s => s.id === next);
}
export function owner(m: SkillMontage, n: Notify) {
  if (n.section) {
    const i = m.sections.findIndex(s => s.id === n.section);
    if (i >= 0 && n.at >= m.sections[i].start && n.at <= sectionEnd(m, i)) return i;
  }
  const after = m.sections.findIndex(s => s.start > n.at);
  return (after < 0 ? m.sections.length : after) - 1;
}
/** Only weapon defaults carry a frame count. Authored timing windows stay independent. */
export function defaultWindow(n: Notify) {
  if (typeof n.params?.frames !== 'number') return;
  if (n.class === 'InputBuffer') return 'buffer';
  if (n.class === 'CancelWindow' && (n.params.by === 'link' || n.params.by === 'dodge')) return n.params.by;
}
export function removedWindow(n: Notify) {
  return !!defaultWindow(n) && n.params?.disabled === true;
}
export function ordered(m: SkillMontage) {
  const lanes = new Map(m.tracks.map((t, i) => [t.id, t.muted ? -1 : i]));
  return m.notifies.filter(n => !removedWindow(n) && (lanes.get(n.track) ?? -1) >= 0)
    .sort((a, b) => a.at - b.at || lanes.get(a.track)! - lanes.get(b.track)!);
}
