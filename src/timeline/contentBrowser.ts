export type AssetKind = 'skill' | 'unit' | 'fx' | 'model' | 'motion' | 'flow' | 'battle' | 'gear';
export interface AssetRef {
  kind: AssetKind;
  id: string;
}
export interface AssetEntry extends AssetRef {
  name: string;
  folder?: string;
}
export const kindLabels: Record<AssetKind, string> = {
  skill: '技能',
  unit: '单位',
  fx: '特效',
  model: '模型',
  motion: '角色动作',
  flow: '连招',
  battle: '战斗事件',
  gear: '装备',
};
export const refKey = (ref: AssetRef) => ref.kind + '/' + ref.id;
const mime = 'application/x-dungeonrush-asset';
export function dropRef(ev: DragEvent): AssetRef | undefined {
  const kind = ev.dataTransfer?.getData(mime),
    id = ev.dataTransfer?.getData('text/plain');
  return kind && Object.hasOwn(kindLabels, kind) && id ? { kind: kind as AssetKind, id } : undefined;
}
export function command(label: string, action: () => void) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.onclick = action;
  return b;
}
export function dialogPage(title: string) {
  const d = document.createElement('dialog');
  d.className = 'studio-dialog';
  const head = document.createElement('header'),
    h = document.createElement('h2');
  h.textContent = title;
  head.append(
    h,
    command('关闭', () => d.close()),
  );
  d.append(head);
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
  return d;
}
export function chooseAsset(title: string, entries: AssetEntry[], select: (r: AssetEntry) => void) {
  const d = dialogPage(title),
    input = document.createElement('input'),
    list = document.createElement('div');
  input.type = 'search';
  input.placeholder = '按名称或 ID 搜索';
  input.ariaLabel = title;
  list.className = 'studio-choices';
  d.append(input, list);
  const draw = () => {
    const matches = entries.filter((r) =>
      (r.name + r.id).toLowerCase().includes(input.value.trim().toLowerCase()),
    );
    list.replaceChildren(
      ...matches.map((r) =>
        command(r.name === r.id ? r.name : `${r.name} · ${r.id}`, () => {
          d.close();
          select(r);
        }),
      ),
    );
    if (!matches.length) list.textContent = '没有兼容的资产';
  };
  input.oninput = draw;
  draw();
  input.focus();
}
interface BrowserHooks {
  entries: () => AssetEntry[];
  open: (r: AssetEntry) => void;
  icon: (r: AssetEntry) => HTMLElement | undefined;
  context: (e: MouseEvent, r: AssetEntry, refresh: () => void) => void;
  starred: (r: AssetEntry) => boolean;
}
export function contentBrowser(hooks: BrowserHooks) {
  const drawer = document.createElement('aside');
  drawer.id = 'contentDrawer';
  drawer.innerHTML = `<header><h2>资产抽屉</h2><button aria-label="收起资产抽屉">×</button></header>
    <input type="search" placeholder="搜索项目资产" aria-label="搜索项目资产"><div class="drawer-filters"><select aria-label="资产类型"></select>
    <select aria-label="资产目录"></select><button aria-label="只看收藏" aria-pressed="false">☆</button></div>
    <div class="drawer-grid"></div><footer><button aria-label="上一页">‹</button><output></output><button aria-label="下一页">›</button></footer>`;
  document.body.append(drawer);
  const [kind, folder] = drawer.querySelectorAll('select'),
    search = drawer.querySelector('input')!;
  const grid = drawer.querySelector('.drawer-grid')!,
    star = drawer.querySelector<HTMLButtonElement>('[aria-label="只看收藏"]')!;
  const [prev, next] = drawer.querySelectorAll<HTMLButtonElement>('footer button');
  kind.add(new Option('全部类型', ''));
  for (const [k, name] of Object.entries(kindLabels)) kind.add(new Option(name, k));
  let entries: AssetEntry[] = [],
    page = 0,
    selected: AssetEntry | undefined;
  function draw() {
    const q = search.value.trim().toLowerCase();
    const rows = entries.filter(
      (r) =>
        (!kind.value || kind.value === r.kind) &&
        (!folder.value || r.folder === folder.value) &&
        (r.name + ' ' + r.id).toLowerCase().includes(q) &&
        (star.ariaPressed !== 'true' || hooks.starred(r)),
    );
    const pages = Math.max(1, Math.ceil(rows.length / 12));
    page = Math.min(pages - 1, Math.max(0, page));
    prev.disabled = !page;
    next.disabled = page + 1 >= pages;
    drawer.querySelector('output')!.textContent = `${rows.length} 项 · ${page + 1} / ${pages}`;
    grid.replaceChildren(
      ...rows.slice(page * 12, page * 12 + 12).map((r) => {
        const b = document.createElement('button'),
          name = document.createElement('strong'),
          type = document.createElement('small');
        name.textContent = r.name;
        type.textContent = kindLabels[r.kind];
        b.title = r.name + '\n' + r.id;
        b.draggable = true;
        b.dataset.asset = refKey(r);
        b.ariaPressed = String(selected && refKey(selected) === refKey(r));
        const icon = hooks.icon(r);
        if (icon) b.append(icon);
        b.append(name, type);
        b.onclick = () => {
          selected = r;
          grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
          b.ariaPressed = 'true';
        };
        b.ondblclick = () => hooks.open(r);
        b.onkeydown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            hooks.open(r);
          }
        };
        b.ondragstart = (e) => {
          selected = r;
          e.dataTransfer?.setData(mime, r.kind);
          e.dataTransfer?.setData('text/plain', r.id);
        };
        b.oncontextmenu = (e) => hooks.context(e, r, refresh);
        return b;
      }),
    );
    if (!rows.length) grid.textContent = '没有匹配的资产';
  }
  function folders() {
    const old = folder.value;
    const folders = [
      ...new Set(
        entries
          .filter((r) => !kind.value || r.kind === kind.value)
          .map((r) => r.folder)
          .filter(Boolean),
      ),
    ].sort();
    folder.replaceChildren(new Option('全部目录', ''), ...folders.map((s) => new Option(s, s)));
    if (folders.includes(old)) folder.value = old;
  }
  function refresh() {
    entries = hooks.entries();
    folders();
    draw();
  }
  function show(open: boolean) {
    document.body.classList.toggle('drawer-open', open);
    if (open) refresh();
  }
  function locate(r: AssetRef) {
    show(true);
    kind.value = r.kind;
    folders();
    folder.value = '';
    search.value = r.id;
    star.ariaPressed = 'false';
    page = 0;
    draw();
  }
  function filter(k: AssetKind) {
    show(true);
    kind.value = k;
    folders();
    folder.value = '';
    search.value = '';
    page = 0;
    draw();
  }
  drawer.querySelector('header button')!.addEventListener('click', () => show(false));
  kind.onchange = () => {
    folders();
    page = 0;
    draw();
  };
  folder.onchange = search.oninput = () => {
    page = 0;
    draw();
  };
  star.onclick = () => {
    star.ariaPressed = String(star.ariaPressed !== 'true');
    page = 0;
    draw();
  };
  prev.onclick = () => {
    page--;
    draw();
  };
  next.onclick = () => {
    page++;
    draw();
  };
  return { show, locate, filter, refresh, selected: () => selected };
}
