import { specsFor } from '../../core/specs';
import { chooseKit } from '../../meta/specPick';
import { specName } from './specEditor';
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
import { abilityDef, abilityGlyph } from '../components';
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
  const builtin = builtinId(cls,index),
    pool = specsFor(cls).flatMap(spec => spec.pool);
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
  const specSelect = h('select', {'data-k':'sortie-spec'}, specsFor(cls).map(s=>h('option',{value:String(s.index)},specName(cls,s))));
  specSelect.value = String(index);
  specSelect.onchange = () => {
    const spec = specsFor(cls).find(s=>s.index===Number(specSelect.value));
    if (spec && chooseKit(p,cls,spec.index).ok) { state.editPreset = undefined; commit(); }
  };
  const field = h(
    'section',
    { class: 'dr-panel dr-preset' },
    h('label', null, t('skills.spec'), specSelect),
  );
  const picker = h(
    'select',
    {
      'data-k': 'preset-select',
      onchange: () => {
        if (editing) {
          state.editPreset = picker.value;
          refresh();
        } else if (usePreset(p, cls, picker.value)) commit();
      },
    },
    h('option', { value: builtin }, t('skills.recommended')),
    current.id.endsWith('#current') ? h('option',{value:current.id},t('skills.current')) : null,
    list.map((pr) => h('option', { value: pr.id, disabled: !editing && !validSkills(cls, pr.skills,index) }, pr.name)),
  );
  picker.value = active;
  field.append(h('label', null, t('skills.preset'), picker));
  if (!editing && current.invalid)
    field.append(h('p', { role: 'status' }, t('skills.fallback', { name: current.invalid })));
  const controls = ids.map((_, i) => {
    const select = h(
      'select',
      { 'data-k': `skill-${i + 1}`, disabled: !user },
      pool.map((id) => h('option', { value: id }, abilityName(id))),
    );
    select.value = ids[i] ?? '';
    return select;
  });
  controls.forEach((select, i) => {
    const id = ids[i],
      def = id && abilityDef(id);
    const title = t('skills.slot', { n: i + 1 });
    if (!editing) {
      field.append(h('div', null, title, ' · ', def && abilityGlyph(def), ' ', id && abilityName(id)));
      return;
    }
    const slot = (['a1', 'a2', 'a3', 'a4'] as const)[i];
    field.append(h('label', null, title, ' ', h('kbd', null, ctx.app.input.label(slot)), select));
    select.onchange = () => {
      const other = ids.indexOf(select.value);
      if (other >= 0 && other !== i) {
        ids[other] = ids[i];
        controls[other].value = ids[other] ?? '';
      }
      ids[i] = select.value;
    };
  });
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
