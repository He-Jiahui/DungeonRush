import { sharedLibrary, type Costume } from '../../../assets/greywolf/library.js';
import sourceStyles from '../../../assets/greywolf/ui-styles.js';
import type { ISessionView } from '../../core/types';
import { getLocale } from '../../i18n';
import { playerObjectivePos } from '../../run/beats/guidance';

type CompassMark = { bearing: number; label: string; dist: number; kind: string };
interface HudState {
  visible: boolean;
  hp: number;
  hpMax: number;
  heading: number;
  compassMarks: CompassMark[];
}
export interface SourceHud {
  root: HTMLElement;
  update(state: HudState, seconds: number): void;
  reset(): void;
}

const hudCss = sourceStyles.replace(/:root(\[data-theme=[^\]]+\])/g, ':host($1)').replaceAll(':root', ':host') + `
  .h-play > :not(.h-vit, .h-compass), .h-over, .h-stam { display: none }
  .h-compass { top:var(--source-compass-top,1.2em) }
  .dr-source-shield { position:absolute;inset:0;background:#79d7f5;transform-origin:left;opacity:.8 }
  .dr-source-shield-amount { margin-left:.38em;color:#a7e6ff;font:600 .9em var(--f-mono) }
  @media (max-width:840px) {
    .h-vit { bottom:var(--source-action-height,8em); width:min(22em,37vw) }
    .h-hp-n { font-size:1.7em }
  }
  :host { background:transparent }
`;

/** The source vitals and compass share their own stylesheet. Dungeon actions keep their class icons and inputs. */
export class GreyWolfHud {
  readonly el = document.createElement('div');
  private readonly mount = document.createElement('div');
  private source?: SourceHud;
  private theme?: Costume;
  private compassTicks: { tick: HTMLElement; label: string }[] = [];
  private shield = document.createElement('i');
  private shieldAmount = document.createElement('span');
  private shieldTransform = '';
  private shieldValue = -1;

  constructor() {
    this.el.className = 'dr-source-hud';
    this.el.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    const shadow = this.el.attachShadow({ mode: 'open' });
    this.shield.className = 'dr-source-shield';
    this.shieldAmount.className = 'dr-source-shield-amount';
    const style = document.createElement('style');
    style.textContent = hudCss;
    shadow.append(style, this.mount);
  }
  bind(session: ISessionView) {
    const id = session.options.dungeonId;
    const theme = id === 'gw.huangquan_ferry' || id === 'gw.yanluo_hall' ? 'youming' : 'classic';
    if (this.theme !== theme) {
      this.mount.replaceChildren();
      this.el.dataset.theme = this.theme = theme;
      this.source = sharedLibrary(theme).createHud(this.mount);
      this.mount.querySelector('.h-hp-bar')!.append(this.shield);
      this.mount.querySelector('.h-hp-row')!.append(this.shieldAmount);
      this.compassTicks = Array.from(this.mount.querySelectorAll<HTMLElement>('.h-tl.card, .h-tl.ic'),
        tick => ({ tick, label: tick.textContent ?? '' }));
    }
    this.source!.reset();
    const names: Record<string, string> = { '北':'N', '东北':'NE', '东':'E', '东南':'SE', '南':'S', '西南':'SW', '西':'W', '西北':'NW' };
    for (const { tick, label } of this.compassTicks) tick.textContent = getLocale() === 'en' ? names[label] ?? label : label;
  }
  update(session: ISessionView, seconds: number) {
    const hero = session.player;
    const hpMax = Math.max(1, hero.stats.maxHp);
    const shield = Math.max(0, Math.round(hero.shield));
    if (shield !== this.shieldValue) {
      this.shieldValue = shield;
      this.shieldAmount.textContent = shield ? `+${shield}` : '';
      this.shieldAmount.hidden = this.shield.hidden = !shield;
    }
    if (shield) {
      const width = Math.min(1,shield/hpMax);
      const start = Math.min(1-width,Math.max(0,hero.hp/hpMax));
      const transform = `translateX(${(start*100).toFixed(1)}%) scaleX(${width.toFixed(3)})`;
      if (transform !== this.shieldTransform) this.shield.style.transform = this.shieldTransform = transform;
    }
    const target = playerObjectivePos(session);
    const dx = target ? target.x - hero.pos.x : 0;
    const dz = target ? target.z - hero.pos.z : 0;
    this.source?.update({
      visible: true, hp: hero.hp, hpMax: hero.stats.maxHp,
      heading: hero.intent.aimYaw + Math.PI,
      compassMarks: target ? [{ kind: 'relic', label: '', dist: Math.hypot(dx, dz), bearing: Math.atan2(-dx, -dz) }] : [],
    }, seconds);
  }
}
