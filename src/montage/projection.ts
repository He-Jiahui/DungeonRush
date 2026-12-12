import type { AxisClip, AxisTrack, BattleKey, SkillAxis } from '../timeline/axis';
import type { Notify, SkillMontage } from './model';
import { summarizeMontage } from './summary';
import { upgradeAxis, weaponSlot } from './upgrade';

export type SkillAsset = SkillMontage | SkillAxis;
export const asMontage = (asset: SkillAsset) => asset.version === 2 ? asset : asset.montage ?? upgradeAxis(asset);
export const storedSkill = (asset: SkillAsset):SkillAsset => asset.version===1 ? asset.montage??asset : asset;
export const projectedSkill = (asset: SkillAsset):SkillAxis => asset.version===2 ? axisProjection(asset):asset;

export function fxClip(n: Notify, release: number): AxisClip {
  const trigger = n.on?.event ?? (n.params?.trigger === 'release' ? 'release' : 'start');
  return { ...n.fx!, key: n.key, kind: 'fx', trigger, event: n.on?.source, track: n.track,
    at: n.at + Number(n.params?.delay ?? 0) - (trigger === 'release' ? release : 0),
    duration: n.duration ?? Number(n.params?.lifetime ?? .2) };
}

/** A read model for object references and legacy tools. Never used to execute v2 data. */
export function axisProjection(m: SkillMontage): SkillAxis {
  const { name, description, cooldown } = m.defaults;
  const { id, castTime, recovery, channel, motion, targeting, range, flows, display, timingWindows, powerEnvelope,
    effects, timedEffects, channelEffects, vfx, ...rules } = summarizeMontage({ id: m.id, name, description,
    cooldown, range: 0, targeting: 'none', castTime: 0, recovery: 0, effects: [] }, m);
  const clips: AxisClip[] = [], events: BattleKey[] = [];
  const tracks: AxisTrack[] = m.tracks.filter(t => t.id !== '$control').map(t => {
    const keys = m.notifies.filter(n => n.track === t.id);
    const kind = t.id === 'presentation' || keys.some(n => n.fx?.presentation || n.payload?.some(p => p.presentation)) ? 'presentation'
      : t.id === 'fx' || keys.some(n => n.fx) ? 'fx' : keys.some(n => n.class === 'CancelWindow' || n.class === 'InputBuffer') ? 'timing' : 'battle';
    return { ...t, kind };
  });
  for (const slot of m.slots) {
    if (slot.id === weaponSlot) continue;
    tracks.push({ id: slot.id, name: slot.name, muted: slot.muted, kind: 'motion' });
    for (const s of slot.segments) clips.push({ kind: 'motion', key: s.key, asset: s.asset, at: s.at,
      duration: s.duration, trigger: 'start', track: slot.id, poseLayer: slot.slot, bones: slot.bones,
      anchor: 'caster', offset: [0,0,0], yaw: 0, scale: 1, trim: s.parameters?.trim ?? 0,
      speed: s.parameters?.speed ?? 1, parameters: s.parameters, blend: s.blendIn ?? 0, transition: s.transition });
  }
  if (!tracks.some(t => t.kind === 'motion')) tracks.unshift({ id: 'motion', name: '角色动作', kind: 'motion' });
  if (!tracks.some(t => t.kind === 'fx')) tracks.push({ id: 'fx', name: '特效', kind: 'fx' });
  for (const n of m.notifies) {
    if (n.class === 'Fx' && n.fx) clips.push(fxClip(n, castTime));
    for (const p of n.payload ?? []) {
      const timed = timedEffects?.find(k => k.key === p.key);
      if (timed) events.push(p.feedback ? { ...timed, feedback: p.feedback } : timed);
      else if (p.effect) events.push({ ...p, effect: p.effect,
        phase: n.class === 'Pulse' ? 'pulse' : 'release', at: 0 });
    }
  }
  return { version: 1, montage:m, id, windup: castTime, recovery, channel, motion, targeting, range, flows, display,
    windows: timingWindows, powerEnvelope, tracks, clips, events, rules, visual: vfx ?? {},
    source: m.source ?? null, sourceGain: m.sourceGain, primaryHitOnly: m.primaryHitOnly };
}
