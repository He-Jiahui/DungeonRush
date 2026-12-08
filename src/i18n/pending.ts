import {SETS,SPECIALS} from '../data/gear/powers';
import type { LocaleId } from './types';
/** Each permitted English fallback in a preview must have a reason. */
export const pending: Partial<Record<LocaleId, Record<string,string>>> = {'zh-CN':Object.fromEntries([...SETS.flatMap(s=>['b2','b4','b6'].map(field=>`gear:${s.id}.${field}`)),...SPECIALS.map(s=>`gear:${s.id}.text`)].map(k=>[k,'Authored mechanics copy awaits native zh-CN review.']))};
