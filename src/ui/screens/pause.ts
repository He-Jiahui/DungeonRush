import {buildFolio} from './folio';
import { LeashStrip } from '../hud/leash';
import { dungeonName } from '../content';
import { t as tr } from '../../i18n';
/** Pause overlay: Resume, Settings, How to Play, Abandon run (confirmed). */
import type { UiCtx } from '../context';
import { h } from '../dom';
import { fmtClock } from '../format';
import { buildHowTo } from './howto';
import { buildSettings } from './settings';
import { LedgerPage } from './ledger';

type PausePage = 'root' | 'settings' | 'howto' | 'ledger' | 'folio';

export class PauseScreen {
  readonly el: HTMLElement;
  private page: PausePage = 'root';
  private returnPage:PausePage='root';
  private ledger?: LedgerPage;
  private leash?:LeashStrip;
  updateLedger() {
    this.ledger?.refresh();
    const session=this.ctx.app.session;
    if(this.leash && session)this.leash.update(session,true);
  }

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
    this.page = this.page==='folio'?this.returnPage:'root';
    this.render();
    return true;
  }

  private go(page: PausePage): void {
    this.ctx.sfx('click');
    if(page==='folio')this.returnPage=this.page;
    this.page = page;
    this.render();
  }

  relocalize():void {
    const scroll=this.el.querySelector('.dr-sub-body')?.scrollTop ?? 0;
    this.render();
    const body=this.el.querySelector('.dr-sub-body');
    if(body) body.scrollTop=scroll;
    this.el.querySelector<HTMLElement>('[data-k="set-locale"] .is-on')?.focus({preventScroll:true});
  }

  private render(): void {
    const { ctx } = this;
    const { app } = ctx;
    ctx.tip.hide();
    this.ledger=undefined;this.leash=undefined;
    if (this.page !== 'root') {
      const title = this.page==='folio'?tr('folio.title'):this.page === 'ledger' ? tr('pause.ledger') : this.page === 'settings' ? tr('pause.settings') : tr('pause.howToPlay');
      const body = this.page==='folio'?buildFolio(ctx,true):this.page === 'ledger' && app.session ? (this.ledger=new LedgerPage(ctx,app.session)).el : this.page === 'settings' ? buildSettings(ctx, { allowReset: false,openFolio:()=>this.go('folio') }) : buildHowTo(ctx);
      this.el.replaceChildren(h('div', { class: 'dr-panel dr-pause-sub is-' + this.page, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('header', { class: 'dr-sub-head' },
          h('button', { class: 'dr-btn', type: 'button', 'data-autofocus': '', onclick: () => this.back() }, tr('pause.back')),
          h('h2', { class: 'dr-h2' }, title)),
        h('div', { class: 'dr-sub-body dr-pause-' + this.page }, body)));
      this.focusDefault();
      return;
    }
    const s = app.session;
    if(s && (s.player.classKey==='ashbinder'||s.player.classKey==='hawkreeve')){this.leash=new LeashStrip(ctx.tip);this.leash.update(s,true);}
    const lan=!!s?.networked;
    const summary = s
      ? h('div', { class: 'dr-pause-run' },
        h('b', null, dungeonName(s.run.info)),
        h('span', null, tr('pause.depthLeftDeaths', { depth: s.options.depth, value: fmtClock(Math.max(0, s.run.timeLimit - s.run.elapsed - s.run.penalty)), deaths: s.run.deaths, deathLimit: s.run.deathLimit })))
      : null;
    this.el.replaceChildren(h('div', { class: 'dr-panel dr-pause-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': lan?tr('lan.menu'):tr('pause.paused') },
      h('h2', { class: 'dr-pause-title' }, lan?tr('lan.menu'):tr('pause.paused')),
      summary, this.leash?.el??null, lan?h('p',null,tr('lan.live')):null,
      h('div', { class: 'dr-menu-col' },
        h('button', {
          class: 'dr-btn dr-btn-primary', type: 'button', 'data-autofocus': '',
          onclick: () => {
            ctx.sfx('confirm');
            app.setPaused(false);
            app.input.capture();
          },
        }, tr('pause.resume')),
        h('button', { class: 'dr-btn', type: 'button', onclick: () => this.go('settings') }, tr('pause.settings')),
        h('button',{class:'dr-btn',type:'button',onclick:()=>this.go('folio')},tr('pause.folio')),
        s?h('button', { class: 'dr-btn', type: 'button', 'data-k':'pause-ledger', onclick: () => this.go('ledger') }, tr('pause.ledger')):null,
        h('button', { class: 'dr-btn', type: 'button', onclick: () => this.go('howto') }, tr('pause.howToPlay')),
        lan?h('button',{class:'dr-btn',type:'button',onclick:()=>app.exitRun()},tr('lan.leave')):null,
        (!lan||app.lan?.leader)?h('button', {
          class: 'dr-btn dr-btn-danger', type: 'button',
          onclick: async () => {
            const ok = await ctx.modal.confirm({
              title: lan?tr('lan.abandon'):tr('pause.abandonThisRun'),
              body: lan?tr('lan.confirm'):tr('pause.youReturnToTheHub'),
              confirm: tr('pause.abandonRun'), danger: true,
            });
            if (ok){if(lan)app.lan?.abandon();else app.exitRun();}
          },
        },lan?tr('lan.abandon'):tr('pause.abandonRun')):null,
      )));
    this.focusDefault();
  }

  focusDefault(): void {
    this.el.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true });
  }
}
