/** Hub "Talents" tab: 3 branches × 4 tiers per class, allocate on click, refund all, inspector + tooltips. */
import type { ClassKey, TalentDef } from '../../core/types';
import type { UiCtx } from '../context';
import { abilityName, classSwitch, roleStyle } from '../components';
import { h, pulse } from '../dom';
import { fmtTalentMod } from '../format';
import type { HubState } from './state';

const TIER_NAME = ['I', 'II', 'III', 'IV'];

type NodeState = 'maxed' | 'available' | 'locked' | 'nopoints' | 'partial';

interface TalentView {
  def: TalentDef;
  rank: number;
  state: NodeState;
  reason: string;
}

function branchSpent(ranks: Record<string, number>, talents: TalentDef[], branch: number): number {
  let n = 0;
  for (const t of talents) if (t.branch === branch) n += ranks[t.id] ?? 0;
  return n;
}

function viewOf(ctx: UiCtx, role: ClassKey, def: TalentDef, free: number): TalentView {
  const p = ctx.app.profile;
  const rank = p.roles[role].talents[def.id] ?? 0;
  if (rank >= def.maxRank) return { def, rank, state: 'maxed', reason: 'Fully ranked' };
  const check = ctx.app.meta.canAllocate(p, role, def.id);
  if (check.ok) return { def, rank, state: rank > 0 ? 'partial' : 'available', reason: '' };
  const reason = check.reason ?? 'Unavailable';
  // out of points is a softer state than a tier / prerequisite lock
  return { def, rank, state: free <= 0 ? 'nopoints' : 'locked', reason };
}

function talentTip(v: TalentView, cls: { talents: TalentDef[] }): HTMLElement {
  const req = v.def.requires ? cls.talents.find((t) => t.id === v.def.requires) : undefined;
  return h('div', { class: 'dr-tip-body' },
    h('div', { class: 'dr-tip-head' },
      h('span', { class: 'dr-tip-icon' }, v.def.icon ?? '\u2726'),
      h('span', { class: 'dr-tip-title' }, v.def.name),
      h('span', { class: 'dr-tip-rank' }, v.rank + ' / ' + v.def.maxRank),
    ),
    h('p', { class: 'dr-tip-text' }, v.def.description),
    v.def.mods.length
      ? h('ul', { class: 'dr-statlines' }, v.def.mods.map((m) => h('li', null, fmtTalentMod(m, abilityName) + (m.kind === 'stat' || m.kind === 'ability' ? ' per rank' : ''))))
      : null,
    h('div', { class: 'dr-tip-facts' }, 'Tier ' + TIER_NAME[v.def.tier] + ' \u00B7 ' + (v.def.tier === 0 ? 'open from the start' : 'needs ' + v.def.tier * 2 + ' points in this branch') + (req ? ' \u00B7 requires ' + req.name : '')),
    v.reason && v.state !== 'maxed' ? h('div', { class: 'dr-tip-warn' }, v.reason) : null,
  );
}

export function buildTalents(ctx: UiCtx, state: HubState, refresh: () => void): HTMLElement {
  const { app } = ctx;
  const role = state.classKey; // the selected class's key
  const cls = app.meta.getClass(role);
  const p = app.profile;
  const pts = app.meta.talentPoints(p, role);
  const ranks = p.roles[role].talents;
  const views = cls.talents.map((t) => viewOf(ctx, role, t, pts.free));
  const focus = views.find((v) => v.def.id === state.talentFocus) ?? views[0];

  const inspector = h('aside', { class: 'dr-panel dr-inspector', 'aria-live': 'polite' });
  const fillInspector = (v: TalentView | undefined): void => {
    inspector.replaceChildren();
    if (!v) return;
    inspector.append(
      h('div', { class: 'dr-insp-kicker' }, cls.branchNames[v.def.branch] + ' \u00B7 Tier ' + TIER_NAME[v.def.tier]),
      talentTip(v, cls),
      h('button', {
        class: 'dr-btn dr-btn-primary', type: 'button', disabled: v.state === 'maxed' || v.state === 'locked' || v.state === 'nopoints',
        onclick: () => allocate(v.def.id, null),
      }, v.state === 'maxed' ? 'Fully ranked' : v.rank > 0 ? 'Add rank' : 'Learn'),
    );
  };

  const allocate = (id: string, node: HTMLElement | null): void => {
    state.talentFocus = id;
    if (app.meta.allocate(app.profile, role, id)) {
      ctx.sfx('talent');
      app.commitProfile();
      refresh();
    } else {
      ctx.sfx('deny');
      if (node && !ctx.calm()) pulse(node, [{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], 220);
      fillInspector(views.find((v) => v.def.id === id));
    }
  };

  const grid = h('div', { class: 'dr-tgrid', style: roleStyle(cls) });
  grid.appendChild(h('div', { class: 'dr-tgrid-corner' }));
  for (let b = 0; b < 3; b++) {
    const spent = branchSpent(ranks, cls.talents, b);
    grid.appendChild(h('div', { class: 'dr-branch-head' }, h('b', null, cls.branchNames[b]), h('small', null, spent + ' pts')));
  }
  for (let tier = 0; tier < 4; tier++) {
    grid.appendChild(h('div', { class: 'dr-tier-label' }, h('b', null, TIER_NAME[tier]), h('small', null, tier === 0 ? 'open' : tier * 2 + ' pts')));
    for (let b = 0; b < 3; b++) {
      const cell = h('div', { class: 'dr-tcell' });
      for (const v of views.filter((x) => x.def.branch === b && x.def.tier === tier)) {
        const pips = h('span', { class: 'dr-pips', 'aria-hidden': 'true' });
        for (let i = 0; i < v.def.maxRank; i++) pips.appendChild(h('i', { class: i < v.rank ? 'on' : '' }));
        const node: HTMLButtonElement = h('button', {
          class: 'dr-talent is-' + v.state + (v === focus ? ' is-focus' : ''), type: 'button', 'data-k': 'tal-' + v.def.id,
          'aria-label': v.def.name + ', rank ' + v.rank + ' of ' + v.def.maxRank + (v.reason && v.state !== 'maxed' ? ', ' + v.reason : ''),
          onclick: () => allocate(v.def.id, node),
          onfocus: () => {
            state.talentFocus = v.def.id;
            fillInspector(v);
          },
          onpointerenter: () => fillInspector(v),
        },
        h('span', { class: 'dr-talent-icon', 'aria-hidden': 'true' }, v.def.icon ?? '\u2726'),
        h('span', { class: 'dr-talent-name' }, v.def.name),
        pips);
        ctx.tip.bind(node, () => talentTip(v, cls));
        cell.appendChild(node);
      }
      grid.appendChild(cell);
    }
  }
  fillInspector(focus);

  const header = h('div', { class: 'dr-tab-head' },
    classSwitch(ctx, role, (k) => {
      state.classKey = k;
      state.talentFocus = null;
      refresh();
    }),
    h('div', { class: 'dr-points', 'aria-live': 'polite' },
      h('span', null, h('small', null, 'Points'), h('b', null, String(pts.total))),
      h('span', null, h('small', null, 'Spent'), h('b', null, String(pts.spent))),
      h('span', { class: pts.free > 0 ? 'is-free' : '' }, h('small', null, 'Free'), h('b', null, String(pts.free))),
    ),
    h('button', {
      class: 'dr-btn', type: 'button', disabled: pts.spent === 0, 'data-k': 'refund',
      onclick: () => {
        app.meta.refundTalents(app.profile, role);
        ctx.sfx('click');
        app.commitProfile();
        refresh();
      },
    }, 'Refund all'),
  );

  return h('div', { class: 'dr-talents' },
    header,
    h('div', { class: 'dr-talents-body' }, h('section', { class: 'dr-panel dr-tree', 'aria-label': cls.name + ' talents' }, grid), inspector),
    h('p', { class: 'dr-muted dr-foot' }, 'One point per level. A tier opens once you have spent 2 points per tier above it in the same branch.'),
  );
}
