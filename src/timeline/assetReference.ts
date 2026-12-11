type Entry = [string, string];
export interface ReferenceOptions {
  label: string;
  kind: 'fx' | 'motion';
  id: string;
  choices: Entry[];
  thumbnail: (id: string, regenerate?: boolean) => Promise<string>;
  replace: (id: string) => void;
  locate: (id: string) => void;
  open?: (id: string) => void;
  selected: () => string | undefined;
  report: (error: unknown) => void;
}

export function assetReference(panel: HTMLElement, options: ReferenceOptions) {
  const { id, choices, replace, thumbnail } = options;
  const card = document.createElement('section');
  card.className = 'asset-reference';
  card.innerHTML = `<h3></h3><div class="reference-summary"><img alt=""><div><small></small><strong></strong><code></code></div></div>
    <div class="reference-actions"><button data-pick>选择资产…</button><button data-use>引用选中素材</button>
    <button data-find>定位</button><button data-generate>生成缩略图</button></div>`;
  panel.append(card);
  const find = <T extends HTMLElement>(s: string) => card.querySelector<T>(s)!;
  find('h3').textContent = options.label;
  find('small').textContent = options.kind === 'fx' ? '特效资产' : '动作资产';
  find('strong').textContent = choices.find(([k]) => k === id)?.[1] || id || '未指定';
  find('code').textContent = id;
  if (options.open && id) {
    const b = document.createElement('button');
    b.textContent = '打开编辑'; b.onclick = () => options.open!(id);
    card.querySelector('.reference-actions')!.append(b);
    find('.reference-summary').ondblclick = b.onclick as () => void;
  }
  const img = find<HTMLImageElement>('img');
  const generate = find<HTMLButtonElement>('[data-generate]');
  const load = async (force = false) => {
    try {
      generate.disabled = true;
      img.src = await thumbnail(id, force);
    } catch (e) { if (card.isConnected) options.report(e); }
    finally { generate.disabled = false; }
  };
  if (id) void load();
  else { img.hidden = true; generate.disabled = true; }
  generate.onclick = () => void load(true);
  find<HTMLButtonElement>('[data-find]').disabled = !id;
  find('[data-find]').onclick = () => options.locate(id);
  const accepts = (k: string | undefined) => k !== undefined && choices.some(([value]) => value === k);
  find('[data-use]').onclick = () => {
    const key = options.selected();
    if (key && accepts(key)) replace(key);
    else options.report('请先在素材库选择兼容的' + (options.kind === 'fx' ? '特效' : '动作'));
  };
  card.ondragover = (ev) => ev.preventDefault();
  card.ondrop = (ev) => {
    ev.preventDefault();
    const key = ev.dataTransfer?.getData('text/plain');
    if (key && ev.dataTransfer?.getData('application/x-dungeonrush-asset') === options.kind && accepts(key)) replace(key);
    else options.report('此引用需要兼容的' + (options.kind === 'fx' ? '特效' : '角色动作'));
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
      list.replaceChildren(...filtered.map(([key, name]) => {
        const b = document.createElement('button');
        b.dataset.asset = key;
        b.textContent = name === key ? name : name + (key ? ' · ' + key : '');
        b.classList.toggle('current', key === id);
        b.onclick = () => { dialog.close(); replace(key); };
        return b;
      }));
      if (!filtered.length) list.textContent = '没有匹配的资产';
    };
    search.oninput = draw;
    draw();
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    search.focus();
  };
}
