import { playerObjectivePos } from '../../run/beats/interact';
import { currentTask } from '../../run/beats/guidance';
import { targetName } from '../taskGuidance';
import { t as tr } from '../../i18n';
/** Screen-space overlays: damage vignette + low-hp pulse, downed / wipe overlays, reticle, objective marker. */
import type { ISessionView } from '../../core/types';
import { angleDiff, vdist, yawTo } from '../../core/math';
import { TUNING } from '../../core/tuning';
import type { UiCtx } from '../context';
import { flag, h, show, Txt } from '../dom';
import { fmtCooldown } from '../format';
import { findAbility } from './parts';

/** red edge tint on damage: spikes and decays, or (reduce flashing) eases to a soft tint */
export class Vignette {
  readonly el: HTMLElement;
  private level = 0;
  private target = 0;
  private lastOpacity = -1;

  constructor(private readonly ctx: UiCtx) {
    this.el = h('div', { class: 'dr-vignette', 'aria-hidden': 'true' });
  }

  hit(fracOfMax: number): void {
    const f = Number.isFinite(fracOfMax) ? Math.max(0, fracOfMax) : 0;
    const add = 0.22 + Math.min(0.6, f * 3);
    if (this.ctx.reduceFlash()) this.target = Math.min(0.45, this.target + add * 0.5);
    else this.level = Math.min(1, this.level + add);
  }

  update(dt: number, lowHp: boolean): void {
    const calm = this.ctx.reduceFlash();
    if (calm) {
      // ease toward the target instead of spiking
      this.level += (this.target - this.level) * Math.min(1, dt * 5);
      this.target = Math.max(0, this.target - dt * 0.35);
    } else this.level = Math.max(0, this.level - dt * 2.4);
    const floor = lowHp ? 0.32 : 0;
    const op = Math.round(Math.max(floor, this.level * 0.9) * 100) / 100;
    if (op !== this.lastOpacity) {
      this.lastOpacity = op;
      this.el.style.opacity = String(op);
    }
    flag(this.el, 'is-low', lowHp && !calm);
  }

  reset(): void {
    this.level = 0;
    this.target = 0;
  }
}

export class DownedOverlay {
  readonly el: HTMLElement;
  private readonly sub: Txt;
  constructor() {
    const subEl = h('div', { class: 'dr-down-sub' });
    this.sub = new Txt(subEl);
    this.el = h('div', { class: 'dr-downed', hidden: true, role: 'status' }, h('div', { class: 'dr-down-title' }, tr('hud.youHaveFallen')), subEl);
  }

  update(session: ISessionView): void {
    const p = session.player;
    const down = (p.downed || !p.alive) && session.run.phase === 'active';
    show(this.el, down);
    if (!down) return;
    const r = session.run.respawns[p.id];
    this.sub.set(r !== undefined && r > 0 ? tr('hud.risingBesideAnAllyIn', { value: fmtCooldown(r) }) : tr('hud.waitingForAnAllyTo'));
  }
}

export class WipeOverlay {
  readonly el: HTMLElement;
  private left = 0;
  constructor() {
    this.el = h('div', { class: 'dr-wipe', hidden: true, role: 'alert' },
      h('div', { class: 'dr-wipe-title' }, tr('hud.partyDefeated')),
      h('div', { class: 'dr-wipe-sub' }, tr('hud.sRegroupingAtTheLast', { wipePenalty: TUNING.run.wipePenalty })));
  }
  trigger(): void {
    this.left = 3.2;
    show(this.el, true);
  }
  update(dt: number): void {
    if (this.left <= 0) return;
    this.left -= dt;
    if (this.left <= 0) show(this.el, false);
  }
  reset(): void {
    this.left = 0;
    show(this.el, false);
  }
}

/** centre reticle: locks (gold) when the soft target is in basic range, teal for an ally target */
export class Reticle {
  readonly el: HTMLElement;
  constructor() {
    this.el = h('div', { class: 'dr-reticle', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('b'));
  }
  update(session: ISessionView): void {
    const p = session.player;
    const t = p.targetId !== null ? session.world.getEntity(p.targetId) : undefined;
    const alive = !!t && t.alive && p.alive && !p.downed;
    let locked = false;
    let far = false;
    let ally = false;
    if (alive && t) {
      if (t.team === p.team) ally = t.id !== p.id;
      else {
        const basic = p.loadout.basic ? findAbility(p, p.loadout.basic) : undefined;
        const reach = (basic?.range ?? 3) + t.radius + p.radius + 0.25;
        locked = vdist(p.pos, t.pos) <= reach;
        far = !locked;
      }
    }
    flag(this.el, 'is-locked', locked);
    flag(this.el, 'is-far', far);
    flag(this.el, 'is-ally', ally);
    show(this.el, p.alive && !p.downed);
  }
}

/** A named waypoint sits above the world brackets, or points in from the screen edge. */
class WaypointPin {
  private readonly caption = new Txt(h('span', { class: 'dr-obj-dist' }));
  readonly el = h('div', { class: 'dr-obj', hidden: true }, h('span', { class: 'dr-obj-icon' }), this.caption.el);
  private lastKey = '';
  private lastCaption = '';
  private revision = -1;
  private size = { half: 0, above: 0, below: 0 };

  measure(caption: string, revision: number) {
    show(this.el, true);
    if (caption !== this.lastCaption || revision !== this.revision) {
      this.lastCaption = caption;
      this.revision = revision;
      this.caption.set(caption);
      const el = this.caption.el;
      this.size = { half: el.offsetWidth / 2 + 4, above: 14, below: el.offsetTop + el.offsetHeight + 4 };
    }
    return this.size;
  }

  place(x: number, y: number, angle: number | undefined): void {
    const key = `${Math.round(x)},${Math.round(y)},${angle === undefined ? 'on' : Math.round(angle * 100)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;
    flag(this.el, 'is-edge', angle !== undefined);
    this.el.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
    if (angle !== undefined) this.el.style.setProperty('--rot', angle.toFixed(3) + 'rad');
  }
}

export class ObjectiveMarker {
  private readonly primary = new WaypointPin();
  private readonly other = new WaypointPin();
  readonly el = h('div', { class: 'dr-waypoints', 'aria-hidden': 'true' }, this.primary.el, this.other.el);

  private panels: HTMLElement[] = [];
  private observer?: ResizeObserver;
  private occupied: DOMRect[] = [];
  private dirty = true;
  private revision = 0;
  private viewport = '';

  constructor(private readonly ctx: UiCtx) {}

  avoidPanels(...panels: HTMLElement[]): void {
    this.panels = panels;
    if (typeof ResizeObserver === 'function') {
      this.observer = new ResizeObserver(() => { this.dirty = true; });
      panels.forEach(el => this.observer!.observe(el));
    }
  }

  dispose(): void { this.observer?.disconnect(); }

  update(session: ISessionView): void {
    const { run, player } = session, b = currentTask(run);
    this.primary.el.classList.toggle('is-task', !!b?.keystone && !b.grade && b.actors.some(a => !a.done));
    const goal = playerObjectivePos(session);
    if (!goal || !player.alive || (run.phase !== 'active' && run.phase !== 'intro')) {
      show(this.primary.el, false); show(this.other.el, false); return;
    }
    const vw = window.innerWidth, vh = window.innerHeight;
    const viewport = `${vw},${vh}`;
    if (this.dirty || viewport !== this.viewport) {
      this.occupied = this.panels.map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
      this.viewport = viewport; this.dirty = false; this.revision++;
    }
    // Keep the entire caption inside the viewport, including on a narrow screen.
    const mx = Math.min(vw * 0.23, 102), my = Math.max(32, Math.min(vw, vh) * 0.07);
    const place = (pin: WaypointPin, target: typeof goal, otherPin?: DOMRect) => {
      const d = vdist(player.pos, target);
      if (!Number.isFinite(d)) { show(pin.el, false); return; }
      const sp = this.ctx.app.view.project(target, 2.4);
      const visible = sp && Number.isFinite(sp.x + sp.y) && sp.x >= mx && sp.x <= vw - mx && sp.y >= my && sp.y <= vh - my;
      let x: number, y: number, angle: number | undefined;
      if (sp && visible) {
        if ((b?.type === 'boss' || b?.type === 'miniboss') && pin === this.primary) { show(pin.el, false); return; }
        x = sp.x; y = sp.y;
      }
      else {
        angle = -angleDiff(this.ctx.app.view.getAim().yaw, yawTo(player.pos, target));
        const bottom = vh * 0.72;
        x = vw / 2 + Math.sin(angle) * (vw / 2 - mx);
        y = (my + bottom) / 2 - Math.cos(angle) * (bottom - my) / 2;
      }
      const caption = targetName(run, target) + ' · ' + tr('hud.m', { value: Math.round(d) });
      const { half, above, below } = pin.measure(caption, this.revision);
      const obstacles = otherPin ? [...this.occupied, otherPin] : this.occupied;
      const free = (px: number, py: number) => px >= half && px <= vw - half && py >= above && py <= vh - below &&
        obstacles.every(r => px + half <= r.left || px - half >= r.right || py + below <= r.top || py - above >= r.bottom);
      // A target behind the mission panel still needs a readable name. Find the nearest free
      // screen position and point back to its projection. No layout read on ordinary camera motion.
      if (!free(x, y)) {
        const xs = [x, ...obstacles.flatMap(r => [r.left - half, r.right + half]), half, vw - half];
        const ys = [y, ...obstacles.flatMap(r => [r.top - below, r.bottom + above]), above, vh - below];
        let best = Infinity, bx = x, by = y;
        for (const px of xs) for (const py of ys) {
          const cost = (px - x) ** 2 + (py - y) ** 2;
          if (cost < best && free(px, py)) { best = cost; bx = px; by = py; }
        }
        if (best < Infinity && angle === undefined) angle = Math.atan2(x - bx, by - y);
        x = bx; y = by;
      }
      pin.place(x, y, angle);
      return new DOMRect(x - half, y - above, 2 * half, above + below);
    };
    const first = place(this.primary, goal);
    const alternative = b?.type === 'pledge' && run.pledge === undefined ? b.actors.find(a => !a.done && a !== goal)
      : b?.type === 'boss' && run.info.thread?.id === 'relic' && run.threadTokens > 0 ? b.actors.find(a => a.usable && !a.done) : undefined;
    if (alternative) place(this.other, alternative, first);
    else show(this.other.el, false);
  }
}

/** Threat already belongs to the host. Project only active threats, and pool the off-screen chevrons. */
export class EdgeThreats {
  readonly el=h('div',{class:'dr-edge-threats','aria-hidden':'true'});
  private pool:HTMLElement[]=[];
  constructor(private readonly ctx:UiCtx){}
  update(session:ISessionView){const me=session.player;let n=0;
    for(const e of session.world.entities){if(!e.alive||e.team!=='hostile'||e.targetId!==me.id||!e.inCombat)continue;
      if(me.role==='tank' && !['elite','miniboss','boss'].includes(e.tier??''))continue;
      const projection=this.ctx.app.view.project(e.pos,1.2),w=innerWidth,hg=innerHeight;
      if(projection&&projection.x>=0&&projection.x<=w&&projection.y>=0&&projection.y<=hg)continue;
      let mark=this.pool[n++];if(!mark){mark=h('i');this.pool.push(mark);this.el.append(mark);}
      const a=-angleDiff(this.ctx.app.view.getAim().yaw,yawTo(me.pos,e.pos));
      mark.dataset.tier=e.tier??'normal';mark.style.transform=`translate(${Math.round(w*.5+Math.sin(a)*(w*.5-20))}px,${Math.round(hg*.5-Math.cos(a)*(hg*.5-24))}px) rotate(${a}rad)`;show(mark,true);
    }for(let i=n;i<this.pool.length;i++)show(this.pool[i],false);
  }
}
