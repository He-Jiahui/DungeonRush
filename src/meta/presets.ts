import { allClasses } from '../core/registry';
import type { ClassDef, ClassKey, Profile, SkillPreset } from '../core/types';

// SR-R14: the registered heritage defaults on 631afaf. Replace this adapter with
// specsFor / validateLoadout / chooseKit when the multispec work is integrated.
const heritage: Record<ClassKey, [string, string]> = {
  tank: ['bulwark', 'tank.bw.chain'],
  paladin: ['bastion', 'pal.ba.knellwave'],
  dps: ['gloamedge', 'dps.ge.brand'],
  rogue: ['cutthroat', 'rog.ct.double'],
  mage: ['starscribe', 'mage.ss.trailing'],
  healer: ['dawnmender', 'heal.dm.clear'],
  priest: ['vigilkeeper', 'priest.vk.bell'],
  ashbinder: ['fiendleash', 'ash.fl.hound'],
  snarewright: ['gripline', 'snare.gl.net'],
  galecarver: ['thunderhead', 'gale.th.skip'],
};
export const presetKey = (cls: ClassDef) => `${cls.key}/${cls.key}.${heritage[cls.key][0]}`;
export const builtinId = (cls: ClassDef) => `${presetKey(cls)}#builtin`;
export const recommended = (cls: ClassDef) => [
  cls.loadout.a1,
  cls.loadout.a2,
  cls.loadout.a3,
  heritage[cls.key][1],
];
export function validSkills(cls: ClassDef, ids: readonly unknown[]): ids is readonly string[] {
  const pool = recommended(cls);
  return (
    ids.length === 4 &&
    new Set(ids).size === 4 &&
    ids[3] === pool[3] &&
    ids.every((id) => typeof id === 'string' && pool.includes(id))
  );
}
export function resolvePreset(p: Profile, cls: ClassDef) {
  const key = presetKey(cls),
    id = p.sortiePreset[key];
  const pick = p.skillPresets[key]?.find((pr) => pr.id === id);
  if (pick && validSkills(cls, pick.skills)) return { id: pick.id, skills: [...pick.skills], invalid: undefined };
  return { id: builtinId(cls), skills: recommended(cls), invalid: pick?.name };
}
export function usePreset(p: Profile, cls: ClassDef, id: string) {
  const key = presetKey(cls);
  if (id === builtinId(cls)) {
    delete p.sortiePreset[key];
    return true;
  }
  const preset = p.skillPresets[key]?.find((pr) => pr.id === id);
  if (!preset || !validSkills(cls, preset.skills)) return false;
  p.sortiePreset[key] = id;
  return true;
}
export function savePreset(
  p: Profile,
  cls: ClassDef,
  name: string,
  skills: readonly (string | null)[],
  id?: string,
) {
  name = name.trim();
  if (!name || Array.from(name).length > 24 || !validSkills(cls, skills)) return null;
  const key = presetKey(cls),
    list = (p.skillPresets[key] ??= []);
  if (id) {
    const existing = list.find((pr) => pr.id === id);
    if (!existing) return null;
    Object.assign(existing, { name, skills: [...skills] });
    return existing;
  }
  if (list.length >= 6) return null;
  const n = nextNumber(list);
  const preset = { id: `${key}#${n}`, name, skills: [...skills] };
  list.push(preset);
  return preset;
}
export const nextNumber = (list: SkillPreset[]) =>
  1 + Math.max(0, ...list.map((pr) => Number(pr.id.split('#')[1])));
export function deletePreset(p: Profile, cls: ClassDef, id: string) {
  const key = presetKey(cls);
  p.skillPresets[key] = (p.skillPresets[key] ?? []).filter((pr) => pr.id !== id);
  if (p.sortiePreset[key] === id) delete p.sortiePreset[key];
}
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function readPresets(data: Record<string, unknown>) {
  const skillPresets: Profile['skillPresets'] = {},
    sortiePreset: Profile['sortiePreset'] = {};
  for (const cls of allClasses()) {
    const key = presetKey(cls),
      pool = recommended(cls);
    const raw = record(data.skillPresets) && data.skillPresets[key];
    if (!Array.isArray(raw)) continue;
    const list: SkillPreset[] = [];
    for (const row of raw) {
      if (
        !record(row) ||
        typeof row.id !== 'string' ||
        !row.id.startsWith(key + '#') ||
        !/^[1-9]\d{0,9}$/.test(row.id.slice(key.length + 1)) ||
        list.some((pr) => pr.id === row.id) ||
        typeof row.name !== 'string' ||
        !row.name.trim()
      )
        continue;
      const ids = Array.isArray(row.skills) ? row.skills : [];
      list.push({
        id: row.id,
        name: Array.from(row.name.trim()).slice(0, 24).join(''),
        skills: pool.map((_, i) => (pool.includes(ids[i]) ? ids[i] : null)),
      });
      if (list.length === 6) break;
    }
    skillPresets[key] = list;
    const id = record(data.sortiePreset) && data.sortiePreset[key];
    if (typeof id === 'string' && list.some((pr) => pr.id === id)) sortiePreset[key] = id;
  }
  return { skillPresets, sortiePreset };
}
