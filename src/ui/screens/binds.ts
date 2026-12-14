import { choiceFocus, choiceStrip } from '../choiceStrip';
import type { Settings } from '../../core/types';
import { ACTIONS, MODES, bindingsFor, codeLabel, rebind, toCustom, type Action } from '../../input/bindings';
import { t } from '../../i18n';
import { h } from '../dom';
import { slotName } from '../components';
import type { UiCtx } from '../context';

function actionName(action:Action) {
  switch(action){
    case 'forward':case 'back':case 'left':case 'right':case 'strafeLeft':case 'strafeRight':case 'jump':case 'pause':case 'lockTarget':case 'interact':return t(`input.${action}`);
    case 'dodge':return t('input.utility');
    case 'tallyView':return t('tally.name');
    case 'tallyMode':return t('tally.mode.next');
    case 'tallyPrevious':return t('tally.mode.previous');
    case 'tallySpan':return t('tally.span.fight');
    default:return slotName(action);
  }
}
export function bindEditor(ctx:UiCtx) {
  const panel=h('fieldset',{class:'dr-set-group'});
  function render(){
    const settings=ctx.app.profile.settings,current=settings.bindMode??'classic',map=bindingsFor(settings),custom=toCustom(map);
    const restore = choiceFocus(panel);
    const change=(patch:Partial<Settings>)=>{ctx.app.updateSettings(patch);render();};
    const label = t('settings.bindMode');
    const layout = choiceStrip(ctx, { kind: 'segments', key: 'bind-mode', label, value: current,
      options: MODES.map(value => ({value, label: t(`settings.bindMode.${value}`)})),
      onPick: mode => change({bindMode:mode, customBinds:mode==='custom'?custom:undefined}),
    });
    panel.replaceChildren(h('legend',null,t('settings.controls')), h('div',{class:'dr-choice-field'},label,layout.el));
    restore?.();
    if(current==='classic'||current==='numbers')panel.append(h('small',null,t('settings.bind.stickyNote')));
    if(current!=='custom')return;
    for(const action of ACTIONS){
      const controls=h('div');
      for(const old of [...custom[action]!,...(custom[action]!.length<3?['']:[])]) {
        const cap=h('button',{type:'button',class:'dr-btn',disabled:old==='Escape'},old?codeLabel(old):'+');controls.append(cap);
        cap.onclick=()=>{
          cap.dataset.capturing='1';cap.textContent=t('settings.bind.press');cap.focus();
          const cancel=()=>{delete cap.dataset.capturing;cap.onkeydown=null;cap.onmousedown=null;cap.onblur=null;cap.textContent=old?codeLabel(old):'+';};
          const take=async(code:string)=>{
            if(code==='Escape'){cancel();return;}
            const next=rebind(custom,action,code,old);if(!next){cap.textContent=t('settings.bind.reserved');return;}
            const owner=map[code];cancel();
            if(owner && owner!==action && !await ctx.modal.confirm({title:t('settings.bindMode'),body:t('settings.bind.swap',{key:codeLabel(code),action:actionName(owner)}),confirm:t('settings.bindMode.custom')}))return;
            change({bindMode:'custom',customBinds:next});
          };
          cap.onblur=cancel;
          cap.onkeydown=e=>{e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)void take(e.ctrlKey||e.altKey||e.metaKey?'':e.code);};
          cap.onmousedown=e=>{e.preventDefault();e.stopPropagation();void take('Mouse'+e.button);};
        };
      }
      panel.append(h('div',{class:'dr-set-row','data-bind-action':action},h('span',null,actionName(action)),controls));
    }
  }
  render();return panel;
}
