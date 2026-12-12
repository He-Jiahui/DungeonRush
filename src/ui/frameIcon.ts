import { paths, type Mark } from './glyphs/verb/paths';

/** The same silhouettes identify a duty, destination or item in camp and in combat. */
const marks = {
  play: 'wall', skills: 'spear', talents: 'post', gear: 'armor', records: 'relic',
  folio: 'book', settings: 'hammerfall', howto: 'lamp', party: 'knot', solo: 'helm',
  clock: 'clock', seal: 'signet', skull: 'crack', flag: 'banner', link: 'chain',
} as const satisfies Record<string, Mark>;
export type FrameMark = keyof typeof marks;

export function frameIcon(mark: FrameMark): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
  svg.setAttribute('class', 'dr-frame-icon');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('fill-rule', 'evenodd');
  path.setAttribute('d', paths[marks[mark]]);
  svg.append(path);
  return svg;
}
