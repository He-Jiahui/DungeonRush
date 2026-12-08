import {glyph,symbol,skillGlyphDef} from '../glyphs';
import {getAbility,hasAbility} from '../../core/registry';
import { branchName, className, talentDesc, talentName } from '../content';
import { t as tr } from '../../i18n';
import { renderMsg } from '../../i18n/messages';
/** Hub "Talents" tab: 3 branches × 4 tiers per class, allocate on click, refund all, inspector + tooltips. */
import type { ClassKey, TalentDef } from '../../core/types';
import type { UiCtx } from '../context';
import { abilityName, classSwitch, roleStyle } from '../components';
import { h, pulse } from '../dom';
import { fmtTalentMod } from '../format';
import {ranksFor} from '../../meta/progression';
import {missingAbility} from '../../meta/specPick';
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
  const rank = ranksFor(p,role)[def.id] ?? 0;
  if (rank >= def.maxRank) return { def, rank, state: 'maxed', reason: tr('talents.fullyRanked') };
  const check = ctx.app.meta.canAllocate(p, role, def.id);
  if (check.ok) return { def, rank, state: rank > 0 ? 'partial' : 'available', reason: '' };
  const reason = check.reason ? renderMsg(check.reason) : tr('talents.unavailable');
  // out of points is a softer state than a tier / prerequisite lock
  return { def, rank, state: free <= 0 ? 'nopoints' : 'locked', reason };
}

function talentGlyph(v:TalentView){const target=v.def.mods.find(m=>'abilityId' in m);const id=target&&'abilityId' in target?target.abilityId:'';
  const art=id&&hasAbility(id)?skillGlyphDef(getAbility(id)):symbol(v.def.mods.some(m=>m.kind==='passive')?'ward':v.def.mods.some(m=>m.kind==='damage')?'edge':'sigil');
  const rim=['#8EC3DE','#D8AC85','#A4CCA3'][v.def.branch];return glyph({...art,field:'#272936',rim,double:v.def.tier===3,layers:[...art.layers,{mark:(['shield','edge','bloom'] as const)[v.def.branch],color:rim,x:1,y:36,scale:.37},...v.state==='locked'?[{mark:'pin' as const,color:'#B2AFAC',x:39,y:2,scale:.32}]:[]]},talentName(v.def),32);}
function talentTip(v: TalentView, cls: { talents: TalentDef[] }): HTMLElement {
  const req = v.def.requires ? cls.talents.find((t) => t.id === v.def.requires) : undefined;
  return h('div', { class: 'dr-tip-body' },
    h('div', { class: 'dr-tip-head' },
      h('span', { class: 'dr-tip-icon' }, talentGlyph(v)),
      h('span', { class: 'dr-tip-title' }, talentName(v.def)),
      h('span', { class: 'dr-tip-rank' }, v.rank + ' / ' + v.def.maxRank),
    ),
    h('p', { class: 'dr-tip-text' }, talentDesc(v.def)),
    v.def.mods.length
      ? h('ul', { class: 'dr-statlines' }, v.def.mods.map((m) => h('li', null, fmtTalentMod(m, abilityName) + (m.kind === 'stat' || m.kind === 'ability' || m.kind === 'damage' ? tr('talents.perRank') : ''))))
      : null,
    h('div', { class: 'dr-tip-facts' }, tr('talents.tier', { tier: TIER_NAME[v.def.tier], unlock: (v.def.tier === 0 ? tr('talents.openFromTheStart') : tr('talents.needsPointsInThisBranch', { value: v.def.tier * 2 })), requires: (req ? tr('talents.requires', { name: talentName(req) }) : '') })),
    v.reason && v.state !== 'maxed' ? h('div', { class: 'dr-tip-warn' }, v.reason) : null,
  );
}

export function buildTalents(ctx: UiCtx, state: HubState, refresh: () => void): HTMLElement {
  const { app } = ctx;
  const role = state.classKey; // the selected class's key
  const cls = app.meta.getClass(role);
  const p = app.profile;
  const pts = app.meta.talentPoints(p, role);
  const ranks = ranksFor(p,role);
  const ids=new Set(app.meta.buildMemberSpec(p,role,{isPlayer:true}).abilities.map(a=>a.id));
  const views = cls.talents.map(t=>{const v=viewOf(ctx,role,t,pts.free),missing=missingAbility(t.mods,ids);return {...v,missing,reason:missing?tr('talents.inactive',{ability:abilityName(missing)}):v.reason};});
  const focus = views.find((v) => v.def.id === state.talentFocus) ?? views[0];

  const inspector = h('aside', { class: 'dr-panel dr-inspector', 'aria-live': 'polite' });
  const fillInspector = (v: TalentView | undefined): void => {
    inspector.replaceChildren();
    if (!v) return;
    inspector.append(
      h('div', { class: 'dr-insp-kicker' }, tr('talents.tier2', { branch: branchName(cls,v.def.branch), tier: TIER_NAME[v.def.tier] })),
      talentTip(v, cls),
      h('button', {
        class: 'dr-btn dr-btn-primary', type: 'button', disabled: v.state === 'maxed' || v.state === 'locked' || v.state === 'nopoints',
        onclick: () => allocate(v.def.id, null),
      }, v.state === 'maxed' ? tr('talents.fullyRanked') : v.rank > 0 ? tr('talents.addRank') : tr('talents.learn')),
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
    grid.appendChild(h('div', { class: 'dr-branch-head' }, h('b', null, branchName(cls,b)), h('small', null, tr('talents.pts', { spent }))));
  }
  for (let tier = 0; tier < 4; tier++) {
    grid.appendChild(h('div', { class: 'dr-tier-label' }, h('b', null, TIER_NAME[tier]), h('small', null, tier === 0 ? tr('talents.open') : tr('talents.pts2', { value: tier * 2 }))));
    for (let b = 0; b < 3; b++) {
      const cell = h('div', { class: 'dr-tcell' });
      for (const v of views.filter((x) => x.def.branch === b && x.def.tier === tier)) {
        const pips = h('span', { class: 'dr-pips', 'aria-hidden': 'true' });
        for (let i = 0; i < v.def.maxRank; i++) pips.appendChild(h('i', { class: i < v.rank ? 'on' : '' }));
        const node: HTMLButtonElement = h('button', {
          class: 'dr-talent is-' + v.state + (v === focus ? ' is-focus' : '')+(v.missing?' is-inert':''), title:v.reason,type: 'button', 'data-k': 'tal-' + v.def.id,
          'aria-label': tr('talents.rankOf', { name: talentName(v.def), rank: v.rank, maxRank: v.def.maxRank, value: (v.reason && v.state !== 'maxed' ? ', ' + v.reason : '') }),
          onclick: () => allocate(v.def.id, node),
          onfocus: () => {
            state.talentFocus = v.def.id;
            fillInspector(v);
          },
          onpointerenter: () => fillInspector(v),
        },
        h('span', { class: 'dr-talent-icon', 'aria-hidden': 'true' }, talentGlyph(v)),
        h('span', { class: 'dr-talent-name' }, talentName(v.def)),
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
      h('span', null, h('small', null, tr('talents.points')), h('b', null, String(pts.total))),
      h('span', null, h('small', null, tr('talents.spent')), h('b', null, String(pts.spent))),
      h('span', { class: pts.free > 0 ? 'is-free' : '' }, h('small', null, tr('talents.free')), h('b', null, String(pts.free))),
    ),
    h('button', {
      class: 'dr-btn', type: 'button', disabled: pts.spent === 0, 'data-k': 'refund',
      onclick: () => {
        app.meta.refundTalents(app.profile, role);
        ctx.sfx('click');
        app.commitProfile();
        refresh();
      },
    }, tr('talents.refundAll')),
  );

  return h('div', { class: 'dr-talents' },
    header,
    h('div', { class: 'dr-talents-body' }, h('section', { class: 'dr-panel dr-tree', 'aria-label': tr('talents.talents', { name: className(cls) }) }, grid), inspector),
    h('p', { class: 'dr-muted dr-foot' }, tr('talents.onePointPerLevelA')),
  );
}
