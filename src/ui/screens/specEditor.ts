import { skillOption, specName, specResource, specStrip } from './skillPicker';
import { choiceStrip } from '../choiceStrip';
import type {ClassDef,SpecDef,SlotKey} from '../../core/types';
import {specsFor,validateLoadout} from '../../core/specs';
import {playerAbilityResolver} from '../../meta/progression';
import {chooseKit} from '../../meta/specPick';
import {t} from '../../i18n';
import {abilityName} from '../content';
import {abilityTip,slotName} from '../components';
import {h} from '../dom';
import type {UiCtx} from '../context';

export { specName } from './skillPicker';
export function specEditor(ctx:UiCtx,cls:ClassDef,active:SpecDef,refresh:()=>void){
  const p=ctx.app.profile,ids=p.roles[cls.key].specs?.[active.index]?.loadout??active.defaultLoadout;
  const specs=specsFor(cls),name=specName(cls,active);
  const edit=(spec:SpecDef,skills?:readonly string[])=>{if(chooseKit(p,cls,spec.index,skills).ok){ctx.app.commitProfile();refresh();}};
  const resolve = playerAbilityResolver(p, cls.key, active.index);
  const resource = specResource(cls, active);
  const groups = [active, ...specs.filter(s => s.index !== active.index)].map(s => ({
    label: specName(cls, s), pool: s.pool.map(resolve),
  }));
  const editor=h('fieldset',{class:'dr-set-group'},h('legend',null,t('loadout.title')),
    specStrip(ctx, cls, active, 'class-spec', s => edit(s)));
  if(ids.length===4){
    for(let i=0;i<4;i++){
      const slot = `a${i+1}` as SlotKey, label = slotName(slot);
      const swapped = (id: string) => {
        const next = [...ids], old = next.indexOf(id);
        if (old >= 0) next[old] = ids[i];
        next[i] = id;
        return next;
      };
      const strip = choiceStrip(ctx, { kind: 'segments', key: `loadout-${i+1}`, label, value: ids[i],
        iconGrid: true,
        options: groups.flatMap(group => group.pool.map(def => ({
          ...skillOption(def, resource, validateLoadout(cls, active.index, swapped(def.id)).ok
            ? undefined : t('loadout.minCurrent', {spec:name})), group: group.label,
        }))),
        onPick: id => edit(active, swapped(id)),
      });
      editor.append(h('div', {class:'dr-choice-field dr-loadout-choice'}, h('span',{class:'dr-choice-name'},label, h('kbd',{class:'dr-kbd'},ctx.app.input.label(slot))), strip.el));
    }
    editor.append(h('small',null,t('loadout.count',{spec:name,n:ids.filter(id=>active.pool.includes(id)).length})),h('button',{type:'button',class:'dr-btn',onclick:()=>edit(active,active.defaultLoadout)},t('loadout.recommended')));
  }
  editor.append(h('small',null,t('loadout.specOwned')+' · '+Object.values(active.kit).map(id=>abilityName(id)).join(' · ')));
  for(const group of groups) {
    const pool=h('details',{class:'dr-pool'},h('summary',null,group.label));
    for(const def of group.pool) pool.append(abilityTip(def,'',resource));
    editor.append(pool);
  }
  return editor;
}
