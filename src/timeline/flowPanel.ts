import type { SkillAxis } from './axis';
import { triggerLabels, type SkillFlow } from './flows';
import { allClasses, allEnemies } from '../core/registry';
import { abilityName, className } from '../ui/content';
import { definition } from './preview';
interface Entry {
  root: string;
  index: number;
  flow: SkillFlow;
}
export function installFlowPanel(
  all: () => SkillAxis[],
  edit: (root: string, index: number, flow: SkillFlow) => void,
  preview: (entry: Entry) => void,
) {
  const dialog = document.createElement('dialog');
  dialog.id = 'flowLibrary';
  dialog.setAttribute('aria-labelledby', 'flowTitle');
  dialog.innerHTML = `<header><h2 id="flowTitle">连招库</h2><button type="button" data-close>返回时间轴</button></header><div class="flow-browser"><aside><label>查找连招<input type="search" placeholder="职业、敌人、技能名或 ID"></label><select aria-label="连招列表" size="13"></select></aside><section><h3></h3><p data-owner></p><ol></ol><details><summary>编辑此连招</summary><label>名称<input data-name></label><label>启动条件<select data-trigger></select></label><label>续招时限（秒）<input data-window type="number" step="0.1" min="0.1" max="120"></label><label>技能顺序（每行一个 ID）<textarea rows="6"></textarea></label><button data-apply>应用到技能草稿</button></details><output aria-live="polite"></output><button data-play class="primary">试放整套</button></section></div>`;
  document.body.append(dialog);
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
  const skill = (id: string) => abilityName(definition(id));
  function detail() {
    entry = items[Number(list.value)];
    find<HTMLButtonElement>('[data-play]').disabled = !entry;
    find<HTMLElement>('section').hidden = !entry;
    find('output').textContent = '';
    if (!entry) return;
    const f = entry.flow;
    find('h3').textContent = f.name;
    find('[data-owner]').textContent =
      `${names.get(f.owner) ?? f.owner} · ${f.owner}${f.phase ? ' · 阶段 ' + f.phase : ''} · ${triggerLabels[f.trigger]}`;
    find('ol').replaceChildren(
      ...f.steps.map((id) => {
        const li = document.createElement('li');
        li.textContent = skill(id) + '　' + id;
        return li;
      }),
    );
    find<HTMLInputElement>('[data-name]').value = f.name;
    when.value = f.trigger;
    find<HTMLInputElement>('[data-window]').value = String(f.window);
    find<HTMLTextAreaElement>('textarea').value = f.steps.join('\n');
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
    const n = preferred ? items.findIndex((e) => e.flow.name === preferred) : -1;
    if (items.length) list.selectedIndex = Math.max(0, n);
    detail();
  }
  search.oninput = () => refresh();
  list.onchange = detail;
  find('[data-close]').onclick = () => dialog.close();
  find('[data-play]').onclick = () => {
    if (entry) {
      dialog.close();
      preview(entry);
    }
  };
  find('[data-apply]').onclick = () => {
    if (!entry) return;
    try {
      const f = {
        ...entry.flow,
        name: find<HTMLInputElement>('[data-name]').value.trim(),
        window: Number(find<HTMLInputElement>('[data-window]').value),
        trigger: when.value as SkillFlow['trigger'],
        steps: find<HTMLTextAreaElement>('textarea').value.trim().split(/\s+/),
      };
      edit(entry.root, entry.index, f);
      refresh(f.name);
      find('output').textContent = '已更新，保存整套配置后生效';
    } catch (e) {
      find('output').textContent = (e as Error).message;
    }
  };
  function open(query = '') {
    search.value = query;
    refresh();
    dialog.showModal();
  }
  return open;
}
