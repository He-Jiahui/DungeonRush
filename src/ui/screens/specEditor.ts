import { EQUIPPED_SLOTS, type ClassDef, type SpecDef } from '../../core/types';
import { specsFor, validateLoadout } from '../../core/specs';
import { playerAbilityResolver } from '../../meta/progression';
import { chooseKit } from '../../meta/specPick';
import { t } from '../../i18n';
import { choiceStrip } from '../choiceStrip';
import { abilityDesc, abilityName } from '../content';
import { abilityGlyph, abilityTip, slotName } from '../components';
import { h } from '../dom';
import type { UiCtx } from '../context';
import { skillOption, specName, specResource, specStrip } from './skillPicker';
import type { HubState } from './state';

export { specName } from './skillPicker';
const editable = ['a1', 'a2', 'a3', 'a4'] as const;

function swap<T extends string | null>(ids: readonly T[], index: number, id: string) {
  const next: (T | string)[] = [...ids];
  const other = next.indexOf(id);
  if (other >= 0) next[other] = ids[index];
  next[index] = id;
  return next;
}

type Editor = { draft: true; ids: (string | null)[]; update: () => void }
  | { draft: false; ids: readonly string[]; update: (next: string[]) => void };

/** A keyed belt selects the destination. Only that slot needs a spell pool and a tab stop per grid. */
export function slotPicker(ctx: UiCtx, cls: ClassDef, spec: SpecDef, state: HubState, editor: Editor) {
  const resolve = playerAbilityResolver(ctx.app.profile, cls.key, spec.index);
  const resource = specResource(cls, spec);
  const selected = editor.draft ? 'presetSlot' : 'skillSlot';
  const bar = h('div', { class: 'dr-kit', role: 'group', 'aria-label': t(editor.draft ? 'skills.preset' : 'loadout.title') });
  const field = h('div', { class: 'dr-choice-field dr-loadout-choice' });
  const inspect = h('div', { class: 'dr-kit-inspect', hidden: true });
  const specs = specsFor(cls);
  const groups = [spec, ...specs.filter(s => s.index !== spec.index)].map(s => ({ label: specName(cls, s), pool: s.pool.map(resolve) }));
  function drawPool(index: number) {
    const slot = editable[index], label = slotName(slot), id = editor.ids[index];
    for (const button of bar.querySelectorAll('[aria-pressed]')) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-slot') === slot));
    }
    inspect.hidden = true;
    const strip = choiceStrip(ctx, {
      kind: editor.draft ? undefined : 'segments', key: `${editor.draft ? 'skill' : 'loadout'}-${index + 1}`,
      label, value: id ?? '', iconGrid: true,
      options: groups.flatMap(group => group.pool.map(def => {
        const locked = !editor.draft && !validateLoadout(cls, spec.index, swap(editor.ids, index, def.id)).ok;
        return { ...skillOption(def, resource, locked ? t('loadout.minCurrent', { spec: specName(cls, spec) }) : undefined),
          group: group.label };
      })),
      onPick: value => {
        if (!editor.draft) return editor.update(swap(editor.ids, index, value));
        editor.ids.splice(0, editor.ids.length, ...swap(editor.ids, index, value));
        drawBar();
        name.textContent = abilityName(value);
        editor.update();
      },
    });
    const name = h('b', { 'aria-live': 'polite' }, id ? abilityName(id) : '');
    field.replaceChildren(h('span', { class: 'dr-choice-name' }, h('kbd', { class: 'dr-kbd' }, ctx.app.input.label(slot)), label, name), strip.el);
  }
  function drawBar() {
    const slots = editor.draft ? editable : EQUIPPED_SLOTS;
    bar.replaceChildren(...slots.map(slot => {
      const fixed = slot === 'basic' || slot === 'heavy' || slot === 'ult' || slot === 'dodge';
      const index = fixed ? -1 : editable.indexOf(slot);
      const id = fixed ? spec.kit[slot] : editor.ids[index];
      const def = id ? resolve(id) : undefined;
      const key = ctx.app.input.label(slot);
      const button = h('button', {
        type: 'button', class: 'dr-kit-row', 'data-k': (editor.draft ? 'preset-' : 'kit-') + slot, 'data-slot': slot,
        'aria-label': [slotName(slot), key, def && abilityName(def)].filter(Boolean).join(' · '),
        'aria-description': def && abilityDesc(def), 'aria-pressed': fixed ? undefined : String(index === (state[selected] ?? 0)),
        onclick: () => {
          ctx.sfx('click');
          if (fixed && def) {
            const close = !inspect.hidden && inspect.dataset.slot === slot;
            inspect.replaceChildren(abilityTip(def, key, resource));
            inspect.dataset.slot = slot;
            inspect.hidden = close;
          } else {
            state[selected] = index;
            drawPool(index);
          }
        },
      }, h('span', { class: 'dr-kit-icon', 'aria-hidden': 'true' }, def ? abilityGlyph(def) : '+', h('kbd', { class: 'dr-kbd' }, key)));
      if (def) ctx.tip.bind(button, () => {
        const tip = abilityTip(def, key, resource);
        if (fixed) tip.append(h('small', { class: 'dr-tip-facts' }, t('loadout.specOwned')));
        return tip;
      });
      return button;
    }));
  }
  drawBar();
  drawPool(state[selected] ?? 0);
  return h('div', { class: 'dr-skill-belt' }, bar, inspect, field);
}

export function specEditor(ctx: UiCtx, cls: ClassDef, active: SpecDef, state: HubState, refresh: () => void) {
  const p = ctx.app.profile, ids = p.roles[cls.key].specs?.[active.index]?.loadout ?? active.defaultLoadout;
  const edit = (spec: SpecDef, skills?: readonly string[]) => {
    if (!chooseKit(p, cls, spec.index, skills).ok) return;
    state.editPreset = undefined;
    ctx.app.commitProfile();
    refresh();
  };
  const editor = h('fieldset', { class: 'dr-set-group' }, h('legend', null, t('loadout.title')),
    specStrip(ctx, cls, active, 'class-spec', s => edit(s)));
  if (ids.length === 4) {
    editor.append(slotPicker(ctx, cls, active, state, { draft: false, ids, update: next => edit(active, next) }),
      h('div', { class: 'dr-kit-rule' },
        h('small', null, t('loadout.count', { spec: specName(cls, active), n: ids.filter(id => active.pool.includes(id)).length })),
        h('button', { type: 'button', class: 'dr-btn dr-btn-small', onclick: () => edit(active, active.defaultLoadout) }, t('loadout.recommended'))));
  }
  const resolve = playerAbilityResolver(p, cls.key, active.index);
  const resource = specResource(cls, active);
  for (const spec of specsFor(cls)) {
    editor.append(h('details', { class: 'dr-pool' }, h('summary', null, specName(cls, spec)),
      spec.pool.map(id => abilityTip(resolve(id), '', resource))));
  }
  return editor;
}
