import type { Emitter } from './catalog';
import { command } from '../timeline/contentBrowser';

export function gradientEditor(parent: HTMLElement, keys: Emitter['curve'], commit: () => void) {
  const bar = document.createElement('div'),
    controls = document.createElement('div'),
    color = document.createElement('input');
  bar.className = 'color-ramp';
  bar.ariaLabel = '生命周期颜色渐变';
  controls.className = 'buttons';
  color.type = 'color';
  color.ariaLabel = '所选色标颜色';
  let selected = keys[0];
  const add = (t: number) => {
    selected = { ...selected, t };
    keys.push(selected);
    draw();
    commit();
  };
  const remove = command('删除色标', () => {
    if (keys.length > 1) {
      keys.splice(keys.indexOf(selected), 1);
      selected = keys[0];
      draw();
      commit();
    }
  });
  controls.append(
    color,
    command('＋ 色标', () => add(0.5)),
    remove,
  );
  parent.append(bar, controls);
  const time = (x: number) =>
    Math.max(0, Math.min(1, (x - bar.getBoundingClientRect().left) / bar.clientWidth));
  function paint() {
    keys.sort((a, b) => a.t - b.t);
    bar.style.backgroundImage = `linear-gradient(to right,${keys.length === 1 ? keys[0].color + ',' : ''}${keys.map((k) => `${k.color} ${k.t * 100}%`).join(',')})`;
  }
  function draw() {
    paint();
    bar.replaceChildren();
    color.value = selected.color;
    remove.disabled = keys.length < 2;
    for (const key of keys) {
      const b = command('', () => {});
      b.title = `${key.color} · ${Math.round(key.t * 100)}%`;
      b.ariaLabel = '色标 ' + Math.round(key.t * 100) + '%';
      b.style.left = key.t * 100 + '%';
      b.style.backgroundColor = key.color;
      b.ariaPressed = String(key === selected);
      b.onpointerdown = (e) => {
        e.stopPropagation();
        const original = key.t;
        selected = key;
        color.value = key.color;
        b.setPointerCapture(e.pointerId);
        bar.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed', 'false');
        b.ariaPressed = 'true';
        b.onpointermove = (v) => {
          key.t = Math.round(time(v.clientX) * 1000) / 1000;
          b.style.left = key.t * 100 + '%';
          paint();
        };
        b.onpointerup = () => {
          b.onpointermove = null;
          if (original !== key.t) commit();
          draw();
        };
        b.onpointercancel = () => {
          key.t = original;
          b.onpointermove = null;
          draw();
        };
      };
      b.onkeydown = (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          key.t = Math.max(0, Math.min(1, key.t + (e.key === 'ArrowLeft' ? -0.01 : 0.01)));
          selected = key;
          draw();
          commit();
          bar.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus();
        }
      };
      bar.append(b);
    }
  }
  bar.ondblclick = (e) => {
    if (e.target === bar) add(time(e.clientX));
  };
  color.onchange = () => {
    selected.color = color.value;
    draw();
    commit();
  };
  draw();
}
