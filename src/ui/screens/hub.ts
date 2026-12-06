/** Hub shell: title bar, tabs (Play / Talents / Gear / Settings / How to Play) and the shard balance. */
import type { UiCtx } from '../context';
import { h } from '../dom';
import { fmtInt } from '../format';
import { buildGear } from './gear';
import { buildHowTo } from './howto';
import { buildPlay, clampDepth } from './play';
import { buildSettings } from './settings';
import type { HubState, HubTab } from './state';
import { buildTalents } from './talents';

const TABS: { id: HubTab; label: string }[] = [
  { id: 'play', label: 'Play' },
  { id: 'talents', label: 'Talents' },
  { id: 'gear', label: 'Gear' },
  { id: 'settings', label: 'Settings' },
  { id: 'howto', label: 'How to Play' },
];

export class HubScreen {
  readonly el: HTMLElement;
  private readonly body: HTMLElement;
  private readonly tabBar: HTMLElement;
  private readonly shards: HTMLElement;
  private readonly freePts: HTMLElement;
  readonly state: HubState;

  constructor(private readonly ctx: UiCtx) {
    const p = ctx.app.profile;
    this.state = {
      tab: 'play',
      role: p.lastRole,
      dungeonId: p.lastDungeon,
      depth: Math.max(1, p.sealDepth),
      partyMode: p.lastPartyMode,
      gearFilter: 'all',
      gearSort: 'rarity',
      gearSelected: null,
      talentFocus: null,
    };
    this.tabBar = h('nav', { class: 'dr-tabs', role: 'tablist', 'aria-label': 'Hub' });
    this.shards = h('b', { class: 'dr-shard' });
    this.freePts = h('span', { class: 'dr-free-badge', hidden: true });
    this.body = h('main', { class: 'dr-hub-body', role: 'tabpanel' });
    this.el = h('div', { class: 'dr-screen dr-hub', hidden: true },
      h('div', { class: 'dr-hub-bg', 'aria-hidden': 'true' }),
      h('header', { class: 'dr-hub-top' },
        h('h1', { class: 'dr-title' }, h('span', null, 'Dungeon'), h('span', null, 'Rush')),
        this.tabBar,
        h('div', { class: 'dr-wallet', title: 'Shards upgrade gear' }, h('small', null, 'Shards'), this.shards),
      ),
      this.body,
    );
  }

  /** re-read the profile (after a run or a reset) and show a tab */
  open(tab: HubTab = 'play'): void {
    const p = this.ctx.app.profile;
    this.state.role = p.lastRole;
    this.state.partyMode = p.lastPartyMode;
    this.state.dungeonId = p.lastDungeon ?? this.state.dungeonId;
    this.state.depth = clampDepth(this.ctx, this.state.depth);
    this.state.tab = tab;
    this.render(true);
  }

  setTab(tab: HubTab): void {
    if (this.state.tab === tab) return;
    this.state.tab = tab;
    this.render(true);
  }

  /** back out of a secondary tab; false when already on Play */
  back(): boolean {
    if (this.state.tab === 'play') return false;
    this.ctx.sfx('click');
    this.setTab('play');
    return true;
  }

  render(focusDefault = false): void {
    const { ctx, state } = this;
    const prevKey = (document.activeElement as HTMLElement | null)?.dataset?.k;
    ctx.tip.hide();

    this.tabBar.replaceChildren(...TABS.map((t) => {
      const on = t.id === state.tab;
      const btn = h('button', {
        class: 'dr-tab' + (on ? ' is-on' : ''), type: 'button', role: 'tab', 'aria-selected': String(on), 'data-k': 'tab-' + t.id,
        onclick: () => {
          if (state.tab !== t.id) ctx.sfx('click');
          this.setTab(t.id);
        },
      }, t.label);
      if (t.id === 'talents') btn.appendChild(this.freePts);
      return btn;
    }));
    const p = ctx.app.profile;
    this.shards.textContent = '\u25C6 ' + fmtInt(p.shards);
    const free = ctx.app.meta.talentPoints(p, state.role).free;
    this.freePts.hidden = free <= 0;
    this.freePts.textContent = String(free);
    this.freePts.title = free + ' unspent talent point' + (free === 1 ? '' : 's');

    const refresh = (): void => this.render(false);
    let content: HTMLElement;
    switch (state.tab) {
      case 'play': content = buildPlay(ctx, state, refresh); break;
      case 'talents': content = buildTalents(ctx, state, refresh); break;
      case 'gear': content = buildGear(ctx, state, refresh); break;
      case 'settings': content = buildSettings(ctx, { allowReset: true, onReset: () => this.open('settings') }); break;
      case 'howto': content = buildHowTo(ctx); break;
    }
    const scroll = this.body.scrollTop;
    this.body.replaceChildren(content);
    this.body.dataset.tab = state.tab;
    if (!focusDefault) this.body.scrollTop = scroll;

    const again = prevKey && !focusDefault ? this.el.querySelector<HTMLElement>('[data-k="' + CSS.escape(prevKey) + '"]') : null;
    if (again && !(again as HTMLButtonElement).disabled) again.focus({ preventScroll: true });
    else if (focusDefault) this.focusDefault();
  }

  focusDefault(): void {
    const target = this.el.querySelector<HTMLElement>('[data-autofocus]:not([disabled])') ?? this.el.querySelector<HTMLElement>('.dr-tab.is-on');
    target?.focus({ preventScroll: true });
  }
}
