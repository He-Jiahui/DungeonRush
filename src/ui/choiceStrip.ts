import type { UiCtx } from './context';
import { h } from './dom';

interface Choice<V extends string> {
  value: V;
  label: string;
  disabled?: boolean;
  title?: string;
  group?: string;
}

/** The container identifies the setting; each button carries its persisted value. */
export function choiceStrip<V extends string>(ctx: Pick<UiCtx, 'sfx'>, config: {
  key: string; label: string; value: string; options: readonly Choice<V>[];
  kind?: 'segments'; disabled?: boolean; onPick: (value: V) => void;
}) {
  const radio = config.kind === 'segments';
  const state = radio ? 'aria-checked' : 'aria-selected';
  const el = h('div', { class: (radio ? 'dr-seg' : 'dr-tabs') + ' dr-choice',
    role: radio ? 'radiogroup' : 'tablist', 'aria-label': config.label, 'data-k': config.key });
  const buttons: HTMLButtonElement[] = [];
  function setValue(value: string) {
    for (const button of buttons) {
      const on = button.dataset.value === value;
      button.classList.toggle('is-on', on);
      button.setAttribute(state, String(on));
    }
  }
  let group: string | undefined;
  let row = el;
  for (const option of config.options) {
    if (group !== option.group) {
      group = option.group;
      row = group ? h('div', { class: 'dr-choice-group', role: 'group', 'aria-label': group },
        h('small', { 'aria-hidden': 'true' }, group)) : el;
      if (row !== el) el.append(row);
    }
    const button = h('button', { type: 'button', role: radio ? 'radio' : 'tab',
      class: radio ? 'dr-seg-btn' : 'dr-tab', 'data-value': option.value,
      disabled: config.disabled || option.disabled, title: option.title,
      onclick: () => {
        if (button.getAttribute(state) === 'true') return;
        setValue(option.value);
        ctx.sfx('click');
        config.onPick(option.value);
      },
    }, option.label);
    buttons.push(button);
    row.append(button);
  }
  setValue(config.value);
  return { el, setValue };
}

function centerIsVisible(button: HTMLButtonElement): boolean {
  const rect = button.getBoundingClientRect();
  return button.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
}

/** Remember the exact button (including a focused but unselected tab) across a redraw. */
export function choiceFocus(scope: HTMLElement) {
  const button = document.activeElement;
  if (!(button instanceof HTMLButtonElement) || !scope.contains(button)) return;
  const key = button.closest<HTMLElement>('.dr-choice')?.dataset.k;
  if (!key || button.dataset.value === undefined) return;
  const wasVisible = centerIsVisible(button);
  const group = `[data-k="${CSS.escape(key)}"]`;
  const value = CSS.escape(button.dataset.value);
  return () => {
    const target = scope.querySelector<HTMLButtonElement>(`${group} [data-value="${value}"]:enabled`) ??
      scope.querySelector<HTMLButtonElement>(`${group} .is-on:enabled`);
    if (!target) return;
    target.focus({ preventScroll: true });
    // A background redraw must not pull the reader's viewport to a focused choice offscreen.
    // If the choice was visible before replacement, keep it visible if the new layout would hide it.
    if (wasVisible && !centerIsVisible(target)) target.scrollIntoView({ block: 'center', inline: 'nearest' });
  };
}
