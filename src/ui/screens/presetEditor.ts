import { leashPreview } from '../hud/leash';
import { choiceStrip } from '../choiceStrip';
import { specsFor } from '../../core/specs';
import { chooseKit } from '../../meta/specPick';
import { skillOption, skillPreview, specResource, specStrip } from './skillPicker';
import type { ClassDef } from '../../core/types';
import {
  builtinId,
  deletePreset,
  nextNumber,
  presetKey,
  recommended,
  resolvePreset,
  savePreset,
  usePreset,
  validSkills,
} from '../../meta/presets';
import { t } from '../../i18n';
import type { UiCtx } from '../context';
import { h } from '../dom';
import { abilityName } from '../content';
import { playerAbilityResolver } from '../../meta/progression';
import { abilityGlyph } from '../components';
import type { HubState, HubTab } from './state';

export function presetPanel(
  ctx: UiCtx,
  state: HubState,
  cls: ClassDef,
  refresh: () => void,
  go: (tab: HubTab) => void,
) {
  const p = ctx.app.profile,
    index = p.roles[cls.key].spec ?? 0,
    key = presetKey(cls,index),
    list = p.skillPresets[key] ?? [];
  const current = resolvePreset(p, cls),
    editing = state.tab === 'skills';
  const builtin = builtinId(cls,index);
  const selected = editing ? (state.editPreset ?? current.id) : current.id;
  const user = list.find((pr) => pr.id === selected);
  const active = user?.id ?? (selected === current.id ? current.id : builtin);
  const ids = [...(user?.skills ?? (selected === current.id ? current.skills : recommended(cls,index)))];
  const commit = () => {
    ctx.app.commitProfile();
    refresh();
  };
  const button = (label: string, action: () => void, disabled = false) =>
    h('button', { type: 'button', class: 'dr-btn', disabled, onclick: action }, label);
  const specs = specsFor(cls);
  const activeSpec = specs.find(s => s.index === index)!;
  const resolve = playerAbilityResolver(p, cls.key, index);
  const resource = specResource(cls, activeSpec);
  const spec = specStrip(ctx, cls, activeSpec, 'sortie-spec', next => {
    if (chooseKit(p, cls, next.index).ok) { state.editPreset = undefined; commit(); }
  });
  const presets = [
    { id: builtin, name: t('skills.recommended'), skills: recommended(cls,index) },
    ...(current.id.endsWith('#current') ? [{ id: current.id, name: t('skills.current'), skills: current.skills }] : []),
    ...list,
  ];
  // A lone recommendation needs no selector. Named alternatives show the actual skills in each preset.
  const picker = presets.length === 1 ? h('strong', { class: 'dr-preset-current' }, presets[0].name)
    : choiceStrip(ctx, { key: 'preset-select', label: t('skills.preset'), value: active,
      options: presets.map(pr => {
        const skills = pr.skills.flatMap(id => id ? [resolve(id)] : []);
        const valid = validSkills(cls, pr.skills, index);
        const description = [...skills.map(abilityName), ...(valid ? [] : [t('skills.invalid')])].join(' · ');
        return { value: pr.id, label: pr.name, description, disabled: !editing && !valid,
          face: h('span', { class: 'dr-preset-face' }, h('span', null, skills.map(abilityGlyph)), pr.name),
          tip: () => h('div', { class: 'dr-tip-body' }, h('b', { class: 'dr-tip-title' }, pr.name),
            h('p', { class: 'dr-tip-text' }, description)) };
      }),
      onPick: value => {
        if (editing) { state.editPreset = value; refresh(); }
        else if (usePreset(p, cls, value)) commit();
      },
    }).el;
  const field = h('section', { class: 'dr-panel dr-preset' },
    h('div', null, h('h2', { class: 'dr-h2' }, t('skills.spec')), spec),
    h('div', null, h('h2', { class: 'dr-h2' }, t('skills.preset')), picker));
  if (!editing && current.invalid)
    field.append(h('p', { role: 'status' }, t('skills.fallback', { name: current.invalid })));
  const preview=h('div');
  const updatePreview=()=>{
    if(cls.key!=='ashbinder' && cls.key!=='hawkreeve')return;
    preview.replaceChildren(leashPreview(cls.key,[...ids,activeSpec.kit.ult],ctx.tip));
  };
  if(editing && (cls.key==='ashbinder'||cls.key==='hawkreeve')){field.append(preview);updatePreview();}
  const slots = ['a1', 'a2', 'a3', 'a4'] as const;
  if (!editing || !user) {
    field.append(h('div', { class: 'dr-skill-previews' }, ids.map((id, i) => id &&
      skillPreview(ctx, resolve(id), t('skills.slot', { n: i + 1 }), ctx.app.input.label(slots[i]), resource))));
  } else {
    const controls: { setValue(value: string): void }[] = [];
    const pool = specs.flatMap(s => s.pool.map(resolve));
    ids.forEach((id, i) => {
      const label = t('skills.slot', { n: i + 1 });
      const strip = choiceStrip(ctx, { key: `skill-${i + 1}`, label, value: id ?? '', iconGrid: true,
        options: pool.map(def => skillOption(def, resource)),
        onPick: value => {
          const other = ids.indexOf(value);
          if (other >= 0 && other !== i) {
            ids[other] = ids[i];
            controls[other].setValue(ids[other] ?? '');
          }
          ids[i] = value;
          updatePreview();
        },
      });
      controls.push(strip);
      field.append(h('div', { class: 'dr-choice-field' }, h('span', { class: 'dr-choice-name' }, label,
        h('kbd', { class: 'dr-kbd' }, ctx.app.input.label(slots[i]))), strip.el));
    });
  }
  if (!editing) {
    field.append(
      button(t('skills.edit'), () => {
        state.editPreset = current.id;
        go('skills');
      }),
    );
    return field;
  }
  const name = h('input', { value: user?.name ?? '', maxLength: 48, 'data-k': 'preset-name' });
  const msg = h('p', { role: 'status' });
  const store = (copy: boolean) => {
    const label = copy ? t('skills.defaultName', { n: nextNumber(list) }) : name.value;
    const saved = savePreset(p, cls, label, ids, copy ? undefined : active);
    if (!saved) {
      msg.textContent = list.length >= 6 && copy ? t('skills.limit') : t('skills.invalid');
      return;
    }
    state.editPreset = saved.id;
    commit();
  };
  field.append(
    h('label', null, t('skills.name'), name),
    h(
      'div',
      { class: 'dr-preset-actions' },
      button(t('skills.new'), () => store(true)),
      button(t('skills.duplicate'), () => store(true)),
      button(t('skills.save'), () => store(false), !user),
      button(
        t('skills.delete'),
        () => {
          deletePreset(p, cls, active);
          state.editPreset = builtin;
          commit();
        },
        !user,
      ),
      button(t('skills.use'), () => {
        if (user && !savePreset(p, cls, name.value, ids, active)) {
          msg.textContent = t('skills.invalid');
          return;
        }
        if (active.endsWith('#current') || usePreset(p, cls, active)) {
          state.editPreset = active;
          commit();
        }
      }),
    ),
    h('small', null, active === current.id ? t('skills.selected') : ''),
    user && !validSkills(cls, user.skills,index) ? h('p', null, t('skills.invalid')) : '',
    msg,
    button(t('skills.settings'), () => go('settings')),
  );
  return field;
}
