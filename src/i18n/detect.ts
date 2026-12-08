import type { LocaleId } from './types';
export const LOCALE_KEY = 'dungeonrush.locale';
export interface LocaleInfo { id: LocaleId; status:'complete'|'preview'; endonym:string }
export const LOCALES:readonly LocaleInfo[] = [
  {id:'en', status:'complete', endonym:'English'},
  {id:'zh-CN', status:'preview', endonym:'简体中文'},
];
export function resolveLocale(stored:string|null, languages:readonly string[], locales:readonly Pick<LocaleInfo,'id'|'status'>[]=LOCALES):LocaleId {
  if (stored === 'en-XA') return stored;
  const selected = locales.find(l => l.id === stored);
  if (selected) return selected.id;
  for (const tag of languages) {
    let l: Intl.Locale;
    try { l = new Intl.Locale(tag); } catch { continue; }
    if (l.language === 'en') return 'en';
    if (l.language === 'zh') {
      if (l.script === 'Hant' || ['TW','HK','MO'].includes(l.region ?? '')) return 'en';
      // MB-241: Simplified Chinese is eligible for Automatic while still labelled preview.
      if (l.maximize().script === 'Hans' && locales.some(x => x.id === 'zh-CN')) return 'zh-CN';
    }
  }
  return 'en';
}
