/** Run intro card: dungeon, Seal depth, affixes, limits, role; "Click to enter" captures the mouse. */
import type { IGameSession } from '../../core/types';
import type { UiCtx } from '../context';
import { classDefOf, roleStyle } from '../components';
import { h } from '../dom';
import { fmtClock, hex, ROLE_GLYPH, ROLE_LABEL, rgbTriplet } from '../format';

export function buildIntro(ctx: UiCtx, session: IGameSession, onEnter: () => void): HTMLElement {
  const run = session.run;
  const info = run.info;
  const cls = classDefOf(ctx, session.options.classKey, session.options.role) ?? ctx.app.meta.getClass(session.options.role);
  const enter = h('button', {
    class: 'dr-btn dr-btn-primary dr-enter', type: 'button', 'data-autofocus': '',
    onclick: () => {
      // pointer lock must be requested inside the user gesture
      ctx.app.input.capture();
      ctx.app.audio.unlock();
      ctx.sfx('confirm');
      onEnter();
    },
  }, 'Click to enter');
  const affixes = run.affixes.length
    ? h('ul', { class: 'dr-affixes compact' }, run.affixes.map((a) => h('li', { class: 'dr-affix' },
      h('span', { class: 'dr-affix-icon', 'aria-hidden': 'true' }, a.icon ?? '\u2726'),
      h('span', null, h('b', null, a.name), h('small', null, a.description)))))
    : h('p', { class: 'dr-muted' }, 'No affixes at this depth.');
  return h('div', {
    class: 'dr-panel dr-intro-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': info.name,
    style: '--accent:' + hex(info.theme.glow) + ';--accent-rgb:' + rgbTriplet(info.theme.glow) + ';' + roleStyle(cls),
  },
  h('div', { class: 'dr-intro-kicker' }, 'Seal of depth ' + session.options.depth),
  h('h2', { class: 'dr-intro-name' }, info.name),
  h('p', { class: 'dr-intro-blurb' }, info.blurb),
  h('div', { class: 'dr-facts dr-intro-facts' },
    h('div', null, h('small', null, 'Time limit'), h('b', null, fmtClock(run.timeLimit))),
    h('div', null, h('small', null, 'Death limit'), h('b', null, String(run.deathLimit))),
    h('div', null, h('small', null, 'Class'), h('b', { class: 'dr-role-ink' }, ROLE_GLYPH[session.options.role] + ' ' + cls.name), h('small', null, ROLE_LABEL[session.options.role])),
    h('div', null, h('small', null, 'Party'), h('b', null, session.options.partyMode === 'party' ? 'With companions' : 'Solo')),
  ),
  h('h3', { class: 'dr-h3' }, 'Affixes'),
  affixes,
  h('div', { class: 'dr-intro-foot' },
    enter,
    h('p', { class: 'dr-muted' }, 'The clock starts when the party moves out. Final guardian: ' + info.bossName + '.'),
  ));
}
