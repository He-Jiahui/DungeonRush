import { t as tr } from '../i18n';
/** Confirm dialog with a focus trap; restores focus to the opener when it closes. */
import { h } from './dom';

export interface ConfirmOpts {
  title: string;
  body: string;
  confirm: string;
  cancel?: string;
  danger?: boolean;
}

export class Modal {
  readonly layer: HTMLElement;
  private resolve: ((ok: boolean) => void) | null = null;
  private opener: HTMLElement | null = null;

  constructor(host: HTMLElement, private readonly onSound: (ok: boolean) => void) {
    this.layer = h('div', { class: 'dr-modal-layer', hidden: true });
    host.appendChild(this.layer);
    this.layer.addEventListener('keydown', (e) => this.trap(e));
    this.layer.addEventListener('pointerdown', (e) => {
      if (e.target === this.layer) this.close(false);
    });
  }

  get open(): boolean {
    return this.resolve !== null;
  }

  confirm(opts: ConfirmOpts): Promise<boolean> {
    this.close(false);
    this.opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const cancel = h('button', { class: 'dr-btn', type: 'button', onclick: () => this.close(false) }, opts.cancel ?? tr('modal.cancel'));
    const ok = h('button', { class: 'dr-btn ' + (opts.danger ? 'dr-btn-danger' : 'dr-btn-primary'), type: 'button', onclick: () => this.close(true) }, opts.confirm);
    const titleId = 'dr-modal-title';
    const dialog = h('div', { class: 'dr-modal dr-panel', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      h('h2', { class: 'dr-modal-title', id: titleId }, opts.title),
      h('p', { class: 'dr-modal-body' }, opts.body),
      h('div', { class: 'dr-modal-actions' }, cancel, ok),
    );
    this.layer.replaceChildren(dialog);
    this.layer.hidden = false;
    cancel.focus();
    return new Promise((res) => {
      this.resolve = res;
    });
  }

  /** close with a result (no-op when nothing is open) */
  close(ok: boolean): void {
    const res = this.resolve;
    if (!res) return;
    this.resolve = null;
    this.layer.hidden = true;
    this.layer.replaceChildren();
    this.onSound(ok);
    if (this.opener?.isConnected) this.opener.focus();
    this.opener = null;
    res(ok);
  }

  private trap(e: KeyboardEvent): void {
    if (e.key !== 'Tab') return;
    const items = [...this.layer.querySelectorAll<HTMLElement>('button')];
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}
