import {specResource} from '../screens/skillPicker';
import { illustration } from '../astraArt';
import { LeashStrip } from './leash';
import {getStatus,hasStatusDef} from '../../core/registry';
import {slotAction,detonationReady,readyEdge} from '../../view/cues';
import {interactPrompt} from '../beatLabels';
import {bossThresholds} from '../../bosses/brain';
import {symbol,glyph} from '../glyphs';
import { iconArt, roleArt, resourceArt } from '../iconArt';
import {laterBossSigns,signFrame,signStrip} from '../../mechanics/signs';
import {glyph as mechanicGlyph} from '../glyphs/mech';
import {tokenLabel} from '../screens/folio';
import type {Settings} from '../../core/types';
import { abilityName, classText, className, entityName } from '../content';
import type { LabelKey } from '../../i18n/types';
import { t as tr } from '../../i18n';
/** HUD unit frames: player frame + action bar, party frames, boss frame, target frame. */
import type { AbilityDef, ReplicatedEntity, ISessionView, SlotKey } from '../../core/types';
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
  private readonly statuses: StatusStrip;
  private readonly cast = new CastBar('dr-player-cast', 0.25);
  private readonly slots: SlotView[] = [];
  private readonly slotOf = new Map<string, SlotView>();
  private readonly failText: Txt;
  private readonly failEl: HTMLElement;
  private readonly bars: HTMLElement;
  private readonly loose=h('span',{class:'dr-loose',hidden:true},glyph(symbol('knot'),tr('hud.loose'),16),h('b'));
  private looseCount=-1;
  private failTimer = 0;
  private resourceName = '';
  private readonly prompt=new Txt(h('div',{class:'dr-interact-prompt','aria-live':'polite','aria-atomic':'true'}));
  private costs:number[]=[];
  private readonly ticks=h('span',{class:'dr-spender-ticks','aria-hidden':'true'});
  private readonly gauge=h('div',{class:'dr-gauge'});
  private readonly leash=new LeashStrip();
  private gaugePips: HTMLElement[] = [];
  private gaugeStatus='';
  private gaugeStates?:string[];

  constructor(private readonly ctx: UiCtx) {
    this.statuses = new StatusStrip('dr-player-st', 10, false, ctx.tip);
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
    this.bars = h('div', { class: 'dr-player-bars' }, this.hp.el,this.loose);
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
    if(spec)this.resourceName=specResource(cls,spec);
    this.res.el.dataset.direction=(spec?.resourceStart??cls.resourceStart)==='empty'?'build':'pool';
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
      s.wasCooling = false;
      s.readyTimer = 0;
      const chain: AbilityDef[] = [];
      let step = id ? findAbility(p, id) : undefined;
      while (step && chain.length < 6 && !chain.includes(step)) {
        chain.push(step);
        step = step.comboNext ? findAbility(p, step.comboNext) : undefined;
      }
      s.ids = chain.map(a => a.id);
      for (const aid of s.ids) this.slotOf.set(aid, s);
      const def = chain[0];
      s.icon.replaceChildren(abilityGlyph(def));
      // Stack chain captions in the same grid cell: switching steps never moves the bar.
      s.steps = chain.map((ability, i) => {
        const tags = ability.hudTags ?? [];
        const name = abilityName(ability);
        const title = [name, ...tags.map(tag => tr(`hud.role.${tag}`))].join(' · ');
        const words = tags.filter(tag => tag !== 'charge' && tag !== 'channel').map(tag => tr(`hud.role.${tag}`));
        if (!words.length) words.push(name);
        const timing = ability.channel || tags.includes('channel') ? 'channel' : tags.includes('charge') ? 'charge' : undefined;
        return h('div', { class: 'dr-skill-tags', role: 'group', title, 'aria-label': title, 'aria-hidden': String(i !== 0), 'data-timing': timing },
          words.map(word => h('span', { class: 'dr-skill-chip' }, word)),
          words.length > 3 ? h('span', { class: 'dr-more-wide' }, tr('hud.chips.more', { n: words.length - 3 })) : null,
          words.length > 2 ? h('span', { class: 'dr-more-small' }, tr('hud.chips.more', { n: words.length - 2 })) : null);
      });
      s.captions.replaceChildren(...s.steps);
      s.shownStep = 0;
      s.el.title = s.steps[0]?.title ?? '';
      flag(s.el, 'is-empty', !def);
      flag(s.el, 'is-pressed', false);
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
    const count=p.role==='tank'?session.world.entities.reduce((n,e)=>n+Number(e.team==='hostile'&&e.inCombat&&e.alive&&e.targetId!==null&&e.targetId!==p.id),0):0;
    if(count!==this.looseCount){this.looseCount=count;this.loose.lastChild!.textContent=String(count);show(this.loose,count>0);}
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
    const input = this.ctx.app.input;
    const live = p.alive && input.active && !this.ctx.app.paused && !session.options.autoplay;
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
      const rate=haste+(s.key==='ult'?st.crescendo??0:s.key==='dodge'?st.footwork??0:st.cadence??0);
      const cdTotal = def.cooldown/rate;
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
      flag(s.el,'is-flow-next',!!p.flowHint&&p.flowHint.until>=session.world.time&&p.flowHint.id===def.id&&!empty&&!cc&&!a.lockout&&(def.cost??0)<=p.resource);
      flag(s.el, 'is-cooling', empty);
      flag(s.el, 'is-poor', (def.cost ?? 0) > p.resource + 1e-6);
      flag(s.el, 'is-locked', a.lockout > 0);
      flag(s.el, 'is-cc', cc);
      flag(s.el, 'is-pressed', live && !!input.recentPress?.(s.key));
      flag(s.el, 'is-active', input.selectedSlot === s.key || (acting !== '' && s.ids.includes(acting)));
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

interface MemberView { id: number; el: HTMLElement; hp: HpBar; name: Txt; state: Txt; mark: HTMLElement; st: StatusStrip; key: number }

export class PartyFrames {
  readonly el: HTMLElement;
  private views: MemberView[] = [];
  private signature = -1;
  /** the world the frames were built for: a new run reuses entity ids, so the id key alone cannot tell two parties apart */
  private world: unknown = null;

  constructor(private readonly ctx: UiCtx) {
    this.el = h('div', { class: 'dr-party', 'aria-label': tr('hud.party') });
  }

  update(dt: number, session: ISessionView, marked: ReadonlySet<number>): void {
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
      if(session.networked){const name=e.kind==='player'?e.name:entityName(e);v.name.set(e.id===session.playerId?tr('hud.you',{name}):name);const badge=v.el.querySelector<HTMLElement>('.dr-ai-badge');if(badge)badge.hidden=e.kind!=='companion';const link=v.el.querySelector<HTMLElement>('.dr-link-badge');if(link)link.hidden=e.kind!=='player';}
      const down = e.downed || !e.alive;
      v.hp.update(dt, down ? 0 : e.hp, e.stats.maxHp, down ? 0 : e.shield, 'none');
      show(v.mark, !down && marked.has(e.id));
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
      const mark = h('strong', { class: 'dr-pf-mark', hidden: true }, tr('hud.markBadge'));
      const hp = new HpBar('dr-pf-hp', false);
      const st = new StatusStrip('dr-pf-st', 3, true, this.ctx.tip);
      const role = e.role;
      const cls = classDefOf(this.ctx, e.classKey, role);
      const el = h('div', { class: 'dr-pf' + (e.id === session.playerId ? ' is-you' : ''), style: cls ? roleStyle(cls) : '' },
        cls && illustration(`face.${cls.key}.${specsFor(cls).find(s => s.id === e.specId)?.index ?? 0}`, 'dr-member-portrait'),
        h('span', { class: 'dr-pf-role', 'aria-hidden': 'true' }, role ? roleArt(role) : null,role==='dps'?h('small',{class:'dr-seat-pips'},Array.from({length:e.partySeat==='dps3'?3:e.partySeat==='dps2'?2:1},()=>h('i'))):null),
        h('div', { class: 'dr-pf-main' }, h('div', { class: 'dr-pf-top' }, mark, nameEl,session.networked?h('small',{class:'dr-ai-badge'},glyph(symbol('star'),tr('lan.aiTag'),16)):null,session.networked&&e.id!==session.playerId?h('small',{class:'dr-link-badge',hidden:e.kind!=='player'},glyph(symbol('chain'),tr('lan.human'),16)):null, stateEl), hp.el, st.el));
      const v: MemberView = { id: e.id, el, hp, name: new Txt(nameEl,true), state: new Txt(stateEl), mark, st, key: NaN };
      // companions are named people; the class beside the name tells two classes of one seat apart
      v.name.set(e.id === session.playerId ? tr('hud.you', { name: entityName(e) }) : cls && cls.name !== e.name ? entityName(e) + ' \u00B7 ' + className(cls) : entityName(e));
      this.el.appendChild(el);
      this.views.push(v);
    }
  }
}

// ───────────── boss frame ─────────────

function updateFoePortrait(holder: HTMLElement, id: string): void {
  if (holder.dataset.foe === id) return;
  holder.dataset.foe = id;
  const art = illustration('foe.' + id);
  holder.replaceChildren(...(art ? [art] : []));
  holder.hidden = !art;
}

function frameSigns(el:HTMLElement,session:ISessionView,e:ReplicatedEntity,place:'boss'|'target',mode:Settings['enemySigns']) {
  const ids=signStrip(e,session.player.role??'dps',session.options.depth,place,true,mode,session.options.partyMode==='solo');
  const dim=place==='boss'?laterBossSigns(e,session.run.bossPhase,session.options.depth,session.options.partyMode==='solo'):new Set<string>();
  const key=ids.map(id=>id+':'+signFrame(e,id)+':'+dim.has(id)).join('|');
  if(el.dataset.signs===key)return;
  el.replaceChildren(...ids.map(id=>{const state=signFrame(e,id),svg=mechanicGlyph(id,tokenLabel(id));svg.dataset.frame=state;if(dim.has(id))svg.style.opacity='.4';return svg;}));el.dataset.signs=key;
}
export class BossFrame {
  private readonly portrait = h('span', { class: 'dr-foe-medallion', hidden: true });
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
  private readonly phaseTicks=h('span',{class:'dr-phase-ticks'});
  private bossId: number | null = null;
  private phaseName = '';
  private readonly adds=h('span',{class:'dr-adds',hidden:true},glyph(symbol('sigil'),tr('hud.adds'),16),h('b'));
  private pipCount = -1;
  private lastPhase = -1;

  constructor() {
    const nameEl = h('span', { class: 'dr-boss-name' });
    const titleEl = h('span', { class: 'dr-boss-title' });
    const phaseEl = h('span', { class: 'dr-boss-phase' });
    this.pips = h('span', { class: 'dr-boss-pips', 'aria-hidden': 'true' });
    this.stagger = new Bar('dr-stagger', 'dr-stagger-fill');
    this.chips = {
      enrage: h('span', { class: 'dr-boss-chip is-enrage', hidden: true },glyph(symbol('horn'),tr('hud.enraged'),24)),
      broken: h('span', { class: 'dr-boss-chip is-broken', hidden: true },glyph(symbol('crack'),tr('hud.brokenDamage'),24)),
    };
    this.hp.el.append(this.phaseTicks);
    this.name = new Txt(nameEl,true);
    this.title = new Txt(titleEl);
    this.phaseLabel = new Txt(phaseEl,true);
    this.el = h('div', { class: 'dr-boss', hidden: true },
      h('div', { class: 'dr-boss-head' }, this.portrait, h('span', { class: 'dr-boss-names' }, titleEl, nameEl,this.signs), h('span', { class: 'dr-boss-right' }, phaseEl,this.pips,this.adds)),
      this.hp.el,
      h('div', { class: 'dr-boss-sub' }, h('span', { class: 'dr-stagger-wrap' }, glyph(symbol('crack'),tr('hud.break'),16), this.stagger.el), this.chips.enrage, this.chips.broken),
      this.cast.el,
    );
  }

  engage(id: number, title?: string): void {
    if (this.bossId !== id) {
      this.hp.snap();
      this.phaseName = '';this.pipCount=-1;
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

  update(dt: number, session: ISessionView,mode?:Settings['enemySigns'], hint?: {id: number; label: string}): void {
    const run = session.run;
    const id = run.bossId;
    const e = id !== null ? session.world.getEntity(id) : undefined;
    const visible = !!e && e.alive && run.phase === 'active';
    show(this.el, visible);
    if (!visible || !e || id === null) return;
    if (this.bossId !== id) this.engage(id);
    updateFoePortrait(this.portrait, e.defId);
    frameSigns(this.signs,session,e,'boss',mode);
    this.name.set(entityName(e));
    flag(this.hp.el, 'is-bared', e.bared);
    this.hp.update(dt, e.hp, e.stats.maxHp, e.shield, 'pct');
    const of = Math.max(1, run.bossPhases | 0);
    if (of !== this.pipCount) {
      this.pipCount = of;
      this.phaseTicks.replaceChildren(...(bossThresholds.get(e.defId)??[]).map(at=>h('i',{style:`left:${at*100}%` })));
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
    const adds=session.world.entities.filter(a=>a.alive&&a.tags.includes('summoner:'+id)).length;show(this.adds,!!adds);if(this.adds.lastChild!.textContent!==String(adds))this.adds.lastChild!.textContent=String(adds);flag(this.el,'is-immune',e.invulnerable);
    const poise = e.stats.poise;
    const broken = bossBreakVisible(e, session.world.time);
    let enraged = false;
    for (const s of e.statuses) {
      if (statusLook(s.id).enrage) enraged = true;
    }
    const window=e.statuses.find(s=>s.id==='st.bared'&&(s.breakUntil??0)>session.world.time);
    this.stagger.set(broken ? Math.min(1,(window?(window.breakUntil!-session.world.time)/window.duration:0)) : poise > 0 ? e.stagger / poise : 0);
    flag(this.el, 'has-poise', poise > 0);
    show(this.chips.broken, broken);
    show(this.chips.enrage, enraged);
    flag(this.el, 'is-broken', broken);
    flag(this.el, 'is-enraged', enraged);
    this.cast.update(dt, e, session.player, hint?.id === e.id ? hint.label : undefined);
  }
}

// ───────────── target frame ─────────────

const TIER_LABEL: Record<string, LabelKey> = { minion: 'hud.minion', normal: 'hud.foe', elite: 'hud.elite', miniboss: 'hud.guardian', boss: 'hud.boss' };

export class TargetFrame {
  private readonly portrait = h('span', { class: 'dr-foe-medallion', hidden: true });
  private readonly signs=h('span',{class:'dr-folio-glyphs'});
  readonly el: HTMLElement;
  private readonly hp = new HpBar('dr-target-hp', true);
  private readonly name: Txt;
  private readonly tier: Txt;
  private readonly st: StatusStrip;
  private readonly cast = new CastBar('dr-target-cast');
  private targetId: number | null = null;
  private readonly threat=h('span',{class:'dr-threat',hidden:true,'aria-label':tr('hud.threatProximity')},[h('i'),h('i'),h('i')]);

  constructor(private readonly ctx:UiCtx) {
    this.st = new StatusStrip('dr-target-st', 6, false, ctx.tip);
    const nameEl = h('span', { class: 'dr-target-name' });
    const tierEl = h('span', { class: 'dr-target-tier' });
    this.name = new Txt(nameEl,true);
    this.tier = new Txt(tierEl);
    this.el = h('div', { class: 'dr-target', hidden: true },
      h('div', { class: 'dr-target-head' }, this.portrait, nameEl,tierEl,this.threat,this.signs), this.hp.el, this.st.el, this.cast.el);
  }

  interrupted(id: number): void {
    if (id === this.targetId) this.cast.interrupted();
  }

  update(dt: number, session: ISessionView,mode?:Settings['enemySigns'], hint?: {id: number; label: string}): void {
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
      updateFoePortrait(this.portrait, e.defId);
      this.hp.snap();
      this.name.set(entityName(e) || prettyId(e.defId));
      const tier = e.tier ?? 'normal';
      const label=tr(TIER_LABEL[tier]);this.tier.el.replaceChildren(...(tier==='minion'||tier==='normal'?[]:[glyph(symbol(tier==='elite'?'crown':tier==='miniboss'?'wall':'horn'),label,24)]));this.tier.el.setAttribute('aria-label',label);
      this.el.dataset.tier = tier;
    }
    flag(this.hp.el, 'is-bared', e.bared);
    this.hp.update(dt, e.hp, e.stats.maxHp, e.shield, 'value');
    const tank=session.world.entities.find(a=>a.role==='tank'&&a.team==='party'&&a.alive);const ratio=tank&&e.threat[tank.id]?(e.threat[p.id]??0)/e.threat[tank.id]:0;
    show(this.threat,!!this.ctx.app.profile.settings.threatProximity&&!!tank&&p.role!=='tank');[.70,.85,.95].forEach((v,i)=>flag(this.threat.children[i],'on',ratio>=v));
    this.st.update(e.statuses, true);
    this.cast.update(dt, e, session.player, hint?.id === e.id ? hint.label : undefined);
  }
}

