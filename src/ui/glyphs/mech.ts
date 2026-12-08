import { glyphTokens } from '../../mechanics/library';
// Original 64-unit line glyphs. The same paths drive the Folio, target frame and atlas.
const signs: Record<string, string> = {
  cast: 'M24 8H8V56H56V8H40',
  bolt: 'M8 48L43 13L39 28L28 17 M50 48h5v5h-5z',
  burst: 'M32 8L36 18L47 12L46 23L57 28L47 34L52 47L39 44L32 56L25 44L12 48L17 35L7 28L19 23L17 12L28 18Z',
  cleft: 'M10 54L16 12Q45 16 55 46Z',
  pool: 'M6 32Q32 8 58 32Q32 55 6 32Z M20 32l7-6 M31 36l10-9',
  rush: 'M9 13L29 32L9 51 M32 13L52 32L32 51',
  fling: 'M7 17L20 29L7 41 M22 40Q38 6 54 20 M45 18L54 20L51 30',
  drag: 'M50 8V36Q50 56 31 55Q14 54 15 34L24 42',
  ward: 'M10 21L21 9H43L54 21V41L32 56L10 41Z',
  muster: 'M32 9l6 9-6 7-6-7z M15 35l6 9-6 7-6-7z M49 35l6 9-6 7-6-7z',
  spur: 'M9 41L32 15L55 41 M12 51H52',
  mend: 'M32 8L48 33Q53 50 32 55Q10 52 16 33Z M26 38H38 M32 32V44',
  drain: 'M24 9L39 32Q43 48 24 52Q8 48 11 32Z M34 38H56L48 30',
  rage: 'M8 48L15 26L23 40L32 14L39 37L50 8L55 48Z',
  lock: 'M9 10H55V54H9Z M31 23v17 M25 23h12',
  share: 'M8 17L24 32L8 47 M56 17L40 32L56 47 M32 29v6',
  part: 'M23 17L7 32L23 47 M41 17L57 32L41 47 M32 29v6',
  task: 'M8 21H56V48H8Z M24 29h16v10H24Z',
  post: 'M18 55V8L52 14L37 25L18 21',
  maul: 'M18 8H46V30H18Z M32 32V44L24 38 M9 53H55',
  fray: 'M20 8H44V54H20Z M20 20h12 M20 31h17 M20 42h9',
  rot: 'M32 8l10 10-10 10-10-10z M16 35l-4 13 M31 35l-4 19 M46 35l-4 13',
  hunt: 'M16 40Q3 20 23 12Q43 5 50 25Q55 44 31 45L23 55L16 40Z',
  snare: 'M10 22L24 9L54 41L41 54Z M10 43L41 10L54 22L23 54Z',
  beam: 'M9 53L51 11 M12 31Q12 13 31 12L23 6',
  hail: 'M20 10l6 8-6 8-6-8z M44 20l6 8-6 8-6-8z M25 37l6 8-6 8-6-8z',
  hold: 'M15 54L20 19L35 8L47 21L52 54Z',
  pyre: 'M32 8V36 M20 19H44 M10 45Q32 32 54 45Q32 58 10 45Z',
  fuse: 'M12 38L23 26H38L50 38L45 53H19Z M34 26Q31 12 46 12L49 6',
  veil: 'M7 40Q28 8 55 37 M13 40l7 4 M27 46h9 M43 44l7-5',
  more: 'M8 29h6v6H8z M29 29h6v6h-6z M50 29h6v6h-6z',
};
const aliases: Record<string, string> = {
  leave: 'part',
  enter: 'share',
  gather: 'muster',
  scatter: 'part',
  brace: 'ward',
  turn: 'beam',
  hide: 'veil',
  hop: 'fling',
  kill: 'pyre',
  bind: 'snare',
  cleanse: 'mend',
  purge: 'drain',
  still: 'hold',
  flee: 'rush',
  ring: 'burst',
  wedge: 'cleft',
  lane: 'bolt',
  band: 'pool',
  nova: 'burst',
  field: 'pool',
  mark: 'hunt',
  tether: 'drag',
  plate: 'task',
  spoke: 'beam',
  wall: 'ward',
  ['body']: 'hold',
  aura: 'mend',
  omen: 'rage',
};
export const glyphPath = (id: string) => {
  const k = id.split('.').at(-1)!;
  if (id.includes('.rim.'))
    return ['brush', 'strike', 'breaker', 'knell']
      .slice(0, ['brush', 'strike', 'breaker', 'knell'].indexOf(k) + 1)
      .map((_, i) => `M${7 + 5 * i} ${7 + 5 * i}H${57 - 5 * i}V${57 - 5 * i}H${7 + 5 * i}Z`)
      .join(' ');
  if (k === 'interrupt') return 'M9 25H29L23 39H9Z M38 25H55V39H33Z';
  if (k === 'duty' || k === 'great') return 'M9 35L32 13L55 35' + (k === 'great' ? ' M9 50L32 28L55 50' : '');
  return signs[k] ?? signs[aliases[k]];
};
export const atlasSigns = glyphTokens.filter((id) => id.includes('.sign.') || id.includes('.rank.'));
export function glyph(id: string, label: string, size = 24) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
    path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  path.setAttribute('d', glyphPath(id));
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '4');
  svg.append(path);
  return svg;
}
