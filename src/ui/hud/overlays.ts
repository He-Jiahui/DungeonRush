import { playerObjectivePos } from '../../run/beats/interact';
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

/** objective waypoint: diamond on screen, or an edge arrow pointing the way when off screen */
export class ObjectiveMarker {
  readonly el: HTMLElement;
  private readonly dist: Txt;
  private lastKey = '';

  constructor(private readonly ctx: UiCtx) {
    const distEl = h('span', { class: 'dr-obj-dist' });
    this.dist = new Txt(distEl);
    this.el = h('div', { class: 'dr-obj', hidden: true, 'aria-hidden': 'true' }, h('span', { class: 'dr-obj-icon' }), distEl);
  }

  update(session: ISessionView): void {
    const run = session.run;
    const goal = playerObjectivePos(session);
    const p = session.player;
    if (!goal || (run.phase !== 'active' && run.phase !== 'intro')) {
      this.dist.set('');
      show(this.el, false);
      return;
    }
    const d = vdist(p.pos, goal);
    if (!Number.isFinite(d) || d < 2.5) {
      this.dist.set('');
      show(this.el, false);
      return;
    }
    show(this.el, true);
    this.dist.set(tr('hud.m', { value: Math.round(d) }));
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = Math.max(36, Math.min(vw, vh) * 0.07);
    const sp = this.ctx.app.view.project(goal, 1.2);
    const onScreen = !!sp && Number.isFinite(sp.x) && Number.isFinite(sp.y) && sp.x >= margin && sp.x <= vw - margin && sp.y >= margin && sp.y <= vh - margin;
    let x: number;
    let y: number;
    let rot = 0;
    if (onScreen && sp) {
      show(this.el, false);
      return; // The world brackets own visible objectives.
    } else {
      // clockwise screen angle from "up": a goal to the camera's right has a negative yaw delta (see core yaw convention)
      const aim = this.ctx.app.view.getAim().yaw;
      const a = -angleDiff(aim, yawTo(p.pos, goal));
      // the ellipse keeps clear of the player frame + action bar along the bottom edge
      const top = margin;
      const bottom = vh - Math.max(margin, vh * 0.26);
      const rx = vw / 2 - margin;
      const ry = (bottom - top) / 2;
      x = vw / 2 + Math.sin(a) * rx;
      y = (top + bottom) / 2 - Math.cos(a) * ry;
      rot = a;
    }
    const key = Math.round(x) + ',' + Math.round(y) + ',' + (onScreen ? 'on' : Math.round(rot * 100));
    if (key === this.lastKey) return;
    this.lastKey = key;
    flag(this.el, 'is-edge', !onScreen);
    this.el.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0)';
    this.el.style.setProperty('--rot', rot.toFixed(3) + 'rad');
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
