import { pseudo } from '../i18n/pseudo';
import { getLocale, template } from '../i18n';
import type { Args, MsgKey } from '../i18n/types';
/** Keep markup out of catalogs: translators can reorder slots, but cannot inject HTML. */
export function tn<K extends MsgKey>(key:K,...args:Args<K,string|number|Node>):(string|Node)[] {
  const params:Record<string,Node|string|number> = args[0] ?? {};
  // Mark each literal text node separately so a rich slot cannot hide an untranslated sibling.
  const xa = getLocale() === 'en-XA';
  return template(key,params,xa ? 'en' : getLocale()).split(/(\{\w+\})/g).map(part=>{
    if (!part.startsWith('{')) return xa && part.trim() ? pseudo(part) : part;
    const v = params[part.slice(1,-1)]; return typeof v === 'number' ? String(v) : v;
  });
}

export function applyLang(root:HTMLElement):void {
  for (const el of [document.documentElement,root]) { el.lang=getLocale(); el.dir='ltr'; }
}
