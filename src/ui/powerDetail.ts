import type {Item,ClassKey} from '../core/types';
import {SETS,SPECIALS} from '../data/gear/powers';
import {gearForRole} from '../meta/gear';
import {setSpec,setClass} from '../meta/powerLoot';
import {specOf} from '../core/specs';
import {getClass} from '../core/registry';
import {specName} from './screens/specEditor';
import {t,tc} from '../i18n';
import {h} from './dom';
import {iconArt,statusArtId} from './iconArt';
import {glyph,symbol} from './glyphs';
import type {UiCtx} from './context';
import {forgeScale,budgetLevel,wornPowers,hookBudget} from '../sim/gearRules';
import {transformTriggers} from '../data/gear/build';
/** Parse only the two design emphasis marks. Never insert content as HTML. */
function emphasized(text:string){return text.split(/(\*\*.*?\*\*|<u>.*?<\/u>)/g).map(s=>s.startsWith('**')?h('b',null,s.slice(2,-2)):s.startsWith('<u>')?h('u',null,s.slice(3,-4)):s.replaceAll('◊',''));}
export function powerDetail(ctx:UiCtx,item:Item,viewer:ClassKey){
 const p=ctx.app.profile,spec=specOf({classKey:viewer,spec:p.roles[viewer].spec??0}),gear=Object.values(gearForRole(p,viewer)).filter((it):it is Item=>!!it);
 const set=SETS.find(s=>s.id===item.setId);if(set){const active=spec.id===set.spec,n=gear.filter(i=>i.setId===set.id).length;
 return h('section',{class:'dr-set-detail','data-set':set.id},h('b',null,iconArt(statusArtId(set.id),()=>glyph(symbol('chain','#4CC46B'),t('gear.set'),16)),tc('gear',set.id,'name',set.name)),
 h('span',{class:'dr-set-pips','aria-label':t('gear.pieces',{n})},Array.from({length:6},(_,i)=>h('i',{class:i<n?'on':''}))),h('small',null,t('gear.pieces',{n})),
 !active?h('p',null,t('gear.inactiveSpec',{name:specName(getClass(setClass(set)),setSpec(set))})):null,
 ([2,4,6] as const).map((k,i)=>h('p',{class:active&&n>=k?'active':'is-inert'},h('b',null,t((['gear.attune','gear.bind','gear.crown'] as const)[i])+' · '+k),' ',...emphasized(tc('gear',set.id,'b'+k,set.text[('b'+k) as keyof typeof set.text])))));
 }
 if(!item.specials?.length)return null;
 const equipped=wornPowers(gear,spec.id),handlers=equipped.specials.flatMap(s=>{const kind=s.def.trigger?.kind??transformTriggers[s.def.id];return kind?[{id:s.def.id,kind,source:'special' as const,level:s.item.ilvl,slot:s.item.slot}]:[]});
 return h('section',{class:'dr-special-detail'},item.specials.map(sp=>{const d=SPECIALS.find(s=>s.id===sp.id)!;const gold=item.grade==='gold'&&d.grades.includes('orange');const factor=forgeScale(budgetLevel(item))*(.9+.2*sp.roll)*(gold?1.25:1);
 const duplicate=equipped.specials.find(s=>s.def.id===d.id)?.item;const blocked=hookBudget(handlers).inactive.some(h=>h.id===d.id);
 const text=tc('gear',d.id,'text',d.text);return h('article',{'data-special':d.id},h('b',null,iconArt(d.id,()=>glyph(symbol('star','#FFAF57'),t('gear.special'),16)),tc('gear',d.id,'name',d.name)),h('p',null,...emphasized(text)),h('small',null,t('gear.roll',{v:(100*factor).toFixed(1)})),d.icd?h('small',null,glyph(symbol('clock'),t('gear.icd'),16),t('fmt.unit.seconds',{v:Math.max(d.trigger?.kind==='onSelfLow'?20:d.trigger?.kind==='onAllyLow'?10:.5,d.icd*(gold?.8:1))})):null,duplicate&&duplicate.uid!==item.uid&&gear.some(i=>i.uid===item.uid)?h('small',null,t('gear.duplicate')):null,blocked?h('small',null,t('gear.hookFull')):null); }));
}
