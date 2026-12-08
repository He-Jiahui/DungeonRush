/** Flat canvas artwork on a 16-unit drawing grid (one unit is four master-grid units).
 * Shapes paint in order. A silhouette can use a lighter detail or a darker fold. */
type Shape = { kind: 'polygon' | 'stroke' | 'disc' | 'ring'; points: number[]; tone?: 'shade' | 'light' };
export type Drawing = readonly Shape[];
export const polygon = (...points: number[]): Shape => ({ kind: 'polygon', points });
export const line = (...points: number[]): Shape => ({ kind: 'stroke', points });
export const disc = (x: number, y: number, radius: number): Shape => ({ kind: 'disc', points: [x, y, radius] });
export const ring = (x: number, y: number, radius: number): Shape => ({ kind: 'ring', points: [x, y, radius] });
export const shade = (shape: Shape): Shape => ({ ...shape, tone: 'shade' });
export const light = (shape: Shape): Shape => ({ ...shape, tone: 'light' });
export function paintDrawing(ctx: CanvasRenderingContext2D, shapes: Drawing, color: string) {
  ctx.save();
  ctx.scale(4, 4);
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (const { kind, points, tone } of shapes) {
    ctx.fillStyle = ctx.strokeStyle = tone === 'shade' ? '#576878' : tone === 'light' ? '#FFF0CE' : color;
    ctx.beginPath();
    if (kind === 'disc' || kind === 'ring') ctx.arc(points[0], points[1], points[2], 0, Math.PI * 2);
    else {
      ctx.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
      if (kind === 'polygon') ctx.closePath();
    }
    if (kind === 'stroke' || kind === 'ring') ctx.stroke();
    else ctx.fill();
  }
  ctx.restore();
}
