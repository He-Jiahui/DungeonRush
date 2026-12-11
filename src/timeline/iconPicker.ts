import { iconArt } from '../ui/iconArt';
import { command, dialogPage } from './contentBrowser';

/** Render atlas cells for the visible rows, including an overscan row for scrolling. */
export function chooseIcon(
  title: string,
  ids: readonly string[],
  selected: string,
  assign: (id: string) => void,
) {
  const dialog = dialogPage(title),
    search = document.createElement('input'),
    scroll = document.createElement('div'),
    grid = document.createElement('div');
  search.type = 'search';
  search.placeholder = '搜索图标';
  search.ariaLabel = title;
  scroll.className = 'icon-scroller';
  grid.className = 'icon-choices';
  scroll.append(grid);
  dialog.append(search, scroll);
  let filtered = ids;
  let last = '';
  function draw() {
    const columns = Math.max(1, Math.floor((scroll.clientWidth + 4) / 48));
    const count = Math.ceil(filtered.length / columns);
    const first = Math.max(0, Math.min(count - 1, Math.floor(scroll.scrollTop / 48)) - 1);
    const end = Math.min(count, first + Math.ceil(scroll.clientHeight / 48) + 2);
    const key = `${columns},${first},${end}`;
    if (key === last) return;
    last = key;
    grid.style.gridTemplateColumns = `repeat(${columns},44px)`;
    grid.style.paddingTop = `${first * 48}px`;
    grid.style.paddingBottom = `${Math.max(0, count - end) * 48}px`;
    grid.replaceChildren(
      ...filtered.slice(first * columns, end * columns).map((id) => {
        const button = command('', () => {
          dialog.close();
          assign(id);
        });
        button.title = id;
        button.ariaLabel = id;
        button.ariaPressed = String(id === selected);
        button.append(iconArt(id, '◇'));
        return button;
      }),
    );
    if (!filtered.length) grid.textContent = '没有匹配的图标';
  }
  search.oninput = () => {
    const q = search.value.toLowerCase().trim();
    filtered = ids.filter((id) => id.toLowerCase().includes(q));
    scroll.scrollTop = 0;
    last = '';
    draw();
  };
  scroll.onscroll = draw;
  const observer = new ResizeObserver(draw);
  observer.observe(scroll);
  dialog.addEventListener('close', () => observer.disconnect(), { once: true });
  draw();
  search.focus();
}
