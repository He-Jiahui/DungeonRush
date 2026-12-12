import {specGlyph} from '../glyphs';
import { choiceFocus, choiceStrip } from '../choiceStrip';
import { h } from '../dom';
import { t } from '../../i18n';
import { en } from '../../i18n/locales/en';
import type { LabelKey } from '../../i18n/types';
import {
  PARTY_SEATS,
  seatRole,
  type ClassPick,
  type ClassKey,
  type PartySeat,
  type Profile,
} from '../../core/types';
import { getClass } from '../../core/registry';
import type { ClientMessage, LobbyState, ServerMessage } from '../../net/protocol';
import { invite } from '../../net/clientRules';
import {picksForRole,specOf} from '../../core/specs';
import {specName} from './specEditor';
import { seatBuild } from '../../meta/summary';
import { itemName, className, companionName, dungeonName, affixName } from '../content';
import { listDungeons, affixesFor } from '../../run';
import { jobKey } from '../../run/keystones';
import { roleLabel } from '../format';
import { roomBrowser } from './roomBrowser';
const button = (label: string, fn: () => void, disabled = false) =>
  h('button', { type: 'button', class: 'dr-btn', onclick: fn, disabled }, label);
const error = (code: string) =>
  Object.hasOwn(en, 'lan.error.' + code) ? t(('lan.error.' + code) as LabelKey) : code ? t('lan.error.invalid') : '';
export const seatLabel = (seat: PartySeat) =>
  seatRole(seat) === 'dps'
    ? t('party.numbered', { name: t('party.dpsSeat'), n: seat === 'dps' ? 1 : seat === 'dps2' ? 2 : 3 })
    : roleLabel(seatRole(seat));
function preferredSeatPick(profile: Profile, seat: PartySeat): ClassPick {
  const role = seatRole(seat);
  const picks = picksForRole(role);
  const last = picks.filter(p => p.classKey === profile.lastClass);
  const active = (p: ClassPick) => profile.roles[p.classKey].spec === p.spec;
  const saved = (p: ClassPick) => !!profile.roles[p.classKey].specs?.[p.spec];
  return last.find(active) ?? last.find(saved) ?? last[0]
    ?? picks.find(p => active(p) && saved(p)) ?? picks.find(saved) ?? {classKey:role, spec:0};
}
interface Actions {
  sfx: (name: 'click') => void;
  profile: () => Profile;
  send: (m: ClientMessage) => void;
  join: (name: string, code: string) => void;
  back: () => void;
  edit: () => void;
}
export class LanPanel {
  readonly el = h('div', { class: 'dr-screen dr-pause dr-lan', hidden: true });
  id = 0;
  multiRoom = false;
  roomCode = '';
  private browser?: AbortController;
  private state: LobbyState | null = null;
  private notice = '';
  private liveText = '';
  constructor(private a: Actions) {}
  private show(...children: (HTMLElement | null)[]) {
    this.browser?.abort();
    const restore = choiceFocus(this.el);
    const scroll = this.el.firstElementChild?.scrollTop ?? 0;
    this.el.hidden = false;
    const body = h(
      'div',
      {
        class: 'dr-panel dr-pause-sub',
        style: 'display:block;overflow:auto;max-height:92vh;width:min(46rem,94vw);padding:1rem',
      },
      ...children,
    );
    this.el.replaceChildren(body);
    for (const input of body.querySelectorAll<HTMLElement>('input')) {
      input.style.backgroundColor = '#1b2430';
      input.style.color = '#f1efdf';
      input.style.colorScheme = 'dark';
    }
    body.scrollTop = scroll;
    restore?.();
  }
  hide() {
    this.browser?.abort();
    this.el.hidden = true;
  }
  form(mode: 'pages' | 'local' | 'hosted' | 'version' | 'checking', code: string, name: string, reason = '') {
    this.state = null;
    this.notice = '';
    const head = h('h2', null, t('lan.entry')),
      back = button(t('lan.back'), this.a.back);
    const msg = h('p', { 'aria-live': 'polite' }, error(reason));
    if (mode === 'pages' || mode === 'local') {
      const address = h('input', { 'aria-label': t('lan.address'), placeholder: '192.168.1.20:47615' });
      this.show(
        head,
        h('p', null, t('lan.requires')),
        mode === 'pages' ? h('p', null, t('lan.pagesOnly')) : h('label', null, t('lan.address'), ' ', address),
        mode === 'local'
          ? button(t('lan.openAddress'), () => {
              const url = invite(address.value, '');
              if (url) location.assign(url);
              else msg.textContent = error('address');
            })
          : null,
        msg,
        back,
      );
      return;
    }
    if (mode !== 'hosted') {
      this.show(
        head,
        h('p', null, error(mode === 'version' ? 'version' : reason || 'connecting')),
        button(t('lan.reload'), () => location.reload()),
        back,
      );
      return;
    }
    if (this.multiRoom) {
      const browser = new AbortController();
      this.show(roomBrowser(name, code, msg, back, this.a.join, browser.signal));
      this.browser = browser;
      this.el.firstElementChild!.scrollTop = 0;
      return;
    }
    const who = h('input', { maxLength: 20, value: name || t('lan.defaultName'), 'aria-label': t('lan.name') }),
      key = h('input', { maxLength: 6, value: code, 'aria-label': t('lan.code') });
    this.show(
      head,
      h('p', null, t('lan.hostedPrompt')),
      h('label', null, t('lan.name'), ' ', who),
      h('label', null, t('lan.code'), ' ', key),
      button(t('lan.join'), () => {
        if (who.value.trim()) this.a.join(who.value.trim(), key.value.trim().toUpperCase());
      }),
      msg,
      back,
    );
  }
  resetNotice() {
    this.notice = '';
  }
  message(code: string) {
    this.notice = error(code);
    if (this.state) this.lobby(this.state);
    else this.el.querySelector('[aria-live]')?.replaceChildren(this.notice);
  }
  status(m: Extract<ServerMessage, { type: 'status' }>) {
    this.liveText = t('lan.status', { seconds: Math.floor(m.elapsed), deaths: m.deaths, limit: m.deathLimit });
    this.el.querySelector('[data-status]')?.replaceChildren(this.liveText);
  }
  lobby(state: LobbyState) {
    this.state = state;
    const me = state.people.find((p) => p.id === this.id);
    if (!me) return;
    const leader = state.leader === me.id,
      live = state.phase === 'running',
      setup = state.phase === 'lobby' || state.phase === 'starting',
      send = this.a.send,
      profile = this.a.profile();
    const sit = (seat: PartySeat, pick: ClassPick, type: 'sit' | 'swap' = 'sit') => {
      send({type, seat, classKey:pick.classKey, ...seatBuild(profile, pick.classKey, pick.spec)});
    };
    const rows = PARTY_SEATS.map((seat) => {
      const label=seatLabel(seat), f=state.fielded[seat],holder=state.people.find(p=>p.seat===seat),own=holder?.id===me.id;
      const picks=picksForRole(seatRole(seat)).filter(p=>own||specOf(p).ai==='ready');
      const picker = choiceStrip(this.a, { key: 'lan-pick-'+seat,
        label: own ? t('lan.yourClass') : t('lan.aiPick',{seat:label}),
        value: f.spec === 0 ? f.classKey : `${f.classKey}:${f.spec}`,
        options: picks.map(p => ({ value: p.spec === 0 ? p.classKey : `${p.classKey}:${p.spec}`,
          label: className(getClass(p.classKey))+' · '+specName(getClass(p.classKey),specOf(p)) })),
        onPick: value => {
          const [key,i] = value.split(':');
          const pick = { classKey: key as ClassKey, spec: Number(i ?? 0) as ClassPick['spec'] };
          if (own) sit(seat, pick); else send({type:'aiClass', seat, ...pick});
        },
      }).el;
      picker.dataset.pick = seat;
      return h(
        'div',
        { 'data-lan-seat': seat, style: 'padding:.35rem 0;border-bottom:1px solid #4b515d' },
        h('strong',null,specGlyph(specOf(f).id,specOf(f).kit.heavy,seatRole(seat),specName(getClass(f.classKey),specOf(f))),' ',label),
        ' · ',
        holder
          ? holder.name + ' · ' + className(getClass(f.classKey))
          : companionName(
              f.classKey,
              state.fielded[seat].name.match(/ (\d+)$/)?.[1] ? Number(f.name.split(' ').pop()) : undefined,
            ) +
              ' · ' +
              t('lan.aiTag') +
              ' · ' +
              className(getClass(f.classKey)),
        state.aiGear?.[seat] && h('details',{'data-k':'aiGear'},h('summary',null,t('sortie.score',{n:state.aiGear[seat]!.score})),
          state.aiGear[seat]!.pieces.map(piece=>h('div',null,t('sortie.piece',{name:itemName(piece),n:piece.ilvl,source:piece.owner ?? t('sortie.standard')})))),
        holder?.id === state.leader ? ' · ' + t('lan.leaderTag') : '',
        holder?.ready ? ' · ' + t('lan.readyTag') : '',
        f.reserved ? ' · ' + t('lan.coverTag') : '',
        ' ',
        setup && (own || (leader && !holder)) ? picker : null,
        !holder && (setup || (live && !me.seat))
          ? button(live ? t('lan.takeOver', { seat: label }) : t('lan.claim', { seat: label }), () =>
              sit(seat, live ? f : preferredSeatPick(profile, seat)),
            )
          : null,
        setup && holder?.online && !own && me.seat
          ? button(t('lan.requestSwap'), () => sit(seat, preferredSeatPick(profile, seat), 'swap'))
          : null,
        leader && holder?.online && !own
          ? button(t('lan.makeLeader'), () => send({ type: 'leader', id: holder.id }))
          : null,
        setup && leader && holder?.canMove && !own
          ? button(t('lan.moveWaiting'), () => send({ type: 'moveWaiting', id: holder.id }))
          : null,
      );
    });
    let dungeonId = state.dungeonId;
    const updateSettings = () => send({ type: 'settings', dungeonId, depth: Number(depth.value) });
    const pick = choiceStrip(this.a, { key: 'lan-dungeon', label: t('lan.dungeon'), value: state.dungeonId,
      disabled: !leader || !setup, options: listDungeons().map(d => ({value:d.id, label:dungeonName(d)})),
      onPick: value => { dungeonId = value; updateSettings(); },
    }).el,
      depth = h('input', {
        type: 'number',
        min: 1,
        max: state.cap,
        value: state.depth,
        'aria-label': t('lan.sealDepth'),
        disabled: !leader || !setup,
      });
    depth.onchange = updateSettings;
    const other = state.people.find((p) => p.id === state.swap?.from);
    const target = other?.seat;
    this.show(
      h('h2', { class: 'dr-rooms-head' }, t('lan.lobby'),
        this.multiRoom && h('span', { class: 'dr-room-tag' }, t('lan.roomCode'), ' ',
          h('b', { 'data-room-code': this.roomCode }, this.roomCode))),
      h('p',null,t('sortie.loanNoteLan')),
      h('p', null, t(('lan.phase.' + state.phase) as LabelKey)),
      h(
        'p',
        null,
        t('lan.players', { n: state.counts.seated }),
        ' · ',
        t('lan.waiting', { n: state.counts.waiting }),
        ' ',
        state.people
          .filter((p) => p.waiting)
          .map((p) => p.name)
          .join(', '),
      ),
      h('strong',null,t('lan.aiPicksTitle')), ...rows,
      h('p', null, live ? t('lan.inherit') : leader ? t('lan.aiPicksLeader') : t('lan.aiPicksOther')),
      live ? h('p', { 'data-status': '1' }, this.liveText) : null,
      h(
        'div',
        null,
        t('lan.dungeon'), pick,
        ' ',
        t('lan.depth'),
        ' ',
        depth,
        ' / ' + state.cap,
        ' · ',
        affixesFor(state.dungeonId, state.depth).map(affixName).join(', ') || t('lan.noAffixes'),
      ),
      h('small', null, t('lan.capNote')),
      h('p',{class:'dr-muted'},t('route.first',{job:t(jobKey(state.dungeonId))})),
      setup && state.swap?.to === me.id && target && other
        ? h(
            'div',
            null,
            t('lan.swapRequest', { name: other.name, seat: seatLabel(target) }),
            button(t('lan.accept'), () => {
              const {classKey, spec} = preferredSeatPick(profile, target);
              send({type:'answer', accept:true, classKey, ...seatBuild(profile, classKey, spec)});
            }),
            button(t('lan.decline'), () => send({ type: 'answer', accept: false })),
          )
        : null,
      setup
        ? h(
            'div',
            null,
            button(
              me.ready ? t('lan.unready') : t('lan.ready'),
              () => send({ type: 'ready', ready: !me.ready }),
              !me.seat,
            ),
            me.seat ? button(t('lan.stand'), () => send({ type: 'stand' })) : null,
            leader
              ? button(
                  t('lan.start'),
                  () => {
                    if (
                      !state.counts.waiting ||
                      state.counts.seated + state.counts.reserved === 5 ||
                      confirm(t('lan.startWithWaiting', { n: state.counts.waiting }))
                    )
                      send({ type: 'start' });
                  },
                  !me.ready || state.people.some((p) => p.seat && (!p.ready || !p.online)),
                )
              : null,
            button(t('lan.editProfile'), this.a.edit),
          )
        : null,
      h('p', { 'aria-live': 'polite' }, this.notice),
      button(t('lan.disconnect'), this.a.back),
    );
  }
}
