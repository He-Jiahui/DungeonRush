import schema from './schema.json';

export type Node = string | {
  value?: unknown; union?: number[]; all?: number[]; items?: number; tuple?: number[];
  props?: Record<string, number>; required?: string[]; values?: number;
};
export const nodes = schema as Node[];
export function matches(id: number, value: unknown, depth = 0): boolean {
  if (depth > 96) return false;
  const n = nodes[id];
  if (typeof n === 'string') return typeof value === n && (n !== 'number' || Number.isFinite(value));
  if ('value' in n) return n.value === value;
  const next = (i: number, v: unknown) => matches(i, v, depth + 1);
  if (n.union) return n.union.some(i => next(i, value));
  if (n.all) return n.all.every(i => next(i, value));
  if (n.items !== undefined) return Array.isArray(value) && value.every(v => next(n.items!, v));
  if (n.tuple) return Array.isArray(value) && n.tuple.length === value.length && n.tuple.every((i, k) => next(i, value[k]));
  if (!n.props || !value || typeof value !== 'object' || Array.isArray(value)) return false;
  const row = value as Record<string, unknown>;
  return n.required!.every(k => Object.hasOwn(row, k)) &&
    Object.entries(n.props).every(([k, i]) => row[k] === undefined || next(i, row[k])) &&
    (n.values === undefined || Object.values(row).every(v => next(n.values!, v)));
}
