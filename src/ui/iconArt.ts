import {assets_icons_manifest as atlasMap} from '../objects/gameplayResources';
import { loadHdPack } from '../view/hdPacks';
import { h } from './dom';
import { roleLabel } from './format';
import { glyph, symbol, roleMark } from './glyphs';
import type { ClassDef, Role, SpecDef } from '../core/types';

interface Rect { atlas: string; x: number; y: number; w: number; h: number }
const icons: Record<string, Rect> = atlasMap.icons;
export const skillIconIds=Object.keys(icons).filter(id=>id.startsWith('skill.'));
export const gearIconIds=Object.keys(icons).filter(id=>id.startsWith('gear.'));
const atlases: Record<string, { w: number; h: number }> = atlasMap.atlases;
const loads = new Map<string, Promise<boolean>>();
const originalAtlases = new Map<string, Promise<string | undefined>>();

function originalAtlas(kind: 'skills'|'status') {
  const existing=originalAtlases.get(kind);
  if(existing) return existing;
  const pending=loadHdPack('ui-'+kind).then(async pack=>{
    if (!pack.size) return;
    const parts=[...pack.keys()].sort().map(name=>new Uint8Array(pack.get(name)!).buffer);
    const url=URL.createObjectURL(new Blob(parts,{type:'image/webp'}));
    if(await load(url)) return url;
    URL.revokeObjectURL(url);
    loads.delete(url);
  }).catch(()=>undefined);
  originalAtlases.set(kind,pending);
  return pending;
}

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
  const kind = r.atlas === 'atlas_skills' ? 'skills' : r.atlas === 'atlas_status' ? 'status' : undefined;
  const apply = (source:string) => {
    el.style.backgroundImage = `url("${source}")`;
    el.dataset.loaded = 'true';
    el.dataset.edition = source === url ? 'base' : 'original';
  };
  // Show the local atlas immediately while the original arrives. A slow base
  // decode must never replace an original that is already on screen.
  const original = kind ? originalAtlas(kind) : Promise.resolve(undefined);
  void original.then(source=>{if(source) apply(source);});
  void load(url).then(async ok=>{
    if(el.dataset.edition === 'original') return;
    if(ok) apply(url);
    else if(!await original) el.replaceChildren(typeof fallback === 'function' ? fallback() : fallback);
  });
  return el;
}

export const roleFallback = (role: Role) => () => glyph(symbol(roleMark[role]), roleLabel(role), 24);
export const roleArt = (role: Role) => iconArt('role.' + role, roleFallback(role));
export const resourceArt = (cls: ClassDef, spec?: SpecDef) => iconArt('res.' +
  (spec?.resourceName && spec.resourceName !== cls.resourceName ? spec.id : cls.key), '◆');
