import { allClasses } from '../core/registry';
import { specsFor, validateLoadout } from '../core/specs';
import type { ClassDef, Profile, SkillPreset, SpecIndex } from '../core/types';
import { chooseKit } from './specPick';

const definition = (cls: ClassDef, index: SpecIndex) => specsFor(cls).find(s => s.index === index)!;
export const presetKey = (cls: ClassDef, index: SpecIndex = 0) => `${cls.key}/${definition(cls,index).id}`;
export const builtinId = (cls: ClassDef, index: SpecIndex = 0) => `${presetKey(cls,index)}#builtin`;
export const recommended = (cls: ClassDef, index: SpecIndex = 0) => [...definition(cls,index).defaultLoadout];
export function validSkills(cls: ClassDef, ids: readonly unknown[], index: SpecIndex = 0): ids is readonly string[] {
  return ids.every((id): id is string => typeof id === 'string') && validateLoadout(cls,index,ids).ok;
}
export function resolvePreset(p: Profile, cls: ClassDef) {
  const index = p.roles[cls.key].spec ?? 0, key = presetKey(cls,index),
    id = p.sortiePreset[key];
  const pick = p.skillPresets[key]?.find((pr) => pr.id === id);
  if (pick && validSkills(cls, pick.skills,index)) return { id: pick.id, skills: [...pick.skills], invalid: undefined };
  const saved = p.roles[cls.key].specs?.[index]?.loadout;
  if (!pick && saved && saved.some((id,i)=>id !== definition(cls,index).defaultLoadout[i]))
    return {id: `${key}#current`, skills:[...saved], invalid:undefined};
  return { id: builtinId(cls,index), skills: recommended(cls,index), invalid: pick?.name };
}
export function usePreset(p: Profile, cls: ClassDef, id: string) {
  const index = p.roles[cls.key].spec ?? 0, key = presetKey(cls,index);
  if (id === builtinId(cls,index)) {
    chooseKit(p,cls,index,recommended(cls,index));
    delete p.sortiePreset[key];
    return true;
  }
  const preset = p.skillPresets[key]?.find((pr) => pr.id === id);
  if (!preset || !validSkills(cls, preset.skills,index) || !chooseKit(p,cls,index,preset.skills).ok) return false;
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
  if (!name || Array.from(name).length > 24 || !validSkills(cls, skills,p.roles[cls.key].spec ?? 0)) return null;
  const index = p.roles[cls.key].spec ?? 0, key = presetKey(cls,index),
    list = (p.skillPresets[key] ??= []);
  if (id) {
    const existing = list.find((pr) => pr.id === id);
    if (!existing) return null;
    Object.assign(existing, { name, skills: [...skills] });
    if (p.sortiePreset[key] === id) usePreset(p,cls,id);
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
  const index = p.roles[cls.key].spec ?? 0, key = presetKey(cls,index);
  p.skillPresets[key] = (p.skillPresets[key] ?? []).filter((pr) => pr.id !== id);
  if (p.sortiePreset[key] === id) usePreset(p,cls,builtinId(cls,index));
}
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
export function readPresets(data: Record<string, unknown>) {
  const skillPresets: Profile['skillPresets'] = {},
    sortiePreset: Profile['sortiePreset'] = {};
  for (const cls of allClasses()) for (const spec of specsFor(cls)) {
    const key = presetKey(cls,spec.index), pool = specsFor(cls).flatMap(s=>s.pool);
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
        skills: spec.defaultLoadout.map((_, i) => (pool.includes(ids[i]) ? ids[i] : null)),
      });
      if (list.length === 6) break;
    }
    skillPresets[key] = list;
    const id = record(data.sortiePreset) && data.sortiePreset[key];
    if (typeof id === 'string' && list.some((pr) => pr.id === id)) sortiePreset[key] = id;
  }
  return { skillPresets, sortiePreset };
}
