import { command } from './contentBrowser';

/** The menu bar delegates to the same commands as toolbar buttons and keyboard shortcuts. */
export function installEditorMenus() {
  const byId = (id: string) => document.getElementById(id) as HTMLButtonElement;
  const objectPage = () => ['unit', 'fx', 'stats'].includes(document.body.dataset.page ?? '');
  const click =
    (id: string, objectId = id) =>
    () =>
      byId(objectPage() ? objectId : id).click();
  const menus: [string, [string, () => void][]][] = [
    [
      '文件',
      [
        ['保存到项目', click('save', 'objSave')],
        ['导入资产…', click('import', 'objLoad')],
        ['导出当前资产', click('export', 'objFile')],
        ['导出依赖包', click('skillPack', 'objPack')],
        ['项目服务器…', click('projectServer')],
      ],
    ],
    [
      '编辑',
      [
        ['撤销', click('undo', 'objUndo')],
        ['重做', click('redo', 'objRedo')],
      ],
    ],
    [
      '窗口',
      [
        ['内容抽屉', click('drawerToggle')],
        ['技能时间轴', click('skillHome')],
        ['单位编辑器', click('unitHome')],
        ['特效编辑器', click('fxHome')],
        ['连招状态机', click('flowHome')],
      ],
    ],
  ];
  const bar = document.getElementById('editorMenus')!;
  const close = () => bar.querySelectorAll('details[open]').forEach((node) => node.removeAttribute('open'));
  for (const [label, commands] of menus) {
    const menu = document.createElement('details'),
      title = document.createElement('summary'),
      items = document.createElement('div');
    title.textContent = label;
    items.setAttribute('role', 'menu');
    for (const [name, run] of commands)
      items.append(
        command(name, () => {
          close();
          run();
        }),
      );
    menu.append(title, items);
    bar.append(menu);
    title.onclick = () => {
      for (const other of bar.querySelectorAll('details')) if (other !== menu) other.open = false;
    };
  }
  document.addEventListener('pointerdown', (event) => {
    if (!bar.contains(event.target as Node)) close();
  });
  bar.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      const open = bar.querySelector('details[open] summary');
      close();
      (open as HTMLElement)?.focus();
    }
  });
}

/** Accessible tree shared with the sequencer; it selects the actual clip, even in a scrolled track. */
export function installOutline(lanes: HTMLElement) {
  const rows = document.getElementById('outlineRows')!;
  const search = document.getElementById('outlineFind') as HTMLInputElement;
  const expanded = new Set<string>();
  function draw() {
    const query = search.value.trim().toLowerCase();
    const fragment = document.createDocumentFragment();
    for (const lane of lanes.querySelectorAll<HTMLElement>('.lane:not([data-row=ruler])')) {
      const id = lane.dataset.row!;
      const name = lane.querySelector('span')?.firstChild?.textContent ?? id;
      const clips = [...lane.querySelectorAll<HTMLButtonElement>('.block')];
      const matches = clips.filter(
        (clip) =>
          !query || name.toLowerCase().includes(query) || clip.textContent?.toLowerCase().includes(query),
      );
      if (query && !matches.length && !name.toLowerCase().includes(query)) continue;
      const group = document.createElement('details'),
        heading = document.createElement('summary'),
        count = document.createElement('small');
      heading.append(name);
      count.textContent = String(clips.length);
      heading.append(count);
      group.append(heading);
      group.open = !!query || expanded.has(id);
      heading.onclick = () => {
        if (group.open) expanded.delete(id);
        else expanded.add(id);
      };
      for (const clip of matches) {
        const btn = command(clip.textContent ?? '', () => {
          clip.click();
          clip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
        btn.dataset.key = clip.dataset.key;
        btn.setAttribute('aria-pressed', String(clip.classList.contains('sel')));
        group.append(btn);
      }
      fragment.append(group);
    }
    rows.replaceChildren(fragment);
  }
  new MutationObserver(draw).observe(lanes, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
  search.oninput = draw;
  draw();
}

export function detailsFilter(panel: HTMLElement, input: HTMLInputElement) {
  const filter = () => {
    const q = input.value.trim().toLowerCase();
    for (const label of panel.querySelectorAll<HTMLElement>('label,.asset-reference')) {
      label.hidden = !!q && !(label.textContent ?? '').toLowerCase().includes(q);
    }
  };
  new MutationObserver(filter).observe(panel, { childList: true, subtree: true });
  input.oninput = filter;
}
