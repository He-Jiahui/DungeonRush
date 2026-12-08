import { paintDrawing, type Drawing } from './flat';
import { paths, type Mark } from './verb/paths';
export interface Layer {
  mark: Mark;
  color: string;
  x?: number;
  y?: number;
  scale?: number;
  angle?: number;
}
export interface Glyph {
  layers: Layer[];
  drawing?: Drawing;
  tint?: string;
  rim?: string;
  double?: boolean;
  field?: string;
  pips?: readonly Mark[];
}
const ink = '#FFF2D3';
export const symbol = (mark: Mark, color = ink): Glyph => ({ layers: [{ mark, color }] });
const geometry = new Map<Mark, Path2D>();
function layer(c: CanvasRenderingContext2D, l: Layer) {
  let d = geometry.get(l.mark);
  if (!d) {
    d = new Path2D(paths[l.mark]);
    geometry.set(l.mark, d);
  }
  c.save();
  c.translate(l.x ?? 0, l.y ?? 0);
  c.scale(l.scale ?? 1, l.scale ?? 1);
  if (l.angle) {
    c.translate(32, 32);
    c.rotate((l.angle * Math.PI) / 180);
    c.translate(-32, -32);
  }
  c.fillStyle = l.color;
  c.fill(d, 'evenodd');
  c.restore();
}
export function paint(c: CanvasRenderingContext2D, def: Glyph) {
  if (def.field) {
    c.fillStyle = def.field;
    c.fillRect(2, 2, 60, 60);
  }
  if (def.rim) {
    c.strokeStyle = def.rim;
    c.lineWidth = 2;
    c.strokeRect(3, 3, 58, 58);
    if (def.double) c.strokeRect(7, 7, 50, 50);
  }
  if (def.drawing) paintDrawing(c, def.drawing, def.tint ?? ink);
  for (const l of def.layers) layer(c, l);
  def.pips
    ?.slice(0, 2)
    .forEach((mark, i) => layer(c, { mark, color: ink, x: 44 - i * 15, y: 44, scale: 0.24 }));
}
interface Page {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  used: number;
}
const pages = new Map<number, Page>(),
  tiles = new Map<string, { page: Page; x: number; y: number }>();
/** Pack at the requested size on first use. Atlas pages are private and shared across HUD rebuilds. */
export function glyph(def: Glyph, label: string, size: 16 | 24 | 32 | 48 = 24): HTMLCanvasElement {
  const px = size * (devicePixelRatio > 1 ? 2 : 1),
    key = JSON.stringify([px, def]);
  let tile = tiles.get(key);
  if (!tile) {
    let page = pages.get(px);
    if (!page || page.used === 64) {
      const c = document.createElement('canvas');
      c.width = c.height = px * 8;
      page = { canvas: c, ctx: c.getContext('2d')!, used: 0 };
      pages.set(px, page);
    }
    const i = page.used++,
      x = (i % 8) * px,
      y = (i >> 3) * px;
    page.ctx.save();
    page.ctx.translate(x, y);
    page.ctx.scale(px / 64, px / 64);
    paint(page.ctx, def);
    page.ctx.restore();
    tile = { page, x, y };
    tiles.set(key, tile);
  }
  const c = document.createElement('canvas');
  c.className = 'dr-glyph';
  c.width = c.height = px;
  c.setAttribute('role', 'img');
  c.setAttribute('aria-label', label);
  c.title = label;
  c.getContext('2d')!.drawImage(tile.page.canvas, tile.x, tile.y, px, px, 0, 0, px, px);
  return c;
}
