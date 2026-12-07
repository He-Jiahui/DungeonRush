/** Settings panel (hub tab and pause sub-page). Every change goes through app.updateSettings. */
import type { Settings } from '../../core/types';
import type { UiCtx } from '../context';
import { h } from '../dom';

type NumKey = 'masterVolume' | 'sfxVolume' | 'musicVolume' | 'shake' | 'mouseSensitivity' | 'fov';
type BoolKey = 'reduceFlash' | 'invertY' | 'showDamageNumbers';

interface SliderSpec { key: NumKey; label: string; min: number; max: number; step: number; fmt: (v: number) => string; hint?: string }

const pct = (v: number): string => Math.round(v * 100) + '%';

const SLIDERS: Record<NumKey, SliderSpec> = {
  masterVolume: { key: 'masterVolume', label: 'Master volume', min: 0, max: 1, step: 0.01, fmt: pct },
  sfxVolume: { key: 'sfxVolume', label: 'Effects volume', min: 0, max: 1, step: 0.01, fmt: pct },
  musicVolume: { key: 'musicVolume', label: 'Music volume', min: 0, max: 1, step: 0.01, fmt: pct },
  shake: { key: 'shake', label: 'Screen shake', min: 0, max: 1, step: 0.05, fmt: pct, hint: 'Camera shake on heavy hits' },
  mouseSensitivity: { key: 'mouseSensitivity', label: 'Mouse sensitivity', min: 0.1, max: 3, step: 0.05, fmt: (v) => v.toFixed(2) + '\u00D7' },
  fov: { key: 'fov', label: 'Field of view', min: 50, max: 100, step: 1, fmt: (v) => Math.round(v) + '\u00B0' },
};

const TOGGLES: Record<BoolKey, { label: string; hint: string }> = {
  reduceFlash: { label: 'Reduce flashing', hint: 'Replaces screen flashes and pulses with soft tints' },
  invertY: { label: 'Invert camera Y', hint: 'Mouse up looks down' },
  showDamageNumbers: { label: 'Damage numbers', hint: 'Floating numbers on hits and heals' },
};

export function buildSettings(ctx: UiCtx, opts: { allowReset: boolean; onReset?: () => void }): HTMLElement {
  const { app } = ctx;
  const s = (): Settings => app.profile.settings;

  const slider = (spec: SliderSpec): HTMLElement => {
    const id = 'dr-set-' + spec.key;
    const cur = Number.isFinite(s()[spec.key]) ? s()[spec.key] : spec.min;
    const out = h('output', { class: 'dr-set-val', for: id }, spec.fmt(cur));
    const input = h('input', {
      id, class: 'dr-range', type: 'range', min: String(Math.min(spec.min, cur)), max: String(Math.max(spec.max, cur)), step: String(spec.step),
      value: String(cur), 'data-k': 'set-' + spec.key,
      oninput: (e: Event) => {
        const v = Number((e.target as HTMLInputElement).value);
        if (!Number.isFinite(v)) return;
        out.textContent = spec.fmt(v);
        app.updateSettings({ [spec.key]: v } as Partial<Settings>);
      },
      onchange: () => ctx.sfx('click'),
    });
    return h('div', { class: 'dr-set-row' },
      h('label', { class: 'dr-set-label', for: id }, spec.label, spec.hint ? h('small', null, spec.hint) : null),
      input, out);
  };

  const toggle = (key: BoolKey): HTMLElement => {
    const id = 'dr-set-' + key;
    const t = TOGGLES[key];
    return h('div', { class: 'dr-set-row' },
      h('label', { class: 'dr-set-label', for: id }, t.label, h('small', null, t.hint)),
      h('input', {
        id, class: 'dr-switch', type: 'checkbox', role: 'switch', checked: !!s()[key], 'data-k': 'set-' + key,
        onchange: (e: Event) => {
          ctx.sfx('click');
          app.updateSettings({ [key]: (e.target as HTMLInputElement).checked } as Partial<Settings>);
        },
      }),
      h('span', { class: 'dr-set-val' }),
    );
  };

  const quality = h('div', { class: 'dr-set-row' },
    h('span', { class: 'dr-set-label', id: 'dr-set-quality' }, 'Graphics quality', h('small', null, 'Shadows, bloom and particle density')),
    h('div', { class: 'dr-seg', role: 'radiogroup', 'aria-labelledby': 'dr-set-quality' }, (['low', 'medium', 'high'] as const).map((q) => {
      const btn = h('button', {
        class: 'dr-seg-btn' + (s().quality === q ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(s().quality === q), 'data-k': 'set-q-' + q,
        onclick: () => {
          ctx.sfx('click');
          app.updateSettings({ quality: q });
          for (const b of btn.parentElement?.children ?? []) {
            const on = b === btn;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-checked', String(on));
          }
        },
      }, q[0].toUpperCase() + q.slice(1));
      return btn;
    })),
    h('span', { class: 'dr-set-val' }),
  );

  const groups: HTMLElement[] = [
    h('fieldset', { class: 'dr-set-group' }, h('legend', null, 'Audio'), slider(SLIDERS.masterVolume), slider(SLIDERS.sfxVolume), slider(SLIDERS.musicVolume)),
    h('fieldset', { class: 'dr-set-group' }, h('legend', null, 'Camera & controls'), slider(SLIDERS.mouseSensitivity), toggle('invertY'), slider(SLIDERS.fov), slider(SLIDERS.shake)),
    h('fieldset', { class: 'dr-set-group' }, h('legend', null, 'Display & comfort'), quality, toggle('showDamageNumbers'), toggle('reduceFlash')),
  ];
  if (opts.allowReset) {
    groups.push(h('fieldset', { class: 'dr-set-group dr-danger-zone' }, h('legend', null, 'Profile'),
      h('div', { class: 'dr-set-row' },
        h('span', { class: 'dr-set-label' }, 'Reset all progress', h('small', null, 'Levels, talents, gear, shards and Seal depth return to a fresh start')),
        h('button', {
          class: 'dr-btn dr-btn-danger', type: 'button', 'data-k': 'reset',
          onclick: async () => {
            const ok = await ctx.modal.confirm({
              title: 'Reset all progress?',
              body: 'Every class returns to level 1 and your bag, shards and Seal depth are wiped. Settings are reset too. This cannot be undone.',
              confirm: 'Reset everything', danger: true,
            });
            if (!ok) return;
            app.profile = app.meta.resetProfile();
            app.commitProfile();
            app.updateSettings({});
            opts.onReset?.();
          },
        }, 'Reset\u2026'),
        h('span', { class: 'dr-set-val' }),
      )));
  }
  return h('div', { class: 'dr-settings' }, groups);
}
