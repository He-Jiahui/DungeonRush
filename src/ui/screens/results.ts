import { plate } from '../astraArt';
import { scripts } from '../../run/beats/scripts';
import {currencyGlyph} from '../glyphs';
import { iconArt, roleArt } from '../iconArt';
import { enrichResult } from './resultTally';
import { resultSummary } from '../tally/postRun';
import { className, dungeonName, itemName, memberName } from '../content';
import { tn } from '../i18n-dom';
import { t as tr } from '../../i18n';
/** Results: verdict, time vs limit, Seal change, score, per-member meters, adaptive note, xp / shards / loot. */
import type { RewardSummary, RunResult, RunState } from '../../core/types';
import type { UiCtx } from '../context';
import { canEquip, classDefOf, itemDetail, itemGlyph, roleStyle } from '../components';
import { h } from '../dom';
import type { HubTab } from './state';
import { fmtClock, fmtCompact, fmtInt, forcesPercent, nextRunDepth, rarityLabel, slotLabel } from '../format';

type Verdict = { cls: string; title: string; line: string };

function verdictOf(r: RunResult, reward: RewardSummary): Verdict {
  if (reward.unrewarded === 'assisted') {
    const title = r.success ? (r.timed ? tr('results.sealedInTime') : tr('results.completedOvertime')) : tr('results.runFailed');
    return { cls: r.success ? (r.timed ? 'is-timed' : 'is-over') : 'is-failed', title, line: tr('results.practiceRunAutoplayOrAutomation') };
  }
  if (r.success && r.timed) return { cls: 'is-timed', title: tr('results.sealedInTime'), line: reward.sealDelta > 0
    ? tr('results.theSealDeepensByStep', { n: reward.sealDelta }) : tr('results.sealStaysAt', { sealDepth: reward.sealDepth }) };
  if (r.success) return { cls: 'is-over', title: tr('results.completedOvertime'), line: tr('results.theDungeonIsClearedBut') };
  if (r.failReason === 'abandoned') return { cls: 'is-failed', title: tr('results.runAbandoned'), line: tr('results.noRewardsYourSealDepth') };
  return { cls: 'is-failed', title: tr('results.runFailed'), line: tr('results.tooManyOfTheParty', { deaths: r.deaths, deathLimit: r.deathLimit }) };
}

function adaptiveNote(scaling: RunState['scaling'] | null, solo: boolean): string {
  const parts: string[] = [];
  if (scaling) {
    const a = Number.isFinite(scaling.adaptive) ? scaling.adaptive : 0;
    const pctTxt = Math.round(Math.abs(a) * 100) + '%';
    if (a > 0.03) parts.push(tr('results.theDungeonPushedBackHarder', { pctTxt }));
    else if (a < -0.03) parts.push(tr('results.theDungeonEasedOffBy', { pctTxt }));
    else parts.push(tr('results.difficultyHeldSteadyForMost'));
  }
  if (solo) parts.push(tr('results.soloScalingWasInEffect'));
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
  const rooms = result.beats ?? [];
  const route = scripts.find(s => s.dungeonId === result.dungeonId);
  const missed = rooms.find(b => b.grade !== 'full');
  const retry = missed && route?.beats.find(b => b.room === missed.room);
  const aidSpent = rooms.filter(b => b.aidSpent).length;
  const sealLine = reward.sealDelta > 0
    ? h('span', { class: 'dr-seal-up' }, tr('results.seal', { prevDepth, sealDepth: reward.sealDepth }))
    : reward.sealDelta < 0
      ? h('span', { class: 'dr-seal-down' }, tr('results.seal', { prevDepth, sealDepth: reward.sealDepth }))
      : h('span', null, tr('results.sealStaysAt', { sealDepth: reward.sealDepth }));

  // ── meters ──
  const cols = [
    { key: 'damageDone', label: tr('results.damage'), bar: true },
    { key: 'healingDone', label: tr('results.healing'), bar: true },
    { key: 'damageTaken', label: tr('results.taken'), bar: true },
    { key: 'deaths', label: tr('results.deaths'), bar: false },
    { key: 'interrupts', label: tr('results.interrupts'), bar: false },
    { key: 'combos', label: tr('results.combos'), bar: false },
  ] as const;
  const max: Record<string, number> = {};
  for (const c of cols) max[c.key] = Math.max(1, ...result.members.map((m) => (Number.isFinite(m[c.key]) ? m[c.key] : 0)));
  const table = h('table', { class: 'dr-meters' },
    h('thead', null, h('tr', null, h('th', { scope: 'col' }, tr('results.member')), cols.map((c) => h('th', { scope: 'col' }, c.label)))),
    h('tbody', null, result.members.map((m) => {
      const mc = classDefOf(ctx, m.classKey, m.role);
      return h('tr', { class: (result.lan?m.id===result.selfId:m.isPlayer) ? 'is-player' : '', style: mc ? roleStyle(mc) : '' },
      h('th', { scope: 'row' }, h('span', { class: 'dr-meter-role', 'aria-hidden': 'true' }, roleArt(m.role)), result.lan&&m.human?m.name:memberName(mc?.key ?? m.role, m.isPlayer, m.companionOrdinal),result.lan&&!m.human?h('small',{class:'dr-ai-badge'},tr('lan.aiTag')):null,
        mc && mc.name !== m.name ? h('small', { class: 'dr-meter-cls' }, ' ' + className(mc)) : null, (result.lan?m.id===result.selfId:m.isPlayer) ? h('small', null, tr('results.you')) : null),
      cols.map((c) => {
        const val = Number.isFinite(m[c.key]) ? m[c.key] : 0;
        return h('td', { class: c.bar ? 'has-bar' : '' },
          c.bar ? h('span', { class: 'dr-meter-bar', 'aria-hidden': 'true', style: 'transform:scaleX(' + (val / max[c.key]).toFixed(3) + ')' }) : null,
          h('span', { class: 'dr-meter-val' }, c.bar ? fmtCompact(val) : fmtInt(val)));
      }));
    })));

  const tally = resultSummary(result,app.session?.tally);
  const performanceTable = tally ? enrichResult(ctx,result,tally,table) : table;

  // ── rewards ──
  const prog = app.profile.roles[role];
  const need = Math.max(1, meta.xpToNext(prog.level));
  const xpBlock = h('div', { class: 'dr-reward-xp', style: roleStyle(cls) },
    h('div', { class: 'dr-reward-line' }, h('b', null, tr('results.xp', { value: fmtInt(reward.xpGained) })), h('span', null, tr('results.level', { name: className(cls), level: prog.level }))),
    h('span', { class: 'dr-mini-bar wide', 'aria-hidden': 'true' }, h('i', { style: 'transform:scaleX(' + Math.min(1, Math.max(0, prog.xp / need)).toFixed(3) + ')' })),
    reward.levelsGained > 0
      ? h('div', { class: 'dr-levelup' }, tr('results.levelUpNewTalentPoint', { value: (reward.levelsGained > 1 ? ' \u00D7' + reward.levelsGained : ''), n: reward.levelsGained }))
      : null,
  );
  const loot = h('div', { class: 'dr-loot' }, reward.items.map((item) => {
    const wearable = canEquip(ctx, role, item.uid);
    const eqBtn: HTMLButtonElement = h('button', {
      class: 'dr-btn dr-btn-small', type: 'button', disabled: !wearable, title: wearable ? tr('results.equipOn', { name: className(cls) }) : tr('results.notWearableBy', { name: className(cls) }),
      onclick: () => {
        if (meta.equip(app.profile, role, item.uid)) {
          ctx.sfx('equip');
          app.commitProfile();
          eqBtn.textContent = tr('results.equipped');
          eqBtn.disabled = true;
          fillSteps();
        } else ctx.sfx('deny');
      },
    }, wearable ? tr('results.equip') : tr('results.otherSeat'));
    const card = h('div', { class: 'dr-loot-card dr-r-' + item.grade },
      h('span', { class: 'dr-item-glyph big', 'aria-hidden': 'true' }, itemGlyph(item)),
      h('span', { class: 'dr-loot-text' },
        h('b', { class: 'dr-item-name' }, itemName(item)),
        h('small', null, tr('results.ilvl', { rarity: rarityLabel(item.grade), slot: slotLabel(item.slot), ilvl: item.ilvl }))),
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
        h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, iconArt('ui.up', '\u2B06')),
        h('span', null, ...tn('results.on', {points:h('b', null, tr('results.spendTalentPoint', { n: free })), name:className(cls)}))));
    }
    if (unequipped > 0) {
      items.push(h('button', { class: 'dr-nudge is-loot', type: 'button', 'data-k': 'res-gear', onclick: () => actions.hub('gear') },
        h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, iconArt('ui.loot', '\u2726')),
        h('span', null, ...tn('results.inGear', {items:h('b', null, tr('results.reviewNewItem', { n: unequipped }))}))));
    }
    steps.replaceChildren(...items);
    steps.hidden = steps.childElementCount === 0;
  };
  fillSteps();

  const nextDepth = nextRunDepth(result, app.profile.sealDepth);
  return h('div', { class: 'dr-panel dr-results ' + v.cls, 'data-mode': result.partyMode, role: 'dialog', 'aria-modal': 'true', 'aria-label': v.title },
    h('header', { class: 'dr-res-head', ...plate('plate.' + (result.failReason === 'abandoned' ? 'results' : result.success ? 'victory' : 'defeat')) },
      h('div', { class: 'dr-res-kicker' }, tr('results.depth', { value: (dungeon ? dungeonName(dungeon) : result.dungeonId), depth: result.depth })),
      h('h2', { class: 'dr-res-title' }, v.title, result.upgrade > 0 && !reward.unrewarded ? h('span', { class: 'dr-upgrade-chip' }, '+' + result.upgrade) : null),
      h('p', { class: 'dr-res-line' }, v.line),
      retry && h('p', { class: 'dr-res-line' }, tr('route.retry', { job: tr(retry.instruction) })),
    ),
    h('div', { class: 'dr-facts dr-res-facts' },
      h('div', null, h('small', null, tr('results.time')), h('b', { class: result.timed ? 'is-good' : 'is-bad' }, fmtClock(result.finalTime)), h('small', null, tr('results.limit', { value: fmtClock(result.timeLimit) }))),
      h('div', null, h('small', null, tr('results.deaths')), h('b', null, result.deaths + ' / ' + result.deathLimit)),
      h('div', null, h('small', null, tr('results.forces')), h('b', null, forcesPercent(result.forcesPct) + '%')),
      h('div', null, h('small', null, tr('results.seal2')), h('b', null, sealLine), reward.newBest ? h('small', { class: 'dr-best' }, tr('results.newBest')) : null),
      rooms.length > 0 && h('div', null, h('small', null, tr('beat.objectives')),
        rooms.map(b => {
          const room = route?.beats.find(r => r.room === b.room);
          return h('span', null, room ? tr(room.title) + ' · ' : '', tr(`beat.${b.grade}`));
        }),
        h('b', null, tr('route.banked', { earned: rooms.filter(b => b.grade === 'full').length, spent: aidSpent, kept: result.tokens ?? 0 }))),
      h('div', null, h('small', null, tr('results.score')), h('b', null, fmtInt(result.score))),
    ),
    h('div', { class: 'dr-res-body' },
      h('section', { class: 'dr-res-meters' }, h('h3', { class: 'dr-h3' }, tr('results.partyPerformance')), performanceTable,
        h('p', { class: 'dr-muted dr-adaptive' }, adaptiveNote(scaling, result.partyMode === 'solo'))),
      h('section', { class: 'dr-res-rewards' }, h('h3', { class: 'dr-h3' }, tr('results.rewards')),
        reward.unrewarded ? h('p', { class: 'dr-muted', 'data-k': 'res-unrewarded' }, reward.unrewarded === 'assisted' ? tr('results.practiceRunsGrantNothing') : tr('results.abandonedRunsGrantNothing')) : null,
        xpBlock,
        h('div', { class: 'dr-reward-line' }, h('b', { class: 'dr-shard' }, '+', currencyGlyph('shards', tr('gear.shards')), ' ' + fmtInt(reward.shards)), h('span', null, tr('results.shardsBalance', { value: fmtInt(app.profile.shards) }))),
        reward.items.length ? loot : h('p', { class: 'dr-muted' }, tr('results.noItemsThisTime')),
        steps),
    ),
    h('footer', { class: 'dr-res-actions' },
      h('button', { class: 'dr-btn', type: 'button', 'data-k': 'res-hub', onclick: () => actions.hub() }, result.lan?tr('lan.done'):tr('results.returnToHub')),
      !result.lan&&h('button', { class: 'dr-btn dr-btn-primary', type: 'button', 'data-autofocus': '', 'data-depth': String(nextDepth), onclick: actions.again },
        tr('results.runAgain'), h('small', null, tr('results.depth2', { nextDepth }))),
    ),
  );
}
