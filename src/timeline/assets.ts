import combat from '../art/combat-motion.json';
import study from '../art/study-motion.json';
import beasts from '../art/beast-motion.json';
import sources from '../view/vfx/sourceBindings.json';
export const motionAssets = { ...combat, ...study, ...beasts };
export const parts = {
  slash: '刀光',
  beam: '光束 / 弹道',
  burst: '爆点',
  ring: '地面印记',
  charge: '蓄力光球',
  pillar: '光柱',
};
export const spells = new Map(Object.values(sources).map((s) => [`${s.family}/${s.key}`, s]));
export function compatibleMotion(asset: string, archetype: string, look?: string) {
  if (asset in beasts) {
    const prefix =
      look === 'wolf'
        ? 'wolf_'
        : look === 'mounted'
          ? 'horse_'
          : look === 'bull' || look === 'ram'
            ? 'bovidae_'
            : '';
    return !!prefix && asset.startsWith(prefix);
  }
  return asset in motionAssets && (archetype === 'humanoid' || archetype === 'golem' || look === 'mounted');
}
