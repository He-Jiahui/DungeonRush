import { pickReference } from './referencePicker';
import { dropRef, kindLabels, pickedAsset, type AssetKind, type AssetRef } from './contentBrowser';
type Entry = [string, string];
interface ReferenceServices {
  locate: (ref: AssetRef) => void;
  open: (ref: AssetRef) => void;
  icon: (ref: AssetRef) => HTMLElement | undefined;
  name: (ref: AssetRef) => string | undefined;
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
  card.innerHTML = `<h3></h3><button type="button" class="reference-summary" data-pick aria-haspopup="dialog" aria-expanded="false"><img alt=""><span class="reference-text"><small></small><strong></strong><code></code></span><span class="reference-chevron" aria-hidden="true">▾</span></button>
    <div class="reference-actions"><button data-use>引用选中素材</button>
    <button data-find>定位</button><button data-generate>生成缩略图</button></div><output class="ref-error" role="status"></output>`;
  panel.append(card);
  const find = <T extends HTMLElement>(s: string) => card.querySelector<T>(s)!;
  find('h3').textContent = options.label;
  find('small').textContent = kindLabels[options.kind];
  function displayName(key: string, name?: string) {
    return (
      (name && name !== key ? name : services?.name({ kind: options.kind, id: key }) || name) ||
      key ||
      '未指定'
    );
  }
  find('strong').textContent = displayName(id, choices.find(([k]) => k === id)?.[1]);
  find('code').textContent = id;
  const ref = { kind: options.kind, id };
  if (id) {
    const b = document.createElement('button');
    b.textContent = '打开编辑';
    b.onclick = () => (options.open ? options.open(id) : services?.open(ref));
    card.querySelector('.reference-actions')!.append(b);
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
  const trigger = find<HTMLButtonElement>('[data-pick]');
  trigger.ariaLabel = `选择${options.label}`;
  trigger.title = id ? '单击选择资产，双击打开编辑' : '选择资产';
  let clickTimer = 0;
  const pick = () =>
    pickReference({
      anchor: trigger,
      kind: options.kind,
      label: options.label,
      current: id,
      choices: choices.map(([key, name]) => [key, displayName(key, name)]),
      select: replace,
      preview: (key) => {
        if (!thumbnail) return services?.icon({ kind: options.kind, id: key });
        const img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        void thumbnail(key)
          .then((url) => {
            img.src = url;
          })
          .catch(() => {
            img.hidden = true;
          });
        return img;
      },
    });
  trigger.onclick = (e) => {
    clearTimeout(clickTimer);
    if (e.detail > 1) return;
    if (!id || e.detail === 0 || e.target === trigger.querySelector('.reference-chevron')) pick();
    else
      clickTimer = window.setTimeout(() => {
        if (trigger.isConnected) pick();
      }, 240);
  };
  trigger.ondblclick = () => {
    clearTimeout(clickTimer);
    if (id) {
      if (options.open) options.open(id);
      else services?.open(ref);
    }
  };
  return card;
}
