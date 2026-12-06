/** Pause overlay: Resume, Settings, How to Play, Abandon run (confirmed). */
import type { UiCtx } from '../context';
import { h } from '../dom';
import { fmtClock } from '../format';
import { buildHowTo } from './howto';
import { buildSettings } from './settings';

type PausePage = 'root' | 'settings' | 'howto';

export class PauseScreen {
  readonly el: HTMLElement;
  private page: PausePage = 'root';

  constructor(private readonly ctx: UiCtx) {
    this.el = h('div', { class: 'dr-screen dr-pause', hidden: true });
  }

  open(): void {
    this.page = 'root';
    this.render();
  }

  /** Esc inside a sub-page returns to the pause root; false when already there */
  back(): boolean {
    if (this.page === 'root') return false;
    this.ctx.sfx('click');
    this.page = 'root';
    this.render();
    return true;
  }

  private go(page: PausePage): void {
    this.ctx.sfx('click');
    this.page = page;
    this.render();
  }

  private render(): void {
    const { ctx } = this;
    const { app } = ctx;
    ctx.tip.hide();
    if (this.page !== 'root') {
      const title = this.page === 'settings' ? 'Settings' : 'How to Play';
      const body = this.page === 'settings' ? buildSettings(ctx, { allowReset: false }) : buildHowTo(ctx);
      this.el.replaceChildren(h('div', { class: 'dr-panel dr-pause-sub is-' + this.page, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('header', { class: 'dr-sub-head' },
          h('button', { class: 'dr-btn', type: 'button', 'data-autofocus': '', onclick: () => this.back() }, '\u2190 Back'),
          h('h2', { class: 'dr-h2' }, title)),
        h('div', { class: 'dr-sub-body dr-pause-' + this.page }, body)));
      this.focusDefault();
      return;
    }
    const s = app.session;
    const summary = s
      ? h('div', { class: 'dr-pause-run' },
        h('b', null, s.run.info.name),
        h('span', null, 'Depth ' + s.options.depth + ' \u00B7 ' + fmtClock(Math.max(0, s.run.timeLimit - s.run.elapsed - s.run.penalty)) + ' left \u00B7 deaths ' + s.run.deaths + '/' + s.run.deathLimit))
      : null;
    this.el.replaceChildren(h('div', { class: 'dr-panel dr-pause-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Paused' },
      h('h2', { class: 'dr-pause-title' }, 'Paused'),
      summary,
      h('div', { class: 'dr-menu-col' },
        h('button', {
          class: 'dr-btn dr-btn-primary', type: 'button', 'data-autofocus': '',
          onclick: () => {
            ctx.sfx('confirm');
            app.setPaused(false);
            app.input.capture();
          },
        }, 'Resume'),
        h('button', { class: 'dr-btn', type: 'button', onclick: () => this.go('settings') }, 'Settings'),
        h('button', { class: 'dr-btn', type: 'button', onclick: () => this.go('howto') }, 'How to Play'),
        h('button', {
          class: 'dr-btn dr-btn-danger', type: 'button',
          onclick: async () => {
            const ok = await ctx.modal.confirm({
              title: 'Abandon this run?',
              body: 'You return to the hub. The run ends without rewards and your Seal is not deepened.',
              confirm: 'Abandon run', danger: true,
            });
            if (ok) app.exitRun();
          },
        }, 'Abandon run'),
      )));
    this.focusDefault();
  }

  focusDefault(): void {
    this.el.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }
}
