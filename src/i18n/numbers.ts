import { getLocale } from './runtime';
const cache = new Map<string, Intl.NumberFormat>();
function formatter(style:'decimal'|'percent', digits:number, minimum=0) {
  const locale = getLocale(), key = `${locale}:${style}:${digits}:${minimum}`;
  if (!cache.has(key)) cache.set(key,new Intl.NumberFormat(locale,{style, useGrouping:style !== 'percent', maximumFractionDigits:digits, minimumFractionDigits:minimum}));
  return cache.get(key)!;
}
export const fmtInt = (n:number) => formatter('decimal',0).format(Math.round(Number.isFinite(n) ? n : 0) || 0);
export const fmtDecimal = (n:number,digits:number) => formatter('decimal',digits,digits).format(n);
export const fmtPercent = (frac:number,digits=0) => formatter('percent',digits).format(Number((frac*100).toFixed(digits))/100);
