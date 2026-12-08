import type {ClassDef,SpecDef,SlotKey} from '../../core/types';
import {specsFor,validateLoadout} from '../../core/specs';
import {playerAbilityResolver} from '../../meta/progression';
import {chooseKit} from '../../meta/specPick';
import {t} from '../../i18n';
import {tc} from '../../i18n/messages';
import {getAbility} from '../../core/registry';
import {abilityDesc,abilityName,classText} from '../content';
import {abilityTip,slotName} from '../components';
import {roleLabel} from '../format';
import {h} from '../dom';
import type {UiCtx} from '../context';

export const specName=(cls:ClassDef,spec:SpecDef)=>tc('class',cls.id,`spec.${spec.index}.name`,spec.name);
export function specEditor(ctx:UiCtx,cls:ClassDef,active:SpecDef,refresh:()=>void){
  const p=ctx.app.profile,ids=p.roles[cls.key].specs?.[active.index]?.loadout??active.defaultLoadout;
  const specs=specsFor(cls),name=specName(cls,active);
  const edit=(spec:SpecDef,skills?:readonly string[])=>{if(chooseKit(p,cls,spec.index,skills).ok){ctx.app.commitProfile();refresh();}};
  const picker=h('div',{class:'dr-seg',role:'group','aria-label':t('play.spec')},specs.map(s=>h('button',{type:'button',class:'dr-seg-btn'+(s===active?' is-on':''),'aria-pressed':String(s===active),onclick:()=>edit(s)},specName(cls,s),h('small',null,roleLabel(s.role)))));
  const editor=h('fieldset',{class:'dr-set-group'},h('legend',null,t('loadout.title')),picker);
  if(ids.length===4){
    for(let i=0;i<4;i++){
      const select=h('select',{'aria-label':slotName(`a${i+1}` as SlotKey),'data-k':`loadout-${i+1}`});
      for(const s of [active,...specs.filter(s=>s!==active)]){
        const group=h('optgroup',{label:specName(cls,s)});
        for(const id of s.pool){const next=[...ids];const old=next.indexOf(id);if(old>=0)next[old]=ids[i];next[i]=id;
          const valid=validateLoadout(cls,active.index,next).ok;
          group.append(h('option',{value:id,disabled:!valid,title:valid?abilityDesc(getAbility(id)):t('loadout.minCurrent',{spec:name})},abilityName(id)));}
        select.append(group);
      }
      select.value=ids[i];select.onchange=()=>{const next=[...ids],old=next.indexOf(select.value);if(old>=0)next[old]=ids[i];next[i]=select.value;edit(active,next);};
      editor.append(h('label',{class:'dr-set-row'},slotName(`a${i+1}` as SlotKey),select));
    }
    editor.append(h('small',null,t('loadout.count',{spec:name,n:ids.filter(id=>active.pool.includes(id)).length})),h('button',{type:'button',class:'dr-btn',onclick:()=>edit(active,active.defaultLoadout)},t('loadout.recommended')));
  }
  const resource=active.resourceName ? tc('class',cls.id,`spec.${active.index}.resourceName`,active.resourceName) : classText(cls,'resourceName');
  editor.append(h('small',null,t('loadout.specOwned')+' · '+Object.values(active.kit).map(id=>abilityName(id)).join(' · ')));
  const resolve = playerAbilityResolver(p, cls.key, active.index);
  for(const spec of [active,...specs.filter(s=>s!==active)]) {
    const pool=h('details',{class:'dr-pool'},h('summary',null,specName(cls,spec)));
    for(const id of spec.pool) pool.append(abilityTip(resolve(id),'',resource));
    editor.append(pool);
  }
  return editor;
}
