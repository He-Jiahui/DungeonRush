import { kindLabels, type AssetKind } from './contentBrowser';

type Choice = [id: string, name: string];
interface PickerOptions {
  label: string;
  kind: AssetKind;
  current: string;
  choices: Choice[];
  anchor: HTMLElement;
  preview: (id: string) => HTMLElement | undefined;
  select: (id: string) => void;
}

/** A fixed-height row keeps scrolling independent of thumbnail decoding and generation. */
const rowHeight = 54;
let sequence = 0;
export function pickReference(options: PickerOptions) {
  const { kind, current, anchor } = options;
  const dialog = document.createElement('dialog');
  dialog.className = 'asset-picker reference-picker';
  dialog.dataset.kind = kind;
  dialog.setAttribute('aria-label', `选择${options.label}`);
  dialog.innerHTML = `<header><h2></h2><button type="button" class="picker-close" aria-label="关闭">×</button></header>
    <div class="picker-filter"><span class="picker-kind"></span><input type="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-label="搜索引用资产" placeholder="搜索名称或资产 ID"></div>
    <div class="pick-list" role="listbox"><div class="picker-window"></div></div><footer><output></output></footer>`;
  const title = dialog.querySelector('h2')!,
    search = dialog.querySelector('input')!;
  const list = dialog.querySelector<HTMLElement>('.pick-list')!,
    rows = dialog.querySelector<HTMLElement>('.picker-window')!;
  const count = dialog.querySelector('output')!;
  title.textContent = options.label;
  dialog.querySelector('.picker-kind')!.textContent = kindLabels[kind];
  list.id = `reference-list-${++sequence}`;
  list.ariaLabel = `${kindLabels[kind]}候选资产`;
  search.setAttribute('aria-controls', list.id);
  const previews = new Map<string, HTMLElement>();
  let matches = options.choices,
    active = 0;
  function preview(id: string) {
    const cached = previews.get(id);
    if (cached) return cached;
    const tile = document.createElement('span');
    tile.className = 'picker-thumb';
    tile.setAttribute('aria-hidden', 'true');
    tile.dataset.fallback = id ? kindLabels[kind] : '∅';
    const art = id ? options.preview(id) : undefined;
    if (art) {
      tile.append(art);
      if (art instanceof HTMLImageElement) {
        art.addEventListener(
          'load',
          () => {
            tile.classList.add('has-art');
          },
          { once: true },
        );
        art.addEventListener('error', () => {
          art.hidden = true;
        });
        if (art.complete && art.naturalWidth) tile.classList.add('has-art');
      } else tile.classList.add('has-art');
    }
    previews.set(id, tile);
    return tile;
  }
  function select(id: string) {
    dialog.close();
    options.select(id);
  }
  function draw() {
    const start = Math.max(0, Math.floor(list.scrollTop / rowHeight) - 1);
    const end = Math.min(matches.length, start + Math.ceil(list.clientHeight / rowHeight) + 3);
    rows.style.paddingTop = `${start * rowHeight}px`;
    rows.style.paddingBottom = `${Math.max(0, matches.length - end) * rowHeight}px`;
    rows.replaceChildren();
    for (let i = start; i < end; i++) {
      const [id, name] = matches[i];
      const button = document.createElement('button');
      button.type = 'button';
      button.tabIndex = -1;
      button.role = 'option';
      button.id = `${list.id}-${i}`;
      button.dataset.asset = id;
      button.ariaSelected = String(id === current);
      button.setAttribute('aria-posinset', String(i + 1));
      button.setAttribute('aria-setsize', String(matches.length));
      button.classList.toggle('active', i === active);
      button.title = name === id || !id ? name : `${name}\n${id}`;
      const info = document.createElement('span'),
        text = document.createElement('strong');
      info.className = 'picker-info';
      text.textContent = name || id;
      info.append(text);
      if (id && id !== name) {
        const key = document.createElement('small');
        key.textContent = id;
        info.append(key);
      }
      const mark = document.createElement('span');
      mark.className = 'picker-check';
      if (id === current) {
        mark.textContent = '✓';
        mark.ariaLabel = '当前引用';
      }
      button.append(preview(id), info, mark);
      button.onclick = () => select(id);
      rows.append(button);
    }
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'picker-empty';
      empty.textContent = search.value.trim() ? '没有匹配的资产' : '没有可用的兼容资产';
      rows.append(empty);
    }
    if (active >= start && active < end) search.setAttribute('aria-activedescendant', `${list.id}-${active}`);
    else search.removeAttribute('aria-activedescendant');
  }
  function reveal() {
    const top = active * rowHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + rowHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + rowHeight - list.clientHeight;
    draw();
  }
  function position() {
    if (!anchor.isConnected) {
      dialog.close();
      return;
    }
    const r = anchor.getBoundingClientRect(),
      margin = 8,
      gap = 4;
    const below = innerHeight - r.bottom - gap - margin,
      above = r.top - gap - margin;
    const placeBelow = below >= Math.min(400, innerHeight * 0.6) || below >= above;
    const available = Math.max(150, placeBelow ? below : above);
    dialog.style.maxHeight = `${Math.min(innerHeight - 2 * margin, available)}px`;
    dialog.style.left = `${Math.max(margin, Math.min(r.left, innerWidth - margin - dialog.offsetWidth))}px`;
    const top = placeBelow ? r.bottom + gap : r.top - gap - dialog.offsetHeight;
    dialog.style.top = `${Math.max(margin, Math.min(top, innerHeight - margin - dialog.offsetHeight))}px`;
  }
  function filter() {
    const query = search.value.trim().toLocaleLowerCase();
    matches = options.choices.filter(([id, name]) => `${name} ${id}`.toLocaleLowerCase().includes(query));
    active = query
      ? 0
      : Math.max(
          0,
          matches.findIndex(([id]) => id === current),
        );
    rows.style.height = matches.length ? `${matches.length * rowHeight}px` : 'auto';
    count.textContent = `${matches.length} 项`;
    list.scrollTop = 0;
    position();
    reveal();
    position();
  }
  search.oninput = filter;
  search.onkeydown = (event) => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (!matches.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      select(matches[active][0]);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    active = Math.min(matches.length - 1, Math.max(0, active + (event.key === 'ArrowDown' ? 1 : -1)));
    reveal();
  };
  list.onscroll = draw;
  dialog.querySelector('button')!.onclick = () => dialog.close();
  dialog.onpointerdown = (event) => {
    const r = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
    )
      dialog.close();
  };
  const resize = () => {
    position();
    draw();
  };
  dialog.onclose = () => {
    window.removeEventListener('resize', resize);
    anchor.setAttribute('aria-expanded', 'false');
    dialog.remove();
  };
  document.body.append(dialog);
  dialog.showModal();
  anchor.setAttribute('aria-expanded', 'true');
  window.addEventListener('resize', resize);
  filter();
  search.focus({ preventScroll: true });
}
