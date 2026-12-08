import { LeashStrip } from './leash';
import {getStatus,hasStatusDef} from '../../core/registry';
import {slotAction,detonationReady,readyEdge} from '../../view/cues';
import {interactPrompt} from '../beatLabels';
import { iconArt, roleArt, resourceArt } from '../iconArt';
import {laterBossSigns,signFrame,signStrip} from '../../mechanics/signs';
import {glyph} from '../glyphs/mech';
import {tokenLabel} from '../screens/folio';
import type {Settings} from '../../core/types';
import { abilityName, classText, className, entityName } from '../content';
import type { LabelKey } from '../../i18n/types';
import { t as tr } from '../../i18n';
/** HUD unit frames: player frame + action bar, party frames, boss frame, target frame. */
import type { ReplicatedEntity, ISessionView, SlotKey } from '../../core/types';
import { EQUIPPED_SLOTS } from '../../core/types';
import { spenderCosts } from '../../core/abilityTags';
import { specsFor } from '../../core/specs';
import { tc } from '../../i18n/messages';
import type { UiCtx } from '../context';
import { abilityGlyph, classDefOf, roleStyle } from '../components';
import { Bar, CssVar, flag, h, pulse, show, Txt } from '../dom';
import { fmtCooldown, prettyId, useFailText } from '../format';
import { CastBar, CooldownTxt, findAbility, HpBar, StatusStrip, statusLook } from './parts';

// ───────────── player frame + action bar ─────────────

export function bossBreakVisible(e: Pick<ReplicatedEntity,'statuses'>, now: number): boolean {
  return e.statuses.some(s => s.id === 'st.staggered' || (s.id === 'st.bared' && (s.breakUntil ?? 0) > now));
}

interface SlotView {
  wasCooling?: boolean;
  readyTimer?: number;
  key: SlotKey;
  el: HTMLElement;
  icon: HTMLElement;
  cd: CssVar;
  cdText: CooldownTxt;
  charges: Txt;
  keyLabel: Txt;
  captions: HTMLElement;
  steps: HTMLElement[];
  shownStep: number;
  pipsEl: HTMLElement;
  pips: HTMLElement[];
  /** ability ids that resolve to this slot (basic chain steps included) */
  ids: string[];
}

export class PlayerHud {
  readonly el: HTMLElement;
  private readonly hp = new HpBar('dr-player-hp', true);
  private readonly res: Bar;
  private readonly resText: Txt;
  private readonly resName: HTMLElement;
  private readonly statuses = new StatusStrip('dr-player-st', 10);
  private readonly cast = new CastBar('dr-player-cast', 0.25);
  private readonly slots: SlotView[] = [];
  private readonly slotOf = new Map<string, SlotView>();
  private readonly failText: Txt;
  private readonly failEl: HTMLElement;
  private readonly bars: HTMLElement;
  private failTimer = 0;
  private resourceName = '';
  private readonly prompt=new Txt(h('div',{class:'dr-interact-prompt',style:'text-align:center;color:#d8f27a'}));
  private costs:number[]=[];
  private readonly ticks=h('span',{class:'dr-spender-ticks','aria-hidden':'true'});
  private readonly gauge=h('div',{class:'dr-gauge'});
  private readonly leash=new LeashStrip();
  private gaugePips: HTMLElement[] = [];
  private gaugeStatus='';
  private gaugeStates?:string[];

  constructor(private readonly ctx: UiCtx) {
    this.res = new Bar('dr-res', 'dr-res-fill');
    const resTextEl = h('span', { class: 'dr-res-text' });
    const resNameEl = h('span', { class: 'dr-res-name' });
    this.res.el.append(this.ticks,resNameEl, resTextEl);
    this.resText = new Txt(resTextEl);
    this.resName = resNameEl;
    this.failEl = h('div', { class: 'dr-fail', 'aria-live': 'polite' });
    this.failText = new Txt(this.failEl);
    const bar = h('div', { class: 'dr-actionbar' });
    for (const key of EQUIPPED_SLOTS) {
      const icon = h('span', { class: 'dr-slot-icon' });
      const cdText = h('span', { class: 'dr-slot-cdtext' });
      const charges = h('span', { class: 'dr-slot-charges' });
      const keyLabel = h('kbd', { class: 'dr-slot-key' });
      const pipsEl = h('span', { class: 'dr-slot-pips' });
      const el = h('div', { class: 'dr-slot dr-slot-' + key }, icon, h('span', { class: 'dr-slot-sweep' }), cdText, keyLabel, charges, pipsEl);
      const captions = h('div', { class: 'dr-skill-captions' });
      bar.appendChild(h('div', { class: 'dr-skill' }, el, captions));
      this.slots.push({
        key, el, icon, cd: new CssVar(el, '--cd', 0.004), cdText: new CooldownTxt(new Txt(cdText)), charges: new Txt(charges), keyLabel: new Txt(keyLabel),
        captions, steps: [], shownStep: 0, pipsEl, pips: [], ids: [],
      });
    }
    this.bars = h('div', { class: 'dr-player-bars' }, this.hp.el);
    this.el = h('div', { class: 'dr-player' },
      this.cast.el,
      this.statuses.el,
      this.bars,
      this.failEl,
      this.res.el,this.gauge,this.leash.el,
      this.prompt.el,bar,
    );
  }

  refreshKeyLabels(): void {
    for (const slot of this.slots) slot.keyLabel.set(this.ctx.app.input.label(slot.key));
  }

  bind(session: ISessionView): void {
    this.refreshKeyLabels();
    const p = session.player;
    const cls = classDefOf(this.ctx, session.options.classKey, session.options.role) ?? this.ctx.app.meta.getClass(session.options.role);
    this.el.setAttribute('style', roleStyle(cls));
    this.resourceName = classText(cls,'resourceName');
    const spec=specsFor(cls).find(s=>s.id===p.specId);
    if(spec?.resourceName)this.resourceName=tc('class',cls.id,`spec.${spec.index}.resourceName`,spec.resourceName);
    this.resName.replaceChildren(resourceArt(cls, spec), this.resourceName);this.res.el.title=this.resourceName;
    this.costs=spenderCosts(p.abilities.map(a=>a.def));
    this.ticks.replaceChildren(...this.costs.map(cost=>h('i',{style:`left:${100*cost/Math.max(1,p.stats.maxResource)}%`})));
    this.gaugeStatus=spec?.gauge?.status??(cls.key==='paladin'&&spec?.index===0?'st.pal.guard':'');
    this.gaugeStates=spec?.gauge?.states;
    const max=spec?.gauge?.max??(this.gaugeStatus?3:0);
    this.gaugePips = Array.from({length:max}, () => h('i'));
    this.gauge.replaceChildren(...this.gaugePips);
    if (spec?.gauge) this.gauge.prepend(iconArt('gauge.' + spec.id));
    this.gauge.hidden=!max;this.gauge.title=spec?.gauge ? tc('class',cls.id,`spec.${spec.index}.gauge`,spec.gauge.label) : this.resourceName;
    flag(this.res.el,'is-tally',cls.key==='rogue');
    this.hp.snap();
    this.slotOf.clear();
    for (const s of this.slots) {
      const id = p.loadout[s.key];
      s.ids = [];
      s.wasCooling = false;
      s.readyTimer = 0;
      if (id) {
        // follow the basic chain so every step maps back to the slot
        let cur: string | undefined = id;
        for (let guard = 0; cur && guard < 6 && !s.ids.includes(cur); guard++) {
          s.ids.push(cur);
          cur = findAbility(p, cur)?.comboNext;
        }
      }
      for (const aid of s.ids) this.slotOf.set(aid, s);
      const def = id ? findAbility(p, id) : undefined;
      s.icon.replaceChildren(abilityGlyph(def));
      // Stack chain captions in the same grid cell: switching steps never moves the bar.
      s.steps = s.ids.map((aid, i) => {
        const step = findAbility(p, aid);
        const chips = (step?.hudTags ?? []).map(tag => h('span', { class: 'dr-skill-chip' }, tr(`hud.role.${tag}`)));
        const labels=(step?.hudTags??[]).map(tag=>tr(`hud.role.${tag}`));
        return h('div', { class: 'dr-skill-tags', 'aria-hidden': String(i !== 0), title: step && [abilityName(step),...labels].join(' · ') }, chips,
          chips.length>3?h('span',{class:'dr-more-wide'},tr('hud.chips.more',{n:chips.length-3})):null,
          chips.length>2?h('span',{class:'dr-more-small'},tr('hud.chips.more',{n:chips.length-2})):null);
      });
      s.captions.replaceChildren(...s.steps);
      s.shownStep = 0;
      s.el.title = s.steps[0]?.title ?? '';
      flag(s.el, 'is-empty', !def);
      s.pipsEl.replaceChildren();
      s.pips = [];
      if (s.key === 'basic' && s.ids.length > 1) {
        for (let i = 0; i < s.ids.length; i++) {
          const pip = h('i');
          s.pipsEl.appendChild(pip);
          s.pips.push(pip);
        }
      }
    }
    this.failTimer = 0;
    this.failText.set('');
  }

  update(dt: number, session: ISessionView): void {
    const p = session.player;
    this.leash.update(session,this.ctx.app.paused);
    const st = p.stats;
    this.prompt.set(interactPrompt(session,this.ctx.app.input.actionLabel('interact')));
    this.hp.update(dt, p.hp, st.maxHp, p.shield);
    flag(this.bars, 'is-low', p.alive && p.hp / Math.max(1, st.maxHp) < 0.3);
    const maxRes = st.maxResource > 0 ? st.maxResource : 0;
    this.res.set(maxRes > 0 ? p.resource / maxRes : 0);
    flag(this.res.el,'is-poor',this.costs.length>0 && p.resource<this.costs[0]);
    flag(this.res.el,'is-full',maxRes>0&&p.resource>=maxRes);
    if(this.gaugeStatus){const count=p.statuses.find(s=>s.id===this.gaugeStatus)?.stacks??0;this.gaugePips.forEach((el,i)=>flag(el,'on',this.gaugeStates?p.statuses.some(s=>s.id===this.gaugeStates![i]):i<count));}
    this.resText.set(maxRes > 0 ? Math.floor(Math.max(0, p.resource)) + ' / ' + Math.round(maxRes) : '');
    this.statuses.update(p.statuses);
    this.cast.update(dt, p);

    const haste = 1 + Math.max(-0.75, Number.isFinite(st.haste) ? st.haste : 0);
    const cc = p.stunned || p.silenced || !p.alive;
    const acting = p.action?.abilityId ?? '';
    const selected = p.targetId === null ? undefined : session.world.getEntity(p.targetId);
    const primers =
      selected?.statuses.flatMap((st) => {
        const p = hasStatusDef(st.id) ? getStatus(st.id).primer : undefined;
        return p ? [p] : [];
      }) ?? [];
    for (const s of this.slots) {
      if (!s.ids.length) continue;
      const a = slotAction(p, s.key);
      if (!a) continue;
      const def = a.def;
      const maxCharges = Math.max(1, def.charges ?? 1);
      const cdTotal = def.cooldown > 0 ? def.cooldown / haste : 0;
      const cooling = a.cooldownLeft > 0.001 && cdTotal > 0;
      if (readyEdge(!!s.wasCooling, cooling, s.key === 'ult', !!def.hudTags?.includes('interrupt'))) s.readyTimer = 0.4;
      s.wasCooling = cooling;
      s.readyTimer = Math.max(0, (s.readyTimer ?? 0) - dt);
      flag(s.el, 'is-ready-cue', s.readyTimer > 0);
      flag(s.el, 'is-opportunity', detonationReady(p,a,selected,primers,session.world));
      s.cd.set(cooling ? Math.min(1, a.cooldownLeft / cdTotal) : 0);
      const empty = a.charges <= 0 && cooling;
      s.cdText.set(empty ? a.cooldownLeft : a.lockout > 0 ? a.lockout : -1);
      s.charges.set(maxCharges > 1 ? String(a.charges) : '');
      flag(s.el, 'is-cooling', empty);
      flag(s.el, 'is-poor', (def.cost ?? 0) > p.resource + 1e-6);
      flag(s.el, 'is-locked', a.lockout > 0);
      flag(s.el, 'is-cc', cc);
      flag(s.el, 'is-active', acting !== '' && s.ids.includes(acting));
      if (s.pips.length) {
        // pips lit = chain steps already landed; the finisher pip glows when it is next
        const next = p.comboNext && p.comboTimer > 0 ? s.ids.indexOf(def.id) : -1;
        const step = Math.max(0, next);
        if (step !== s.shownStep) {
          s.steps[s.shownStep].setAttribute('aria-hidden', 'true');
          s.steps[step].setAttribute('aria-hidden', 'false');
          s.el.title = s.steps[step].title;
          s.icon.replaceChildren(abilityGlyph(def));
          s.shownStep = step;
        }
        for (let i = 0; i < s.pips.length; i++) {
          flag(s.pips[i], 'on', next > 0 && i < next);
          flag(s.pips[i], 'next', next > 0 && i === next);
        }
      }
    }
    if (this.failTimer > 0) {
      this.failTimer -= dt;
      if (this.failTimer <= 0) this.failText.set('');
    }
  }

  abilityFired(abilityId: string): void {
    const s = this.slotOf.get(abilityId);
    if (!s || this.ctx.calm()) return;
    pulse(s.el, [{ transform: 'scale(1.12)', filter: 'brightness(1.8)' }, { transform: 'scale(1)', filter: 'brightness(1)' }], 220);
  }

  abilityFailed(abilityId: string, reason: string): void {
    const s = this.slotOf.get(abilityId);
    const text = useFailText(reason, this.resourceName);
    if (!s || !text) return;
    pulse(s.el, [{ boxShadow: '0 0 0 2px rgba(255,90,54,.95)' }, { boxShadow: '0 0 0 2px rgba(255,90,54,0)' }], 380);
    this.failText.set(text);
    this.failTimer = 1.1;
  }

  interrupted(): void {
    this.cast.interrupted();
  }
}

// ───────────── party frames ─────────────

interface MemberView { id: number; el: HTMLElement; hp: HpBar; name: Txt; state: Txt; st: StatusStrip; key: number }

export class PartyFrames {
  readonly el: HTMLElement;
  private views: MemberView[] = [];
  private signature = -1;
  /** the world the frames were built for: a new run reuses entity ids, so the id key alone cannot tell two parties apart */
  private world: unknown = null;

  constructor(private readonly ctx: UiCtx) {
    this.el = h('div', { class: 'dr-party', 'aria-label': tr('hud.party') });
  }

  update(dt: number, session: ISessionView): void {
    const w = session.world;
    // membership key: count and id sum (party members are only ever added, never swapped mid-run)
    let count = 0;
    let idSum = 0;
    for (const e of w.entities) {
      if (e.team === 'party' && e.kind !== 'enemy') {
        count++;
        idSum += e.id;
      }
    }
    const sig = count * 1e7 + idSum;
    if (sig !== this.signature || w !== this.world) {
      this.world = w;
      this.rebuild(session, sig);
    }
    show(this.el, this.views.length > 1);
    const respawns = session.run.respawns;
    for (const v of this.views) {
      const e = w.getEntity(v.id);
      if (!e) continue;
      if(session.networked){const name=e.kind==='player'?e.name:entityName(e);v.name.set(e.id===session.playerId?tr('hud.you',{name}):name);const badge=v.el.querySelector<HTMLElement>('.dr-ai-badge');if(badge)badge.hidden=e.kind!=='companion';}
      const down = e.downed || !e.alive;
      v.hp.update(dt, down ? 0 : e.hp, e.stats.maxHp, down ? 0 : e.shield, 'none');
      flag(v.el, 'is-down', down);
      const r = respawns[e.id];
      const pct = Math.round((e.hp / Math.max(1, e.stats.maxHp)) * 100);
      const key = down ? (r !== undefined && r > 0 ? -1000 - Math.ceil(r * 10) : -1) : pct;
      if (key !== v.key) {
        v.key = key;
        v.state.set(down ? (r !== undefined && r > 0 ? tr('hud.rising', { value: fmtCooldown(r) }) : tr('hud.down')) : pct + '%');
      }
      flag(v.el, 'is-low', !down && e.hp / Math.max(1, e.stats.maxHp) < 0.35);
      v.st.update(e.statuses, true);
    }
  }

  private rebuild(session: ISessionView, sig: number): void {
    this.signature = sig;
    this.views = [];
    this.el.replaceChildren();
    const members = session.world.entities.filter((e) => e.team === 'party' && e.kind !== 'enemy');
    members.sort((a, b) => (a.id === session.playerId ? -1 : b.id === session.playerId ? 1 : a.id - b.id));
    for (const e of members) {
      const nameEl = h('span', { class: 'dr-pf-name' });
      const stateEl = h('span', { class: 'dr-pf-state' });
      const hp = new HpBar('dr-pf-hp', false);
      const st = new StatusStrip('dr-pf-st', 4);
      const role = e.role;
      const cls = classDefOf(this.ctx, e.classKey, role);
      const el = h('div', { class: 'dr-pf' + (e.id === session.playerId ? ' is-you' : ''), style: cls ? roleStyle(cls) : '' },
        h('span', { class: 'dr-pf-role', 'aria-hidden': 'true' }, role ? roleArt(role) : '?'),
        h('div', { class: 'dr-pf-main' }, h('div', { class: 'dr-pf-top' }, nameEl,session.networked?h('small',{class:'dr-ai-badge'},tr('lan.aiTag')):null, stateEl), hp.el, st.el));
      const v: MemberView = { id: e.id, el, hp, name: new Txt(nameEl,true), state: new Txt(stateEl), st, key: NaN };
      // companions are named people; the class beside the name tells two classes of one seat apart
      v.name.set(e.id === session.playerId ? tr('hud.you', { name: entityName(e) }) : cls && cls.name !== e.name ? entityName(e) + ' \u00B7 ' + className(cls) : entityName(e));
      this.el.appendChild(el);
      this.views.push(v);
    }
  }
}

// ───────────── boss frame ─────────────

function frameSigns(el:HTMLElement,session:ISessionView,e:ReplicatedEntity,place:'boss'|'target',mode:Settings['enemySigns']) {
  const ids=signStrip(e,session.player.role??'dps',session.options.depth,place,true,mode);
  const dim=place==='boss'?laterBossSigns(e,session.run.bossPhase):new Set<string>();
  const key=ids.map(id=>id+':'+signFrame(e,id)+':'+dim.has(id)).join('|');
  if(el.dataset.signs===key)return;
  el.replaceChildren(...ids.map(id=>{const state=signFrame(e,id),svg=glyph(id,tokenLabel(id));svg.dataset.frame=state;if(dim.has(id))svg.style.opacity='.4';return svg;}));el.dataset.signs=key;
}
export class BossFrame {
  private readonly signs=h('span',{class:'dr-folio-glyphs'});
  readonly el: HTMLElement;
  private readonly hp = new HpBar('dr-boss-hp', true);
  private readonly name: Txt;
  private readonly title: Txt;
  private readonly phaseLabel: Txt;
  private readonly pips: HTMLElement;
  private readonly stagger: Bar;
  private readonly chips: { enrage: HTMLElement; broken: HTMLElement };
  private readonly cast = new CastBar('dr-boss-cast');
  private bossId: number | null = null;
  private phaseName = '';
  private pipCount = -1;
  private lastPhase = -1;

  constructor() {
    const nameEl = h('span', { class: 'dr-boss-name' });
    const titleEl = h('span', { class: 'dr-boss-title' });
    const phaseEl = h('span', { class: 'dr-boss-phase' });
    this.pips = h('span', { class: 'dr-boss-pips', 'aria-hidden': 'true' });
    this.stagger = new Bar('dr-stagger', 'dr-stagger-fill');
    this.chips = {
      enrage: h('span', { class: 'dr-boss-chip is-enrage', hidden: true }, tr('hud.enraged')),
      broken: h('span', { class: 'dr-boss-chip is-broken', hidden: true }, tr('hud.brokenDamage')),
    };
    this.name = new Txt(nameEl,true);
    this.title = new Txt(titleEl);
    this.phaseLabel = new Txt(phaseEl,true);
    this.el = h('div', { class: 'dr-boss', hidden: true },
      h('div', { class: 'dr-boss-head' }, h('span', { class: 'dr-boss-names' }, titleEl, nameEl,this.signs), h('span', { class: 'dr-boss-right' }, phaseEl, this.pips)),
      this.hp.el,
      h('div', { class: 'dr-boss-sub' }, h('span', { class: 'dr-stagger-wrap' }, h('small', null, tr('hud.break')), this.stagger.el), this.chips.enrage, this.chips.broken),
      this.cast.el,
    );
  }

  engage(id: number, title?: string): void {
    if (this.bossId !== id) {
      this.hp.snap();
      this.phaseName = '';
      this.lastPhase = -1;
    }
    this.bossId = id;
    if (title !== undefined) this.title.set(title);
  }

  setPhaseName(id: number, name: string | undefined): void {
    if (id !== this.bossId) this.engage(id);
    this.phaseName = name ?? '';
    this.lastPhase = -1;
  }

  interrupted(id: number): void {
    if (id === this.bossId) this.cast.interrupted();
  }

  get id(): number | null {
    return this.bossId;
  }

  update(dt: number, session: ISessionView,mode?:Settings['enemySigns']): void {
    const run = session.run;
    const id = run.bossId;
    const e = id !== null ? session.world.getEntity(id) : undefined;
    const visible = !!e && e.alive && run.phase === 'active';
    show(this.el, visible);
    if (!visible || !e || id === null) return;
    if (this.bossId !== id) this.engage(id);
    frameSigns(this.signs,session,e,'boss',mode);
    this.name.set(entityName(e));
    flag(this.hp.el, 'is-bared', e.bared);
    this.hp.update(dt, e.hp, e.stats.maxHp, e.shield, 'pct');
    const of = Math.max(1, run.bossPhases | 0);
    if (of !== this.pipCount) {
      this.pipCount = of;
      this.pips.replaceChildren();
      for (let i = 0; i < of; i++) this.pips.appendChild(h('i'));
      this.lastPhase = -1;
    }
    const phase = Math.max(1, Math.min(of, run.bossPhase | 0));
    if (phase !== this.lastPhase) {
      this.lastPhase = phase;
      for (let i = 0; i < this.pips.children.length; i++) flag(this.pips.children[i], 'on', i < phase);
      this.phaseLabel.set(of > 1 ? (this.phaseName ? this.phaseName : tr('hud.phaseOf', { phase, of })) : '');
    }
    const poise = e.stats.poise;
    const broken = bossBreakVisible(e, session.world.time);
    let enraged = false;
    for (const s of e.statuses) {
      if (statusLook(s.id).enrage) enraged = true;
    }
    this.stagger.set(broken ? 1 : poise > 0 ? e.stagger / poise : 0);
    flag(this.el, 'has-poise', poise > 0);
    show(this.chips.broken, broken);
    show(this.chips.enrage, enraged);
    flag(this.el, 'is-broken', broken);
    flag(this.el, 'is-enraged', enraged);
    this.cast.update(dt, e);
  }
}

// ───────────── target frame ─────────────

const TIER_LABEL: Record<string, LabelKey> = { minion: 'hud.minion', normal: 'hud.foe', elite: 'hud.elite', miniboss: 'hud.guardian', boss: 'hud.boss' };

export class TargetFrame {
  private readonly signs=h('span',{class:'dr-folio-glyphs'});
  readonly el: HTMLElement;
  private readonly hp = new HpBar('dr-target-hp', true);
  private readonly name: Txt;
  private readonly tier: Txt;
  private readonly st = new StatusStrip('dr-target-st', 6);
  private readonly cast = new CastBar('dr-target-cast');
  private targetId: number | null = null;

  constructor() {
    const nameEl = h('span', { class: 'dr-target-name' });
    const tierEl = h('span', { class: 'dr-target-tier' });
    this.name = new Txt(nameEl,true);
    this.tier = new Txt(tierEl);
    this.el = h('div', { class: 'dr-target', hidden: true },
      h('div', { class: 'dr-target-head' }, nameEl, tierEl,this.signs), this.hp.el, this.st.el, this.cast.el);
  }

  interrupted(id: number): void {
    if (id === this.targetId) this.cast.interrupted();
  }

  update(dt: number, session: ISessionView,mode?:Settings['enemySigns']): void {
    const p = session.player;
    const id = p.targetId;
    const e: ReplicatedEntity | undefined = id !== null ? session.world.getEntity(id) : undefined;
    const visible = !!e && e.alive && e.team === 'hostile' && e.id !== session.run.bossId;
    show(this.el, visible);
    if (!visible || !e) {
      this.targetId = null;
      return;
    }
    frameSigns(this.signs,session,e,'target',mode);
    if (e.id !== this.targetId) {
      this.targetId = e.id;
      this.hp.snap();
      this.name.set(entityName(e) || prettyId(e.defId));
      const tier = e.tier ?? 'normal';
      this.tier.set(TIER_LABEL[tier] ? tr(TIER_LABEL[tier]) : prettyId(tier));
      this.el.dataset.tier = tier;
    }
    flag(this.hp.el, 'is-bared', e.bared);
    this.hp.update(dt, e.hp, e.stats.maxHp, e.shield, 'value');
    this.st.update(e.statuses, true);
    this.cast.update(dt, e);
  }
}

