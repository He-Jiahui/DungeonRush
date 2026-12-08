/**
 * One shared tooltip. Elements register a content builder; the tooltip follows the pointer on hover and anchors
 * to the element on keyboard focus. Measuring happens only when a tooltip opens or moves (never per frame).
 */
import { clear, h } from './dom';

export type TipContent = () => Node | string | null;

export class Tooltip {
  readonly el: HTMLElement;
  private readonly providers = new WeakMap<Element, TipContent>();
  private inspect=false;
  private current: Element | null = null;

  constructor(private readonly host: HTMLElement) {
    this.el = h('div', { class: 'dr-tip', role: 'tooltip', hidden: true });
    host.appendChild(this.el);
    window.addEventListener('keydown',e=>{if(e.key==='Alt'){this.inspect=true;host.classList.add('is-inspecting');}});
    window.addEventListener('keyup',e=>{if(e.key==='Alt'){this.inspect=false;host.classList.remove('is-inspecting');this.hide();}});
    window.addEventListener('blur',()=>{this.inspect=false;host.classList.remove('is-inspecting');this.hide();});
    host.addEventListener('pointerover', (e) => this.onOver(e as PointerEvent));
    host.addEventListener('pointermove', (e) => this.onMove(e as PointerEvent));
    host.addEventListener('pointerout', (e) => this.onOut(e as PointerEvent));
    host.addEventListener('focusin', (e) => this.onFocus(e));
    host.addEventListener('focusout', () => this.hide());
  }

  /** attach a tooltip to an element (re-attaching replaces the builder) */
  bind(el: Element, content: TipContent): void {
    this.providers.set(el, content);
    if (this.current === el && !this.el.hidden) this.fill(content);
  }

  hide(): void {
    this.current = null;
    if (!this.el.hidden) this.el.hidden = true;
  }

  private find(target: EventTarget | null): Element | null {
    if(!this.inspect&&!this.host.classList.contains('is-menu')&&target instanceof Element&&target.closest('.dr-hud'))return null;
    let n = target instanceof Element ? target : null;
    while (n && n !== this.host) {
      if (this.providers.has(n)) return n;
      n = n.parentElement;
    }
    return null;
  }

  private fill(content: TipContent): boolean {
    const body = content();
    if (body === null || body === '') return false;
    clear(this.el);
    this.el.append(body);
    return true;
  }

  private onOver(e: PointerEvent): void {
    const el = this.find(e.target);
    if (!el) return;
    if (el === this.current && !this.el.hidden) return;
    const content = this.providers.get(el);
    if (!content || !this.fill(content)) return this.hide();
    this.current = el;
    this.el.hidden = false;
    this.placeAt(e.clientX, e.clientY);
  }

  private onMove(e: PointerEvent): void {
    if (this.current && !this.el.hidden && e.pointerType === 'mouse') this.placeAt(e.clientX, e.clientY);
  }

  private onOut(e: PointerEvent): void {
    if (!this.current) return;
    const to = this.find(e.relatedTarget);
    if (to !== this.current) this.hide();
  }

  private onFocus(e: FocusEvent): void {
    const el = this.find(e.target);
    if (!el) return this.hide();
    if (!(el as HTMLElement).matches(':focus-visible')) return;
    const content = this.providers.get(el);
    if (!content || !this.fill(content)) return this.hide();
    this.current = el;
    this.el.hidden = false;
    const r = el.getBoundingClientRect();
    this.placeAt(r.right, r.top, true);
  }

  private placeAt(x: number, y: number, anchored = false): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = this.el.offsetWidth;
    const th = this.el.offsetHeight;
    const gap = anchored ? 8 : 16;
    let left = x + gap;
    let top = y + (anchored ? 0 : gap);
    if (left + w > vw - 8) left = Math.max(8, x - w - gap);
    if (top + th > vh - 8) top = Math.max(8, vh - th - 8);
    this.el.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)';
  }
}
