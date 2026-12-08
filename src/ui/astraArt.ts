import { astraUrl } from '../art/astra';
import type { ClassKey } from '../core/types';
import { h } from './dom';

/** The live label or glyph next to the illustration carries its meaning, even if an image fails. */
export function illustration(key: string, cls = '', lazy = false): HTMLImageElement | null {
  const src = astraUrl(key);
  return src ? h('img', { class: 'dr-illustration ' + cls, 'data-astra': key, alt: '', 'aria-hidden': 'true',
    decoding: 'async', loading: lazy ? 'lazy' : 'eager', draggable: false,
    onerror: (event: Event) => { (event.currentTarget as HTMLImageElement).hidden = true; }, src }) : null;
}

export function portrait(key: ClassKey, index: number, cls = '') {
  return illustration(`hero.${key}.${index}`, cls);
}

export function plate(key: string, style = '') {
  const src = astraUrl(key);
  return src ? { 'data-astra-plate': key, style: `${style};--astra-plate:url("${src}")` } : { style };
}
