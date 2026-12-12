import type { SkillAxis } from './axis';
import { triggerLabels,flowAssetId, type SkillFlow } from './flows';
import { allClasses, allEnemies } from '../core/registry';
import { abilityName, className } from '../ui/content';
import { definition } from './preview';
import { showWorkspace } from './workspace';
import { iconArt } from '../ui/iconArt';
import {flowGraph} from './flowGraph';
import {command} from './contentBrowser';
import {jsonSheet} from './jsonSheet';
import {asMontage} from '../montage/projection';
import {upgradeEdge} from './flows';
interface Entry {
  root: string;
  index: number;
  flow: SkillFlow;
}
export function installFlowPanel(
  all: () => SkillAxis[],
  edit: (root: string, index: number, flow: SkillFlow) => void,
  preview: (entry: Entry, play: boolean) => void,
  clear: () => void,
  download:(name:string,v:unknown)=>void,
) {
  const dialog = document.createElement('section');
  dialog.id = 'flowLibrary';
  dialog.setAttribute('aria-labelledby', 'flowTitle');
  dialog.innerHTML = `<aside class="library flow-library"><h2 id="flowTitle">连招库</h2>
    <input type="search" aria-label="查找连招" placeholder="搜索职业、连招名或技能 ID"><select aria-label="连招列表" size="13"></select></aside>
    <aside class="inspector flow-inspector"><h2>连招属性</h2><section><h3></h3><p data-owner></p>
    <label>名称<input data-name></label><label>启动条件<select data-trigger></select></label>
    <label>续招时限 / 秒<input data-window type="number" step="0.1" min="0.1" max="120"></label>
    <button data-apply>应用到技能草稿</button></section><output aria-live="polite"></output><div data-conditions></div></aside>
    <section class="flow-strip object-strip"><div class="transport"><h2>连招状态机</h2><button data-play class="primary">试放整套</button></div><div data-graph></div><ol hidden></ol></section>`;
  document.querySelector('main')!.append(dialog);
  const find = <T extends HTMLElement>(q: string) => dialog.querySelector<T>(q)!;
  const search = find<HTMLInputElement>('[type=search]'),
    list = find<HTMLSelectElement>('aside select'),
    when = find<HTMLSelectElement>('[data-trigger]');
  for (const [key, label] of Object.entries(triggerLabels)) when.add(new Option(label, key));
  const names = new Map<string, string>();
  for (const c of allClasses()) for (const s of c.specs ?? []) names.set(s.id, `${className(c)} · ${s.name}`);
  for (const e of allEnemies()) names.set(e.id, e.name);
  let items: Entry[] = [],
    entry: Entry | undefined;
  let graphDraft:SkillFlow|undefined;
  const documents=new Map<string,{current:SkillFlow;source:string;undo:SkillFlow[];redo:SkillFlow[]}>();
  const idOf=(e:Entry)=>flowAssetId(e.root,e.flow,e.index);
  const undo=command('撤销',()=>history(false)),redo=command('重做',()=>history(true));
  undo.id='flowUndo';redo.id='flowRedo';
  const json=command('连招 JSON',()=>{
    if(!entry||!graphDraft)return;
    const current=entry,id=idOf(entry);
    jsonSheet({kind:'flow',id},{...read(),id},v=>{
      const next=v as SkillFlow;
      edit(current.root,current.index,next);
      remember(next);refresh(id);
    },download);
  });
  json.id='flowJson';
  find('.transport').append(undo,redo,json);
  function read():SkillFlow {
    return {...graphDraft!,name:find<HTMLInputElement>('[data-name]').value.trim(),
      window:Number(find<HTMLInputElement>('[data-window]').value),trigger:when.value as SkillFlow['trigger']};
  }
  function remember(next=read()) {
    if(!entry)return;
    const doc=documents.get(idOf(entry))!;
    if(JSON.stringify(doc.current)===JSON.stringify(next))return;
    doc.undo.push(doc.current);if(doc.undo.length>60)doc.undo.shift();
    doc.current=structuredClone(next);doc.redo=[];
    undo.disabled=false;redo.disabled=true;
    find('output').textContent='转移已修改，应用后可试放';
  }
  function history(forward:boolean){
    if(!entry)return;
    const doc=documents.get(idOf(entry))!,from=forward?doc.redo:doc.undo,to=forward?doc.undo:doc.redo;
    const next=from.at(-1);if(!next)return;
    try{
      edit(entry.root,entry.index,next);
      from.pop();to.push(doc.current);doc.current=next;doc.source=JSON.stringify(next);
      refresh(idOf(entry));
    }catch(e){find('output').textContent=String(e);}
  }
  for(const s of ['[data-name]','[data-trigger]','[data-window]'])find(s).onchange=()=>remember();
  const skill = (id: string) => abilityName(definition(id));
  function detail() {
    entry = items[list.selectedIndex];
    document.querySelector('main > .stage')!.classList.toggle('flow-empty', !entry);
    find<HTMLButtonElement>('[data-play]').disabled = !entry;
    find<HTMLElement>('section').hidden = !entry;
    find('output').textContent = '';
    find('[data-conditions]').textContent='';
    find('ol').replaceChildren();
    if (!entry) {
      clear();
      find('output').textContent = '没有匹配的连招';
      return;
    }
    const id=idOf(entry),source=JSON.stringify(entry.flow);
    let doc=documents.get(id);
    if(!doc||doc.source!==source&&JSON.stringify(doc.current)!==source){
      doc={source,current:structuredClone(entry.flow),undo:[],redo:[]};documents.set(id,doc);
    }
    doc.source=source;undo.disabled=!doc.undo.length;redo.disabled=!doc.redo.length;
    const f = doc.current;
    graphDraft=structuredClone(f);
    if(graphDraft.edges)graphDraft.edges=graphDraft.edges.map(upgradeEdge);
    flowGraph(find('[data-graph]'),graphDraft,all().map(a=>({kind:'skill',id:a.id,name:skill(a.id)})),()=>{remember();find('output').textContent='转移已修改，应用后可试放';},
      id=>{const a=all().find(s=>s.id===id);return a&&asMontage(a);});
    find('h3').textContent = f.name;
    find('[data-owner]').textContent =
      `${names.get(f.owner) ?? f.owner} · ${f.owner}${f.phase ? ' · 阶段 ' + f.phase : ''} · ${triggerLabels[f.trigger]}`;
    find('ol').replaceChildren(
      ...f.steps.map((id) => {
        const li = document.createElement('li');
        const name = document.createElement('strong'), key = document.createElement('code');
        name.textContent = skill(id); key.textContent = id;
        li.append(iconArt('skill.' + id, definition(id).icon ?? '◇'), name, key);
        return li;
      }),
    );
    find<HTMLInputElement>('[data-name]').value = f.name;
    when.value = f.trigger;
    find<HTMLInputElement>('[data-window]').value = String(f.window);
    preview(entry, false);
  }
  function refresh(preferred?: string) {
    const q = search.value.trim().toLowerCase();
    items = all()
      .flatMap((a) => (a.flows ?? []).map((flow, index) => ({ root: a.id, index, flow })))
      .filter(({ flow: f }) =>
        [f.owner, names.get(f.owner), f.name, ...f.steps, ...f.steps.map(skill)]
          .join(' ')
          .toLowerCase()
          .includes(q),
      );
    list.replaceChildren(
      ...items.map(({ flow: f }, i) => new Option(`${f.name} · ${names.get(f.owner) ?? f.owner}`, String(i))),
    );
    const n = preferred ? items.findIndex((e) => flowAssetId(e.root,e.flow,e.index)===preferred||e.flow.name === preferred) : -1;
    if (items.length) list.selectedIndex = Math.max(0, n);
    detail();
  }
  search.oninput = () => refresh();
  list.onchange = detail;
  find('[data-play]').onclick = () => {
    if (entry) preview(entry, true);
  };
  find('[data-apply]').onclick = () => {
    if (!entry) return;
    try {
      const f = read();
      remember(f);
      edit(entry.root, entry.index, f);
      refresh(idOf(entry));
      find('output').textContent = '已更新，保存整套配置后生效';
    } catch (e) {
      find('output').textContent = (e as Error).message;
    }
  };
  function open(query = '', exact?:string) {
    showWorkspace('flow');
    search.value = query;
    refresh(exact);
  }
  return open;
}
