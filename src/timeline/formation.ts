import { command, dialogPage, chooseAsset, type AssetEntry } from './contentBrowser';
export interface PlacedActor {
  key: string;
  unit: string;
  side: 'friend' | 'enemy';
  x: number;
  z: number;
}
export interface Formation {
  player: { x: number; z: number };
  enemy: { x: number; z: number };
  extras: PlacedActor[];
  target?: string;
}
export function formationEditor(
  current: Formation | undefined,
  distance: number,
  units: AssetEntry[],
  apply: (f: Formation | undefined) => void,
) {
  const f: Formation = structuredClone(
    current ?? { player: { x: 0, z: 0 }, enemy: { x: 0, z: distance }, extras: [] },
  );
  const d = dialogPage('预览站位'),
    map = document.createElement('div'),
    bar = document.createElement('div'),
    note = document.createElement('output');
  d.classList.add('formation-dialog');
  map.className = 'formation-map';
  map.ariaLabel = '站位俯视图';
  bar.className = 'buttons';
  let selected = 'enemy';
  const extent = Math.max(
    12,
    Math.ceil(distance) + 2,
    ...f.extras.map((p) => Math.max(Math.abs(p.x), Math.abs(p.z)) + 2),
  );
  const pos = (e: PointerEvent | MouseEvent) => {
    const r = map.getBoundingClientRect();
    return {
      x: Math.round((Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 2 - 1) * extent * 2) / 2,
      z: Math.round((1 - 2 * Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))) * extent * 2) / 2,
    };
  };
  const add = (side: PlacedActor['side']) =>
    chooseAsset(
      side === 'friend' ? '选择友军' : '选择敌人',
      units.filter((u) => (u.folder === '职业') === (side === 'friend')),
      (r) => {
        selected = 'actor-' + Math.random().toString(36).slice(2);
        const count = f.extras.filter((a) => a.side === side).length;
        f.extras.push({
          key: selected,
          unit: r.id,
          side,
          x: (side === 'friend' ? -1 : 1) * (1.5 + (count % 4)),
          z: 2 + Math.floor(count / 4),
        });
        draw();
      },
    );
  const target = command('设为目标', () => {
    f.target = selected;
    draw();
  });
  const remove = command('移除单位', () => {
    f.extras = f.extras.filter((a) => a.key !== selected);
    if (f.target === selected) delete f.target;
    selected = 'enemy';
    draw();
  });
  function draw() {
    map.replaceChildren();
    const actors = [
      { key: 'player', unit: '玩家', side: 'friend', point: f.player },
      { key: 'enemy', unit: '主敌人', side: 'enemy', point: f.enemy },
      ...f.extras.map((a) => ({
        key: a.key,
        unit: units.find((u) => u.id === a.unit)?.name ?? a.unit,
        side: a.side,
        point: a,
      })),
    ];
    for (const { key, unit, side, point } of actors) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = unit;
      b.dataset.actor = key;
      b.dataset.side = side;
      b.ariaPressed = String(key === selected);
      b.classList.toggle('designated', key === f.target);
      const place = () => {
        b.style.left = 50 + (point.x / (2 * extent)) * 100 + '%';
        b.style.top = 50 - (point.z / (2 * extent)) * 100 + '%';
      };
      place();
      b.onclick = () => {
        selected = key;
        draw();
      };
      b.onpointerdown = (e) => {
        if (e.button !== 0) return;
        b.setPointerCapture(e.pointerId);
        selected = key;
        b.onpointermove = (v) => {
          Object.assign(point, pos(v));
          place();
          note.textContent = `${unit}　X ${point.x} m　Z ${point.z} m`;
        };
        b.onpointerup = () => {
          b.onpointermove = null;
          draw();
        };
      };
      b.onkeydown = (e) => {
        const move: Record<string, [number, number]> = {
          ArrowLeft: [-0.5, 0],
          ArrowRight: [0.5, 0],
          ArrowUp: [0, 0.5],
          ArrowDown: [0, -0.5],
        };
        if (move[e.key]) {
          e.preventDefault();
          point.x = Math.max(-extent, Math.min(extent, point.x + move[e.key][0]));
          point.z = Math.max(-extent, Math.min(extent, point.z + move[e.key][1]));
          selected = key;
          draw();
          map.querySelector<HTMLButtonElement>(`[data-actor="${key}"]`)?.focus();
        }
      };
      map.append(b);
    }
    const actor = actors.find((a) => a.key === selected)!;
    note.textContent = `${actor.unit}　X ${actor.point.x} m　Z ${actor.point.z} m`;
    remove.disabled = selected === 'player' || selected === 'enemy';
    target.ariaPressed = String(f.target === selected);
  }
  bar.append(
    command('＋ 友军', () => add('friend')),
    command('＋ 敌人', () => add('enemy')),
    target,
    remove,
  );
  d.append(
    bar,
    map,
    note,
    command('恢复默认站位', () => {
      apply(undefined);
      d.close();
    }),
    command('应用并试放', () => {
      apply(f);
      d.close();
    }),
  );
  draw();
}
