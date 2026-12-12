import { illustration } from '../astraArt';
import {roleGlyph} from '../components';
import { iconArt } from '../iconArt';
import { affixDesc, affixName, className, dungeonBlurb, dungeonName, finalBossName } from '../content';
import { t as tr } from '../../i18n';
/** Run intro card: dungeon, Seal depth, affixes, limits, role; "Click to enter" captures the mouse. */
import type { ISessionView } from '../../core/types';
import type { UiCtx } from '../context';
import { classDefOf, roleStyle } from '../components';
import { h } from '../dom';
import { fmtClock, hex, roleLabel, rgbTriplet } from '../format';
import { routeBrief } from '../routeBrief';
import { routeSkillId, isSourceDungeon } from '../../run/keystones';
import { abilityName, abilityDesc } from '../content';
import { getAbility } from '../../core/registry';
import type { LabelKey } from '../../i18n/types';

export function buildIntro(ctx: UiCtx, session: ISessionView, onEnter: () => void): HTMLElement {
  const run = session.run;
  const info = run.info;
  const route = routeBrief(info.id);
  const signature=getAbility(routeSkillId(info.id));
  const members = session.world.party(true);
  const humans = members.filter(member => member.kind === 'player').length;
  const partyLabel = session.networked
    ? tr('intro.lanSeats', { humans, companions: members.length - humans })
    : tr(session.options.partyMode === 'party' ? 'intro.fiveSeatParty' : 'intro.solo');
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
  }, tr('intro.clickToEnter'));
  const affixes = run.affixes.length
    ? h('ul', { class: 'dr-affixes compact' }, run.affixes.map((a) => h('li', { class: 'dr-affix' },
      h('span', { class: 'dr-affix-icon', 'aria-hidden': 'true' }, iconArt(a.id, a.icon ?? '\u2726')),
      h('span', null, h('b', null, affixName(a)), h('small', null, affixDesc(a))))))
    : h('p', { class: 'dr-muted' }, tr('intro.noAffixesAtThisDepth'));
  return h('div', {
    class: 'dr-panel dr-intro-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': dungeonName(info),
    style: '--accent:' + hex(info.theme.glow) + ';--accent-rgb:' + rgbTriplet(info.theme.glow) + ';' + roleStyle(cls),
  },
  illustration('loading.' + info.id, 'dr-loading-vignette'),
  h('div', { class: 'dr-intro-kicker' }, tr('intro.sealOfDepth', { depth: session.options.depth })),
  h('h2', { class: 'dr-intro-name' }, dungeonName(info)),
  h('div', { class: 'dr-intro-details', tabIndex: 0, role: 'region', 'aria-label': tr('sortie.routeNotes') },
  h('p', { class: 'dr-intro-blurb' }, route ? tr('route.first', { job: tr(route.first.instruction) }) : dungeonBlurb(info)),
  isSourceDungeon(info.id) && h('p',{class:'dr-muted'},tr('key.flanks')),
  h('p',{class:'dr-muted'},tr('key.bossHint',{name:finalBossName(info),action:abilityName(signature),counter:abilityDesc(signature)})),
  route && h('p', { class: 'dr-muted' }, tr('route.rule', { thread: tr(route.thread.label) }),
    ' ', tr('route.payoff', { effect: tr(`beat.thread.${route.thread.id}` as LabelKey) })),
  h('div', { class: 'dr-facts dr-intro-facts' },
    h('div', null, h('small', null, tr('intro.timeLimit')), h('b', null, fmtClock(run.timeLimit))),
    h('div', null, h('small', null, tr('intro.deathLimit')), h('b', null, String(run.deathLimit))),
    h('div', null, h('small', null, tr('ui.class')), h('b', { class: 'dr-role-ink' }, iconArt('class.crest.' + cls.key, () => roleGlyph(session.options.role)), ' ', className(cls)), h('small', null, roleLabel(session.options.role))),
    h('div', null, h('small', null, tr('intro.party')), h('b', null, partyLabel)),
  ),
  run.affixes.length > 0 && h('h3', { class: 'dr-h3' }, tr('intro.affixes')),
  run.affixes.length > 0 && affixes),
  h('div', { class: 'dr-intro-foot' },
    enter,
    h('p', { class: 'dr-muted' }, session.networked ? tr('lan.intro',{bossName:finalBossName(info)}) : tr('intro.theClockStartsWhenThe', { bossName: finalBossName(info) })),
  ));
}
