/** How to Play: controls from the live bindings, run rules, roles, combos, dodging and interrupts. */
import { SLOT_KEYS } from '../../core/types';
import type { InputAction } from '../../core/types';
import { TUNING } from '../../core/tuning';
import type { UiCtx } from '../context';
import { abilityDef, classesInSeat, SLOT_NAME } from '../components';
import { h } from '../dom';
import { COMBO_NAME, ROLE_GLYPH, ROLE_LABEL, ROLE_ORDER } from '../format';

/** non-ability controls, in reading order (labels come from the live bindings) */
const ACTION_ROWS: readonly { action: InputAction; text: string }[] = [
  { action: 'move', text: 'Move (relative to the camera)' },
  { action: 'look', text: 'Look and aim' },
  { action: 'zoom', text: 'Zoom the camera' },
  { action: 'lockTarget', text: 'Lock onto the enemy nearest your aim' },
  { action: 'pause', text: 'Pause and release the mouse' },
];

const PRIMER_LABEL: Record<string, string> = { sunder: 'Cracked', ignite: 'Ignited', chill: 'Chilled', mark: 'Marked', shock: 'Shocked' };

function keyRow(key: string, text: string): HTMLElement {
  return h('tr', null, h('th', null, h('kbd', { class: 'dr-kbd' }, key)), h('td', null, text));
}

export function buildHowTo(ctx: UiCtx): HTMLElement {
  const { app } = ctx;
  const controls = h('table', { class: 'dr-keys' },
    h('tbody', null,
      ACTION_ROWS.slice(0, 3).map((r) => keyRow(app.input.actionLabel(r.action), r.text)),
      SLOT_KEYS.map((slot) => keyRow(app.input.label(slot), SLOT_NAME[slot])),
      ACTION_ROWS.slice(3).map((r) => keyRow(app.input.actionLabel(r.action), r.text)),
    ));

  // one line per seat, naming every installed class that can fill it
  const seatNames = (role: (typeof ROLE_ORDER)[number]): string => classesInSeat(role).map((c) => c.name).join(' / ');
  const roles = h('ul', { class: 'dr-howto-roles' }, ROLE_ORDER.map((role) => {
    const duty = role === 'tank'
      ? 'Hold the attention of every enemy, block the big hits and break enemy casts.'
      : role === 'dps'
        ? 'Burst priority targets, chain primers into detonators and keep the clock honest.'
        : 'Keep the party standing with heals, wards and cleanses, and bring the fallen back.';
    const ults = classesInSeat(role).map((c) => abilityDef(c.loadout.ult)?.name).filter((n): n is string => !!n);
    return h('li', null, h('b', null, ROLE_GLYPH[role] + ' ' + ROLE_LABEL[role] + ' \u2014 ' + seatNames(role)),
      h('span', null, duty + (ults.length ? ' Ultimate' + (ults.length > 1 ? 's' : '') + ': ' + ults.join(', ') + '.' : '')));
  }));

  const combos = h('ul', { class: 'dr-howto-combos' }, Object.keys(COMBO_NAME).map((p) => h('li', null, h('b', null, PRIMER_LABEL[p] ?? p), ' \u2192 ', COMBO_NAME[p])));

  return h('div', { class: 'dr-howto' },
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'Controls'), controls,
      h('p', { class: 'dr-muted' }, 'Abilities aim where the camera looks. Presses made slightly early are remembered and fire the moment the ability is ready. Enemy-targeted skills lock onto the foe nearest your aim.')),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'The run'),
      h('ul', { class: 'dr-howto-list' },
        h('li', null, h('b', null, 'Beat the clock. '), 'The timer starts the moment the party leaves the first room or enters combat.'),
        h('li', null, h('b', null, 'Deepen the Seal. '), 'Finish in time for +1 depth, with 20% of the clock left for +2, with 40% left for +3. Overtime still completes the dungeon but the Seal holds.'),
        h('li', null, h('b', null, 'Deaths cost time. '), 'Every fallen party member removes ' + TUNING.run.deathPenalty + ' seconds and counts toward the death limit (' + app.deathLimitFor(1) + ' at depth 1, fewer at deeper Seals; the Play screen shows the limit for your depth). Pass it and the run fails. A failed run never lowers your Seal Depth.'),
        h('li', null, h('b', null, 'Downed, not gone. '), 'The fallen rise beside an ally after a few seconds. If everyone falls it is a wipe: +' + TUNING.run.wipePenalty + ' seconds and a restart at the last checkpoint.'),
        h('li', null, h('b', null, 'Deeper is harder. '), 'Each step of Seal depth makes enemies tougher and hit harder, and adds affixes at milestones.'),
        h('li', null, h('b', null, 'Enemy forces. '), 'Every foe adds to the forces bar. The final door needs the bar filled before it opens.'),
        h('li', null, h('b', null, 'Arenas. '), 'Some rooms seal shut and send waves. Clear every wave to open the way forward.'),
      )),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'Roles'), roles,
      h('p', { class: 'dr-muted' }, 'In Party mode two AI companions fill the seats you did not pick; the Play tab sets which class each one plays.')),
    h('section', { class: 'dr-panel dr-howto-solo' }, h('h3', { class: 'dr-h3' }, 'Solo: the Lone Vigil'),
      h('p', null, 'Playing alone, enemies are scaled for a single player and you keep a vigil that stands in for the missing party. It shows as a buff on your status bar; what it grants depends on your role.'),
      h('ul', { class: 'dr-howto-roles' }, ROLE_ORDER.map((role) => h('li', null,
        h('b', null, ROLE_GLYPH[role] + ' ' + ROLE_LABEL[role] + ' (' + seatNames(role) + ')'),
        h('span', null, app.soloOathText(role)))))),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'Skill combos'),
      h('p', null, 'Some skills leave a ', h('b', null, 'primer'), ' on enemies. Any ', h('b', null, 'detonator'), ' \u2014 yours or a companion\u2019s \u2014 consumes it for a bonus burst. Look for the Primer and Detonator tags on each skill.'),
      combos),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'Dodging & interrupts'),
      h('ul', { class: 'dr-howto-list' },
        h('li', null, h('b', null, 'Read the ground. '), 'Orange-red markings show exactly where an attack will land. Step out before they fill.'),
        h('li', null, h('b', null, 'Dodge through. '), 'Your dodge (' + app.input.label('dodge') + ') makes you untouchable for a moment and holds two charges. Timing it through a hit earns a DODGE.'),
        h('li', null, h('b', null, 'Break casts. '), 'Cast bars marked INTERRUPT can be stopped by an interrupt skill. A broken cast is locked out for a few seconds.'),
        h('li', null, h('b', null, 'Stagger. '), 'Heavy hits build stagger. A staggered foe is stunned and takes extra damage \u2014 for bosses this is the break window.'),
      )),
  );
}
