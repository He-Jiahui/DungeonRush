import { chooseAsset, command, dialogPage, highlightTargets, kindLabels, refKey, type AssetEntry, type BrowserHooks } from '../timeline/contentBrowser';

export function assetTree(hooks: BrowserHooks, custom: (r: AssetEntry) => boolean) {
  const host = document.getElementById('contentTree')!;
  const type = host.querySelector('select')!, [search, stars] = host.querySelectorAll('input');
  const tree = host.querySelector<HTMLElement>('[role=tree]')!;
  for (const [k, name] of Object.entries({...kindLabels, skill:'技能蒙太奇', motion:'动作序列', battle:'战斗效果', flow:'连招图'}))
    type.add(new Option(name, k));
  const expanded = new Set<string>();
  let rows = hooks.entries(), current = '';
  function draw() {
    const folders = new Map<string,HTMLDetailsElement>();
    const q = search.value.trim().toLowerCase(), scroll = tree.scrollTop;
    tree.replaceChildren();
    function folder(parent:Element,key:string,name:string,open:boolean){
      let group = folders.get(key);
      if (!group) {
        group = document.createElement('details');
        const title = document.createElement('summary'); title.textContent = name;
        group.open = open || expanded.has(key) || !!q || stars.checked;
        title.onclick = () => { if(group!.open)expanded.delete(key);else expanded.add(key); };
        group.append(title); parent.append(group); folders.set(key,group);
      }
      return group;
    }
    for (const r of rows) {
      if (r.kind !== type.value || (stars.checked && !hooks.starred(r)) ||
        !(r.name+' '+r.id+' '+r.folder).toLowerCase().includes(q)) continue;
      const root = custom(r) ? '自定义' : '标准', key = refKey(r);
      const owner = folder(tree,root,root,true);
      const group = r.folder ? folder(owner,root+r.kind+r.folder,r.folder,key===current) : owner;
      if(key===current)group.open=true;
      const b = command(r.name,()=>{
        tree.querySelector('[aria-selected=true]')?.setAttribute('aria-selected','false');
        b.ariaSelected='true'; current=key;
      });
      b.role='treeitem'; b.title=r.id; b.dataset.ref=key; b.ariaSelected=String(key===current);
      b.ondblclick=()=>hooks.open(r);
      b.onkeydown=e=>{if(e.key==='Enter')hooks.open(r);};
      b.oncontextmenu=e=>hooks.context(e,r,refresh);
      b.draggable=true;
      b.ondragstart=e=>{
        highlightTargets(r); e.dataTransfer?.setData('application/x-dungeonrush-asset',r.kind);
        e.dataTransfer?.setData('text/plain',r.id);
      };
      b.ondragend=()=>highlightTargets();
      group.append(b);
    }
    tree.scrollTop=scroll;
  }
  function refresh(){rows=hooks.entries(); draw();}
  search.oninput=draw; stars.onchange=type.onchange=refresh;
  let timer=0;
  const schedule=()=>{clearTimeout(timer);timer=window.setTimeout(refresh,200);};
  for(const name of ['dr-document-dirty','dr-asset-created','dr-project-saved'])document.addEventListener(name,schedule);
  draw();
  return (r:AssetEntry)=>{
    current=refKey(r); type.value=r.kind; search.value=''; refresh();
    tree.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'});
  };
}

export function installModules(hooks:BrowserHooks) {
  const button=(id:string)=>document.getElementById(id) as HTMLButtonElement;
  const modules=[...document.querySelectorAll<HTMLButtonElement>('#editorToolbar nav button')];
  modules.forEach((b,i)=>{b.title=b.textContent+' (F'+(i+5)+')';b.ariaKeyShortcuts='F'+(i+5);});
  button('testSkill').title='测试技能 (Ctrl+F9)';
  button('openAsset').onclick=()=>chooseAsset('打开资产',hooks.entries(),hooks.open);
  button('createAsset').onclick=()=>document.querySelector<HTMLButtonElement>('.drawer-commands button:last-child')!.click();
  button('importsHome').onclick=()=>{
    const d=dialogPage('导入管理器');
    d.append(command('导入 JSON / ZIP',()=>{d.close();button('import').click();}),
      command('导入 GLB',()=>{d.close();document.querySelector<HTMLInputElement>('#contentDrawer input[type=file]')!.click();}));
  };
  function history(redo:boolean) {
    const prefix=({unit:'obj',fx:'obj',battle:'battle',gear:'gear',status:'status',notify:'notify'} as Record<string,string>)[document.body.dataset.page!];
    button(prefix ? prefix+(redo?'Redo':'Undo') : redo?'redo':'undo')?.click();
  }
  button('backEdit').onclick=()=>history(false); button('forwardEdit').onclick=()=>history(true);
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]'))return;
    const module=modules[Number(e.key.match(/^F(\d+)$/)?.[1])-5];
    if(module){e.preventDefault();(e.ctrlKey&&e.key==='F9'?button('testSkill'):module).click();}
    if(e.ctrlKey&&e.code==='KeyS'&&e.shiftKey){e.preventDefault();e.stopImmediatePropagation();button('saveAll').click();}
    if(e.ctrlKey&&e.code==='KeyD'){e.preventDefault();e.stopImmediatePropagation();document.body.classList.toggle('raw-fields');}
  },true);
}
