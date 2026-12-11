import { dropRef, kindLabels, pickedAsset, type AssetKind, type AssetRef } from './contentBrowser';
type Entry = [string, string];
interface ReferenceServices {
  locate: (ref: AssetRef) => void;
  open: (ref: AssetRef) => void;
  icon: (ref: AssetRef) => HTMLElement | undefined;
}
let services: ReferenceServices | undefined;
export const configureReferences = (value: ReferenceServices) => {
  services = value;
};
export interface ReferenceOptions {
  label: string;
  kind: AssetKind;
  id: string;
  choices: Entry[];
  thumbnail?: (id: string, regenerate?: boolean) => Promise<string>;
  replace: (id: string) => void;
  locate?: (id: string) => void;
  open?: (id: string) => void;
  selected?: () => string | undefined;
  report?: (error: unknown) => void;
  incompatible?: string;
  compact?: boolean;
}

export function assetReference(panel: HTMLElement, options: ReferenceOptions) {
  const { id, choices, replace, thumbnail } = options;
  const card = document.createElement('section');
  card.className = 'asset-reference';
  card.dataset.dropKind = options.kind;
  card.dataset.field = options.label;
  card.classList.toggle('compact', !!options.compact);
  card.innerHTML = `<h3></h3><div class="reference-summary"><img alt=""><div><small></small><strong></strong><code></code></div></div>
    <div class="reference-actions"><button data-pick>选择资产…</button><button data-use>引用选中素材</button>
    <button data-find>定位</button><button data-generate>生成缩略图</button></div><output class="ref-error" role="status"></output>`;
  panel.append(card);
  const find = <T extends HTMLElement>(s: string) => card.querySelector<T>(s)!;
  find('h3').textContent = options.label;
  find('small').textContent = kindLabels[options.kind];
  find('strong').textContent = choices.find(([k]) => k === id)?.[1] || id || '未指定';
  find('code').textContent = id;
  const ref = { kind: options.kind, id };
  if (id) {
    const b = document.createElement('button');
    b.textContent = '打开编辑';
    b.onclick = () => (options.open ? options.open(id) : services?.open(ref));
    card.querySelector('.reference-actions')!.append(b);
    find('.reference-summary').ondblclick = b.onclick as () => void;
  }
  const img = find<HTMLImageElement>('img');
  const generate = find<HTMLButtonElement>('[data-generate]');
  const error = (message: unknown) => {
    find('.ref-error').textContent = String(message);
    options.report?.(message);
  };
  const load = async (force = false) => {
    if (!thumbnail) return;
    try {
      generate.disabled = true;
      img.src = await thumbnail(id, force);
    } catch (e) {
      if (card.isConnected) error(e);
    } finally {
      generate.disabled = false;
    }
  };
  if (id && thumbnail) void load();
  else {
    img.hidden = true;
    generate.hidden = true;
    if (id) {
      const icon = services?.icon(ref);
      if (icon) find('.reference-summary').prepend(icon);
    }
  }
  generate.onclick = () => void load(true);
  find<HTMLButtonElement>('[data-find]').disabled = !id;
  find('[data-find]').onclick = () => (options.locate ? options.locate(id) : services?.locate(ref));
  const accepts = (k: string | undefined) => k !== undefined && choices.some(([value]) => value === k);
  find('[data-use]').onclick = () => {
    const picked = pickedAsset();
    const key = options.selected?.() ?? (picked?.kind === options.kind ? picked.id : undefined);
    if (key && accepts(key)) replace(key);
    else error(`请在内容抽屉选择兼容的${kindLabels[options.kind]}`);
  };
  card.addEventListener('dr-drag-probe', (event) => {
    const target = (event as CustomEvent<AssetRef>).detail;
    if (target.kind === options.kind && accepts(target.id)) event.preventDefault();
  });
  card.ondragover = (ev) => ev.preventDefault();
  card.ondrop = (ev) => {
    ev.preventDefault();
    const target = dropRef(ev);
    if (target?.kind === options.kind && accepts(target.id)) replace(target.id);
    else
      error(
        target?.kind === options.kind
          ? (options.incompatible ?? `此${kindLabels[options.kind]}与当前对象不兼容`)
          : `此处需要${kindLabels[options.kind]}${target ? '，拖入的是' + kindLabels[target.kind] : ''}`,
      );
  };
  find('[data-pick]').onclick = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'asset-picker';
    dialog.innerHTML = `<header><h2></h2><button>关闭</button></header><input type="search" aria-label="搜索引用资产" placeholder="搜索名称或资产 ID"><div class="pick-list"></div>`;
    dialog.querySelector('h2')!.textContent = options.label;
    dialog.querySelector('header button')!.addEventListener('click', () => dialog.close());
    const search = dialog.querySelector('input')!;
    const list = dialog.querySelector('.pick-list')!;
    const draw = () => {
      const q = search.value.trim().toLowerCase();
      const filtered = choices.filter(([k, name]) => (k + ' ' + name).toLowerCase().includes(q));
      list.replaceChildren(
        ...filtered.map(([key, name]) => {
          const b = document.createElement('button');
          b.dataset.asset = key;
          b.textContent = name === key ? name : name + (key ? ' · ' + key : '');
          b.classList.toggle('current', key === id);
          b.onclick = () => {
            dialog.close();
            replace(key);
          };
          return b;
        }),
      );
      if (!filtered.length) list.textContent = '没有匹配的资产';
    };
    search.oninput = draw;
    draw();
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    search.focus();
  };
  return card;
}
