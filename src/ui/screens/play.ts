import { sealDepth } from '../../core/sealDepth';
import { targetItemLevel } from '../../run/sealPressure';
import { illustration, plate, portrait } from '../astraArt';
import { specArt } from '../composedArt';
import { choiceStrip } from '../choiceStrip';
import { iconArt, roleArt, resourceArt } from '../iconArt';
import { presetPanel } from './presetEditor';
import { frameIcon, type FrameMark } from '../frameIcon';
import { sortieParty } from './sortieParty';
import { abilityDesc, abilityName, affixDesc, affixName, className, classText, dungeonBlurb, dungeonName, finalBossName, initial } from '../content';
import { specDescription, specResource } from './skillPicker';
import {specOf} from '../../core/specs';
import {companionSpec, resolveCompanion} from '../../core/party';
import {EQUIPPED_SLOTS} from '../../core/types';
import {specEditor,specName} from './specEditor';
import { tn } from '../i18n-dom';
import { t as tr } from '../../i18n';
/** Hub "Play" tab: class picker (cards grouped by seat), class kit, dungeon + Seal depth + party mode + companions, Start. */
import type { ClassDef, ClassKey, DungeonInfo } from '../../core/types';
import { companionSeats } from '../../core/types';
import type { UiCtx } from '../context';
import { abilityFacts, abilityGlyph, abilityTip, classesInSeat, registeredClasses, roleStyle, slotName, tagChips } from '../components';
import { h } from '../dom';
import { fmtClock, hex, roleLabel, ROLE_ORDER, rgbTriplet } from '../format';
import { newItemCount, type HubState, type HubTab } from './state';
import { routeBrief } from '../routeBrief';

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
    const card = h('button', {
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
    ctx.tip.bind(card, () => h('div', { class: 'dr-tip-body' },
      h('b', { class: 'dr-tip-title' }, className(cls)), h('span', null, classText(cls, 'tagline')),
      h('small', null, tr('play.xpToLevel', { xp: Math.floor(prog.xp), need, level: prog.level + 1 }))));
    return card;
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
    const name = dungeonName(d);
    const record = best > 0 ? tr('play.bestDepth', { best }) : tr('play.notYetSealed');
    const card = h('button', {
      class: 'dr-dungeon' + (on ? ' is-on' : ''), type: 'button', role: 'radio', 'aria-checked': String(on),
      'aria-label': name, 'data-k': 'dg-' + d.id,
      style: '--accent:' + hex(d.theme.glow) + ';--accent-rgb:' + rgbTriplet(d.theme.glow),
      onclick: () => {
        if (on) return;
        state.dungeonId = d.id; ctx.sfx('click'); remember(); refresh();
      },
    }, illustration('route.' + d.id, 'dr-route-stamp', true), h('span', { class: 'dr-dungeon-name' }, name));
    ctx.tip.bind(card, () => h('div', { class: 'dr-tip-body' }, h('b', { class: 'dr-tip-title' }, name),
      h('p', null, dungeonBlurb(d)), h('small', { class: 'dr-tip-facts' }, finalBossName(d) + ' · ' + record)));
    return card;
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

  const fact = (mark: FrameMark, label: string, value: string) => h('span', { class: 'dr-route-fact', title: label },
    frameIcon(mark), h('span', null, h('small', null, label), h('b', null, value)));
  const route = h('section', { class: 'dr-panel dr-setup dr-game-frame', 'data-scroll': 'route', 'aria-label': tr('play.runSetup') });
  if (dungeon) {
    const limit = app.timeLimitFor(dungeon.id, state.depth), affixes = app.affixesFor(dungeon.id, state.depth);
    const best = profile.bestDepth[dungeon.id] ?? 0;
    const notes = h('details', { class: 'dr-field-note' }, h('summary', null, tr('sortie.routeNotes')),
      h('p', null, dungeonBlurb(dungeon)), h('p', null, tr('route.brief', { time: fmtClock(limit), boss: finalBossName(dungeon) })),
      (dungeon.id.startsWith('gw.') || dungeon.id.startsWith('scene.')) && h('p', null, tr('key.flanks')),
      h('p', null, tr('sortie.open', { seal: profile.sealDepth })),
      dungeon.recommendedDepth && h('p', null, tr('play.recommendedFrom', { depth: dungeon.recommendedDepth })),
      h('p', null, best ? tr('play.bestDepth', { best }) : tr('play.notYetSealed')),
      h('p', null, tr('route.tiers', { two: fmtClock(limit * .8), three: fmtClock(limit * .6) })),
      state.depth >= 3 && h('p', null, tr('play.sealEquipment') + ' · ' + targetItemLevel(state.depth) + ' · ' + tr(state.depth >= 5 ? 'play.deepEquipment' : 'play.lowEquipment')),
      !affixes.length && h('p', null, tr('play.noAffixesAtThisDepth')),
      state.depth >= 6 && h('p', null, tr('beat.hard')));
    const first = brief && tr('route.first', { job: tr(brief.first.instruction) });
    route.append(h('figure', { class: 'dr-route-banner' }, illustration('route.' + dungeon.id, 'dr-route-matte'),
      h('figcaption', null, h('small', null, frameIcon('flag'), tr('play.dungeon')),
        h('h2', null, dungeonName(dungeon)), h('span', null, iconArt('ui.boss', '◆'), finalBossName(dungeon)))));
    route.append(h('div', { class: 'dr-route-readout' },
      fact('clock', tr('play.timeLimit'), fmtClock(limit)), fact('skull', tr('play.deathLimit'), String(app.deathLimitFor(state.depth, state.partyMode))),
      ...affixes.map(a => {
        const chip = h('span', { class: 'dr-affix dr-route-affix', tabIndex: 0, title: affixDesc(a) },
          iconArt(a.id, a.icon ?? '✦'), affixName(a));
        ctx.tip.bind(chip, () => h('div', { class: 'dr-tip-body' }, h('b', { class: 'dr-tip-title' }, affixName(a)), affixDesc(a)));
        notes.append(h('p', null, affixName(a) + ' · ' + affixDesc(a)));
        return chip;
      })),
      h('div', { class: 'dr-route-brief' }, first && h('p', { class: 'dr-first-job' }, frameIcon('flag'), first), notes));
  }
  route.append(h('div', { class: 'dr-atlas-head' }, h('h3', null, tr('sortie.routes')), h('span', null, String(dungeons.length))), dungeonCards);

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
  h('span', { class: 'dr-start-title' }, frameIcon('play'), tr('play.enterTheDungeon')),
  h('small', null, tr('play.depth', { name: className(cls), value: (dungeon ? dungeonName(dungeon) : ''), depth: state.depth })));

  const launch = h('footer', { class: 'dr-launch dr-game-frame' },
    h('div', { class: 'dr-launch-label' }, frameIcon('seal'), h('span', null, tr('play.sealDepth'))), stepper, start);
  const identity = h('figure', { class: 'dr-hero-card', ...plate('plate.banner') },
    portrait(cls.key, active.index, 'dr-hero-portrait'),
    h('figcaption', null, h('small', null, roleArt(active.role), roleLabel(active.role)), h('b', null, className(cls)),
      h('span', null, specName(cls, active) + ' · ' + tr('play.lv', { level: profile.roles[cls.key].level }))),
    h('img', { class: 'dr-hero-model', src: `./classes/${cls.key}.webp`, alt: className(cls), width: 240, height: 300 }));
  const pane = state.sortiePane ?? 'route';
  const panes = choiceStrip(ctx, { kind: 'segments', key: 'sortie-pane', label: tr('play.runSetup'), value: pane,
    options: ([['route', 'flag', 'sortie.routes'], ['class', 'gear', 'ui.class'], ['party', 'party', 'play.party']] as const).map(([value, mark, key]) => ({
      value, label: tr(key), face: h('span', { class: 'dr-mode-face' }, frameIcon(mark), tr(key)),
    })), onPick: value => { state.sortiePane = value; refresh(); },
  }).el;
  return h('div', { class: 'dr-play dr-sortie', 'data-pane': pane }, identity, panes,
    h('section', { class: 'dr-class-bench dr-game-frame', 'data-scroll': 'class' }, picker, presets), route, sortieParty(ctx, state, active.role, refresh), launch);
}
