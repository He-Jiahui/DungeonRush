import { sealDepth } from '../../core/sealDepth';
import { targetItemLevel } from '../../run/sealPressure';
import { illustration, plate, portrait } from '../astraArt';
import { specArt } from '../composedArt';
import { choiceStrip } from '../choiceStrip';
import { iconArt, roleArt, resourceArt } from '../iconArt';
import { presetPanel } from './presetEditor';
import { localGearPlan, planScore } from '../../meta/gearPlan';
import { itemName, abilityDesc, abilityName, affixDesc, affixName, className, classText, companionName, dungeonBlurb, dungeonName, finalBossName, initial, vigilText } from '../content';
import { companionOrdinals } from '../../data';
import { specDescription, specResource } from './skillPicker';
import {specOf,specsFor} from '../../core/specs';
import {companionSpec, resolveCompanion} from '../../core/party';
import {EQUIPPED_SLOTS} from '../../core/types';
import {specEditor,specName} from './specEditor';
import { tn } from '../i18n-dom';
import type { LabelKey } from '../../i18n/types';
import { t as tr } from '../../i18n';
/** Hub "Play" tab: class picker (cards grouped by seat), class kit, dungeon + Seal depth + party mode + companions, Start. */
import type { ClassDef, ClassKey, DungeonInfo, PartyMode, PartySeat } from '../../core/types';
import { CLASS_ROLE, companionSeats, seatNumber, seatRole, SLOT_KEYS } from '../../core/types';
import type { UiCtx } from '../context';
import { abilityDef, abilityFacts, abilityGlyph, abilityTip, classesInSeat, registeredClasses, roleStyle, slotName, tagChips } from '../components';
import { h } from '../dom';
import { fmtClock, hex, roleLabel, ROLE_ORDER, rgbTriplet } from '../format';
import { newItemCount, type HubState, type HubTab } from './state';
import { routeBrief } from '../routeBrief';

declare const DUNGEONRUSH_PAGES: boolean;

const PARTY_COPY: Record<PartyMode, { title: LabelKey; line: LabelKey }> = {
  party: { title: 'play.party', line: 'play.fiveSeatParty' },
  solo: { title: 'play.solo', line: 'play.justYouEnemiesAreAlso' },
};

export function clampDepth(ctx: UiCtx, depth: number): number {
  const max = sealDepth(ctx.app.profile.sealDepth);
  return Math.max(1, Math.min(max, Math.floor(Number.isFinite(depth) ? depth : 1)));
}

export function pickDungeon(ctx: UiCtx, state: HubState): DungeonInfo | null {
  const list = ctx.app.listDungeons();
  return list.find((d) => d.id === state.dungeonId) ?? list[0] ?? null;
}

export function buildPlay(ctx: UiCtx, state: HubState, refresh: () => void, goTab: (tab: HubTab) => void): HTMLElement {
  const { app } = ctx;
  const profile = app.profile;
  state.depth = clampDepth(ctx, state.depth);
  const dungeon = pickDungeon(ctx, state);
  const brief = dungeon && routeBrief(dungeon.id);
  if (dungeon) state.dungeonId = dungeon.id;

  const remember = (): void => {
    profile.lastClass = state.classKey;
    profile.lastRole = specOf({classKey:state.classKey,spec:profile.roles[state.classKey].spec??0}).role;
    profile.lastDungeon = state.dungeonId;
    profile.lastPartyMode = state.partyMode;
    app.commitProfile();
  };

  // ── classes: one card per registered class, grouped under its seat ──
  const classCard = (cls: ClassDef): HTMLElement => {
    const prog = profile.roles[cls.key];
    const need = Math.max(1, app.meta.xpToNext(prog.level));
    const free = app.meta.talentPoints(profile, cls.key).free;
    const on = cls.key === state.classKey;
    return h('button', {
      class: 'dr-role-card' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on),
      'aria-label': tr('play.classCard', { name: className(cls), role: roleLabel(cls.role), level: prog.level }) + (free > 0 ? tr('play.toSpend', { n: free }) : ''),
      'data-k': 'class-' + cls.key, style: roleStyle(cls), title: classText(cls,'tagline'),
      onclick: () => {
        if (state.classKey === cls.key) return;
        state.classKey = cls.key;
        ctx.sfx('click');
        remember();
        refresh();
      },
    },
    h('span', { class: 'dr-role-badge', 'aria-hidden': 'true' }, illustration('crest.' + cls.key) ?? iconArt('class.crest.' + cls.key, initial(className(cls)))),
    h('span', { class: 'dr-role-text' },
      h('span', { class: 'dr-role-name' }, className(cls)),
      state.tab === 'skills' ? h('span', { class: 'dr-role-tag' }, classText(cls,'tagline')) : null,
    ),
    h('span', { class: 'dr-role-lvl', title: tr('play.xpToLevel', { xp: Math.floor(prog.xp), need, level: prog.level + 1 }) },
      h('b', null, tr('play.lv', { level: prog.level })),
      h('span', { class: 'dr-mini-bar', 'aria-hidden': 'true' }, h('i', { style: 'transform:scaleX(' + Math.min(1, Math.max(0, prog.xp / need)).toFixed(3) + ')' })),
      free > 0 ? h('span', { class: 'dr-pts-chip', 'aria-hidden': 'true' }, tr('play.pt', { n: free })) : null,
    ));
  };
  const roleCards = h('div', { class: 'dr-role-cards', role: 'radiogroup', 'aria-label': tr('play.chooseClass') },
    ROLE_ORDER.map((seat) => {
      const list = classesInSeat(seat);
      if (!list.length) return null;
      return h('div', { class: 'dr-seat', role: 'group', 'aria-label': roleLabel(seat) },
        h('h3', { class: 'dr-seat-head', 'aria-hidden': 'true' }, h('span', null, roleArt(seat)), roleLabel(seat)),
        list.map(classCard));
    }));

  // ── progression nudges: unspent points and fresh loot should be impossible to miss ──
  // one talent nudge: the selected class when it has points, else the first class that does (class cards show the rest)
  const nudges: HTMLElement[] = [];
  const pointClass: ClassKey | undefined = [state.classKey, ...registeredClasses().map((c) => c.key)].find((k) => app.meta.talentPoints(profile, k).free > 0);
  if (pointClass) {
    const key = pointClass;
    const free = app.meta.talentPoints(profile, key).free;
    const name = className(app.meta.getClass(key));
    nudges.push(h('button', {
      class: 'dr-nudge', type: 'button', 'data-k': 'nudge-talents-' + key, style: roleStyle(app.meta.getClass(key)),
      onclick: () => {
        state.classKey = key;
        state.talentFocus = null;
        goTab('talents');
      },
    }, h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, iconArt('ui.up', '⬆')), h('span', null, ...tn('play.toSpendOn', {points:h('b', null, tr('play.talentPoint', { n: free })), name}))));
  }
  const fresh = newItemCount(ctx, state);
  if (fresh > 0) {
    nudges.push(h('button', {
      class: 'dr-nudge is-loot', type: 'button', 'data-k': 'nudge-gear',
      onclick: () => {
        state.gearFilter = 'all';
        state.gearSort = 'new';
        goTab('gear');
      },
    }, h('span', { class: 'dr-nudge-icon', 'aria-hidden': 'true' }, iconArt('ui.loot', '✦')), h('span', null, ...tn('play.inYourBag', {items:h('b', null, tr('play.newItem', { n: fresh }))}))));
  }

  // ── class kit ──
  const cls = app.meta.getClass(state.classKey);
  const active=specOf({classKey:cls.key,spec:profile.roles[cls.key].spec??0});
  if (app.view?.prewarmLoadout && state.tab === 'play') {
    const ids = Object.values(app.meta.buildMemberSpec(profile,cls.key,{isPlayer:true,spec:active.index}).loadout);
    if (state.partyMode === 'party') for (const seat of companionSeats(active.role)) {
      const key = resolveCompanion(seat,profile.companions[seat]);
      const spec = companionSpec(seat,key,profile.companionSpecs?.[seat]);
      ids.push(...Object.values(app.meta.buildMemberSpec(profile,key,{isPlayer:false,playerRole:cls.key,spec}).loadout));
    }
    app.view.prewarmLoadout(ids, dungeon?.id);
  }
  const picker = h('section', { class:'dr-roles', ...plate('plate.class') },h('h2',{class:'dr-h2'},tr('ui.class')),roleCards,
    nudges.length ? h('div',{class:'dr-nudges'},nudges) : null);
  const presets = presetPanel(ctx,state,cls,refresh,goTab);
  if (state.tab === 'skills') {
    const resource=specResource(cls,active);
    const member=app.meta.buildMemberSpec(profile,cls.key,{isPlayer:true});
    const kit = h('ul', { class: 'dr-kit' }, EQUIPPED_SLOTS.map((slot) => {
      const def = member.abilities.find(a=>a.id===member.loadout[slot]);
      const key = app.input.label(slot);
      if (!def) return null;
      const row = h('li', { class: 'dr-kit-row', tabindex: '0', 'data-k': 'kit-' + slot },
        h('span', { class: 'dr-kit-icon', 'aria-hidden': 'true' }, abilityGlyph(def), h('kbd', { class: 'dr-kbd' }, key)),
        h('span', { class: 'dr-kit-text' },
          h('span', { class: 'dr-kit-name' }, abilityName(def), h('small', null, slotName(slot))),
          h('span', { class: 'dr-kit-facts' }, abilityFacts(def, resource)),
          h('span', { class: 'dr-kit-desc' }, abilityDesc(def)),
          h('span', { class: 'dr-chips' }, tagChips(def)),
        ));
      ctx.tip.bind(row, () => abilityTip(def, key, resource));
      return row;
    }));
    const classPanel = h('section', { class: 'dr-panel dr-class-panel', style: roleStyle(cls), 'aria-label': className(cls) },
      h('header', { class: 'dr-class-head' },
        portrait(cls.key, active.index, 'dr-class-portrait'),
        h('span', { class: 'dr-role-badge big', 'aria-hidden': 'true' }, specArt(active)),
        h('div', null,
          h('h2', { class: 'dr-class-name' }, className(cls)),
          h('div', { class: 'dr-class-tagline' }, roleLabel(active.role) + ' · ' + specName(cls,active)),
        ),
        h('span', { class: 'dr-res-chip', title:resource }, resourceArt(cls, active), resource),
      ),
      h('p', { class: 'dr-class-desc' }, specDescription(cls,active)),
      h('figure', { class: 'dr-signature-card' }, illustration('signature.' + active.kit.ult),
        h('figcaption', null, h('small', null, slotName('ult')), h('b', null, abilityName(active.kit.ult)))),
      specEditor(ctx,cls,active,refresh),kit,
    );
    return h('div',{class:'dr-play'},picker,classPanel,presets);
  }

  // ── run setup ──
  const dungeons = app.listDungeons();
  const dungeonCards = h('div', { class: 'dr-dungeons', role: 'radiogroup', 'aria-label': tr('play.dungeon') }, dungeons.map((d) => {
    const on = d.id === state.dungeonId;
    const best = profile.bestDepth[d.id] ?? 0;
    return h('button', {
      class: 'dr-dungeon' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on), 'data-k': 'dg-' + d.id,
      style: '--accent:' + hex(d.theme.glow) + ';--accent-rgb:' + rgbTriplet(d.theme.glow) + ';--accent2:' + hex(d.theme.accent),
      onclick: () => {
        if (state.dungeonId === d.id) return;
        state.dungeonId = d.id;
        ctx.sfx('click');
        remember();
        refresh();
      },
    },
    illustration('route.' + d.id, 'dr-route-matte', true),
    h('span', { class: 'dr-dungeon-name' }, dungeonName(d)),
    h('span', { class: 'dr-dungeon-blurb' }, dungeonBlurb(d)),
    h('span', { class: 'dr-dungeon-meta' },
      d.recommendedDepth ? h('span',null,tr('play.recommendedFrom',{depth:d.recommendedDepth})) : null,
      h('span', null, iconArt('ui.boss', '\u2620'), ' ', finalBossName(d)),
      h('span', null, best > 0 ? tr('play.bestDepth', { best }) : tr('play.notYetSealed')),
    ));
  }));

  const maxDepth = sealDepth(profile.sealDepth);
  const stepDepth = (delta: number): void => {
    const next = clampDepth(ctx, state.depth + delta);
    if (next === state.depth) {
      ctx.sfx('deny');
      return;
    }
    state.depth = next;
    ctx.sfx('click');
    refresh();
  };
  const stepper = h('div', { class: 'dr-stepper', role: 'group', 'aria-label': tr('play.sealDepth') },
    h('button', { class: 'dr-btn dr-step', type: 'button', 'aria-label': tr('play.lowerDepth'), 'data-k': 'depth-down', disabled: state.depth <= 1, onclick: () => stepDepth(-1) }, '\u2212'),
    h('output', { class: 'dr-depth', 'aria-live': 'polite' }, h('b', null, String(state.depth)), h('small', null, tr('play.of', { maxDepth }))),
    h('button', { class: 'dr-btn dr-step', type: 'button', 'aria-label': tr('play.raiseDepth'), 'data-k': 'depth-up', disabled: state.depth >= maxDepth, onclick: () => stepDepth(1) }, '+'),
  );

  let facts: HTMLElement | null = null;
  let affixList: HTMLElement | null = null;
  if (dungeon) {
    const limit = app.timeLimitFor(dungeon.id, state.depth);
    const affixes = app.affixesFor(dungeon.id, state.depth);
    facts = h('div', { class: 'dr-facts' },
      state.depth >= 3 && h('div', null,
        h('small', null, tr('play.sealEquipment')),
        h('b', null, String(targetItemLevel(state.depth))),
        h('small', null, tr(state.depth >= 5 ? 'play.deepEquipment' : 'play.lowEquipment'))),
      h('div', null, h('small', null, tr('play.timeLimit')), h('b', null, fmtClock(limit))),
      h('div', null, h('small', null, tr('play.deathLimit')), h('b', null, String(app.deathLimitFor(state.depth, state.partyMode)))),
      h('div', null, h('small', null, tr('play.sealDepth')), h('b', null, tr('route.tiers', { two: fmtClock(limit * 0.8), three: fmtClock(limit * 0.6) }))),
    );
    affixList = affixes.length
      ? h('ul', { class: 'dr-affixes' }, affixes.map((a) => {
        const li = h('li', { class: 'dr-affix', tabindex: '0' },
          h('span', { class: 'dr-affix-icon', 'aria-hidden': 'true' }, iconArt(a.id, a.icon ?? '\u2726')),
          h('span', null, h('b', null, affixName(a)), h('small', null, affixDesc(a))));
        ctx.tip.bind(li, () => h('div', { class: 'dr-tip-body' }, h('div', { class: 'dr-tip-title' }, affixName(a)), h('p', { class: 'dr-tip-text' }, affixDesc(a))));
        return li;
      }))
      : h('p', { class: 'dr-muted dr-affix-none' }, tr('play.noAffixesAtThisDepth'));
  }

  const partySeg = h('div', { class: 'dr-seg', role: 'radiogroup', 'aria-label': tr('play.partyMode') }, (['party', 'solo'] as const).map((mode) => {
    const on = state.partyMode === mode;
    return h('button', {
      class: 'dr-seg-btn' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on), 'data-k': 'mode-' + mode,
      onclick: () => {
        if (state.partyMode === mode) return;
        state.partyMode = mode;
        ctx.sfx('click');
        remember();
        refresh();
      },
    }, tr(PARTY_COPY[mode].title));
  }));

  // ── companions: the class each AI companion plays in the four unoccupied seats (party mode) ──
  const ordinals = companionOrdinals(active.role, profile.companions);
  const plan = state.partyMode === 'party' ? localGearPlan(profile,cls.key,profile.companions) : {};
  const companions = state.partyMode === 'party'
    ? h('div', { class: 'dr-companions', ...plate('plate.party'), 'data-k': 'companions' }, companionSeats(active.role).map(seat => {
      const gear = plan[seat]!;
      return h('div',null,companionRow(seat),h('details',null,h('summary',null,tr('sortie.score',{n:planScore(gear)})),
        Object.values(gear).map(({item,source})=>h('div',null,tr('sortie.piece',{name:itemName(item),n:item.ilvl,source:tr(`sortie.${source}`)})))));
    }))
    : null;
  function companionRow(seat: PartySeat): HTMLElement {
    const role = seatRole(seat);
    const n = seatNumber(seat);
    const seatLabel = n ? tr('party.numbered', { name: tr('party.dpsSeat'), n }) : roleLabel(role);
    const options = registeredClasses().filter(c=>specsFor(c).some(s=>s.role===role&&s.ai==='ready'));
    const picked = options.find((c) => c.key === profile.companions[seat]) ?? options.find((c) => c.key === role) ?? options[0];
    const label = h('span', { class: 'dr-comp-seat' }, h('span', { 'aria-hidden': 'true' }, roleArt(role), ' '), seatLabel);
    if (!picked) return h('div', { class: 'dr-comp-row' }, label, h('span', { class: 'dr-muted' }, tr('play.noClass')));
    const ready=specsFor(picked).filter(s=>s.role===role&&s.ai==='ready');
    if(ready.length>1 || options.some(c=>c.role!==role)){
      const strip = choiceStrip(ctx, { kind: 'segments', key: 'comp-'+seat, label: tr('play.companionSeat',{seat:seatLabel}),
        value: `${picked.key}:${(ready.find(s => s.index === profile.companionSpecs?.[seat]) ?? ready[0]).index}`,
        options: options.flatMap(c => specsFor(c).filter(s => s.role === role && s.ai === 'ready')
          .map(s => ({value: `${c.key}:${s.index}`, label: `${className(c)} · ${specName(c,s)}`}))),
        onPick: value => {
          const [key,index] = value.split(':');
          const c = options.find(c => c.key === key)!;
          profile.companions[seat] = c.key;
          (profile.companionSpecs ??= {})[seat] = specsFor(c).find(s => s.index === Number(index))!.index;
          remember(); refresh();
        },
      });
      strip.el.classList.add('dr-comp-seg');
      return h('div',{class:'dr-comp-row'},label,strip.el,h('small',{class:'dr-comp-name'},companionName(picked.key,ordinals[seat])));
    }
    if (options.length < 2) {
      return h('div', { class: 'dr-comp-row', style: roleStyle(picked) }, label,
        h('span', { class: 'dr-comp-one', 'data-k': 'comp-' + seat + '-' + picked.key }, h('b', null, className(picked)), ' \u00B7 ' + companionName(picked.key, ordinals[seat])));
    }
    return h('div', { class: 'dr-comp-row' }, label,
      h('div', { class: 'dr-seg dr-choice dr-role-switch dr-comp-seg', 'data-k': 'comp-' + seat, role: 'radiogroup', 'aria-label': tr('play.companionSeat', { seat: seatLabel }) }, options.map((c) => {
        const on = c.key === picked.key;
        const specs = specsFor(c).filter(s => s.role === role && s.ai === 'ready');
        const spec = specs.find(s => s.index === profile.companionSpecs?.[seat]) ?? specs[0];
        const name = companionName(c.key, on ? ordinals[seat] : undefined);
        return h('button', {
          class: 'dr-seg-btn' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on), style: roleStyle(c),
          'data-k': 'comp-' + seat + '-' + c.key, 'data-value': `${c.key}:${spec.index}`, title: tr('play.companionClass', { name: name, cls: className(c) }),
          onclick: () => {
            if (on) return;
            profile.companions[seat] = c.key;
            ctx.sfx('click');
            remember();
            refresh();
          },
        }, className(c), h('small', null, name));
      })));
  }

  const start = h('button', {
    class: 'dr-btn dr-btn-primary dr-start', type: 'button', 'data-k': 'start', 'data-autofocus': '', disabled: !dungeon,
    onclick: () => {
      if (!dungeon) return;
      ctx.sfx('confirm');
      app.audio.unlock();
      app.startRun({
        dungeonId: dungeon.id, depth: state.depth, role: active.role, spec:active.index,classKey: cls.key, partyMode: state.partyMode,
        companions: state.partyMode === 'party' ? { ...profile.companions } : undefined,
      });
    },
  },
  h('span', null, tr('play.enterTheDungeon')),
  h('small', null, tr('play.depth', { name: className(cls), value: (dungeon ? dungeonName(dungeon) : ''), depth: state.depth })));

  const setup = h('section', { class: 'dr-panel dr-setup', ...plate('plate.sortie'), 'aria-label': tr('play.runSetup') },
    h('h2', { class: 'dr-h2' }, tr('play.dungeon')),
    dungeonCards,
    dungeon && h('p', { class: 'dr-mode-line' }, tr('route.brief', { time: fmtClock(app.timeLimitFor(dungeon.id, state.depth)), boss: finalBossName(dungeon) })),
    brief && h('p', { class: 'dr-mode-line' }, tr('route.first', { job: tr(brief.first.instruction) })),
    dungeon && (dungeon.id.startsWith('gw.') || dungeon.id.startsWith('scene.')) &&
      h('p',{class:'dr-mode-line'},tr('key.flanks')),
    h('div', { class: 'dr-setup-row' },
      h('div', { class: 'dr-setup-depth' }, h('h3', { class: 'dr-h3' }, tr('play.sealDepth')), stepper, h('small',null,tr('sortie.open',{seal:profile.sealDepth}))),
      facts,
    ),
    start,
    dungeon && app.affixesFor(dungeon.id, state.depth).length > 0 && h('div', null,
      h('h3', { class: 'dr-h3' }, tr('play.affixes')), affixList, state.depth>=6?h('small',null,tr('beat.hard')):null),
    h('h3', { class: 'dr-h3' }, tr('play.party')),
    partySeg,
    typeof DUNGEONRUSH_PAGES !== 'undefined' && DUNGEONRUSH_PAGES && h('p', { class: 'dr-muted' }, tr('play.pagesLanNote')),
    h('p', { class: 'dr-muted dr-mode-line' }, tr(PARTY_COPY[state.partyMode].line)),
    companions ? h('h3', { class: 'dr-h3' }, tr('play.companions')) : null,
    companions,
    companions && h('p',{class:'dr-muted'},tr('sortie.loanNote')),
    companions && Object.values(plan).every(gear => Object.values(gear).every(p => p.source === 'standard')) && h('p',null,tr('sortie.loanEmpty')),
    state.partyMode === 'solo'
      ? h('div', { class: 'dr-oath', style: roleStyle(cls), 'data-k': 'oath' },
        h('b', null, tr('play.loneVigil')),
        h('p', null, vigilText(active.role)))
      : null,
  );

  picker.append(h('button',{type:'button',class:'dr-btn','data-k':'lan',onclick:()=>app.openLan?.()},tr('lan.entry')));
  const identity = h('figure', { class: 'dr-hero-card', ...plate('plate.banner') },
    portrait(cls.key, active.index, 'dr-hero-portrait'),
    h('figcaption', null, h('small', null, roleLabel(active.role)), h('b', null, className(cls)),
      h('span', null, specName(cls, active))),
    h('img', { class: 'dr-hero-model', src: `./classes/${cls.key}.webp`, alt: className(cls), width: 240, height: 300 }));
  return h('div', { class:'dr-play dr-sortie' },identity,picker,presets,setup);
}
