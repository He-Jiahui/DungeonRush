import { activeProject } from './project';

/** A model asset can share its source mesh and clips while keeping its own identity and display name. */
export interface ModelRecord {
  id: string;
  name: string;
  source?: { kind: 'model'; id: string };
  removed?: boolean;
}
export const modelRecords = new Map((activeProject.modelAssets ?? []).map((r) => [r.id, r]));
export function sourceModel(id: string, records: ReadonlyMap<string, ModelRecord> = modelRecords): string {
  if (!records.has(id)) return id;
  const visited = new Set<string>();
  let current = id;
  for (;;) {
    if (visited.has(current)) throw Error('模型引用形成循环 ' + current);
    visited.add(current);
    const record = records.get(current);
    if (record?.removed && !record.source) throw Error('模型资产已删除 ' + current);
    if (!record?.source) return current;
    current = record.source.id;
  }
}
export function putModel(record: ModelRecord) {
  const value = structuredClone(record);
  modelRecords.set(value.id, value);
  activeProject.modelAssets = [...modelRecords.values()];
}
