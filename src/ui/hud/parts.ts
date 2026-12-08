import { controlWindow, kickWindow } from '../../core/castResponse';
import {anySlotAction,hostileMark} from '../../view/cues';
import {VERB_PATH} from '../../data/verbGlyphs';
import { statusDrawings } from '../glyphs/status/marks';
import { glyph, symbol, skillGlyphDef } from '../glyphs';
import type { Mark } from '../glyphs/verb/paths';
import type { Tooltip } from '../tooltip';
import { tc } from '../../i18n/messages';
import { iconArt, statusArtId } from '../iconArt';
import { abilityName, initial, statusName } from '../content';
import { getLocale } from '../../i18n';
import { t as tr } from '../../i18n';
/** HUD primitives: hp bar with shield + trailing damage, cast bar, status strip. All updates are change-only. */
import type { AbilityDef, ReplicatedEntity, StatusInstance } from '../../core/types';
import { getAbility, getStatus, hasAbility, hasStatusDef } from '../../core/registry';
import { Bar, flag, h, show, Txt } from '../dom';
import { fmtCooldown, fmtInt, prettyId } from '../format';

/** countdown text (see fmtCooldown) that only re-formats when the shown value changes */
export class CooldownTxt {
  private key = NaN;
  constructor(private readonly txt: Txt) {}
  /** seconds to show, or a negative / non-finite value to clear */
  set(seconds: number): void {
    const key =
      !Number.isFinite(seconds) || seconds < 0
        ? -1
        : seconds >= 3
          ? Math.ceil(seconds) * 100
          : Math.round(seconds * 10);
    if (key === this.key) return;
    this.key = key;
    this.txt.set(key < 0 ? '' : fmtCooldown(seconds));
  }
}

/** seconds the trailing chunk holds before it drains, and its drain speed (fraction of the bar per second) */
const TRAIL_HOLD = 0.4;
const TRAIL_RATE = 0.7;

export class HpBar {
  readonly el: HTMLElement;
  private readonly fill: Bar;
  private readonly trail: HTMLElement;
  private readonly shield: HTMLElement;
  private readonly text: Txt | null;
  private trailFrac = 1;
  private hold = 0;
  private lastTrail = -1;
  private lastShield = '';
  private shownHp = NaN;
  private shownShield = NaN;
  private shownMax = NaN;

  constructor(cls: string, withText: boolean) {
    this.fill = new Bar('dr-hp-main', 'dr-hp-fill');
    this.trail = h('div', { class: 'dr-hp-trail' });
    this.shield = h('div', { class: 'dr-hp-shield' });
    const label = withText ? h('span', { class: 'dr-hp-text' }) : null;
    this.text = label ? new Txt(label) : null;
    this.el = h('div', { class: 'dr-hp ' + cls }, this.trail, this.fill.el, this.shield, label);
  }

  /** hard reset (new entity) */
  snap(): void {
    this.trailFrac = 1;
    this.hold = 0;
  }

  update(
    dt: number,
    hp: number,
    maxHp: number,
    shield: number,
    textMode: 'value' | 'pct' | 'none' = 'value',
  ): void {
    const max = maxHp > 0 && Number.isFinite(maxHp) ? maxHp : 1;
    const frac = Math.max(0, Math.min(1, (Number.isFinite(hp) ? hp : 0) / max));
    this.fill.set(frac);
    if (frac >= this.trailFrac) {
      this.trailFrac = frac;
      this.hold = TRAIL_HOLD;
    } else if (this.hold > 0) this.hold -= dt;
    else this.trailFrac = Math.max(frac, this.trailFrac - TRAIL_RATE * dt);
    const tq = Math.round(this.trailFrac * 1000);
    if (tq !== this.lastTrail) {
      this.lastTrail = tq;
      this.trail.style.transform = 'scaleX(' + tq / 1000 + ')';
    }
    const sFrac = Math.max(0, Math.min(1, (Number.isFinite(shield) ? shield : 0) / max));
    // the absorb sits after current hp; when it would overflow, it overlays the end of the bar instead
    const start = frac + sFrac > 1 ? 1 - sFrac : frac;
    const key =
      sFrac < 0.002 ? '' : 'translateX(' + (start * 100).toFixed(1) + '%) scaleX(' + sFrac.toFixed(3) + ')';
    if (key !== this.lastShield) {
      this.lastShield = key;
      this.shield.style.transform = key || 'scaleX(0)';
    }
    if (this.text) {
      const hpR = Math.max(0, Math.round(Number.isFinite(hp) ? hp : 0));
      const shR = Math.max(0, Math.round(Number.isFinite(shield) ? shield : 0));
      // 'pct' mode keys on the shown permille instead of raw hp
      const shownHp = textMode === 'value' ? hpR : textMode === 'pct' ? Math.round(frac * 1000) : -1;
      const maxR = Math.round(max);
      if (shownHp !== this.shownHp || shR !== this.shownShield || maxR !== this.shownMax) {
        this.shownHp = shownHp;
        this.shownShield = shR;
        this.shownMax = maxR;
        if (textMode === 'value')
          this.text.set(fmtInt(hpR) + (shR >= 1 ? ' (+' + fmtInt(shR) + ')' : '') + ' / ' + fmtInt(max));
        else if (textMode === 'pct')
          this.text.set((frac * 100).toFixed(frac < 0.1 && frac > 0 ? 1 : 0) + '%');
        else this.text.set('');
      }
    }
  }
}

export function findAbility(e: ReplicatedEntity, id: string): AbilityDef | undefined {
  for (const a of e.abilities) if (a.def.id === id) return a.def;
  return hasAbility(id) ? getAbility(id) : undefined;
}

/** a cast bar for any entity's wind-up / channel; interruptible casts get the INTERRUPT treatment */
export class CastBar {
  readonly el: HTMLElement;
  private readonly bar: Bar;
  private readonly name: Txt;
  private readonly time: CooldownTxt;
  private readonly tag: HTMLElement;
  private readonly glyph = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  private readonly path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  private readonly cue = h('span', { class: 'dr-cast-cue' });
  private interruptedFor = 0;
  private lastAbility = '';

  constructor(
    cls: string,
    private readonly minWindup = 0,
  ) {
    const nameEl = h('span', { class: 'dr-cast-name' });
    const timeEl = h('span', { class: 'dr-cast-time' });
    this.tag = h('span', { class: 'dr-cast-tag' }, tr('hud.interrupt'));
    this.bar = new Bar('dr-cast-bar', 'dr-cast-fill');
    this.glyph.setAttribute('viewBox', '-48 -48 96 96');
    this.glyph.setAttribute('class', 'dr-cast-verb');
    this.glyph.setAttribute('aria-hidden', 'true');
    this.path.setAttribute('fill', 'none');
    this.path.setAttribute('stroke', 'currentColor');
    this.path.setAttribute('stroke-width', '7');
    this.path.setAttribute('stroke-linejoin', 'round');
    this.glyph.append(this.path);
    this.bar.el.append(this.cue, nameEl, this.glyph, this.tag, timeEl);
    this.name = new Txt(nameEl);
    this.time = new CooldownTxt(new Txt(timeEl));
    this.el = h('div', { class: 'dr-cast ' + cls, hidden: true }, this.bar.el);
  }

  /** show "Interrupted" on the bar for a moment */
  interrupted(): void {
    this.interruptedFor = 0.5;
    this.tag.replaceChildren(glyph(symbol('cut'), tr('hud.interrupted'), 16));
    this.name.set(tr('hud.interrupted'));
    this.time.set(-1);
    this.bar.set(1);
    flag(this.el, 'is-broken', true);
    flag(this.el, 'is-kick', false);
    show(this.el, true);
  }

  update(dt: number, e: ReplicatedEntity | null, viewer?: ReplicatedEntity): void {
    if (this.interruptedFor > 0) {
      this.interruptedFor = e?.action && e.action.phase !== 'recovery' ? 0 : this.interruptedFor - dt;
      if (this.interruptedFor > 0) return;
      flag(this.el, 'is-broken', false);
      this.lastAbility = '';
    }
    const act = e && e.alive ? e.action : null;
    const casting =
      !!act && (act.phase === 'channel' || (act.phase === 'windup' && act.duration >= this.minWindup));
    show(this.el, casting);
    if (!casting || !act || !e) {
      this.lastAbility = '';
      return;
    }
    const distance = viewer
      ? Math.hypot(viewer.pos.x - e.pos.x, viewer.pos.z - e.pos.z) - e.radius
      : Infinity;
    const reachable = viewer?.alive && !viewer.stunned && !viewer.silenced && anySlotAction(viewer,
      a => !!a.def.hudTags?.includes('interrupt') && a.charges > 0 && a.lockout <= 0 && a.def.range >= distance);
    flag(this.el, 'can-reach', !!reachable);
    const dur = act.duration > 0 ? act.duration : 1;
    const t = Math.max(0, Math.min(1, act.t / dur));
    const channel = act.phase === 'channel';
    this.bar.set(channel ? 1 - t : t);
    const def = findAbility(e, act.abilityId), kick = kickWindow(e, def);
    const controllable = !kick && controlWindow(e, def);
    const appearance = controllable + act.abilityId + ':' + kick + ':' + channel;
    if (appearance !== this.lastAbility) {
      this.lastAbility = appearance;
      this.name.set(abilityName(def ?? act.abilityId));
      this.name.el.querySelector('.dr-art')?.remove();
      if (act.abilityId.startsWith('boss.')) this.name.el.prepend(iconArt('skill.' + act.abilityId, def?.icon));
      this.glyph.style.display = e.team === 'hostile' ? '' : 'none';
      if (e.team === 'hostile')
        this.path.setAttribute('d', VERB_PATH[def?.interruptible && !kick ? 'brace' : hostileMark(act.abilityId, def, act.telegraph, e.tier).verb]);
      this.tag.replaceChildren(
        glyph(symbol(kick ? 'breakBolt' : controllable ? 'snare' : 'pin'), tr(kick ? 'hud.interrupt' : controllable ? 'hud.castControllable' : 'hud.castLocked'), 16),
      );
      const tags = def?.tags ?? [];
      const mech: Mark = tags.includes('tankbuster')
        ? 'crack'
        : act.telegraph?.low
          ? 'leap'
          : tags.includes('stack')
            ? 'stack'
            : tags.includes('spread')
              ? 'spread'
              : tags.includes('soak')
                ? 'soak'
                : 'avoid';
      this.cue.hidden = e.team === 'hostile';
      this.cue.replaceChildren(
        glyph(
          e.team === 'party' && def ? skillGlyphDef(def) : symbol(mech),
          abilityName(def ?? act.abilityId),
          24,
        ),
      );
      flag(this.el, 'is-kick', kick);
      flag(this.el, 'is-channel', channel);
    }
    this.time.set((act.warnedIds || kick || (e.tier === 'boss' && dur >= 2.5)) ? Math.max(0, dur - act.t) : -1);
  }
}

interface StatusLook {
  mark: Mark;
  name: string;
  debuff: boolean;
  primer: boolean;
  dispellable: boolean;
  enrage: boolean;
}
const LOOK = new Map<string, StatusLook>();
const primers: Record<string, Mark> = {
  sunder: 'crack',
  ignite: 'ember',
  chill: 'frost',
  mark: 'mark',
  shock: 'bolt',
};
export function statusLook(id: string): StatusLook {
  const key = getLocale() + ':' + id;
  const cached = LOOK.get(key);
  if (cached) return cached;
  const d = hasStatusDef(id) ? getStatus(id) : undefined;
  const mark: Mark = d?.primer
    ? primers[d.primer]
    : d?.taunt
      ? 'taunt'
      : d?.hot
        ? 'bloom'
        : d?.dot
          ? 'tonic'
          : d?.stun
            ? 'burst'
            : d?.root
              ? 'snare'
              : d?.silence
                ? 'cut'
                : d?.invulnerable
                  ? 'ward'
                  : d?.nextHit
                    ? 'thrust'
                    : d?.kind === 'debuff'
                      ? 'claw'
                      : 'sigil';
  const look = {
    mark,
    name: d ? statusName(id) : prettyId(id),
    debuff: d?.kind === 'debuff',
    primer: !!d?.primer,
    dispellable: !!d?.dispellable,
    enrage: d?.vfx === 'enrage' || !!d?.tags?.includes('enrage'),
  };
  LOOK.set(key, look);
  return look;
}
interface StatusSlot {
  el: HTMLElement;
  icon: HTMLElement;
  stacks: HTMLElement;
  id: string;
  count: number;
  arc: number;
}
export class StatusStrip {
  readonly el: HTMLElement;
  private readonly pool: StatusSlot[] = [];
  constructor(
    cls: string,
    private readonly max: number,
    private readonly debuffsOnly = false,
    private readonly tip?: Tooltip,
  ) {
    this.el = h('div', { class: 'dr-statuses ' + cls });
  }
  update(list: readonly StatusInstance[], _debuffsFirst = true) {
    let n = 0;
    for (let rank = 0; rank < (this.debuffsOnly ? 3 : 4) && n < this.max; rank++)
      for (const s of list) {
        const look = statusLook(s.id);
        if ((look.primer ? 0 : look.debuff ? (look.dispellable ? 1 : 2) : 3) !== rank) continue;
        let slot = this.pool[n++];
        if (!slot) {
          const icon = h('span', { class: 'dr-st-icon' }),
            stacks = h('span', { class: 'dr-st-stacks' });
          const el = h('span', { class: 'dr-st' }, icon, stacks);
          slot = { el, icon, stacks, id: '', count: -1, arc: -2 };
          this.pool.push(slot);
          this.el.append(el);
        }
        if (slot.id !== s.id) {
          slot.id = s.id;
          slot.el.title = look.name;
          const id = s.id;
          const portrait = () => glyph(statusDrawings[id] ? { layers: [], drawing: statusDrawings[id] } : symbol(look.mark), look.name, 24);
          slot.icon.replaceChildren(portrait());
          this.tip?.bind(slot.el, () => h('div', { class: 'dr-tip-body' },
            h('div', { class: 'dr-tip-head' }, h('span', { class: 'dr-tip-icon' }, iconArt(statusArtId(id), portrait)), h('b', null, look.name)),
            hasStatusDef(id) ? h('p', { class: 'dr-tip-text' }, tc('status', id, 'description', getStatus(id).description)) : null));
          flag(slot.el, 'is-debuff', look.debuff);
          flag(slot.el, 'is-primer', look.primer);
          flag(slot.el, 'is-dispellable', look.dispellable);
        }
        if (slot.count !== s.stacks) {
          slot.count = s.stacks;
          slot.stacks.replaceChildren(
            ...(s.stacks >= 4 ? [String(s.stacks)] : Array.from({ length: s.stacks }, () => h('i'))),
          );
        }
        const arc =
          Number.isFinite(s.duration) && s.duration > 0 ? Math.round((360 * s.timeLeft) / s.duration) : -1;
        if (slot.arc !== arc) {
          slot.arc = arc;
          slot.el.style.setProperty('--remaining', arc + 'deg');
          flag(slot.el, 'has-ring', arc >= 0);
        }
        flag(slot.el, 'is-ending', s.timeLeft < 3);
        show(slot.el, true);
        if (n >= this.max) break;
      }
    for (let i = n; i < this.pool.length; i++) show(this.pool[i].el, false);
  }
}
