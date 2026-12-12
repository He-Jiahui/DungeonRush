import { plate } from '../astraArt';
import { frameIcon } from '../frameIcon';
import {buildFolio} from './folio';
import {currencyGlyph} from '../glyphs';
import { choiceFocus } from '../choiceStrip';
import { iconArt } from '../iconArt';
import { buildRecords } from './records';
import type { LabelKey } from '../../i18n/types';
import { t as tr } from '../../i18n';
/** Hub shell: title bar, tabs (Play / Talents / Gear / Settings / How to Play) and the shard balance. */
import type { ClassKey, PartyMode, Profile, RunOptions } from '../../core/types';
import { CLASS_ROLE, PARTY_SEATS, seatRole, isClassKey } from '../../core/types';
import { hasClass } from '../../core/registry';
import {chooseKit} from '../../meta/specPick';
import {specsFor} from '../../core/specs';
import type { UiCtx } from '../context';
import { h } from '../dom';
import { fmtInt } from '../format';
import { buildGear } from './gear';
import { buildHowTo } from './howto';
import { buildPlay, clampDepth } from './play';
import { buildSettings } from './settings';
import { newItemCount, type HubState, type HubTab } from './state';
import { buildTalents } from './talents';

/** what the automation hook (sendAction 'hubSelect') may set on the hub */
export interface HubSelection {
  spec?:RunOptions['spec'];loadout?:string[];companionSpecs?:RunOptions['companionSpecs'];
  classKey?: ClassKey;
  dungeonId?: string;
  partyMode?: PartyMode;
  companions?: RunOptions['companions'];
  tab?: HubTab;
}

const HUB_TABS: readonly HubTab[] = ['play', 'skills', 'talents', 'gear', 'records', 'folio', 'settings', 'howto'];

/** the profile's last class when it is still installed, else its seat's founding class */
function startClass(p: Profile): ClassKey {
  return isClassKey(p.lastClass) && hasClass(p.lastClass) ? p.lastClass : p.lastRole;
}

const TABS: { id: HubTab; label: LabelKey }[] = [
  { id: 'play', label: 'hub.play' },
  { id: 'skills', label: 'hub.skills' },
  { id: 'talents', label: 'hub.talents' },
  { id: 'gear', label: 'hub.gear' },
  { id: 'records', label: 'hub.records' },
  { id:'folio', label:'hub.folio' },
  { id: 'settings', label: 'hub.settings' },
  { id: 'howto', label: 'hub.howToPlay' },
];

export class HubScreen {
  readonly el: HTMLElement;
  private readonly body: HTMLElement;
  private readonly tabBar: HTMLElement;
  private readonly shards: HTMLElement;
  private readonly freePts: HTMLElement;
  private readonly newGear: HTMLElement;
  readonly state: HubState;
  /** Seal depth when the hub last opened: a deeper Seal moves the depth picker up to the new frontier */
  private seenSeal = 0;

  constructor(private readonly ctx: UiCtx) {
    const p = ctx.app.profile;
    this.state = {
      tab: 'play',
      classKey: startClass(p),
      dungeonId: p.lastDungeon,
      depth: Math.min(p.sealDepth, 1+Object.values(p.bestDepth).reduce((max,n)=>Math.max(max,n),0)),
      partyMode: p.lastPartyMode,
      gearFilter: 'all',
      gearSort: 'rarity',
      gearSelected: null,
      talentFocus: null,
      newItems: new Set<string>(),
    };
    this.tabBar = h('nav', { class: 'dr-tabs dr-hub-tabs', role: 'tablist', 'aria-label': tr('hub.hub') });
    this.shards = h('b', { class: 'dr-shard' });
    this.freePts = h('span', { class: 'dr-free-badge', hidden: true });
    this.newGear = h('span', { class: 'dr-free-badge is-new', hidden: true });
    this.body = h('main', { class: 'dr-hub-body', role: 'tabpanel' });
    this.el = h('div', { class: 'dr-screen dr-hub', hidden: true },
      h('div', { class: 'dr-hub-bg', ...plate('plate.menu'), 'aria-hidden': 'true' }),
      h('header', { class: 'dr-hub-top', ...plate('plate.title') },
        h('h1', { class: 'dr-title' }, h('span', null, 'Dungeon'), h('span', null, 'Rush')),
        this.tabBar,
        h('div', { class: 'dr-wallet', title: tr('hub.shardsUpgradeGear') }, h('small', null, tr('hub.shards')), this.shards),
      ),
      this.body,
    );
  }

  /** re-read the profile (after a run or a reset) and show a tab */
  open(tab: HubTab = 'play', cls?: ClassKey): void {
    const p = this.ctx.app.profile;
    this.state.classKey = cls && hasClass(cls) ? cls : startClass(p);
    this.state.partyMode = p.lastPartyMode;
    this.state.dungeonId = p.lastDungeon ?? this.state.dungeonId;
    if (p.sealDepth > this.seenSeal && this.seenSeal > 0) this.state.depth = p.sealDepth;
    this.seenSeal = p.sealDepth;
    this.state.depth = clampDepth(this.ctx, this.state.depth);
    this.state.tab = tab;
    this.render(true);
  }

  /** remember freshly looted items so the hub can point at them */
  markNew(uids: readonly string[]): void {
    for (const uid of uids) this.state.newItems.add(uid);
  }

  setTab(tab: HubTab): void {
    if (this.state.tab === tab) return;
    if (this.state.tab === 'gear') this.state.newItems.clear();
    this.state.tab = tab;
    this.render(true);
  }

  /**
   * set hub selections from outside (the automation hook / screenshot script) and re-render. Invalid picks are ignored:
   * a class must be registered, a companion must be a registered class of its own seat.
   */
  select(sel: HubSelection): boolean {
    const { state } = this;
    const p = this.ctx.app.profile;
    const key = sel.classKey ?? state.classKey;
    if (!isClassKey(key) || !hasClass(key)) return false;
    const cls = this.ctx.app.meta.getClass(key);
    if (!chooseKit(p,cls,sel.spec??p.roles[key].spec??0,sel.loadout).ok) return false;
    state.classKey = key;
    if (sel.dungeonId && this.ctx.app.listDungeons().some((d) => d.id === sel.dungeonId)) state.dungeonId = p.lastDungeon = sel.dungeonId;
    if (sel.partyMode === 'party' || sel.partyMode === 'solo') state.partyMode = p.lastPartyMode = sel.partyMode;
    if (state.partyMode === 'party') {
      for (const seat of PARTY_SEATS) {
        const pick = sel.companions?.[seat]??p.companions[seat];
        if(!isClassKey(pick)||!hasClass(pick))continue;
        const available=specsFor(this.ctx.app.meta.getClass(pick)).filter(s=>s.role===seatRole(seat)&&s.ai==='ready');
        const chosen=available.find(s=>s.index===(sel.companionSpecs?.[seat]??p.companionSpecs?.[seat]))??available[0];
        if(chosen){p.companions[seat]=pick;(p.companionSpecs??={})[seat]=chosen.index;}
      }
    }
    this.ctx.app.commitProfile();
    if (sel.tab && HUB_TABS.includes(sel.tab) && sel.tab !== state.tab) this.setTab(sel.tab);
    else this.render(false);
    return true;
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
    const restore = !focusDefault && choiceFocus(this.el);
    const prevKey = (document.activeElement as HTMLElement | null)?.dataset?.k;
    ctx.tip.hide();

    this.tabBar.replaceChildren(...TABS.map((t) => {
      const label = tr(t.label);
      const on = t.id === state.tab;
      const btn = h('button', {
        class: 'dr-tab' + (on ? ' is-on' : ''), type: 'button', role: 'tab', 'aria-selected': String(on), 'data-k': 'tab-' + t.id, title: label,
        onclick: () => {
          if (state.tab !== t.id) ctx.sfx('click');
          this.setTab(t.id);
        },
      }, frameIcon(t.id), h('span', { class: 'dr-tab-label' }, label));
      ctx.tip.bind(btn, () => label);
      if (t.id === 'talents') btn.appendChild(this.freePts);
      if (t.id === 'gear') btn.appendChild(this.newGear);
      return btn;
    }));
    const p = ctx.app.profile;
    this.shards.replaceChildren(iconArt('res.shards', () => currencyGlyph('shards', tr('gear.shards'))), ' ' + fmtInt(p.shards));
    const free = ctx.app.meta.talentPoints(p, state.classKey).free;
    this.freePts.hidden = free <= 0;
    this.freePts.textContent = String(free);
    this.freePts.title = tr('hub.badge.freePoints', { n: free });
    const fresh = newItemCount(ctx, state);
    this.newGear.hidden = fresh <= 0;
    this.newGear.textContent = String(fresh);
    this.newGear.title = tr('hub.newItemInYourBag', { n: fresh });

    const refresh = (): void => this.render(false);
    let content: HTMLElement;
    switch (state.tab) {
      case 'records': content = buildRecords(ctx); break;
      case 'skills':
      case 'play': content = buildPlay(ctx, state, refresh, (tab) => {
        ctx.sfx('click');
        this.setTab(tab);
      }); break;
      case 'talents': content = buildTalents(ctx, state, refresh); break;
      case 'gear': content = buildGear(ctx, state, refresh); break;
      case 'folio': content=buildFolio(ctx);break;
      case 'settings': content = buildSettings(ctx, { allowReset: true, openFolio:()=>this.setTab('folio'), onReset: () => { this.state.depth = 1; this.open('settings'); } }); break;
      case 'howto': content = buildHowTo(ctx); break;
    }
    const scroll = this.body.scrollTop;
    const panelScroll = [...this.body.querySelectorAll<HTMLElement>('.dr-sortie [data-scroll], .dr-gear [data-scroll]')]
      .map(el => [el.dataset.scroll!, el.scrollTop] as const);
    this.body.replaceChildren(content);
    this.body.dataset.tab = state.tab;
    if (!focusDefault) {
      this.body.scrollTop = scroll;
      for (const [key, offset] of panelScroll) {
        const panel = content.querySelector<HTMLElement>(`[data-scroll="${CSS.escape(key)}"]`);
        if (panel) panel.scrollTop = offset;
      }
    }

    const again = prevKey && !focusDefault ? this.el.querySelector<HTMLElement>('[data-k="' + CSS.escape(prevKey) + '"]') : null;
    if (restore) restore();
    else if (again && !(again as HTMLButtonElement).disabled) again.focus({ preventScroll: true });
    else if (focusDefault) this.focusDefault();
  }

  relocalize(): void {
    this.tabBar.setAttribute('aria-label',tr('hub.hub'));
    const wallet = this.el.querySelector<HTMLElement>('.dr-wallet')!;
    wallet.title = tr('hub.shardsUpgradeGear');
    wallet.querySelector('small')!.textContent = tr('hub.shards');
    this.render();
  }

  focusDefault(): void {
    const target = this.el.querySelector<HTMLElement>('[data-autofocus]:not([disabled])') ?? this.el.querySelector<HTMLElement>('.dr-tab.is-on');
    target?.focus({ preventScroll: true });
  }
}
