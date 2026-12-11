import layout from './gameplay-schema.json';
import type { DataValue } from './gameplayData';
export interface DataNode {
  type?: string;
  literal?: DataValue;
  one?: number[];
  all?: number[];
  tuple?: number[];
  min?: number;
  array?: number;
  index?: number;
  props?: Record<string, number>;
  require?: string[];
}
export const dataNodes = layout.nodes as DataNode[];
export const dataRoots: Record<string, number> = layout.roots;
export function objectValue(v: DataValue): v is Record<string, DataValue> {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}
export function dataMatches(id: number, value: DataValue): boolean {
  const n = dataNodes[id];
  if ('literal' in n) return n.literal === value;
  if (n.type === 'native') return objectValue(value) && typeof value.$native === 'string';
  if (n.type === 'number')
    return (
      (typeof value === 'number' && Number.isFinite(value)) ||
      (objectValue(value) && ['Infinity', '-Infinity'].includes(String(value.$number)))
    );
  if (n.type) return n.type === 'any' || typeof value === n.type;
  if (n.one) return n.one.some((i) => dataMatches(i, value));
  if (n.all) return n.all.every((i) => dataMatches(i, value));
  if (n.array !== undefined) return Array.isArray(value) && value.every((v) => dataMatches(n.array!, v));
  if (n.tuple)
    return (
      Array.isArray(value) &&
      value.length >= (n.min ?? n.tuple.length) &&
      value.length <= n.tuple.length &&
      value.every((v, i) => dataMatches(n.tuple![i], v))
    );
  if (!objectValue(value) || !n.props) return false;
  return (
    (n.require ?? []).every((k) => Object.hasOwn(value, k)) &&
    Object.entries(value).every(([k, v]) => {
      const field = n.props![k] ?? n.index;
      return field === undefined || dataMatches(field, v);
    })
  );
}
export function dataFields(id: number | undefined, v: DataValue): DataNode {
  if (id === undefined) return {};
  const n = dataNodes[id];
  if (n.one) {
    const match = n.one.find((i) => dataMatches(i, v));
    return match === undefined ? {} : dataFields(match, v);
  }
  if (n.all) {
    const parts = n.all.map((i) => dataFields(i, v));
    return {
      props: Object.assign({}, ...parts.map((p) => p.props)),
      require: parts.flatMap((p) => p.require ?? []),
    };
  }
  return n;
}
export function dataDefault(id: number, seen = new Set<number>()): DataValue {
  const n = dataNodes[id];
  if ('literal' in n) return n.literal!;
  if (n.type === 'boolean') return false;
  if (n.type === 'number') return 0;
  if (n.type === 'string') return '';
  if (n.array !== undefined) return [];
  if (seen.has(id)) return null;
  const trail = new Set(seen).add(id);
  if (n.one) return dataDefault(n.one[0], trail);
  if (n.all) return Object.assign({}, ...n.all.map((i) => dataDefault(i, trail)));
  if (n.tuple) return n.tuple.slice(0, n.min ?? n.tuple.length).map((i) => dataDefault(i, trail));
  if (n.props) return Object.fromEntries((n.require ?? []).map((k) => [k, dataDefault(n.props![k], trail)]));
  return null;
}
export function scalarChoices(id: number | undefined): DataValue[] {
  if (id === undefined) return [];
  const n = dataNodes[id];
  if ('literal' in n) return [n.literal!];
  if (n.one) {
    const parts = n.one.map(scalarChoices);
    if (parts.every((p) => p.length)) return parts.flat();
  }
  return [];
}
