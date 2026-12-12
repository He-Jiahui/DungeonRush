import { sampleCurve, type CurveKey } from '../objects/curve';
import { command } from './contentBrowser';
export function curveEditor(
  host: HTMLElement,
  keys: CurveKey[],
  label: string,
  bounds: { x: [number, number]; y: [number, number] },
  commit: () => void,
) {
  const box = document.createElement('section'),
    h = document.createElement('h4'),
    plot = document.createElement('canvas');
  const read = document.createElement('div'),
    mode = document.createElement('select'),
    slope = document.createElement('input');
  h.textContent = label;
  plot.width = 540;
  plot.height = 180;
  plot.ariaLabel = label;
  plot.tabIndex = 0;
  plot.style.cssText = 'display:block;width:100%;height:120px;touch-action:none;cursor:crosshair';
  for (const [id, name] of [
    ['linear', '线性'],
    ['step', '阶梯'],
    ['smooth', '平滑'],
  ])
    mode.add(new Option(name, id));
  slope.type = 'number';
  slope.step = '0.1';
  slope.title = '切线斜率';
  slope.ariaLabel = '切线斜率';
  slope.style.width = '65px';
  const remove = command('删点', () => {
    if (keys.length > 1) {
      keys.splice(selected, 1);
      selected = Math.min(selected, keys.length - 1);
      draw();
      commit();
    }
  });
  mode.ariaLabel = '插值方式';
  read.className='curve-point';
  const inputs = (['x','y'] as const).map(key=>{
    const n=document.createElement('input');
    n.type='number';n.step='any';
    n.ariaLabel=n.title=label+(key==='x'?' · 时间':' · 数值');
    n.onchange=()=>{
      const v=n.valueAsNumber;
      if(!Number.isFinite(v)||key==='x'&&(v<bounds.x[0]||v>bounds.x[1]||
        v<=(keys[selected-1]?.x??-Infinity)||v>=(keys[selected+1]?.x??Infinity))){draw();return;}
      keys[selected][key]=v;
      draw();commit();
    };
    return n;
  });
  read.append(...inputs,mode,slope,remove);
  box.append(h, plot, read);
  host.append(box);
  let selected = 0,
    dragging = false, changed = false;
  const dx = bounds.x[1] - bounds.x[0],
    dy = bounds.y[1] - bounds.y[0];
  const px = (x: number) => 10 + (520 * (x - bounds.x[0])) / dx,
    py = (y: number) => 170 - (160 * (y - bounds.y[0])) / dy;
  function draw() {
    const ctx = plot.getContext('2d')!;
    ctx.fillStyle = '#181818';
    ctx.fillRect(0, 0, 540, 180);
    ctx.strokeStyle = '#373737';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      ctx.moveTo(10 + i * 52, 10);
      ctx.lineTo(10 + i * 52, 170);
    }
    for (let i = 0; i <= 4; i++) {
      ctx.moveTo(10, 10 + i * 40);
      ctx.lineTo(530, 10 + i * 40);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.strokeStyle = '#74b9f4';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 520; i++) {
      const y = py(sampleCurve(keys, bounds.x[0] + (dx * i) / 520));
      if (i) ctx.lineTo(10 + i, y);
      else ctx.moveTo(10, y);
    }
    ctx.stroke();
    keys.forEach((k, i) => {
      ctx.beginPath();
      ctx.fillStyle = i === selected ? '#f5b348' : '#d1d1d1';
      ctx.arc(px(k.x), py(k.y), 6, 0, Math.PI * 2);
      ctx.fill();
    });
    const k = keys[selected];
    mode.value = k.mode ?? 'linear';
    slope.value = String(k.slope ?? 0);
    slope.disabled = mode.value !== 'smooth';
    inputs[0].value=String(+k.x.toFixed(6));
    inputs[1].value=String(+k.y.toFixed(6));
    remove.disabled = keys.length < 2;
  }
  function coords(e: MouseEvent) {
    const r = plot.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (((e.clientX - r.left) * 540) / r.width - 10) / 520)) * dx + bounds.x[0],
      y: Math.max(0, Math.min(1, (170 - ((e.clientY - r.top) * 180) / r.height) / 160)) * dy + bounds.y[0],
    };
  }
  plot.onpointerdown = (e) => {
    if(e.button!==0)return;
    changed=false;
    const p = coords(e);
    selected = keys.reduce(
      (best, k, i) =>
        Math.hypot(px(k.x) - px(p.x), py(k.y) - py(p.y)) <
        Math.hypot(px(keys[best].x) - px(p.x), py(keys[best].y) - py(p.y))
          ? i
          : best,
      0,
    );
    dragging = Math.hypot(px(keys[selected].x) - px(p.x), py(keys[selected].y) - py(p.y)) < 20;
    plot.setPointerCapture(e.pointerId);
    draw();
  };
  plot.onpointermove = (e) => {
    if (!dragging) return;
    changed=true;
    const k = keys[selected],
      p = coords(e);
    k.y = p.y;
    k.x = Math.min(
      (keys[selected + 1]?.x ?? Infinity) - dx / 10000,
      Math.max((keys[selected - 1]?.x ?? -Infinity) + dx / 10000, p.x),
    );
    draw();
  };
  plot.onpointerup = () => {
    if (dragging) {
      dragging = false;
      if(changed)commit();
    }
  };
  plot.onpointercancel=plot.onpointerup;
  plot.ondblclick = (e) => {
    if(keys.length>=512)return;
    const k = coords(e);
    if (keys.some((p) => Math.abs(p.x - k.x) < dx / 10000)) return;
    keys.push(k);
    keys.sort((a, b) => a.x - b.x);
    selected = keys.indexOf(k);
    draw();
    commit();
  };
  mode.onchange = () => {
    keys[selected].mode = mode.value as CurveKey['mode'];
    draw();
    commit();
  };
  slope.onchange = () => {
    if (Number.isFinite(slope.valueAsNumber)) {
      keys[selected].slope = slope.valueAsNumber;
      draw();
      commit();
    }
  };
  plot.title = '拖动控制点 · 双击空白处添加关键帧';
  box.addEventListener('dr-curve-update',draw);
  draw();
}
