import type { AbilityDef, EffectDef } from '../core/types';
import {upgradeEdge} from '../timeline/flows';
import type { BattleKey, SkillAxis, SkillRules } from '../timeline/axis';
import type { MontageDefaults, Notify, Payload, SkillMontage } from './model';

export const effectKeys = new WeakMap<object, string>();
export const comboId = '$repeat';
export const weaponSlot = '$weapon';

/** Import is independent of registration order, including the asset library and the sim. */
export function upgradeAxis(a: SkillAxis, base?: AbilityDef): SkillMontage {
  const start = a.windup, channel = a.channel?.duration ?? 0, end = start + channel;
  const length = end + a.recovery;
  const { moveMult, tracking, interruptible, telegraph, comboNext, comboWindow, cancelsRecovery,
    cancelsWindup, ...identity } = a.rules ?? (base ? rulesFromDef(base) : { name: a.id, description: '', cooldown: 0 } as SkillRules);
  const defaults: MontageDefaults = { ...identity, display: a.display ?? base?.display,
    targeting: a.targeting ?? base?.targeting, range: a.range ?? base?.range, flows: a.flows?.map(f=>f.edges?{...f,edges:f.edges.map(upgradeEdge)}:f) };
  if (cancelsRecovery || cancelsWindup) {
    defaults.cancels = [];
    if (cancelsRecovery) defaults.cancels.push('recovery');
    if (cancelsWindup) defaults.cancels.push('windup');
  }
  if (comboNext) {
    const window = comboWindow ?? 1;
    defaults.flows = [...defaults.flows ?? [], { id: comboId, owner: a.id, name: '连续输入', trigger: 'attack',
      steps: [a.id, comboNext], window, edges: [{ from: a.id, to: comboNext, priority: 0, input: 'repeat',
        start: 0, end: window, minResource: 0 }] }];
  }
  const pressure = a.events.some(k => (k.phase === 'pulse' || k.phase === 'release' && !k.at) &&
    k.effect.type === 'damage' && k.effect.unavoidable);
  const m: SkillMontage = {
    version: 2, id: a.id, defaults, length,
    sections: [{ id: 'windup', name: '起手', start: 0, tag: 'windup', timeScale: 'haste',
      ...(pressure ? { minSeconds: Math.max(1.6, start) } : {}) }],
    slots: [], tracks: [], notifies: [], look: a.visual, source: a.source, sourceGain: a.sourceGain,
    primaryHitOnly: a.primaryHitOnly,
    curves: a.powerEnvelope ? [{ id: 'power', name: '强度', keys: a.powerEnvelope }] : undefined,
  };
  if (a.channel) m.sections.push({ id: 'channel', name: '引导', start, tag: 'channel', timeScale: 'haste', seconds: channel });
  m.sections.push({ id: 'recovery', name: '收招', start: end, tag: 'recovery',
    timeScale: a.motion ? 'weapon' : 'fixed', seconds: a.recovery });
  const ids = new Set([...a.events, ...a.clips, ...a.windows ?? []].map(k => k.key));
  function unique(id: string) {
    while (ids.has(id)) id += '_';
    ids.add(id);
    return id;
  }
  const track = (id: string, name: string) => {
    if (!m.tracks.some(t => t.id === id)) m.tracks.push({ id, name });
    return id;
  };
  const lane = (kind: string, id?: string) => id ?? a.tracks?.find(t => t.kind === kind)?.id ?? kind;
  const control = track('$control', '释放与时序');
  for (const {kind, ...t} of a.tracks ?? []) if (kind !== 'motion') m.tracks.push(t);
  const firstBattle = track(lane('battle'), '战斗效果');
  // A single echo batch can contain keys from several different lanes. The payload
  // filters each muted lane separately, even when the first lane itself is muted.
  const battle = m.tracks.find(t => t.id === firstBattle)?.muted ? control : firstBattle;
  function state(cls: string, duration: number, params?: Notify['params'], at = 0) {
    const n: Notify = { key: unique('$' + cls), class: cls, at, duration, track: control, params };
    m.notifies.push(n);
    return n;
  }
  if (moveMult !== undefined) state('MoveScale', end, { scale: moveMult });
  if (tracking !== undefined) state('Tracking', end, { enabled: tracking, lock: .2 });
  if (interruptible !== undefined) state('Interruptible', end, { enabled: interruptible });
  if (telegraph !== undefined || start > 0) {
    const tell = state('Telegraph', start);
    tell.section = 'windup';
    tell.telegraph = telegraph;
  }
  const commit: Notify = { key: unique('$commit'), track: control, class: 'Commit', at: start, section: 'windup' };
  if (comboWindow !== undefined) commit.params = { comboWindow };
  m.notifies.push(commit);
  const release: Payload[] = [], pulses: Payload[] = [];
  m.notifies.push({ key: unique('$release'), track: battle, class: 'Effects', at: start, section: 'windup', payload: release });
  if (a.channel) m.notifies.push({ key: unique('$pulse'), track: battle, class: 'Pulse', at: start,
    section: 'channel', duration: channel, params: { interval: a.channel.interval }, payload: pulses });
  for (const k of a.events) {
    const { phase, at, ...p } = k;
    const id = track(lane(k.presentation ? 'presentation' : 'battle', k.track), k.presentation ? '基础演出' : '战斗效果');
    if (!p.track && m.tracks.find(t => t.id === id)?.muted) p.track = id;
    if (phase === 'release' && !at) release.push(p);
    else if (phase === 'pulse') pulses.push(p);
    else {
      const section = phase === 'release' ? (at <= channel ? 'channel' : 'recovery') : phase;
      const time = at + (phase === 'windup' ? 0 : phase === 'recovery' ? end : start);
      const cls = k.effect.type === 'soundCue' ? 'Sound' : k.effect.type === 'camera' ? 'Camera'
        : k.effect.type === 'hitPause' ? 'HitPause' : 'Effects';
      m.notifies.push({ key: p.key, class: cls, at: time, section, track: id, payload: [p], params: { phase, offset: at } });
    }
  }
  const motion = a.motion;
  if (motion) {
    m.slots.push({ id: weaponSlot, name: '全身', slot: 'full', segments: [
      { key: unique('$prepare'), asset: motion.clip, at: 0, duration: start, from: 0, to: motion.contact },
      { key: unique('$recover'), asset: motion.clip, at: start, duration: channel + a.recovery, from: motion.contact, to: 1 },
    ] });
    for (const by of ['link', 'dodge'] as const) {
      const at = Math.min(length, end + motion[by] / 60);
      state('CancelWindow', length - at, { by, frames: motion[by],
        ...(motion.disabledWindows?.includes(by) ? {disabled: true} : {}) }, at);
    }
    const duration = Math.min(length, motion.buffer / 60);
    state('InputBuffer', duration, { frames: motion.buffer,
      ...(motion.disabledWindows?.includes('buffer') ? {disabled: true} : {}) }, length - duration);
  }
  for (const w of a.windows ?? []) m.notifies.push({ key: w.key, track: track(lane('timing', w.track), '时序'),
    class: w.action === 'buffer' ? 'InputBuffer' : 'CancelWindow', at: w.at, duration: w.duration,
    params: { by: w.action, ...(w.track ? { track: w.track } : {}) } });
  for (const c of a.clips) {
    const { key, trigger, at, duration, kind, track: t, event, ...fx } = c;
    const time = at + (trigger === 'start' ? 0 : start);
    const id = lane(c.presentation ? 'presentation' : kind, t);
    if (kind === 'motion') {
      const slot = c.poseLayer ?? 'full';
      const source = a.tracks?.find(x => x.id === id);
      let row = m.slots.find(s => s.id === id && s.slot === slot && String(s.bones) === String(c.bones));
      if (!row) m.slots.push(row = { id: m.slots.some(s => s.id === id) ? unique('$' + key) : id,
        name: source?.name ?? '动作', slot, muted: source?.muted, bones: c.bones, segments: [] });
      row.segments.push({ key, asset: c.asset, at: time, duration, from: 0, to: 1,
        blendIn: c.blend, blendOut: c.blend, transition: c.transition,
        parameters: { ...c.parameters, trim: c.trim, speed: c.speed } });
    } else {
      const on = trigger === 'start' || trigger === 'release' ? undefined : { event: trigger, source: event };
      const pos = on ? at : Math.min(time, length);
      // Cosmetic tails are independent of gameplay; a delayed burst must not extend recovery.
      const tail = !on && time + duration > length;
      m.notifies.push({ key, class: 'Fx', track: track(id, '特效'), at: pos, on, fx,
        duration: tail ? undefined : duration, params: { trigger, ...(tail ? { lifetime: duration, delay: time - pos } : {}) } });
    }
  }
  return m;
}

function rulesFromDef(def: AbilityDef): SkillRules {
  const { name, description, cooldown, icon, school, charges, cost, gain, moveMult, tracking, interruptible,
    telegraph, tags, sfx, comboNext, comboWindow, cancelsRecovery, cancelsWindup, feel, pattern, severity, circuit, hudTags } = def;
  return { name, description, cooldown, icon, school, charges, cost, gain, moveMult, tracking, interruptible,
    telegraph, tags, sfx, comboNext, comboWindow, cancelsRecovery, cancelsWindup, feel, pattern, severity, circuit, hudTags };
}

export function montageFromDef(def: AbilityDef): SkillMontage {
  const { id, castTime, recovery, channel, motion, effects, channelEffects, timedEffects, display, flows,
    targeting, range, vfx, timingWindows, powerEnvelope } = def;
  const batch = (list: EffectDef[], phase: 'release' | 'pulse'): BattleKey[] => list.map((effect, i) =>
    ({ key: effectKeys.get(effect) ?? `$anonymous:${phase}:${i}`, phase, at: 0, effect }));
  return upgradeAxis({ version: 1, id, windup: castTime, recovery, channel, motion, display, rules: rulesFromDef(def),
    flows, targeting, range, visual: vfx!, source: null, windows: timingWindows, powerEnvelope, clips: [],
    events: [...batch(effects, 'release'), ...batch(channelEffects ?? [], 'pulse'), ...timedEffects ?? []] });
}
