import { battles, type BattleAsset } from '../objects/battleAssets';
import { fxObject } from '../objects/catalog';
import { checkCurve } from '../objects/curve';
import { hasNativeMotion, parts, spells } from '../timeline/assets';
import { nativeClasses, ordered, owner, sectionEnd, successor, type NativeClass, type NotifyClass,
  type SkillMontage, type ValueType } from './model';
import { matches } from './schema';

export interface MontageAssets {
  classes?: ReadonlyMap<string, NotifyClass>;
  battle?: ReadonlyMap<string, BattleAsset>;
  fx?: ReadonlySet<string>;
  motion?: (id: string) => boolean;
  status?: (id: string) => boolean;
  skill?: (id: string) => boolean;
}
function requireValue(ok: unknown, message: string): asserts ok {
  if (!ok) throw Error(message);
}
function distinct(keys: string[]) {
  const ids = new Set<string>();
  for (const id of keys) {
    requireValue(id?.trim() && !ids.has(id), '缺少或重复标识: ' + id);
    ids.add(id);
  }
  return ids;
}
export function valueIs(type: ValueType, v: unknown) {
  switch (type) {
    case 'number': return Number.isFinite(v);
    case 'boolean': return typeof v === 'boolean';
    case 'text': return typeof v === 'string';
    case 'unit': return Number.isSafeInteger(v);
    case 'point': return !!v && typeof v === 'object' && 'x' in v && 'z' in v && Number.isFinite(v.x) && Number.isFinite(v.z);
    case 'group': return Array.isArray(v) && v.length <= 64 && v.every(x => Number.isSafeInteger(x));
  }
}

export function validateMontage(raw: unknown, assets: MontageAssets = {}): asserts raw is SkillMontage {
  requireValue(matches(0, raw), '蒙太奇数据类型或必要字段错误');
  const m = raw as SkillMontage;
  const { defaults: d } = m;
  requireValue(m.id.trim() && m.sections.length && m.sections[0].start === 0 && m.length >= 0 &&
    (m.blendIn ?? 0) >= 0 && (m.blendOut ?? 0) >= 0, '蒙太奇起点或长度无效');
  requireValue(d.cooldown >= 0 && (d.charges ?? 1) >= 1 && (d.cost ?? 0) >= 0 && (d.range ?? 0) >= 0, '技能数值无效');
  const sections = distinct(m.sections.map(s => s.id)), lanes = distinct(m.tracks.map(t => t.id));
  const vars = distinct((m.variables ?? []).map(v => v.name));
  distinct((m.triggers ?? []).map(t => t.id));
  distinct(m.slots.map(s => s.id));
  distinct((m.curves ?? []).map(c => c.id));
  for (const c of m.curves ?? []) checkCurve(c.keys);
  requireValue(vars.size <= 32 && (m.triggers?.length ?? 0) <= 32, '变量或触发器超过上限');
  for (const v of m.variables ?? []) requireValue(valueIs(v.type, v.initial), '变量初始值类型错误: ' + v.name);
  const keys = distinct([...m.notifies, ...m.slots.flatMap(s => s.segments)].map(n => n.key));
  for (const n of m.notifies) for (const p of n.payload ?? []) {
    if (p.key !== n.key) requireValue(p.key && !keys.has(p.key), '重复效果标识: ' + p.key);
    keys.add(p.key);
  }
  const checkSection = (id: unknown) => requireValue(typeof id === 'string' && sections.has(id), '未知片段: ' + id);
  if (m.entry !== undefined) checkSection(m.entry);
  for (const [i, s] of m.sections.entries()) {
    requireValue(s.start <= sectionEnd(m, i) && (s.rate ?? 1) > 0 && (s.minSeconds ?? 0) >= 0 &&
      (s.seconds ?? 0) >= 0 && (s.loops === undefined || Number.isSafeInteger(s.loops) && s.loops > 0), '片段排序或速率无效: ' + s.id);
    if (s.next != null) checkSection(s.next);
  }
  for (const slot of m.slots) for (const s of slot.segments) {
    requireValue(s.at >= 0 && s.at <= m.length && s.duration >= 0 && s.from >= 0 && s.from <= s.to && s.to <= 1 &&
      (s.blendIn ?? 0) >= 0 && (s.blendOut ?? 0) >= 0, '动作区间无效: ' + s.key);
    requireValue((assets.motion ?? hasNativeMotion)(s.asset) || ['bash','guard','kick','bow','cast','raise','toss','dashF'].includes(s.asset), '未知动作: ' + s.asset);
  }
  if (m.source) requireValue(spells.has(m.source.family + '/' + m.source.key), '完整法术素材不存在');
  for (const n of m.notifies) {
    const cls = assets.classes?.get(n.class);
    const kind = Object.hasOwn(nativeClasses, n.class) ? nativeClasses[n.class as NativeClass][1] : cls?.kind;
    requireValue(kind && (kind === 'both' || kind === (n.duration === undefined ? 'instant' : 'state')), '未知或不兼容的通知类: ' + n.class);
    requireValue(lanes.has(n.track) && (!n.section || sections.has(n.section)), '未知轨道或片段: ' + n.key);
    requireValue(n.at >= 0 && (n.duration ?? 0) >= 0 && (n.on ? n.class === 'Fx' : n.at + (n.duration ?? 0) <= m.length + 1e-9), '通知越界: ' + n.key);
    if (n.on?.source) requireValue(keys.has(n.on.source), '响应来源不存在: ' + n.key);
    if (n.class === 'Pulse') requireValue(typeof n.params?.interval === 'number' && n.params.interval > 0, '脉冲间隔无效');
    if (n.class === 'Jump') checkSection(n.params?.to);
    for (const b of n.branches ?? []) checkSection(b.to);
    if (n.class === 'SetVariable') requireValue(vars.has(String(n.params?.name)), '变量不存在: ' + n.params?.name);
    if (n.params?.curve) requireValue(m.curves?.some(c => c.id === n.params!.curve), '曲线不存在');
    if (n.class === 'StatusWindow' && assets.status) requireValue(assets.status(String(n.params?.status)), '状态不存在');
    if (n.class === 'HitWindow') requireValue(n.volume?.layers.some(l => l.operation === 'add') && n.payload?.length, '判定窗口缺少体积或效果');
    if (n.class === 'Fx') {
      const id = n.fx?.asset;
      requireValue(id && (Object.hasOwn(parts, id) || spells.has(id) || fxObject(id) || assets.fx?.has(id)), '未知特效: ' + id);
    }
    for (const p of n.payload ?? []) {
      requireValue(!p.track || lanes.has(p.track), '未知效果轨道: ' + p.track);
      requireValue(n.class !== 'Fx' && (p.eventAsset ? (assets.battle ?? battles).has(p.eventAsset.id) : p.effect), '战斗效果不存在: ' + p.key);
    }
    if (cls) for (const p of cls.parameters) requireValue(valueIs(p.type, n.params?.[p.name] ?? p.initial), '参数类型错误: ' + p.name);
  }
  const edges = m.sections.map((_, i) => new Set([successor(m, i)]));
  const commits = m.sections.map(() => 0);
  for (const n of ordered(m)) {
    const i = owner(m, n);
    if (n.class === 'Commit') commits[i]++;
    const jump = (to: unknown) => edges[i].add(m.sections.findIndex(s => s.id === to));
    if (n.class === 'Jump') jump(n.params!.to);
    for (const b of n.branches ?? []) jump(b.to);
  }
  // Removing bounded vertices must leave a DAG, even for a disconnected preview chain.
  const done = new Set<number>(), path = new Set<number>();
  function cycle(i: number) {
    if (i < 0 || done.has(i) || m.sections[i].loops) return;
    requireValue(!path.has(i), '循环片段需要指定次数');
    path.add(i);
    edges[i].forEach(cycle);
    path.delete(i);
    done.add(i);
  }
  edges.forEach((_, i) => cycle(i));
  const seen = new Set<string>();
  function releases(i: number, first = -1) {
    if (i < 0 || seen.has(`${i}:${first}`)) return;
    seen.add(`${i}:${first}`);
    requireValue(commits[i] < 2 && (!commits[i] || first < 0 || first === i), '同一路径存在多个释放点');
    edges[i].forEach(j => releases(j, commits[i] ? i : first));
  }
  releases(m.entry ? m.sections.findIndex(s => s.id === m.entry) : 0);
}
