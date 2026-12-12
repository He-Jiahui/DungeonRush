export type AssetKind = 'skill' | 'unit' | 'fx' | 'model' | 'motion' | 'flow' | 'battle' | 'gear' | 'status' | 'scene' | 'dungeon' | 'gameplay' | 'notify' | 'sound' | 'curve';
export interface AssetRef {
  kind: AssetKind;
  id: string;
}
export interface AssetEntry extends AssetRef {
  name: string;
  folder?: string;
  categories?:string[];
  info?: string;
}
export const kindLabels: Record<AssetKind, string> = {
  skill: '技能',
  notify:'通知类', sound:'音效', curve:'曲线',
  unit: '单位',
  fx: '特效',
  model: '模型',
  motion: '角色动作',
  flow: '连招',
  battle: '战斗事件',
  gear: '装备',
  status:'状态效果',scene:'场景',dungeon:'地下城',gameplay:'玩法数据',
};
export const refKey = (ref: AssetRef) => ref.kind + '/' + ref.id;
const mime = 'application/x-dungeonrush-asset';
let picked: AssetRef | undefined;
export const pickedAsset = () => picked;
export function highlightTargets(ref?: AssetRef) {
  for (const node of document.querySelectorAll<HTMLElement>('[data-drop-kind]')) {
    if (!ref) {
      delete node.dataset.dragState;
      continue;
    }
    const event = new CustomEvent<AssetRef>('dr-drag-probe', { detail: ref, cancelable: true });
    node.dataset.dragState = node.dispatchEvent(event) ? 'unavailable' : 'compatible';
  }
}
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
export interface BrowserHooks {
  entries: () => AssetEntry[];
  open: (r: AssetEntry) => void;
  icon: (r: AssetEntry) => HTMLElement | undefined;
  context: (e: MouseEvent, r: AssetEntry, refresh: () => void) => void;
  starred: (r: AssetEntry) => boolean;
}
export function contentBrowser(hooks: BrowserHooks) {
  const drawer = document.createElement('aside');
  drawer.id = 'contentDrawer';
  drawer.innerHTML = `<header><h2>内容浏览器</h2><div class="drawer-commands"></div><span class="drawer-path"></span><button class="close-panel" aria-label="收起资产抽屉">×</button></header>
    <div class="sources-panel"><h3>源</h3><div class="sources-tree"></div></div>
    <div class="drawer-content"><div class="drawer-filters"><select aria-label="资产类型"></select>
    <select aria-label="资产目录"></select><input type="search" placeholder="搜索项目资产" aria-label="搜索项目资产"><button aria-label="只看收藏" aria-pressed="false">☆</button></div>
    <div class="drawer-scroll"><div class="drawer-grid"></div></div></div><footer><button aria-label="上一页">‹</button><output></output><button aria-label="下一页">›</button></footer>`;
  document.body.append(drawer);
  const [kind, folder] = drawer.querySelectorAll('select'),
    search = drawer.querySelector('input')!;
  const grid = drawer.querySelector('.drawer-grid')!,
    star = drawer.querySelector<HTMLButtonElement>('[aria-label="只看收藏"]')!;
  const [prev, next] = drawer.querySelectorAll<HTMLButtonElement>('footer button');
  kind.add(new Option('全部类型', ''));
  for (const [k, name] of Object.entries(kindLabels)) kind.add(new Option(name, k));
  let entries: AssetEntry[] = [],
    selected: AssetEntry | undefined;
  const scroll = drawer.querySelector<HTMLElement>('.drawer-scroll')!;
  const tiles = grid as HTMLElement;
  const rowHeight = 100,
    minTileWidth = 109;
  let rows: AssetEntry[] = [],
    priorWindow = '',
    revision = 0;
  function draw() {
    const words = search.value.trim().toLowerCase().split(/\s+/);
    rows = entries.filter(
      (r) =>
        (!kind.value || kind.value === r.kind) &&
        (!folder.value || r.folder === folder.value || r.categories?.includes(folder.value)) &&
        words.every(q => [r.name, r.id, kindLabels[r.kind], r.folder, ...r.categories??[], r.info,
          r.kind === 'status' ? 'buff debuff 增益 减益' : ''].join(' ').toLowerCase().includes(q)) &&
        (star.ariaPressed !== 'true' || hooks.starred(r)),
    );
    ++revision;
    drawer.querySelector('.drawer-path')!.textContent = ['内容', kind.selectedOptions[0]?.text, folder.value]
      .filter(Boolean)
      .join('   ›   ');
    renderWindow();
  }
  function renderWindow() {
    if (!scroll.clientWidth) return;
    const cols = Math.max(1, Math.floor((scroll.clientWidth - 8) / minTileWidth));
    const count = Math.ceil(rows.length / cols);
    const first = Math.max(0, Math.min(count - 1, Math.floor(scroll.scrollTop / rowHeight)) - 1);
    const last = Math.min(count, first + Math.ceil(scroll.clientHeight / rowHeight) + 3);
    const key = `${revision}/${cols}/${first}/${last}`;
    prev.disabled = scroll.scrollTop < 1;
    next.disabled = scroll.scrollTop + scroll.clientHeight >= count * rowHeight - 1;
    if (key === priorWindow) return;
    priorWindow = key;
    tiles.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`;
    tiles.style.paddingTop = `${first * rowHeight}px`;
    tiles.style.paddingBottom = `${Math.max(0, count - last) * rowHeight}px`;
    drawer.querySelector('output')!.textContent = `${rows.length} 项资产`;
    grid.replaceChildren(
      ...rows.slice(first * cols, last * cols).map((r) => {
        const b = document.createElement('button'),
          name = document.createElement('strong'),
          type = document.createElement('small');
        name.textContent = r.name;
        type.textContent = r.info ?? kindLabels[r.kind];
        b.title = [r.name,r.id,r.info].filter(Boolean).join('\n');
        b.draggable = true;
        b.dataset.asset = refKey(r);
        b.dataset.kind = r.kind;
        b.ariaPressed = String(!!selected && refKey(selected) === refKey(r));
        const icon = hooks.icon(r);
        const thumb = document.createElement('span');
        thumb.className = 'asset-thumb';
        if (icon) thumb.append(icon);
        else thumb.textContent = r.kind === 'flow' ? '⑂' : '◆';
        b.append(thumb);
        b.append(name, type);
        b.onclick = () => {
          selected = r;
          picked = r;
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
          picked = r;
          highlightTargets(r);
          e.dataTransfer?.setData(mime, r.kind);
          e.dataTransfer?.setData('text/plain', r.id);
        };
        b.ondragend = () => highlightTargets();
        b.oncontextmenu = (e) => hooks.context(e, r, refresh);
        return b;
      }),
    );
    if (!rows.length) grid.textContent = '没有匹配的资产';
  }
  function folders() {
    const old = folder.value;
    const names = [
      ...new Set(
        entries
          .filter((r) => !kind.value || r.kind === kind.value)
          .flatMap((r) => r.categories??[r.folder])
          .filter(Boolean),
      ),
    ].sort();
    folder.replaceChildren(new Option('全部目录', ''), ...names.map((s) => new Option(s, s)));
    if (names.includes(old)) folder.value = old;
    const tree = drawer.querySelector('.sources-tree')!;
    tree.replaceChildren(
      ...[...kind.options].map((option) => {
        const b = command(option.value ? option.text : '项目内容', () => {
          kind.value = option.value;
          folder.value = '';
          folders();
          scroll.scrollTop = 0;
          draw();
        });
        b.ariaLabel = option.value ? option.text : '项目内容';
        b.ariaPressed = String(kind.value === option.value);
        return b;
      }),
    );
  }
  function refresh() {
    entries = hooks.entries();
    folders();
    draw();
  }
  function show(open: boolean) {
    document.body.classList.toggle('drawer-open', open);
    document.getElementById('drawerToggle')!.ariaExpanded = String(open);
    if (open) refresh();
  }
  function locate(r: AssetRef) {
    show(true);
    kind.value = r.kind;
    folders();
    folder.value = '';
    search.value = r.id;
    star.ariaPressed = 'false';
    scroll.scrollTop = 0;
    draw();
  }
  function filter(k: AssetKind) {
    show(true);
    kind.value = k;
    folders();
    folder.value = '';
    search.value = '';
    star.ariaPressed = 'false';
    scroll.scrollTop = 0;
    draw();
  }
  drawer.querySelector('.close-panel')!.addEventListener('click', () => show(false));
  kind.onchange = () => {
    folders();
    scroll.scrollTop = 0;
    draw();
  };
  folder.onchange = search.oninput = () => {
    scroll.scrollTop = 0;
    draw();
  };
  star.onclick = () => {
    star.ariaPressed = String(star.ariaPressed !== 'true');
    scroll.scrollTop = 0;
    draw();
  };
  scroll.onscroll = renderWindow;
  search.placeholder = '名称、ID、分类 · 空格组合';
  search.onkeydown = e => {
    if (e.key === 'Escape') { show(false); return; }
    if (e.key === 'Enter' && rows.length && !e.isComposing) {
      e.preventDefault();
      hooks.open(rows.find(r => r.id === search.value.trim()) ?? rows[0]);
    }
  };
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'k' || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    show(true);
    kind.value = folder.value = '';
    star.ariaPressed = 'false';
    folders();
    draw();
    search.select();
  });
  new ResizeObserver(renderWindow).observe(scroll);
  prev.onclick = () => {
    scroll.scrollTop -= Math.max(rowHeight * 2, scroll.clientHeight);
    renderWindow();
  };
  next.onclick = () => {
    scroll.scrollTop += Math.max(rowHeight * 2, scroll.clientHeight);
    renderWindow();
  };
  return { show, locate, filter, refresh, selected: () => selected, hooks };
}
