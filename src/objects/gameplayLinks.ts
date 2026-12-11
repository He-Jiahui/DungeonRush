import type { ProjectConfig } from './project';
import { gameplayEntries, type DataValue, dataGroups } from './gameplayData';
import { objectValue } from './dataSchema';

/** Validate typed foreign keys against the candidate snapshot, independently of the previously open project. */
export function checkGameplayLinks(p: ProjectConfig) {
  const groups = new Map(Object.keys(dataGroups).map((k) => [k, new Set<string>()]));
  for (const e of gameplayEntries()) groups.get(e.group)!.add(e.id);
  for (const o of p.objects)
    if (o.kind === 'skill') groups.get('ability')!.add(o.id);
    else if (o.kind === 'unit') groups.get(o.player ? 'hero' : 'enemy')!.add(o.id);
  for (const s of p.statuses ?? []) groups.get('status')!.add(s.id);
  const records = p.gameplay?.records ?? {};
  function ref(kind: string, value: DataValue | undefined, path: string) {
    if (typeof value === 'string' && value && !groups.get(kind)!.has(value))
      throw Error(`引用缺失 ${path} → ${kind}/${value}`);
  }
  function walk(v: unknown, path: string) {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v)) {
      v.forEach((child, i) => walk(child, path + '/' + i));
      return;
    }
    const obj = v as Record<string, DataValue>;
    for (const [k, child] of Object.entries(obj)) {
      const at = path + '/' + k;
      if (k === 'status' || k === 'onMaxStacks') ref('status', child, at);
      else if (k === 'enemyId') ref('enemy', child, at);
      else if (k === 'comboNext' || k === 'ability') ref('ability', child, at);
      else if (k === 'id' && obj.type === 'custom') ref('handler', child, at);
      walk(child, at);
    }
  }
  const edges = new Map<string, Set<string>>();
  for (const [key, row] of Object.entries(records)) {
    if (!objectValue(row)) continue;
    const group = key.split('/')[0];
    if (['ability', 'hero', 'enemy', 'status', 'battle', 'boss', 'handler'].includes(group)) walk(row, key);
    if (group === 'enemy') {
      ref('brain', row.brain, key + '/brain');
      for (const id of row.abilities as DataValue[]) ref('ability', id, key + '/abilities');
    }
    if (group === 'hero')
      for (const id of Object.values(row.loadout as Record<string, DataValue>))
        ref('ability', id, key + '/loadout');
    if (group === 'status')
      for (const type of ['hot', 'dot']) {
        const pulse = row[type];
        if (pulse && objectValue(pulse) && !(typeof pulse.interval === 'number' && pulse.interval > 0))
          throw Error('周期必须大于零 ' + key + '/' + type);
      }
    if (group === 'boss') {
      const phases = row.phases as DataValue[];
      if (!phases.length || phases.some((p) => !objectValue(p) || !Array.isArray(p.deck) || !p.deck.length))
        throw Error('首领需要阶段和牌组 ' + key);
      ref('ability', row.mark, key + '/mark');
    }
    if (group === 'handler' && row.mode === 'effects') {
      const calls = new Set<string>();
      function collect(v: DataValue) {
        if (Array.isArray(v)) v.forEach(collect);
        else if (objectValue(v)) {
          if (v.type === 'custom' && typeof v.id === 'string') calls.add(v.id);
          Object.values(v).forEach(collect);
        }
      }
      collect(row.effects);
      edges.set(key.slice(8), calls);
    }
  }
  const done = new Set<string>(),
    visiting = new Set<string>();
  function visit(id: string) {
    if (done.has(id)) return;
    if (visiting.has(id)) throw Error('自定义效果调用成环 ' + id);
    visiting.add(id);
    for (const child of edges.get(id) ?? []) visit(child);
    visiting.delete(id);
    done.add(id);
  }
  for (const id of edges.keys()) visit(id);
  for (const a of [...p.axes, ...p.objects.flatMap((o) => (o.kind === 'skill' ? [o.axis] : []))])
    walk(a.events, 'skill/' + a.id);
  for (const s of p.battleAssets?.items ?? []) walk(s.effect, 'battle/' + s.id);
}
