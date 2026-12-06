/**
 * Spatial arrow-key navigation for menus (keyboard / gamepad-style focus movement): moves focus to the nearest
 * focusable control in the pressed direction inside the active screen. Range inputs keep their arrows.
 */

const FOCUSABLE = 'button:not([disabled]), [tabindex="0"], input:not([disabled]), select:not([disabled])';

export function arrowNavigate(e: KeyboardEvent, scope: HTMLElement): boolean {
  const dir = e.key === 'ArrowUp' ? 0 : e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' ? 2 : e.key === 'ArrowLeft' ? 3 : -1;
  if (dir < 0 || e.altKey || e.ctrlKey || e.metaKey) return false;
  const active = document.activeElement as HTMLElement | null;
  if (active instanceof HTMLInputElement && active.type === 'range' && (dir === 1 || dir === 3)) return false;
  if (active instanceof HTMLSelectElement) return false;
  const items = [...scope.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === active);
  if (!items.length) return false;
  if (!active || !scope.contains(active)) {
    items[0].focus();
    return true;
  }
  const a = active.getBoundingClientRect();
  const ax = a.left + a.width / 2;
  const ay = a.top + a.height / 2;
  let best: HTMLElement | null = null;
  let bestScore = Infinity;
  for (const el of items) {
    if (el === active) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) continue;
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const dx = x - ax;
    const dy = y - ay;
    // primary axis distance must point the right way; off-axis distance is penalised
    const main = dir === 0 ? -dy : dir === 2 ? dy : dir === 1 ? dx : -dx;
    const off = dir === 0 || dir === 2 ? Math.abs(dx) : Math.abs(dy);
    if (main <= 2) continue;
    const score = main + off * 2.2;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }
  if (!best) return false;
  best.focus();
  best.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  return true;
}
