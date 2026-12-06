/** How to Play: controls from the live bindings, run rules, roles, combos, dodging and interrupts. */
import { SLOT_KEYS } from '../../core/types';
import type { UiCtx } from '../context';
import { abilityDef, SLOT_NAME } from '../components';
import { h } from '../dom';
import { COMBO_NAME, ROLE_GLYPH, ROLE_LABEL, ROLE_ORDER } from '../format';

const PRIMER_LABEL: Record<string, string> = { sunder: 'Sundered', ignite: 'Ignited', chill: 'Chilled', mark: 'Marked', shock: 'Shocked' };

export function buildHowTo(ctx: UiCtx): HTMLElement {
  const { app } = ctx;
  const controls = h('table', { class: 'dr-keys' },
    h('tbody', null,
      h('tr', null, h('th', null, h('kbd', { class: 'dr-kbd' }, 'W A S D')), h('td', null, 'Move (relative to the camera)')),
      h('tr', null, h('th', null, h('kbd', { class: 'dr-kbd' }, 'Mouse')), h('td', null, 'Look and aim \u00B7 wheel zooms')),
      SLOT_KEYS.map((slot) => h('tr', null, h('th', null, h('kbd', { class: 'dr-kbd' }, app.input.label(slot))), h('td', null, SLOT_NAME[slot]))),
      h('tr', null, h('th', null, h('kbd', { class: 'dr-kbd' }, 'Esc')), h('td', null, 'Pause and release the mouse')),
    ));

  const roles = h('ul', { class: 'dr-howto-roles' }, ROLE_ORDER.map((role) => {
    const cls = app.meta.getClass(role);
    const duty = role === 'tank'
      ? 'Hold the attention of every enemy, block the big hits and break enemy casts.'
      : role === 'dps'
        ? 'Burst priority targets, chain primers into detonators and keep the clock honest.'
        : 'Keep the party standing with heals, wards and cleanses, and bring the fallen back.';
    const ult = abilityDef(cls.loadout.ult);
    return h('li', null, h('b', null, ROLE_GLYPH[role] + ' ' + cls.name + ' \u2014 ' + ROLE_LABEL[role]), h('span', null, duty + (ult ? ' Ultimate: ' + ult.name + '.' : '')));
  }));

  const combos = h('ul', { class: 'dr-howto-combos' }, Object.keys(COMBO_NAME).map((p) => h('li', null, h('b', null, PRIMER_LABEL[p] ?? p), ' \u2192 ', COMBO_NAME[p])));

  return h('div', { class: 'dr-howto' },
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'Controls'), controls,
      h('p', { class: 'dr-muted' }, 'Abilities aim where the camera looks. Presses made slightly early are remembered and fire the moment the ability is ready. Enemy-targeted skills lock onto the foe nearest your aim.')),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'The run'),
      h('ul', { class: 'dr-howto-list' },
        h('li', null, h('b', null, 'Beat the clock. '), 'The timer starts the moment the party leaves the first room or enters combat.'),
        h('li', null, h('b', null, 'Deepen the Seal. '), 'Finish in time for +1 depth, with 20% of the clock left for +2, with 40% left for +3. Overtime still completes the dungeon but the Seal holds.'),
        h('li', null, h('b', null, 'Deaths cost time. '), 'Every fallen party member removes 10 seconds and counts toward the death limit (8 at depth 1\u20134, 6 at 5\u20139, 5 beyond). Pass it and the Seal breaks.'),
        h('li', null, h('b', null, 'Downed, not gone. '), 'The fallen rise beside an ally after a few seconds. If everyone falls it is a wipe: +15 seconds and a restart at the last checkpoint.'),
        h('li', null, h('b', null, 'Enemy forces. '), 'Every foe adds to the forces bar. The final door needs the bar filled before it opens.'),
        h('li', null, h('b', null, 'Arenas. '), 'Some rooms seal shut and send waves. Clear every wave to open the way forward.'),
      )),
    h('section', { class: 'dr-panel' }, h('h3', { class: 'dr-h3' }, 'Roles'), roles,
      h('p', { class: 'dr-muted' }, 'In Party mode two AI companions fill the roles you did not pick. Solo mode scales enemies down for one.')),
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
