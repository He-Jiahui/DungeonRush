import {SETS,SPECIALS} from '../data/gear/powers';
import type {LocaleId} from './types';
import {patterns,greatKits} from '../mechanics/library';
import {mechanicAbilities,mechanicStatuses} from '../mechanics/abilities';
const reason='MB-242 pattern text: translated with the MB-241 pass';
const gaps:Record<string,string>={};
for(const [kind,rows] of [['pattern',[...patterns.values()]],['ability',mechanicAbilities],['status',mechanicStatuses],['overlay',greatKits]] as const)for(const r of rows){
  if (kind === 'ability' && r.id === 'mech.mark-aftershock') continue;
  if ((kind==='pattern' || kind==='ability') && /^(MP-|mech\.)00[1567]$/.test(r.id)) continue;
  gaps[`${kind}:${r.id}.name`]=reason;if(kind!=='overlay'&&kind!=='status')gaps[`${kind}:${r.id}.description`]=reason;}
/** Each permitted English fallback in a preview must have a reason. */
export const pending: Partial<Record<LocaleId, Record<string,string>>> = {'zh-CN':{...gaps,...Object.fromEntries([...SETS.flatMap(s=>['b2','b4','b6'].map(field=>`gear:${s.id}.${field}`)),...SPECIALS.map(s=>`gear:${s.id}.text`)].map(k=>[k,'Authored mechanics copy awaits native zh-CN review.']))}};
