import { dataMatches, dataRoots } from './dataSchema';
import { activeProject } from './project';

export type DataValue = null | boolean | number | string | DataValue[] | { [field: string]: DataValue };
export interface GameplayData {
  version: 1;
  mode: 'complete' | 'overrides';
  records: Record<string, DataValue>;
}
export const dataGroups = {
  ability: '技能模板',
  status: '状态模板',
  enemy: '敌人模板',
  hero: '职业模板',
  affix: '难度词缀',
  brain: 'AI 实现',
  handler: '效果实现',
  boss: 'Boss 阶段与出牌',
  blueprint: '地城布局与遭遇',
  route: '场景原生流程',
  keystone: '钥石路线',
  fixture: '场景交互点',
  pattern: '战斗机制',
  gear: '装备原型',
  perk: '装备特长',
  set: '套装规则',
  special: '装备触发规则',
  motion: '原生动作采样',
  accent: '特效组合',
  audio: '声音预设',
  battle: '战斗事件原型',
  rules: '全局规则',
  source: '玩法配置表',
  media: '美术、音效与场景资源',
} as const;
export type DataGroup = keyof typeof dataGroups;
interface Entry {
  key: string;
  group: DataGroup;
  id: string;
  original: DataValue;
}
const entries = new Map<string, Entry>();
const callbacks = new Map<string, Function>();
const unsafe = (key: string) => ['__proto__', 'prototype', 'constructor'].includes(key);
function encode(value: unknown, path: string): DataValue {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    if (Number.isFinite(value)) return value;
    if (value === Infinity || value === -Infinity) return { $number: String(value) };
  }
  if (typeof value === 'function') {
    callbacks.set(path, value);
    return { $native: path };
  }
  if (Array.isArray(value)) return value.map((v, i) => encode(v, path + '/' + i));
  if (value && typeof value === 'object' && [null, Object.prototype].includes(Object.getPrototypeOf(value))) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => [k, encode(v, path + '/' + k)]),
    );
  }
  throw Error('无法序列化玩法字段 ' + path);
}
function decode(value: DataValue, path: string, initializing = false): unknown {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (Array.isArray(value)) return value.map((v, i) => decode(v, path + '/' + i, initializing));
  if (typeof value !== 'object') throw Error('无效 JSON 数值 ' + path);
  const keys = Object.keys(value);
  if ('$native' in value) {
    const ref = value.$native;
    if (
      keys.length !== 1 ||
      typeof ref !== 'string' ||
      ref.split('/')[0] !== path.split('/')[0] ||
      ref.split('/').at(-1) !== path.split('/').at(-1)
    )
      throw Error('原生行为引用无效 ' + path);
    if (callbacks.has(ref)) return callbacks.get(ref);
    if (!initializing) throw Error('找不到原生行为 ' + ref);
    const forward = function (this: unknown, ...args: unknown[]) {
      const fn = callbacks.get(ref);
      if (!fn) throw Error('找不到原生行为 ' + ref);
      return fn.apply(this, args);
    };
    Object.defineProperty(forward, 'delivery', {
      get: () => (callbacks.get(ref) as { delivery?: unknown } | undefined)?.delivery,
    });
    return forward;
  }
  if ('$number' in value) {
    if (keys.length === 1 && (value.$number === 'Infinity' || value.$number === '-Infinity'))
      return Number(value.$number);
    throw Error('无效特殊数值 ' + path);
  }
  return Object.fromEntries(
    keys.map((k) => {
      if (unsafe(k)) throw Error('无效字段 ' + path + '/' + k);
      return [k, decode(value[k], path + '/' + k, initializing)];
    }),
  );
}
export function checkDataRow(key: string, data: DataValue, initializing = false) {
  const entry = entries.get(key);
  if (!entry) throw Error('未知玩法资产 ' + key);
  const root = dataRoots[entry.group];
  if (root !== undefined && !dataMatches(root, data)) throw Error('玩法字段类型或必填项无效 ' + key);
  const sample = entry.original;
  if (
    Array.isArray(sample) !== Array.isArray(data) ||
    typeof sample !== typeof data ||
    (data === null && sample !== null)
  )
    throw Error('资产结构无效 ' + key);
  if (
    sample &&
    typeof sample === 'object' &&
    !Array.isArray(sample) &&
    data &&
    typeof data === 'object' &&
    !Array.isArray(data)
  ) {
    for (const field of ['id', 'key', 'dungeonId'] as const)
      if (field in sample && sample[field] !== data[field]) throw Error('资产标识不匹配 ' + key + '/' + field);
  }
  return decode(data, key, initializing);
}
export function checkGameplay(data?: GameplayData) {
  if (!data) return;
  if (
    data.version !== 1 ||
    !['overrides', 'complete'].includes(data.mode) ||
    !data.records ||
    typeof data.records !== 'object' ||
    Array.isArray(data.records)
  )
    throw Error('玩法资产包格式无效');
  for (const [key, value] of Object.entries(data.records)) checkDataRow(key, value);
  if (data.mode === 'complete')
    for (const key of entries.keys())
      if (!Object.hasOwn(data.records, key)) throw Error('完整备份缺少玩法资产 ' + key);
}
/** Bind at the point where the consumer first builds its tables, before it derives indexes or caches. */
export function bindGameplay<T>(group: DataGroup, id: string, original: T): T {
  const key = group + '/' + id;
  if (entries.has(key)) return original;
  const data = encode(original, key);
  entries.set(key, { key, group, id, original: data });
  const records = activeProject.gameplay?.records;
  if (!records || !Object.hasOwn(records, key)) return original;
  return checkDataRow(key, records[key], true) as T;
}
export const gameplayEntries = () => entries.values();
export function gameplayValue(key: string) {
  const e = entries.get(key);
  if (!e) throw Error('未知玩法资产 ' + key);
  return activeProject.gameplay?.records[key] ?? e.original;
}
export function fullGameplay(): GameplayData {
  return {
    version: 1,
    mode: 'complete',
    records: Object.fromEntries([...entries.keys()].map((k) => [k, structuredClone(gameplayValue(k))])),
  };
}
export function overrideGameplay(base: GameplayData | undefined, key: string, value: DataValue): GameplayData {
  checkDataRow(key, value);
  return {
    version: 1,
    mode: base?.mode ?? 'overrides',
    records: { ...base?.records, [key]: structuredClone(value) },
  };
}
export function nativeChoices(key: string, path: string) {
  return [...callbacks.keys()].filter(
    (id) => id.split('/')[0] === key.split('/')[0] && id.split('/').at(-1) === path.split('/').at(-1),
  );
}

export function bindRows<T extends object>(group: DataGroup, rows: readonly T[], key: (row: T) => string): T[] {
  return rows.map((row) => bindGameplay(group, key(row), row));
}
export function bindTable<T extends Record<string, unknown>>(group: DataGroup, table: T): T {
  return Object.fromEntries(Object.entries(table).map(([id, row]) => [id, bindGameplay(group, id, row)])) as T;
}
