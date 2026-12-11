import { allClasses, allEnemies } from '../core/registry';
import { unitFrom } from './install';
import { importedModels } from './importedModel';
import { modelRecords, sourceModel } from './modelCatalog';
import { authored, type UnitObject } from './catalog';
import { bakedMotions } from './motionData';
import { motionAssets, compatibleMotion, nativeMotionRecords } from '../timeline/assets';
import { enemyLooks } from '../art/actorModels';

export function editorModels() {
  const models = new Map<string, UnitObject>();
  for (const def of [...allClasses(), ...allEnemies()]) {
    const id = 'key' in def ? def.key : def.id,
      override = authored.get('unit/' + id);
    if (override?.kind === 'unit' && override.base !== id) continue;
    const model = unitFrom(def);
    models.set(id, model);
  }
  const fallback = models.get('mage') ?? models.values().next().value;
  if (fallback)
    for (const m of importedModels.values())
      models.set(m.id, { ...fallback, id: m.id, model: m.id, name: m.name });
  for (const record of modelRecords.values()) {
    if (record.removed) continue;
    const base = models.get(sourceModel(record.id));
    if (base) models.set(record.id, { ...base, id: record.id, model: record.id, name: record.name });
  }
  for (const record of modelRecords.values()) if (record.removed) models.delete(record.id);
  return models;
}
export function modelMotions(model: Pick<UnitObject, 'model' | 'visual'>): [string, string][] {
  const base = sourceModel(model.model),
    imported = importedModels.get(base);
  const clips: [string, string][] = imported
    ? imported.motions.map((m) => [m.id, m.name])
    : Object.keys(motionAssets)
        .filter((id) => compatibleMotion(id, model.visual.archetype, enemyLooks.get(base)))
        .map((id) => [id, nativeMotionRecords.get(id)?.name ?? id]);
  for (const m of bakedMotions.values()) if (sourceModel(m.target) === base) clips.push([m.id, m.name]);
  return clips;
}
