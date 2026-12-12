import {bindTable} from '../objects/gameplayData';
import combat from '../art/combat-motion.json';
import study from '../art/study-motion.json';
import mixamo from '../art/mixamo-motion.json';
import beasts from '../art/beast-motion.json';
import {src_view_vfx_sourceBindings as sources} from '../objects/gameplayResources';
import {activeProject} from '../objects/project';

export interface NativeMotionRecord {
  id: string;
  name: string;
  source: {kind:'motion';id:string};
  removed?: boolean;
}
export interface MotionSample { duration: number; frames: number; data: string; contact?: number; hips?: number[] }
const captured: Record<string, MotionSample> = mixamo;
const legacyMotions = { ...combat, ...study, ...beasts };
// Preserve the required data keys of older backups. New samples are available in the asset catalog.
const overrides = bindTable('motion', Object.fromEntries(Object.entries(legacyMotions).map(
  ([id, sample]) => [id, captured[id] ?? sample],
)));
export const shippedMotions: Record<string, MotionSample> = { ...captured, ...overrides };
export const motionAssets: Record<string, MotionSample> = { ...shippedMotions };
export const nativeMotionRecords = new Map<string,NativeMotionRecord>();
export function nativeSource(id:string,records:ReadonlyMap<string,NativeMotionRecord>=nativeMotionRecords){
  return records.get(id)?.source.id??id;
}
export function hasNativeMotion(id:string,records:ReadonlyMap<string,NativeMotionRecord>=nativeMotionRecords){
  return !records.get(id)?.removed && Object.hasOwn(shippedMotions,nativeSource(id,records));
}
export function nativeMotionFamily(source: string) {
  return Object.hasOwn(beasts, source) ? source.split('_', 1)[0] : 'humanoid';
}
export function validateNativeMotion(record: NativeMotionRecord) {
  if (!record || typeof record.id !== 'string' || !/^[a-zA-Z0-9][\w./-]*$/.test(record.id) ||
      Object.hasOwn(Object.prototype, record.id) || !record.name?.trim() ||
      record.source?.kind !== 'motion' || !Object.hasOwn(shippedMotions, record.source.id))
    throw Error('原生动作源或标识无效');
  if (Object.hasOwn(shippedMotions, record.id) && nativeMotionFamily(record.id) !== nativeMotionFamily(record.source.id))
    throw Error('替代动作与原动作的骨架不兼容 ' + record.id);
}
export function installNativeMotion(record:NativeMotionRecord){
  validateNativeMotion(record);
  const value=structuredClone(record);
  motionAssets[value.id]=shippedMotions[value.source.id as keyof typeof shippedMotions];
  nativeMotionRecords.set(value.id,value);
}
for(const record of activeProject.motionAssets??[])installNativeMotion(record);
export const parts = {
  slash: '刀光',
  beam: '光束 / 弹道',
  burst: '爆点',
  ring: '地面印记',
  charge: '蓄力光球',
  pillar: '光柱',
};
export const spells = new Map(Object.values(sources).map((s) => [`${s.family}/${s.key}`, s]));
export function compatibleMotion(asset: string, archetype: string, look?: string, records: ReadonlyMap<string,NativeMotionRecord> = nativeMotionRecords) {
  if(!hasNativeMotion(asset,records))return false;
  const source=nativeSource(asset,records);
  if (Object.hasOwn(beasts,source)) {
    const prefix =
      look === 'wolf'
        ? 'wolf_'
        : look === 'mounted'
          ? 'horse_'
          : look === 'bull' || look === 'ram'
            ? 'bovidae_'
            : '';
    return !!prefix && source.startsWith(prefix);
  }
  return archetype === 'humanoid' || archetype === 'golem' || look === 'mounted';
}
