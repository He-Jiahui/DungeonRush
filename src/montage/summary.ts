import type { AbilityDef, EffectDef } from '../core/types';
import type { WeaponAction } from '../core/weaponAction';
import { battles } from '../objects/battleAssets';
import type { BattleKey, TimingWindow } from '../timeline/axis';
import { ordered, owner, sectionSpan, successor, type Notify, type SkillMontage } from './model';
import { comboId, effectKeys, weaponSlot } from './upgrade';

export function payload(m: SkillMontage, n: Notify) {
  return (n.payload ?? []).flatMap(p => {
    if (p.track && m.tracks.some(t => t.id === p.track && t.muted)) return [];
    const effect = p.eventAsset ? battles.get(p.eventAsset.id)?.effect : p.effect;
    if (!effect) throw Error(`战斗效果不存在: ${p.key}`);
    const instance = p.eventAsset ? structuredClone(effect) : effect;
    if (!p.key.startsWith('$anonymous:')) effectKeys.set(instance, p.key);
    return [{ ...p, effect: instance }];
  });
}

/** Traverse only the first visit to each section. Branch predicates are runtime-only. */
export function defaultPath(m: SkillMontage) {
  const visits = new Map<number, number>();
  let elapsed = 0;
  for (let i = m.entry ? m.sections.findIndex(s => s.id === m.entry) : 0;
    i >= 0 && !visits.has(i); i = successor(m, i)) {
    visits.set(i, elapsed);
    elapsed += sectionSpan(m, i) / (m.sections[i].rate ?? 1);
  }
  return { visits, elapsed };
}

export function summarizeMontage(base: AbilityDef, m: SkillMontage): AbilityDef {
  const { visits, elapsed } = defaultPath(m);
  const route = ordered(m).flatMap(n => {
    const i = owner(m, n), offset = visits.get(i);
    if (n.on || offset === undefined) return [];
    const rate = m.sections[i].rate ?? 1;
    return [{ n, at: offset + (n.at - m.sections[i].start) / rate, rate }];
  }).sort((a, b) => a.at - b.at);
  const find = (id: string) => route.find(r => r.n.class === id);
  const commit = find('Commit'), pulse = find('Pulse');
  const castTime = commit?.at ?? elapsed;
  const channel = pulse && { duration: pulse.n.duration! / pulse.rate, interval: Number(pulse.n.params?.interval) / pulse.rate };
  const after = pulse ? pulse.at + channel!.duration : castTime;
  const last = [...visits.keys()].at(-1)!;
  const recovery = visits.get(last) === after ? sectionSpan(m, last) / (m.sections[last].rate ?? 1) : Math.max(0, elapsed - after);
  const effects: EffectDef[] = [], timed: BattleKey[] = [], windows: TimingWindow[] = [];
  for (const { n, at } of route) {
    if (n.class === 'InputBuffer' || n.class === 'CancelWindow') {
      if (n.params?.frames !== undefined) continue;
      const action = n.class === 'InputBuffer' ? 'buffer' : n.params?.by;
      if (action === 'link' || action === 'dodge' || action === 'buffer') windows.push({ key: n.key, kind: 'timing',
        action, at, duration: n.duration!, ...(n.params?.track ? { track: String(n.params.track) } : {}) });
    }
    if (!['Effects', 'Sound', 'Camera', 'HitPause'].includes(n.class)) continue;
    for (const p of payload(m, n)) {
      if (at === castTime && !n.params?.phase) effects.push(p.effect);
      else {
        const phase = (n.params?.phase ?? (at < castTime ? 'windup' : 'release')) as BattleKey['phase'];
        const origin = phase === 'windup' ? 0 : phase === 'recovery' ? after : castTime;
        const offset = Number(n.params?.offset);
        const { feedback, ...rules } = p;
        timed.push({ ...rules, phase, at: origin + offset === at ? offset : at - origin });
      }
    }
  }
  const { cancels, flows, display, targeting, range, ...defaults } = m.defaults;
  const combo = flows?.find(f => f.id === comboId), other = flows?.filter(f => f !== combo);
  const def: AbilityDef = { ...base, ...defaults, ...(display ? { display } : {}),
    targeting: targeting ?? base.targeting, range: range ?? base.range, id: m.id, castTime, recovery, channel, effects,
    channelEffects: pulse?.n.payload?.length || base.channelEffects ? (pulse ? payload(m, pulse.n).map(p => p.effect) : []) : undefined,
    timedEffects: timed.length ? timed : undefined,
    timingWindows: m.notifies.some(n => (n.class === 'InputBuffer' || n.class === 'CancelWindow') &&
      n.params?.frames === undefined) ? windows : undefined,
    flows: combo && !other?.length ? undefined : other, vfx: m.look, motion: undefined };
  const power = m.curves?.find(c => c.id === 'power');
  if (power) def.powerEnvelope = power.keys;
  if (cancels?.includes('recovery')) def.cancelsRecovery = true;
  if (cancels?.includes('windup')) def.cancelsWindup = true;
  if (combo) def.comboNext = combo.edges![0].to;
  if (commit?.n.params?.comboWindow !== undefined) def.comboWindow = combo?.window ?? Number(commit.n.params.comboWindow);
  const move = find('MoveScale'), tracking = find('Tracking'), kick = find('Interruptible'), tell = find('Telegraph');
  if (move) def.moveMult = Number(move.n.params?.scale ?? 1);
  if (tracking) def.tracking = tracking.n.params?.enabled !== false;
  if (kick) def.interruptible = kick.n.params?.enabled !== false;
  if (tell?.n.telegraph !== undefined) def.telegraph = tell.n.telegraph;
  const segment = m.slots.find(s => !s.muted && s.id === weaponSlot)?.segments[0];
  if (segment) {
    const frames = (by: string) => Number(route.find(({ n }) => n.params?.frames !== undefined &&
      (by === 'buffer' ? n.class === 'InputBuffer' : n.params.by === by))?.n.params?.frames ?? 0);
    const disabledWindows = (['link', 'dodge', 'buffer'] as const).filter(by =>
      !route.some(({n}) => n.params?.frames !== undefined &&
        (by === 'buffer' ? n.class === 'InputBuffer' : n.class === 'CancelWindow' && n.params.by === by)));
    def.motion = { ...(disabledWindows.length ? {disabledWindows} : {}), clip: segment.asset as WeaponAction['clip'], contact: segment.to, windup: castTime * 60,
      recover: recovery * 60, link: frames('link'), dodge: frames('dodge'), buffer: frames('buffer') };
  }
  return def;
}
