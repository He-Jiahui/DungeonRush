import { companionSpec, resolveCompanion } from '../../core/party';
import { specsFor } from '../../core/specs';
import { companionSeats, seatNumber, seatRole, type PartySeat, type Role } from '../../core/types';
import { companionOrdinals } from '../../data';
import { t } from '../../i18n';
import { localGearPlan, planScore } from '../../meta/gearPlan';
import { illustration } from '../astraArt';
import { registeredClasses, roleStyle } from '../components';
import { specArt } from '../composedArt';
import { className, companionName, itemName, vigilText } from '../content';
import type { UiCtx } from '../context';
import { h } from '../dom';
import { roleLabel } from '../format';
import { frameIcon } from '../frameIcon';
import { roleArt } from '../iconArt';
import { choiceStrip } from '../choiceStrip';
import { specName } from './skillPicker';
import type { HubState } from './state';

declare const DUNGEONRUSH_PAGES: boolean;

export function sortieParty(ctx: UiCtx, state: HubState, role: Role, refresh: () => void): HTMLElement {
  const { app } = ctx, p = app.profile;
  const party = state.partyMode === 'party';
  const modes = choiceStrip(ctx, { kind: 'segments', key: 'party-mode', label: t('play.partyMode'), value: state.partyMode,
    options: (['party', 'solo'] as const).map(mode => ({ value: mode, label: t(`play.${mode}`),
      face: h('span', { class: 'dr-mode-face' }, frameIcon(mode), t(`play.${mode}`)) })),
    onPick: mode => { state.partyMode = p.lastPartyMode = mode; app.commitProfile(); refresh(); },
  }).el;
  for (const btn of modes.querySelectorAll<HTMLButtonElement>('button')) btn.dataset.k = 'mode-' + btn.dataset.value;

  const panel = h('section', { class: 'dr-party-bench dr-game-frame', 'data-scroll': 'party' },
    h('h2', { class: 'dr-frame-title' }, frameIcon('party'), t('play.party')), modes,
    h('p', { class: 'dr-mode-line' }, t(party ? 'play.fiveSeatParty' : 'play.justYouEnemiesAreAlso')));
  if (party) {
    const ordinals = companionOrdinals(role, p.companions);
    const plan = localGearPlan(p, state.classKey, p.companions);
    const roster = h('div', { class: 'dr-companions', 'data-k': 'companions', 'aria-label': t('play.companions') });
    function seatFrame(seat: PartySeat): HTMLElement {
      const duty = seatRole(seat), n = seatNumber(seat);
      const label = n ? t('party.numbered', { name: t('party.dpsSeat'), n }) : roleLabel(duty);
      const cls = app.meta.getClass(resolveCompanion(seat, p.companions[seat]));
      const index = companionSpec(seat, cls.key, p.companionSpecs?.[seat]);
      const active = specsFor(cls).find(s => s.index === index)!;
      const name = companionName(cls.key, ordinals[seat]);
      const open = state.companionSeat === seat, id = 'dr-seat-options-' + seat;
      const toggle = h('button', { type: 'button', class: 'dr-seat-toggle', 'data-k': 'seat-' + seat,
        'aria-expanded': String(open), 'aria-controls': id,
        'aria-label': `${label} · ${name} · ${className(cls)} · ${specName(cls, active)}`,
        onclick: () => { state.companionSeat = open ? undefined : seat; ctx.sfx('click'); refresh(); },
      }, h('span', { class: 'dr-seat-face' }, illustration(`face.${cls.key}.${index}`), roleArt(duty)),
      h('span', { class: 'dr-seat-identity' }, h('small', { class: 'dr-comp-seat' }, label),
        h('b', { class: 'dr-comp-name' }, name), h('span', null, specName(cls, active))), h('i', { class: 'dr-disclosure-mark', 'aria-hidden': 'true' }));
      const options = h('div', { id, hidden: !open, class: 'dr-seat-options' });
      if (open) {
        const strip = choiceStrip(ctx, { kind: 'segments', key: 'comp-' + seat, label: t('play.companionSeat', { seat: label }), value: `${cls.key}:${index}`,
          options: registeredClasses().flatMap(c => specsFor(c).filter(s => s.role === duty && s.ai === 'ready').map(s => {
            const text = `${className(c)} · ${specName(c, s)}`;
            return { value: `${c.key}:${s.index}`, label: text, face: h('span', { class: 'dr-bench-option' }, specArt(s), specName(c, s)),
              tip: () => h('div', { class: 'dr-tip-head' }, specArt(s), h('b', { class: 'dr-tip-title' }, text)) };
          })),
          onPick: value => {
            const [key, pick] = value.split(':');
            const c = registeredClasses().find(c => c.key === key)!;
            p.companions[seat] = c.key;
            (p.companionSpecs ??= {})[seat] = specsFor(c).find(s => s.index === Number(pick))!.index;
            app.commitProfile(); refresh();
          },
        });
        const gear = plan[seat]!;
        options.append(strip.el, h('details', { class: 'dr-seat-gear' }, h('summary', null, frameIcon('gear'), t('sortie.score', { n: planScore(gear) })),
          Object.values(gear).map(({item,source}) => h('p', null, t('sortie.piece', { name: itemName(item), n: item.ilvl, source: t(`sortie.${source}`) })))));
      }
      return h('div', { class: 'dr-comp-row', style: roleStyle(cls) }, toggle, options);
    }
    roster.append(...companionSeats(role).map(seatFrame));
    panel.append(roster, h('details', { class: 'dr-field-note' }, h('summary', null, t('gear.equipped')), h('p', null, t('sortie.loanNote')),
      Object.values(plan).every(gear => Object.values(gear).every(piece => piece.source === 'standard')) && h('p', null, t('sortie.loanEmpty'))));
  } else panel.append(h('div', { class: 'dr-oath', 'data-k': 'oath' }, h('b', null, t('play.loneVigil')), h('p', null, vigilText(role))));
  panel.append(h('button', { type: 'button', class: 'dr-btn dr-lan-entry', 'data-k': 'lan', onclick: () => app.openLan?.() }, frameIcon('link'), t('lan.entry')));
  if (typeof DUNGEONRUSH_PAGES !== 'undefined' && DUNGEONRUSH_PAGES) panel.append(h('small', { class: 'dr-muted' }, t('play.pagesLanNote')));
  return panel;
}
