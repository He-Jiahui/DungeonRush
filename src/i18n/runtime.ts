import { getStore } from '../meta/storage';
import { zhCN } from './locales/zh-CN';
import { en } from './locales/en';
import { LOCALES, LOCALE_KEY, resolveLocale } from './detect';
import { plural, pseudo } from './pseudo';
import type { Args, Catalog, Entry, LocaleId, MsgKey } from './types';
export { LOCALES, plural };
export const catalogs: Partial<Record<LocaleId,Catalog>> = {'zh-CN':zhCN};
export const missing = new Set<string>();
let strict = typeof process !== 'undefined' && process.env.NODE_ENV === 'test';
export const setStrict = (on:boolean):void => { strict = on; };
export function unknown(key:string, fallback:string):string {
  if (strict) throw new Error('Unknown localization key: ' + key);
  missing.add(key); return fallback;
}
const languages = () => globalThis.navigator?.languages ?? [];
let locale = resolveLocale(getStore().get(LOCALE_KEY), languages());
/** The diagnostic pseudo URL is per page and never overwrites the player's preference. */
export function initLocale(search:string):void {
  const override = new URLSearchParams(search).get('locale');
  locale = override === 'en-XA' ? override : resolveLocale(getStore().get(LOCALE_KEY), languages());
  missing.clear();
}
export const autoLocale = () => resolveLocale(null,languages());
export function storedChoice():LocaleId|'auto' {
  const id=getStore().get(LOCALE_KEY);
  return id==='en-XA' ? id : LOCALES.find(l=>l.id===id)?.id ?? 'auto';
}
const listeners = new Set<() => void>();
export const getLocale = () => locale;
export const onLocaleChange = (fn:()=>void) => { listeners.add(fn); return () => listeners.delete(fn); };
export function setLocale(id:LocaleId|'auto'):void {
  if (id === 'auto') getStore().remove(LOCALE_KEY);
  else if (id === 'en-XA' || LOCALES.some(l => l.id === id)) getStore().set(LOCALE_KEY,id);
  else return;
  locale = resolveLocale(getStore().get(LOCALE_KEY),languages()); missing.clear();
  for (const fn of listeners) fn();
}
export function template(key:MsgKey, params:Record<string,unknown>, lang:LocaleId):string {
  let entry:Entry = en[key];
  if (!Object.hasOwn(en,key)) return unknown(key,prettyId(key));
  const translated = catalogs[lang]?.ui[key];
  if (translated !== undefined) entry = translated;
  else if (lang !== 'en' && lang !== 'en-XA') { missing.add(key); lang = 'en'; }
  const text = typeof entry === 'string' ? entry : entry[plural(lang,Number(params.n))] ?? entry.other;
  return lang === 'en-XA' ? pseudo(text) : text;
}
export function renderTemplate(key:MsgKey, params:Record<string,string|number>={}, lang=getLocale()):string {
  return template(key,params,lang).replace(/\{(\w+)\}/g, (_,n:string) => String(params[n]));
}
export const t = <K extends MsgKey>(key:K,...args:Args<K>):string => renderTemplate(key,args[0]);
export function prettyId(id:string):string {
  return (id.split('.').pop() ?? id).replace(/[_-]+/g,' ').replace(/\b\w/g,c => c.toUpperCase());
}
