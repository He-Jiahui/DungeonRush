/**
 * Announcements: a prioritised banner queue (announce events by style), boss name / phase cards, toasts (waves, rooms,
 * checkpoints) and short combat callouts (combo, dodge, interrupt). All timing is real time.
 */
import type { MsgKey } from '../../i18n/types';
import type { UiCtx } from '../context';
import { h, show } from '../dom';

type BannerStyle = 'info' | 'warning' | 'danger' | 'success' | 'boss';
const PRIORITY: Record<BannerStyle, number> = { boss: 4, danger: 3, warning: 2, success: 1, info: 0 };
const MAX_QUEUE = 6;
const MAX_TOASTS = 3;
const TOAST_LIFE = 3.5;

interface BannerReq { text: string; sub: string; style: BannerStyle; duration: number; key?: MsgKey }
interface Live { el: HTMLElement; life: number }

export class Announcer {
  readonly bannerLayer: HTMLElement;
  readonly toastLayer: HTMLElement;
  readonly calloutLayer: HTMLElement;
  private readonly banner: HTMLElement;
  private readonly bannerText: HTMLElement;
  private readonly bannerSub: HTMLElement;
  private readonly card: HTMLElement;
  private readonly cardKicker: HTMLElement;
  private readonly cardName: HTMLElement;
  private readonly cardSub: HTMLElement;
  private queue: BannerReq[] = [];
  private current: BannerReq | null = null;
  private bannerLeft = 0;
  private cardLeft = 0;
  private toasts: Live[] = [];
  private callouts: Live[] = [];

  constructor(private readonly ctx: UiCtx) {
    this.bannerText = h('div', { class: 'dr-banner-text' });
    this.bannerSub = h('div', { class: 'dr-banner-sub' });
    this.banner = h('div', { class: 'dr-banner', hidden: true, role: 'status' }, this.bannerText, this.bannerSub);
    this.cardKicker = h('div', { class: 'dr-card-kicker' });
    this.cardName = h('div', { class: 'dr-card-name' });
    this.cardSub = h('div', { class: 'dr-card-sub' });
    this.card = h('div', { class: 'dr-bosscard', hidden: true, role: 'status' }, this.cardKicker, this.cardName, this.cardSub);
    this.bannerLayer = h('div', { class: 'dr-banner-layer' }, this.card, this.banner);
    this.toastLayer = h('div', { class: 'dr-toasts', 'aria-live': 'polite' });
    this.calloutLayer = h('div', { class: 'dr-callouts', 'aria-hidden': 'true' });
  }

  reset(): void {
    this.queue = [];
    this.current = null;
    this.bannerLeft = 0;
    this.cardLeft = 0;
    show(this.banner, false);
    show(this.card, false);
    for (const t of this.toasts) t.el.remove();
    for (const c of this.callouts) c.el.remove();
    this.toasts = [];
    this.callouts = [];
  }

  /** A pre-empted task card is useful only while that same task is still open. */
  dismiss(key: MsgKey): void {
    this.queue = this.queue.filter(q => q.key !== key);
    if (this.current?.key === key) {
      this.current = null;
      this.bannerLeft = 0;
      show(this.banner, false);
    }
  }

  announce(text: string, style: BannerStyle, duration = 2.7, sub = '', key?: MsgKey): void {
    const req: BannerReq = { key, text, sub, style, duration: Math.max(1, Math.min(8, Number.isFinite(duration) ? duration : 2.7)) };
    // a more urgent message pre-empts the one on screen; equal or lower priority waits its turn
    if (this.current && PRIORITY[style] > PRIORITY[this.current.style]) {
      this.queue.unshift(this.current);
      this.present(req);
      return;
    }
    if (!this.current && this.cardLeft <= 0) {
      this.present(req);
      return;
    }
    if (this.queue.some((q) => q.text === text)) return;
    this.queue.push(req);
    this.queue.sort((a, b) => PRIORITY[b.style] - PRIORITY[a.style]);
    if (this.queue.length > MAX_QUEUE) this.queue.length = MAX_QUEUE;
  }

  /** large centred name card (boss engage, phase change) */
  showCard(kicker: string, name: string, sub: string, style: 'boss' | 'phase', duration: number): void {
    this.cardKicker.textContent = kicker;
    this.cardName.textContent = name;
    this.cardSub.textContent = sub;
    this.card.dataset.style = style;
    this.cardLeft = duration;
    if (this.current) {
      this.queue.unshift(this.current);
      this.current = null;
      show(this.banner, false);
    }
    show(this.card, true);
    this.enter(this.card, 360);
  }

  toast(text: string, kind: 'info' | 'good' | 'bad' = 'info'): void {
    const el = h('div', { class: 'dr-toast is-' + kind }, text);
    this.toastLayer.appendChild(el);
    this.enter(el, 240);
    this.toasts.push({ el, life: TOAST_LIFE });
    while (this.toasts.length > MAX_TOASTS) this.toasts.shift()?.el.remove();
  }

  callout(text: string, kind: 'combo' | 'dodge' | 'kick' | 'bad', sub = ''): void {
    const el = h('div', { class: 'dr-callout is-' + kind }, text, sub ? h('small', null, sub) : null);
    this.calloutLayer.appendChild(el);
    if (!this.ctx.calm()) {
      el.animate([
        { opacity: 0, transform: 'translateY(6px) scale(1.5)' },
        { opacity: 1, transform: 'translateY(0) scale(1)', offset: 0.15 },
        { opacity: 1, transform: 'translateY(-10px) scale(1)', offset: 0.75 },
        { opacity: 0, transform: 'translateY(-22px) scale(.96)' },
      ], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
    } else {
      el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1100, fill: 'forwards' });
    }
    this.callouts.push({ el, life: 1.1 });
    while (this.callouts.length > 3) this.callouts.shift()?.el.remove();
  }

  update(dt: number): void {
    if (this.cardLeft > 0) {
      this.cardLeft -= dt;
      if (this.cardLeft <= 0) show(this.card, false);
    }
    if (this.current) {
      this.bannerLeft -= dt;
      if (this.bannerLeft <= 0) {
        this.current = null;
        show(this.banner, false);
      }
    }
    if (!this.current && this.cardLeft <= 0 && this.queue.length) {
      const next = this.queue.shift();
      if (next) this.present(next);
    }
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      const t = this.toasts[i];
      t.life -= dt;
      if (t.life <= 0) {
        t.el.remove();
        this.toasts.splice(i, 1);
      } else if (t.life < 0.4) t.el.style.opacity = (t.life / 0.4).toFixed(2);
    }
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life -= dt;
      if (c.life <= 0) {
        c.el.remove();
        this.callouts.splice(i, 1);
      }
    }
  }

  private present(req: BannerReq): void {
    this.current = req;
    this.bannerLeft = req.duration;
    this.bannerText.textContent = req.text;
    this.bannerSub.textContent = req.sub;
    show(this.bannerSub, req.sub !== '');
    this.banner.dataset.style = req.style;
    show(this.banner, true);
    this.enter(this.banner, 280);
  }

  private enter(el: HTMLElement, ms: number): void {
    if (typeof el.animate !== 'function') return;
    if (this.ctx.calm()) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms });
    else el.animate([{ opacity: 0, transform: 'translateY(-8px) scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
}
