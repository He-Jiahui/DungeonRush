/** Minimal DOM helpers: element builder plus change-only writers for per-frame HUD updates. */

type Child = Node | string | number | null | undefined | false;
export type Children = Child | readonly Child[];
type Handler = (ev: Event) => void;
export interface Attrs {
  class?: string;
  text?: string;
  style?: string;
  [key: string]: unknown;
}

/**
 * h('button', { class: 'dr-btn', onclick: fn, 'aria-label': 'Start' }, 'Start').
 * Keys starting with "on" bind listeners; known DOM properties are assigned; the rest become attributes.
 */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs?: Attrs | null, ...children: Children[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (attrs) {
    for (const key of Object.keys(attrs)) {
      const v = attrs[key];
      if (v === undefined || v === null || v === false) continue;
      if (key === 'class') el.className = String(v);
      else if (key === 'text') el.textContent = String(v);
      else if (key === 'style') el.setAttribute('style', String(v));
      else if (key.startsWith('on') && typeof v === 'function') el.addEventListener(key.slice(2), v as Handler);
      else if (key in el && !key.includes('-')) (el as unknown as Record<string, unknown>)[key] = v;
      else el.setAttribute(key, v === true ? '' : String(v));
    }
  }
  append(el, children);
  return el;
}

export function append(parent: Node, children: readonly Children[]): void {
  for (const c of children) {
    if (Array.isArray(c)) append(parent, c);
    else if (c instanceof Node) parent.appendChild(c);
    else if (c !== null && c !== undefined && c !== false) parent.appendChild(document.createTextNode(String(c)));
  }
}

export function clear(el: Element): void {
  while (el.firstChild) el.removeChild(el.firstChild);
}

/** text node writer that only touches the DOM when the value changes */
export class Txt {
  private last: string | number | null = null;
  constructor(readonly el: HTMLElement, private readonly fullTitle = false) {}
  set(v: string | number): void {
    if (v === this.last) return;
    this.last = v;
    this.el.textContent = String(v);
    if (this.fullTitle) this.el.title=String(v);
  }
}

/** class toggle that only touches the DOM on change */
export function flag(el: Element, cls: string, on: boolean): void {
  if (el.classList.contains(cls) !== on) el.classList.toggle(cls, on);
}

/** show / hide via the hidden attribute, change-only */
export function show(el: HTMLElement, on: boolean): void {
  if (el.hidden === on) el.hidden = !on;
}

/** horizontal fill bar driven by transform: scaleX (no layout), quantised to 0.1 % */
export class Bar {
  readonly el: HTMLElement;
  readonly fill: HTMLElement;
  private last = -1;
  constructor(cls: string, fillCls = 'dr-bar-fill', extra?: HTMLElement[]) {
    this.fill = h('div', { class: fillCls });
    this.el = h('div', { class: 'dr-bar ' + cls }, this.fill, extra ?? []);
  }
  set(frac: number): void {
    const q = Number.isFinite(frac) ? Math.round(Math.max(0, Math.min(1, frac)) * 1000) : 0;
    if (q === this.last) return;
    this.last = q;
    this.fill.style.transform = 'scaleX(' + q / 1000 + ')';
  }
}

/** CSS custom property writer, change-only, quantised */
export class CssVar {
  private last = NaN;
  constructor(private readonly el: HTMLElement, private readonly name: string, private readonly step = 0.002) {}
  set(v: number): void {
    const q = Number.isFinite(v) ? Math.round(v / this.step) * this.step : 0;
    if (q === this.last) return;
    this.last = q;
    this.el.style.setProperty(this.name, q.toFixed(4));
  }
}

/** a one-shot Web Animations pop (no reflow needed to restart) */
export function pulse(el: HTMLElement, frames: Keyframe[], duration: number): void {
  if (typeof el.animate !== 'function') return;
  el.animate(frames, { duration, easing: 'cubic-bezier(.2,.8,.3,1)' });
}
