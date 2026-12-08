import type {Binding} from '../../core/types';

// Single-colour silhouettes with cutouts; legible at 20 px inside the 28 px tile.
const sprite='M12 2Q11 8 16 9L17 6Q24 19 14 22Q5 24 3 17Q2 13 6 9L7 13Q11 10 12 2Z M7 16l4 1-2 2z M16 15l-3 2 2 1z';
const silhouettes:Record<Binding['fiend'],string>={
  emberling:sprite,
  gnawling:'M3 2l6 4 6-1 5-4-1 8 2 4-4 3 4 2-1 4-2-2-2 2-2-4-4-1-4 4-4-1 3-2-3-1 3-2 2-4-4-3z M7 9l5 1-2 2z M16 8l-2 3 3-1z',
  coalhound:'M1 7l6 4 7-2 3-6 1 3 3-3-1 6 3 2-1 3-5 1-2 7-2-1 1-7-6 1-3 6-2-1 2-8z M17 9l3 1-2 1z',
  swarm:'M10 1l3 3-1 4-4-1-1-3z M19 7l3 3-1 4-4-1-1-3z M14 16l3 4-2 3-4-1-1-3z M3 12l4 2-1 5-4-1-1-3z',
  ruinmaw:'M1 2l7 4 8-1 7-4-3 9 2 6-4 6-5 1-7-2-4-6 2-6z M5 11l2 6 2-3 3 6 3-6 2 3 2-7-6 2z',
  warden:'M5 2l4 2 5-1 2-2 1 5-3 4-1 4-3 1-4-3-1-4z M4 12l3 3 1 8-6-3z M17 9l5 1-1 8-5 5-5-4-1-7z M14 14l2 5 3-6-2 2z',
  hawk:'M1 3l7 3 3 5 1-5 3-1 3 2-3 1 1 2 7-7-2 7-3 1 2 1-4 3-3 1 2 6-4-2-3 2 1-7-4-2-2-3 3 1-4-3z',
};
export function fiendIcon(kind:Binding['fiend']):SVGElement {
  const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');svg.setAttribute('aria-hidden','true');svg.dataset.icon=`fiend.${kind}`;
  const path=document.createElementNS(ns,'path');path.setAttribute('fill','currentColor');path.setAttribute('fill-rule','evenodd');path.setAttribute('d',silhouettes[kind]);svg.append(path);return svg;
}
