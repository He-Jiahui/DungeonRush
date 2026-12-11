import {unitObject} from '../../objects/catalog';
import type { AbilityDef, ClassDef, SpecDef } from '../../core/types';
import { specsFor } from '../../core/specs';
import { t } from '../../i18n';
import { tc } from '../../i18n/messages';
import { choiceStrip } from '../choiceStrip';
import { abilityGlyph, abilityTip } from '../components';
import { specArt } from '../composedArt';
import { abilityDesc, abilityName, classText } from '../content';
import type { UiCtx } from '../context';
import { h } from '../dom';
import { roleLabel } from '../format';

export const specName = (cls: ClassDef, spec: SpecDef) => unitObject(cls.key)?.profession?.specs?.[spec.index]?.name??tc('class', cls.id, `spec.${spec.index}.name`, spec.name);
export const specResource = (cls: ClassDef, spec: SpecDef) => unitObject(cls.key)?.profession?.specs?.[spec.index]?.resource?.name??unitObject(cls.key)?.profession?.resource?.name??(spec.resourceName
  ? tc('class', cls.id, `spec.${spec.index}.resourceName`, spec.resourceName) : classText(cls, 'resourceName'));
export const specDescription = (cls: ClassDef, spec: SpecDef) => spec.index
  ? tc('class', cls.id, `spec.${spec.index}.description`, spec.description) : classText(cls, 'description');

export function specStrip(ctx: UiCtx, cls: ClassDef, active: SpecDef, key: string, pick: (spec: SpecDef) => void) {
  const specs = specsFor(cls);
  const strip = choiceStrip(ctx, { key, label: t('skills.spec'), value: String(active.index),
    options: specs.map(spec => {
      const name = specName(cls, spec), role = roleLabel(spec.role), description = specDescription(cls, spec);
      return { value: String(spec.index), label: name, description: `${role} · ${description}`,
        face: h('span', { class: 'dr-spec-face' }, specArt(spec), name),
        tip: () => h('div', { class: 'dr-tip-body' },
          h('div', { class: 'dr-tip-head' }, specArt(spec), h('b', { class: 'dr-tip-title' }, name)),
          h('div', { class: 'dr-tip-facts' }, role), h('p', { class: 'dr-tip-text' }, description)) };
    }),
    onPick: value => pick(specs.find(s => String(s.index) === value)!),
  });
  strip.el.classList.add('dr-spec-strip');
  return strip.el;
}

export function skillOption(def: AbilityDef, resource: string, reason?: string) {
  return { value: def.id, label: abilityName(def), face: abilityGlyph(def), disabled: !!reason,
    description: [abilityDesc(def), reason].filter(Boolean).join(' '),
    tip: () => {
      const body = abilityTip(def, '', resource);
      if (reason) body.append(h('p', { class: 'dr-tip-warn' }, reason));
      return body;
    },
  };
}

/** Read-only slots can be inspected without changing the active loadout. */
export function skillPreview(ctx: UiCtx, def: AbilityDef, slot: string, key: string, resource: string) {
  const cell = h('figure', { class: 'dr-skill-preview', tabIndex: 0,
    'aria-label': `${slot} · ${abilityName(def)}`, 'aria-description': abilityDesc(def) },
    abilityGlyph(def), h('figcaption', null, slot, h('kbd', { class: 'dr-kbd' }, key)));
  ctx.tip.bind(cell, () => abilityTip(def, key, resource));
  return cell;
}
