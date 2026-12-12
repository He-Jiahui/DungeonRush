import type { NotifyClass } from '../montage/model';
import { validateClass } from '../montage/validate';
import { activeProject } from '../objects/project';
import { command } from '../timeline/contentBrowser';
import { fieldTable } from './fieldTable';
import { triggerEditor } from './triggerEditor';

const histories = new Map<string, {undo: NotifyClass[]; redo: NotifyClass[]}>();

export function notifyPage(host: HTMLElement, asset: NotifyClass, changed: (value:NotifyClass)=>void) {
  const history = histories.get(asset.id) ?? {undo:[], redo:[]};
  histories.set(asset.id, history);
  const out = document.createElement('output');
  const body = document.createElement('section');
  body.className = 'notify-properties';
  host.replaceChildren(body);

  function apply(value:NotifyClass, direction?:'undo'|'redo') {
    try {
      validateClass(value);
      const dest = direction==='undo' ? history.redo : history.undo;
      dest.push(asset);
      if (dest.length > 60) dest.shift();
      if (direction) history[direction].pop();
      else history.redo.length=0;
      asset=value;
      activeProject.notifyClasses=activeProject.notifyClasses!.map(c=>c.id===asset.id?asset:c);
      changed(asset);
      out.textContent='';
      draw();
    } catch(e) { out.textContent=String(e); }
  }
  function draw() {
    const tools=document.createElement('div');tools.className='battle-tools';
    const title=document.createElement('h2');title.textContent=asset.name;
    tools.append(title,command('编辑触发动作',()=>triggerEditor(asset,v=>{if('parameters' in v)apply(v);})));
    for(const dir of ['undo','redo'] as const){
      const stack=history[dir];
      const b=command(dir==='undo'?'撤销':'重做',()=>{if(stack.length)apply(stack.at(-1)!,dir);});
      b.id=dir==='undo'?'notifyUndo':'notifyRedo';b.disabled=!stack.length;tools.append(b);
    }
    body.replaceChildren(tools,out,fieldTable('notifyClass','通知类',asset,undefined,v=>apply(v),{open:true,locked:['id']}));
  }
  draw();
  return (name:string)=>apply({...asset,name});
}
