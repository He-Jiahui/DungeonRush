/** Results: verdict, time vs limit, Seal change, score, per-member meters, adaptive note, xp / shards / loot. */
import type { RewardSummary, RunResult, RunState } from '../../core/types';
import type { UiCtx } from '../context';
import { canEquip, classDefOf, itemDetail, itemGlyph, roleStyle } from '../components';
import { h } from '../dom';
import type { HubTab } from './state';
import { fmtClock, fmtCompact, fmtInt, forcesPercent, nextRunDepth, RARITY_LABEL, ROLE_GLYPH, SLOT_LABEL } from '../format';

type Verdict = { cls: string; title: string; line: string };

function verdictOf(r: RunResult, reward: RewardSummary): Verdict {
  if (reward.unrewarded === 'assisted') {
    const title = r.success ? (r.timed ? 'Sealed in time' : 'Completed overtime') : 'Run failed';
    return { cls: r.success ? (r.timed ? 'is-timed' : 'is-over') : 'is-failed', title, line: 'Practice run (autoplay or automation): no rewards, and your Seal Depth is unchanged.' };
  }
  if (r.success && r.timed) return { cls: 'is-timed', title: 'Sealed in time', line: 'The Seal deepens by ' + r.upgrade + (r.upgrade === 1 ? ' step.' : ' steps.') };
  if (r.success) return { cls: 'is-over', title: 'Completed overtime', line: 'The dungeon is cleared, but the Seal holds at this depth.' };
  if (r.failReason === 'abandoned') return { cls: 'is-failed', title: 'Run abandoned', line: 'No rewards. Your Seal Depth is unchanged.' };
  return { cls: 'is-failed', title: 'Run failed', line: 'Too many of the party fell (' + r.deaths + ' of ' + r.deathLimit + ' allowed). Your Seal Depth is unchanged.' };
}

function adaptiveNote(scaling: RunState['scaling'] | null, solo: boolean): string {
  const parts: string[] = [];
  if (scaling) {
    const a = Number.isFinite(scaling.adaptive) ? scaling.adaptive : 0;
    const pctTxt = Math.round(Math.abs(a) * 100) + '%';
    if (a > 0.03) parts.push('The dungeon pushed back ' + pctTxt + ' harder because the party was cruising.');
    else if (a < -0.03) parts.push('The dungeon eased off by ' + pctTxt + ' after a rough stretch.');
    else parts.push('Difficulty held steady for most of the run.');
  }
  if (solo) parts.push('Solo scaling was in effect.');
  return parts.join(' ');
}

export function buildResults(ctx: UiCtx, result: RunResult, reward: RewardSummary, scaling: RunState['scaling'] | null, actions: { again: () => void; hub: (tab?: HubTab) => void }): HTMLElement {
  const { app } = ctx;
  const { meta } = app;
  // xp, loot and the equip buttons go to the class that was played (results from before classes: the seat's founding class)
  const role = result.classKey ?? result.role;
  const cls = meta.getClass(role);
  const v = verdictOf(result, reward);
  const dungeon = app.listDungeons().find((d) => d.id === result.dungeonId);
  const prevDepth = reward.sealDepth - reward.sealDelta;
  const sealLine = reward.sealDelta > 0
    ? h('span', { class: 'dr-seal-up' }, 'Seal ' + prevDepth + ' \u2192 ' + reward.sealDepth)
    : reward.sealDelta < 0
      ? h('span', { class: 'dr-seal-down' }, 'Seal ' + prevDepth + ' \u2192 ' + reward.sealDepth)
      : h('span', null, 'Seal stays at ' + reward.sealDepth);

  // ── meters ──
  const cols = [
    { key: 'damageDone', label: 'Damage', bar: true },
    { key: 'healingDone', label: 'Healing', bar: true },
    { key: 'damageTaken', label: 'Taken', bar: true },
    { key: 'deaths', label: 'Deaths', bar: false },
    { key: 'interrupts', label: 'Interrupts', bar: false },
    { key: 'combos', label: 'Combos', bar: false },
  ] as const;
  const max: Record<string, number> = {};
  for (const c of cols) max[c.key] = Math.max(1, ...result.members.map((m) => (Number.isFinite(m[c.key]) ? m[c.key] : 0)));
  const table = h('table', { class: 'dr-meters' },
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Member'), cols.map((c) => h('th', { scope: 'col' }, c.label)))),
    h('tbody', null, result.members.map((m) => {
      const mc = classDefOf(ctx, m.classKey, m.role);
      return h('tr', { class: m.isPlayer ? 'is-player' : '', style: mc ? roleStyle(mc) : '' },
      h('th', { scope: 'row' }, h('span', { class: 'dr-meter-role', 'aria-hidden': 'true' }, ROLE_GLYPH[m.role]), m.name,
        mc && mc.name !== m.name ? h('small', { class: 'dr-meter-cls' }, ' ' + mc.name) : null, m.isPlayer ? h('small', null, ' you') : null),
      cols.map((c) => {
        const val = Number.isFinite(m[c.key]) ? m[c.key] : 0;
        return h('td', { class: c.bar ? 'has-bar' : '' },
          c.bar ? h('span', { class: 'dr-meter-bar', 'aria-hidden': 'true', style: 'transform:scaleX(' + (val / max[c.key]).toFixed(3) + ')' }) : null,
          h('span', { class: 'dr-meter-val' }, c.bar ? fmtCompact(val) : fmtInt(val)));
      }));
    })));

  // ── rewards ──
  const prog = app.profile.roles[role];
  const need = Math.max(1, meta.xpToNext(prog.level));
  const xpBlock = h('div', { class: 'dr-reward-xp', style: roleStyle(cls) },
    h('div', { class: 'dr-reward-line' }, h('b', null, '+' + fmtInt(reward.xpGained) + ' xp'), h('span', null, cls.name + ' \u00B7 level ' + prog.level)),
    h('span', { class: 'dr-mini-bar wide', 'aria-hidden': 'true' }, h('i', { style: 'transform:scaleX(' + Math.min(1, Math.max(0, prog.xp / need)).toFixed(3) + ')' })),
    reward.levelsGained > 0
      ? h('div', { class: 'dr-levelup' }, '\u2B06 Level up' + (reward.levelsGained > 1 ? ' \u00D7' + reward.levelsGained : '') + ' \u2014 ' + reward.levelsGained + ' new talent point' + (reward.levelsGained > 1 ? 's' : ''))
      : null,
  );
  const loot = h('div', { class: 'dr-loot' }, reward.items.map((item) => {
    const wearable = canEquip(ctx, role, item.uid);
    const eqBtn: HTMLButtonElement = h('button', {
      class: 'dr-btn dr-btn-small', type: 'button', disabled: !wearable, title: wearable ? 'Equip on ' + cls.name : 'Not wearable by ' + cls.name,
      onclick: () => {
        if (meta.equip(app.profile, role, item.uid)) {
          ctx.sfx('equip');
          app.commitProfile();
          eqBtn.textContent = 'Equipped';
          eqBtn.disabled = true;
          fillSteps();
        } else ctx.sfx('deny');
      },
    }, wearable ? 'Equip' : 'Other seat');
    const card = h('div', { class: 'dr-loot-card dr-r-' + item.rarity },
      h('span', { class: 'dr-item-glyph big', 'aria-hidden': 'true' }, itemGlyph(item)),
      h('span', { class: 'dr-loot-text' },
        h('b', { class: 'dr-item-name' }, item.name),
        h('small', null, RARITY_LABEL[item.rarity] + ' ' + SLOT_LABEL[item.slot] + ' \u00B7 ilvl ' + item.ilvl)),
      eqBtn);
    ctx.tip.bind(card, () => itemDetail(ctx, item, null, role));
    return card;
  }));

  // ── next steps: route straight to where the new progression can be spent ──
  const free = meta.talentPoints(app.profile, role).free;
  const steps = h('div', { class: 'dr-next-steps' });
  const fillSteps = (): void => {
    const unequipped = reward.items.filter((it) => app.profile.inventory.some((i) => i.uid === it.uid)).length;
    const items: HTMLElement[] = [];
    if (free > 0) {
      items.push(h('button', { class: 'dr-nudge', type: 'button', 'data-k': 'res-talents', style: roleStyle(cls), onclick: () => actions.hub('talents') },
        h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, '\u2B06'),
        h('span', null, h('b', null, 'Spend ' + free + ' talent point' + (free === 1 ? '' : 's')), ' on ' + cls.name)));
    }
    if (unequipped > 0) {
      items.push(h('button', { class: 'dr-nudge is-loot', type: 'button', 'data-k': 'res-gear', onclick: () => actions.hub('gear') },
        h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, '\u2726'),
        h('span', null, h('b', null, 'Review ' + unequipped + ' new item' + (unequipped === 1 ? '' : 's')), ' in Gear')));
    }
    steps.replaceChildren(...items);
    steps.hidden = steps.childElementCount === 0;
  };
  fillSteps();

  const nextDepth = nextRunDepth(result, app.profile.sealDepth);
  return h('div', { class: 'dr-panel dr-results ' + v.cls, role: 'dialog', 'aria-modal': 'true', 'aria-label': v.title },
    h('header', { class: 'dr-res-head' },
      h('div', { class: 'dr-res-kicker' }, (dungeon?.name ?? result.dungeonId) + ' \u00B7 depth ' + result.depth),
      h('h2', { class: 'dr-res-title' }, v.title, result.upgrade > 0 && !reward.unrewarded ? h('span', { class: 'dr-upgrade-chip' }, '+' + result.upgrade) : null),
      h('p', { class: 'dr-res-line' }, v.line),
    ),
    h('div', { class: 'dr-facts dr-res-facts' },
      h('div', null, h('small', null, 'Time'), h('b', { class: result.timed ? 'is-good' : 'is-bad' }, fmtClock(result.finalTime)), h('small', null, 'limit ' + fmtClock(result.timeLimit))),
      h('div', null, h('small', null, 'Deaths'), h('b', null, result.deaths + ' / ' + result.deathLimit)),
      h('div', null, h('small', null, 'Forces'), h('b', null, forcesPercent(result.forcesPct) + '%')),
      h('div', null, h('small', null, 'Seal'), h('b', null, sealLine), reward.newBest ? h('small', { class: 'dr-best' }, 'New best!') : null),
      h('div', null, h('small', null, 'Score'), h('b', null, fmtInt(result.score))),
    ),
    h('div', { class: 'dr-res-body' },
      h('section', { class: 'dr-res-meters' }, h('h3', { class: 'dr-h3' }, 'Party performance'), table,
        h('p', { class: 'dr-muted dr-adaptive' }, adaptiveNote(scaling, result.partyMode === 'solo'))),
      h('section', { class: 'dr-res-rewards' }, h('h3', { class: 'dr-h3' }, 'Rewards'),
        reward.unrewarded ? h('p', { class: 'dr-muted', 'data-k': 'res-unrewarded' }, reward.unrewarded === 'assisted' ? 'Practice runs grant nothing.' : 'Abandoned runs grant nothing.') : null,
        xpBlock,
        h('div', { class: 'dr-reward-line' }, h('b', { class: 'dr-shard' }, '+\u25C6 ' + fmtInt(reward.shards)), h('span', null, 'shards \u00B7 balance ' + fmtInt(app.profile.shards))),
        reward.items.length ? loot : h('p', { class: 'dr-muted' }, 'No items this time.'),
        steps),
    ),
    h('footer', { class: 'dr-res-actions' },
      h('button', { class: 'dr-btn', type: 'button', 'data-k': 'res-hub', onclick: () => actions.hub() }, 'Return to hub'),
      h('button', { class: 'dr-btn dr-btn-primary', type: 'button', 'data-autofocus': '', 'data-depth': String(nextDepth), onclick: actions.again },
        'Run again', h('small', null, 'depth ' + nextDepth)),
    ),
  );
}
