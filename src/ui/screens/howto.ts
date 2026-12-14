import { roleArt } from '../iconArt';
import { abilityName, className, vigilText } from '../content';
import type { LabelKey } from '../../i18n/types';
import { t as tr } from '../../i18n';
import { tn } from '../i18n-dom';
/** How to Play: controls from the live bindings, run rules, roles, combos, dodging and interrupts. */
import { EQUIPPED_SLOTS } from '../../core/types';
import type { InputAction } from '../../core/types';
import { TUNING } from '../../core/tuning';
import type { UiCtx } from '../context';
import { abilityDef, classesInSeat, slotName } from '../components';
import { h } from '../dom';
import { comboKinds, comboLabel, roleLabel, ROLE_ORDER } from '../format';

/** non-ability controls, in reading order (labels come from the live bindings) */
const ACTION_ROWS: readonly { action: InputAction; text: LabelKey }[] = [
  { action: 'move', text: 'howto.moveRelativeToTheCamera' },
  { action: 'strafe', text: 'input.strafe' },
  { action: 'look', text: 'howto.lookAndAim' },
  { action: 'zoom', text: 'howto.zoomTheCamera' },
  { action: 'lockTarget', text: 'howto.lockOntoTheEnemyNearest' },
  { action: 'pause', text: 'howto.pauseAndReleaseTheMouse' },
  { action:'jump',text:'input.jump' }, { action:'interact',text:'input.interact' },
];

const PRIMER_LABEL: Record<string, LabelKey> = { sunder: 'howto.cracked', ignite: 'howto.ignited', chill: 'howto.chilled', mark: 'howto.marked', shock: 'howto.shocked' };

function keyRow(key: string, text: string): HTMLElement {
  return h('tr', null, h('th', null, h('kbd', { class: 'dr-kbd' }, key)), h('td', null, text));
}

export function controlTable(ctx: UiCtx): HTMLElement {
  const { app } = ctx;
  return h('table', { class: 'dr-keys' },
    h('tbody', null,
      ACTION_ROWS.slice(0, 4).map((r) => keyRow(app.input.actionLabel(r.action), tr(r.text))),
      EQUIPPED_SLOTS.map((slot) => keyRow(app.input.label(slot), slotName(slot))),
      ACTION_ROWS.slice(4).map((r) => keyRow(app.input.actionLabel(r.action), tr(r.text))),
    ));

 }

export function buildHowTo(ctx: UiCtx): HTMLElement {
  const { app } = ctx;
  const controls = controlTable(ctx);
  // one line per seat, naming every installed class that can fill it
  const seatNames = (role: (typeof ROLE_ORDER)[number]): string => classesInSeat(role).map(className).join(' / ');
  const roles = h('ul', { class: 'dr-howto-roles' }, ROLE_ORDER.map((role) => {
    const duty = role === 'tank'
      ? tr('howto.holdTheAttentionOfEvery')
      : role === 'dps'
        ? tr('howto.burstPriorityTargetsChainPrimers')
        : tr('howto.keepThePartyStandingWith');
    const ults = classesInSeat(role).map(c => abilityDef(c.loadout.ult)).flatMap(a => a ? [abilityName(a)] : []);
    return h('li', null, h('b', null, roleArt(role), ' ' + roleLabel(role) + ' \u2014 ' + seatNames(role)), h('span', null, ults.length ? tr(ults.length === 1 ? 'howto.ultimate' : 'howto.ultimates', { duty, name: ults.join(tr('fmt.list.sep')) }) : duty));
  }));

  const combos = h('ul', { class: 'dr-howto-combos' }, comboKinds.map((p) => h('li', null, h('b', null, tr(PRIMER_LABEL[p])), ' \u2192 ', comboLabel(p))));

  return h('div', { class: 'dr-howto' },
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, tr('howto.controls')), controls,
      h('p', { class: 'dr-muted' }, tr('howto.abilitiesAimWhereTheCamera')),
      h('p', { class: 'dr-muted' }, tr('howto.skillChips')),h('p',null,tr('howto.jumpBody')),h('p',null,tr('howto.specLoadout'))),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, tr('howto.theRun')),
      h('ul', { class: 'dr-howto-list' },
        h('li', null, h('b', null, tr('howto.beatTheClock')), tr('howto.theTimerStartsTheMoment')),
        h('li', null, h('b', null, tr('howto.deepenTheSeal')), tr('howto.finishInTimeForDepth')),
        h('li', null, h('b', null, tr('howto.deathsCostTime')), tr('howto.everyFallenPartyMemberRemoves', { deathPenalty: TUNING.run.deathPenalty, value: app.deathLimitFor(1, app.session?.options.partyMode ?? app.profile.lastPartyMode) })),
        h('li', null, h('b', null, tr('howto.downedNotGone')), tr('howto.theFallenRiseBesideAn', { wipePenalty: TUNING.run.wipePenalty })),
        h('li', null, h('b', null, tr('howto.deeperIsHarder')), tr('howto.eachStepOfSealDepth')),
        h('li', null, h('b', null, tr('howto.enemyForces')), tr('howto.everyFoeAddsToThe')),
        h('li', null, h('b', null, tr('howto.arenas')), tr('howto.someRoomsSealShutAnd')),
      )),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, tr('howto.roles')), roles,
      h('p', { class: 'dr-muted' }, tr('howto.partySetup'))),
    h('section', { class: 'dr-panel dr-howto-solo' }, h('h3', { class: 'dr-h3' }, tr('howto.soloTheLoneVigil')),
      h('p', null, tr('howto.playingAloneEnemiesAreScaled')),
      h('ul', { class: 'dr-howto-roles' }, ROLE_ORDER.map((role) => h('li', null,
        h('b', null, roleArt(role), ' ' + roleLabel(role) + ' (' + seatNames(role) + ')'),
        h('span', null, vigilText(role)))))),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, tr('howto.skillCombos')),
      h('p', null, ...tn('howto.combo.explain', {primer:h('b', null, tr('howto.primer')), detonator:h('b', null, tr('howto.detonator'))})),
      combos),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, tr('howto.dodgingInterrupts')),
      h('ul', { class: 'dr-howto-list' },
        h('li', null, h('b', null, tr('howto.readTheGround')), tr('howto.orangeRedMarkingsShowExactly')),
        h('li', null, h('b', null, tr('howto.dodgeThrough')), tr('howto.yourDodgeMakesYouUntouchable', { value: app.input.label('dodge') })),
        h('li', null, h('b', null, tr('howto.breakCasts')), tr('howto.castBarsMarkedInterruptCan')),
        h('li', null, h('b', null, tr('howto.stagger')), tr('howto.heavyHitsBuildStaggerA')),
      )),
  );
}
