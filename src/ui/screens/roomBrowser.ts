import { t } from '../../i18n';
import type { PublicRoom, Visibility } from '../../net/rooms';
import { listDungeons } from '../../run';
import { dungeonName } from '../content';
import { h } from '../dom';
import { frameIcon } from '../frameIcon';

export function roomBrowser(
  name: string, code: string, notice: HTMLElement, back: HTMLButtonElement,
  join: (name: string, code: string) => void, signal: AbortSignal,
) {
  const who = h('input', { maxLength: 20, value: name || t('lan.defaultName'), 'aria-label': t('lan.name') });
  const key = h('input', { maxLength: 6, value: code, placeholder: t('lan.roomCode'), 'aria-label': t('lan.roomCode'),
    autocomplete: 'off', spellcheck: false, autocapitalize: 'characters' });
  const controls = h('fieldset', { class: 'dr-rooms-body' });
  const list = h('div', { class: 'dr-rooms-list' });
  const pager = h('div', { class: 'dr-rooms-pager' });
  const dungeons = new Map(listDungeons().map(d => [d.id, dungeonName(d)]));
  let rooms: PublicRoom[] = [], page = 0, refreshing = false;

  async function enter(input: string, create?: Visibility) {
    if (controls.disabled || signal.aborted) return;
    const player = who.value.trim();
    if (!player) { notice.textContent = t('lan.error.name'); who.focus(); return; }
    let roomCode = input.trim().toUpperCase();
    if (!create && !/^[A-Z0-9]{6}$/.test(roomCode)) {
      notice.textContent = t('lan.error.code');
      key.focus();
      return;
    }
    controls.disabled = true;
    notice.textContent = t('lan.error.connecting');
    try {
      if (create) {
        const res = await fetch('/api/rooms/' + create, { method: 'POST', signal });
        if (!res.ok) {
          notice.textContent = t(res.status === 503 ? 'lan.error.roomsFull' : 'lan.error.roomsUnavailable');
          controls.disabled = false;
          return;
        }
        roomCode = (await res.json()).code;
      }
      if (!signal.aborted) join(player, roomCode);
    } catch {
      controls.disabled = false;
      notice.textContent = t('lan.error.roomsUnavailable');
    }
  }
  key.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) void enter(key.value); };
  function render() {
    const size = 3, pages = Math.ceil(rooms.length / size);
    page = Math.max(0, Math.min(page, pages - 1));
    list.replaceChildren();
    if (!rooms.length) list.append(h('p', { class: 'dr-rooms-empty' }, t('lan.noRooms')));
    for (const room of rooms.slice(page * size, (page + 1) * size)) {
      list.append(h('button', { type: 'button', class: 'dr-btn dr-room-row', disabled: room.full,
        onclick: () => enter(room.code), 'data-room': room.code },
        h('span', null, h('strong', null, room.leader), ' · ', room.code,
          h('small', null, dungeons.get(room.dungeonId), ' · ', t('lan.depth'), ' ', room.depth)),
        h('span', null, t('lan.roomPlayers', { n: room.players }),
          h('small', null, t(`lan.roomPhase.${room.phase}`))),
        h('b', null, t(room.full ? 'lan.roomFull' : 'lan.roomJoin'))));
    }
    pager.replaceChildren();
    if (pages > 1) pager.append(
      h('button', { class: 'dr-btn dr-btn-small', 'aria-label': t('lan.previousRooms'), disabled: !page,
        onclick: () => { page--; render(); } }, '‹'),
      h('span', null, `${page + 1} / ${pages}`),
      h('button', { class: 'dr-btn dr-btn-small', 'aria-label': t('lan.nextRooms'), disabled: page + 1 === pages,
        onclick: () => { page++; render(); } }, '›'),
    );
  }
  async function refresh() {
    if (refreshing || controls.disabled || signal.aborted) return;
    refreshing = true;
    try {
      const res = await fetch('/api/rooms', { signal, cache: 'no-store' });
      if (!res.ok) throw Error();
      const next: PublicRoom[] = await res.json();
      if (list.dataset.failed || !list.childElementCount || JSON.stringify(next) !== JSON.stringify(rooms)) {
        delete list.dataset.failed;
        rooms = next;
        render();
      }
    } catch {
      list.dataset.failed = '1';
      list.replaceChildren(h('p', { class: 'dr-rooms-empty' }, t('lan.error.roomsUnavailable')));
      pager.replaceChildren();
    } finally {
      refreshing = false;
    }
  }
  const timer = window.setInterval(refresh, 3000);
  signal.addEventListener('abort', () => clearInterval(timer), { once: true });
  void refresh();
  controls.append(
    h('div', { class: 'dr-rooms-actions' },
      h('label', null, t('lan.name'), who),
      h('button', { class: 'dr-btn dr-btn-primary', onclick: () => enter('', 'public') },
        frameIcon('party'), t('lan.createPublic')),
      h('button', { class: 'dr-btn', onclick: () => enter('', 'private') },
        frameIcon('seal'), t('lan.createPrivate')),
      h('small', { class: 'dr-muted' }, t('lan.privateNote')),
      h('div', { class: 'dr-rooms-code' }, key,
        h('button', { class: 'dr-btn', onclick: () => enter(key.value) }, t('lan.roomJoin')))),
    h('section', null,
      h('div', { class: 'dr-rooms-head' }, h('strong', null, t('lan.publicRooms')),
        h('button', { class: 'dr-btn dr-btn-small', onclick: refresh }, t('lan.refresh'))),
      list, pager),
  );
  return h('div', { class: 'dr-rooms', role: 'dialog', 'aria-label': t('lan.rooms'), 'aria-modal': 'true' },
    h('div', { class: 'dr-rooms-head' }, h('h2', null, frameIcon('link'), ' ', t('lan.rooms')), back),
    controls, notice);
}
