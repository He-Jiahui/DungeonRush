const vowels: Record<string,string> = {a:'á',e:'ë',i:'ï',o:'ö',u:'ü',A:'Á',E:'Ë',I:'Ï',O:'Ö',U:'Ü'};
const cache = new Map<string,string>();
export function pseudo(text:string):string {
  let result = cache.get(text);
  if (result === undefined) {
    const parts = text.replace(/\{\w+\}|DungeonRush|[aeiou]/gi, s => vowels[s] ?? s);
    result = '⟦' + parts + '·'.repeat(Math.ceil(text.replace(/\{\w+\}/g,'').length * .35)) + '⟧';
    cache.set(text,result);
  }
  return result;
}
const rules = new Map<string,Intl.PluralRules>();
export function plural(locale:string, n:number) {
  if (!rules.has(locale)) rules.set(locale,new Intl.PluralRules(locale));
  return rules.get(locale)!.select(n);
}
