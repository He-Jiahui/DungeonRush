import type { Role, School } from '../../core/types';

/** Simple secondary marks only. A subject or action always comes from its own painted cell. */
const schools = {
  physical: 'M10 42 39 9 54 6 50 23 24 49 29 54 23 60 5 44Z',
  fire: 'M31 5Q34 19 44 25L47 16Q65 43 45 55Q31 65 17 53Q3 40 18 23L21 34Q34 23 31 5Z',
  frost: 'M29 4H35V26L53 15 57 21 39 32 57 43 53 49 35 38V60H29V38L11 49 7 43 25 32 7 21 11 15 29 26Z',
  storm: 'M33 5H56L37 26H52L14 60 26 37H10Z',
  shadow: 'M46 7A27 27 0 1 0 56 47A24 24 0 0 1 46 7Z',
  holy: 'M32 3 39 24 61 31 39 38 32 61 25 39 3 31 25 24Z',
  nature: 'M8 55Q3 14 55 7Q58 51 18 53L45 21Z',
  arcane: 'M32 3 58 32 32 61 6 32ZM32 19 21 32 32 45 43 32Z',
} satisfies Record<School, string>;
const pips = {
  area: 'M32 4A28 28 0 1 1 31.9 4ZM32 18A14 14 0 1 0 32.1 18Z',
  overtime: 'M8 5H56V14L40 31 56 49V59H8V49L24 31 8 14ZM20 14 32 26 44 14Z',
  charged: 'M7 54 54 8V54Z',
  channel: 'M5 12H59V22H5ZM5 27H59V37H5ZM5 42H59V52H5Z',
  empower: 'M4 32 32 5 60 32H43V57H21V32Z',
};
const roles = {
  tank: 'M6 7H58V36Q55 49 32 59Q9 49 6 36ZM14 23V32H50V23Z',
  healer: 'M32 5A27 27 0 1 1 31.9 5ZM26 14V26H14V38H26V50H38V38H50V26H38V14Z',
  dps: 'M32 4 51 23 14 43 4 33ZM60 32 32 60 19 48 56 27Z',
} satisfies Record<Role, string>;
const paths = {...schools, ...pips, ...roles, inactive:'M32 4C9 4 4 25 15 39L32 60 49 39C60 24 54 4 32 4ZM32 15A11 11 0 1 1 31.9 15Z'};
export type Modifier = keyof typeof pips;
export function mark(name: keyof typeof paths, layer: 'school' | 'modifier' | 'role' | 'pin'): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const path = document.createElementNS(ns, 'path');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('class', 'dr-icon-mark dr-icon-mark-' + layer);
  svg.setAttribute('data-mark', name);
  svg.setAttribute('aria-hidden', 'true');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('fill-rule', 'evenodd');
  path.setAttribute('d', paths[name]);
  svg.append(path);
  return svg;
}
