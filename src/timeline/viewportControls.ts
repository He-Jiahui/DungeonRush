import { MOUSE, PerspectiveCamera, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const navigationHint = '拖动旋转 · 滚轮缩放 · WASD 移动 · Q 降 / E 升';

/** Keys belong to the focused canvas. Navigation continues on the wall clock when the playhead is paused. */
export function viewportControls(camera: PerspectiveCamera, canvas: HTMLCanvasElement, redraw: () => void) {
  canvas.tabIndex = 0;
  canvas.title = navigationHint;
  const orbit = new OrbitControls(camera, canvas);
  orbit.mouseButtons.RIGHT = MOUSE.ROTATE;
  orbit.minDistance = .15;
  orbit.maxDistance = 150;
  orbit.maxPolarAngle = Math.PI - .01;
  orbit.addEventListener('change', redraw);
  canvas.addEventListener('pointerdown', () => canvas.focus({preventScroll:true}));
  const keys = new Set<string>();
  const movement = ['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE'];
  const forward = new Vector3(), side = new Vector3(), offset = new Vector3();
  let request = 0, previous = 0;
  function release() {
    keys.clear();
    cancelAnimationFrame(request);
    request = 0;
  }
  function tick(now: number) {
    if (!keys.size || !canvas.clientWidth || document.activeElement !== canvas) return release();
    const dt = Math.min(.05, (now - previous) / 1000);
    previous = now;
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    side.crossVectors(forward, camera.up).normalize();
    offset.copy(forward).multiplyScalar(Number(keys.has('KeyW')) - Number(keys.has('KeyS')))
      .addScaledVector(side, Number(keys.has('KeyD')) - Number(keys.has('KeyA')));
    offset.y = Number(keys.has('KeyE')) - Number(keys.has('KeyQ'));
    offset.normalize().multiplyScalar(dt * Math.max(.8, orbit.getDistance() * .9));
    camera.position.add(offset);
    orbit.target.add(offset);
    orbit.update();
    request = requestAnimationFrame(tick);
  }
  canvas.addEventListener('keydown', ev => {
    if (ev.ctrlKey || ev.altKey || ev.metaKey || !movement.includes(ev.code)) return;
    ev.preventDefault();
    keys.add(ev.code);
    if (!request) { previous = performance.now(); request = requestAnimationFrame(tick); }
  });
  canvas.addEventListener('keyup', ev => {
    if (keys.delete(ev.code)) ev.preventDefault();
    if (!keys.size) release();
  });
  canvas.addEventListener('blur', release);
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
  return orbit;
}
