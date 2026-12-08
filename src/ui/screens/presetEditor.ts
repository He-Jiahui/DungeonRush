import { plate, portrait } from '../astraArt';
import { roleLabel } from '../format';
import { className } from '../content';
import { leashPreview } from '../hud/leash';
import { choiceStrip } from '../choiceStrip';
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
  const specs = specsFor(cls);
  const spec = choiceStrip(ctx, { key: 'sortie-spec', label: t('skills.spec'), value: String(index),
    options: specs.map(s => ({ value: String(s.index), label: specName(cls, s) })),
    onPick: value => {
      const next = specs.find(s => s.index === Number(value));
      if (next && chooseKit(p, cls, next.index).ok) { state.editPreset = undefined; commit(); }
    },
  });
  const picker = choiceStrip(ctx, { key: 'preset-select', label: t('skills.preset'), value: active,
    options: [
      { value: builtin, label: t('skills.recommended') },
      ...(current.id.endsWith('#current') ? [{ value: current.id, label: t('skills.current') }] : []),
      ...list.map(pr => ({ value: pr.id, label: pr.name, disabled: !editing && !validSkills(cls, pr.skills, index) })),
    ],
    onPick: value => {
      if (editing) { state.editPreset = value; refresh(); }
      else if (usePreset(p, cls, value)) commit();
    },
  });
  const selectedSpec = specs.find(s => s.index === index)!;
  const field = h('section', { class: 'dr-panel dr-preset' },
    !editing && h('figure', { class: 'dr-hero-card', ...plate('plate.banner') },
      portrait(cls.key, index, 'dr-hero-portrait'),
      h('figcaption', null, h('small', null, roleLabel(selectedSpec.role)), h('b', null, className(cls)),
        h('span', null, specName(cls, selectedSpec)))),
    h('div', null, t('skills.spec'), spec.el), h('div', null, t('skills.preset'), picker.el));
  if (!editing && current.invalid)
    field.append(h('p', { role: 'status' }, t('skills.fallback', { name: current.invalid })));
  const preview=h('div');
  const updatePreview=()=>{
    if(cls.key!=='ashbinder' && cls.key!=='hawkreeve')return;
    preview.replaceChildren(leashPreview(cls.key,[...ids,specs.find(s=>s.index===index)!.kit.ult],ctx.tip));
  };
  if(editing && (cls.key==='ashbinder'||cls.key==='hawkreeve')){field.append(preview);updatePreview();}
  const controls: { setValue(value: string): void }[] = [];
  const resolve = playerAbilityResolver(p, cls.key, index);
  const picture = (id: string | null) => abilityGlyph(id ? resolve(id) : undefined);
  const art: HTMLElement[] = [];
  ids.forEach((_, i) => {
    const id = ids[i];
    const title = t('skills.slot', { n: i + 1 });
    if (!editing) {
      field.append(h('div', null, title, ' · ', id && picture(id), ' ', id && abilityName(id)));
      return;
    }
    art.push(h('span', null, picture(id)));
    const slot = (['a1', 'a2', 'a3', 'a4'] as const)[i];
    const strip = choiceStrip(ctx, { key: `skill-${i + 1}`, label: title, value: ids[i] ?? '', disabled: !user,
      options: pool.map(id => ({ value: id, label: abilityName(id) })),
      onPick: value => {
        const other = ids.indexOf(value);
        if (other >= 0 && other !== i) {
          ids[other] = ids[i];
          controls[other].setValue(ids[other] ?? '');
          art[other].replaceChildren(picture(ids[other]));
        }
        ids[i] = value;
        art[i].replaceChildren(picture(ids[i]));
        updatePreview();
      },
    });
    controls.push(strip);
    field.append(h('div', null, h('span', {class:'dr-choice-name'}, art[i], title, h('kbd', null, ctx.app.input.label(slot))), strip.el));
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
