import { englishRef, contentKey } from './content';
import { catalogs, getLocale, missing, prettyId, renderTemplate, unknown } from './runtime';
import { pseudo } from './pseudo';
import type { LocaleId, Msg, Ref } from './types';
export const msgKey = (msg:Msg|null) => msg && ('key' in msg ? msg.key : contentKey(msg.content,msg.id,msg.field));
export function renderRef(ref:Ref, lang=getLocale(), fallback?:string):string {
  const key = contentKey(ref.content,ref.id,ref.field);
  const english = englishRef(ref);
  if (english === undefined) return unknown(key,fallback ?? prettyId(ref.id));
  if (lang === 'en') return english;
  if (lang === 'en-XA') return pseudo(english);
  const override = catalogs[lang]?.content[key];
  if (override !== undefined) return override;
  missing.add(key); return english;
}
export function renderMsg(msg:Msg|null,lang:LocaleId=getLocale()):string {
  if (!msg) return '';
  if ('content' in msg) return renderRef(msg,lang);
  const params:Record<string,number|string> = {};
  for (const [name,v] of Object.entries(msg.params ?? {})) params[name] = typeof v === 'object' ? 'labels' in v ? v.labels.map(k=>renderTemplate(k,{},lang)).join(', ') : 'label' in v ? renderTemplate(v.label,{},lang) : renderRef(v,lang) : v;
  return renderTemplate(msg.key,params,lang);
}
export function tc(kind:Ref['content'],id:string,field:string,english?:string):string {
  return renderRef({content:kind,id,field},getLocale(),english);
}
