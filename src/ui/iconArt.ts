import atlasMap from '../../assets/icons/manifest.json';
import { h } from './dom';
import { roleLabel } from './format';
import { glyph, symbol, roleMark } from './glyphs';
import type { ClassDef, Role, SpecDef } from '../core/types';

interface Rect { atlas: string; x: number; y: number; w: number; h: number }
const icons: Record<string, Rect> = atlasMap.icons;
const atlases: Record<string, { w: number; h: number }> = atlasMap.atlases;
const loads = new Map<string, Promise<boolean>>();

/** One decode per used atlas. A missing file affects only its own icons. */
function load(url: string): Promise<boolean> {
  let result = loads.get(url);
  if (!result) {
    result = new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = url;
    });
    loads.set(url, result);
  }
  return result;
}

export function statusArtId(id: string): string {
  if (id.startsWith('sp.')) return id;
  if (!id.startsWith('st.') && id.endsWith('.set')) return 'set.' + id.slice(0, -4);
  return 'status.' + id;
}

export function iconArt(id: string, fallback: string | (() => Node) = ''): HTMLSpanElement {
  const el = h('span', { class: 'dr-art', 'aria-hidden': 'true', 'data-icon': id });
  const r = icons[id];
  if (!r || typeof Image === 'undefined') { el.replaceChildren(typeof fallback === 'function' ? fallback() : fallback); return el; }
  const size = atlases[r.atlas];
  const url = `./assets/icons/${r.atlas}.webp`;
  el.style.backgroundSize = `${100 * size.w / r.w}% ${100 * size.h / r.h}%`;
  const percent = (start: number, room: number) => room ? 100 * start / room : 0;
  el.style.backgroundPosition = `${percent(r.x, size.w - r.w)}% ${percent(r.y, size.h - r.h)}%`;
  void load(url).then(ok => {
    if (ok) { el.style.backgroundImage = `url("${url}")`; el.dataset.loaded = 'true'; }
    else el.replaceChildren(typeof fallback === 'function' ? fallback() : fallback);
  });
  return el;
}

export const roleFallback = (role: Role) => () => glyph(symbol(roleMark[role]), roleLabel(role), 24);
export const roleArt = (role: Role) => iconArt('role.' + role, roleFallback(role));
export const resourceArt = (cls: ClassDef, spec?: SpecDef) => iconArt('res.' +
  (spec?.resourceName && spec.resourceName !== cls.resourceName ? spec.id : cls.key), '◆');
