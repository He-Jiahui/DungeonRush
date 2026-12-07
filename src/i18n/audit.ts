import { en } from './locales/en';
import type { Catalog, Entry } from './types';
type Source = {key:string;english:string};
const names=(s:string)=>[...s.matchAll(/\{([a-z][a-zA-Z0-9]*)\}/g)].map(m=>m[1]).sort().join(',');
const numbers=(s:string)=>(s.replace(/\{\w+\}/g,'').match(/\d+(?:[.,]\d+)?/g)??[]).map(x=>x.replace(',','.')).sort().join('|');
export function auditCatalog(status:'complete'|'preview', catalog:Catalog, pending:Record<string,string>, manifest:Source[]):string[] {
  const errors:string[]=[];
  const contentKeys=new Set(manifest.map(e=>e.key));
  for(const k of Object.keys(catalog.ui)) if(!Object.hasOwn(en,k)) errors.push('orphan UI '+k);
  for(const k of Object.keys(catalog.content)) if(!contentKeys.has(k)) errors.push('orphan content '+k);

  const source:Record<string,Entry>={...en,...Object.fromEntries(manifest.map(e=>[e.key,e.english]))};
  const actual:Record<string,Entry>={...Object.fromEntries(Object.entries(catalog.ui).filter(([k])=>Object.hasOwn(en,k))),...Object.fromEntries(Object.entries(catalog.content).filter(([k])=>contentKeys.has(k)))};
  for(const key of Object.keys(actual)) if(!(key in source)) errors.push('orphan '+key);
  for(const [key,reason] of Object.entries(pending)) {
    if(!reason.trim()||!(key in source)||key in actual) errors.push('stale or invalid pending '+key);
    if(status==='complete') errors.push('complete locale has pending '+key);
  }
  for(const [key,base] of Object.entries(source)) {
    const value=actual[key]; if(value===undefined){if(!(key in pending))errors.push('missing '+key);continue;}
    if(typeof value!==typeof base || typeof value!=='string' && !value.other) {errors.push('plural shape '+key);continue;}
    for(const [form,text] of Object.entries(typeof value==='string'?{other:value}:value)) {
      if(!['one','two','few','many','zero','other'].includes(form)) errors.push('unknown plural category '+key);
      const src=typeof base==='string'?base:base[form as Intl.LDMLPluralRule]??base.other;
      if(!text.trim() || names(text)!==names(src) || /[{}]/.test(text.replace(/\{[a-z][a-zA-Z0-9]*\}/g,'')))errors.push('placeholder or empty '+key);
      if(numbers(text)!==numbers(src))errors.push('numeric '+key);
    }
  }
  return errors;
}
