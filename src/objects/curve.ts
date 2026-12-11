export interface CurveKey {
  x: number;
  y: number;
  mode?: 'linear' | 'step' | 'smooth';
  slope?: number;
}
export function sampleCurve(keys: readonly CurveKey[], x: number) {
  if (!keys.length) return 0;
  const i = keys.findIndex((k) => k.x > x);
  if (i < 0) return keys[keys.length - 1].y;
  if (!i) return keys[0].y;
  const a = keys[i - 1],
    b = keys[i],
    width = b.x - a.x,
    t = (x - a.x) / width;
  if (a.mode === 'step') return a.y;
  if (a.mode !== 'smooth') return a.y + (b.y - a.y) * t;
  return (
    (1 + 2 * t) * (1 - t) ** 2 * a.y +
    t * (1 - t) ** 2 * width * (a.slope ?? 0) +
    t * t * (3 - 2 * t) * b.y +
    t * t * (t - 1) * width * (b.slope ?? 0)
  );
}
export function checkCurve(keys: CurveKey[]) {
  if (
    !Array.isArray(keys) ||
    !keys.length ||
    keys.length > 512 ||
    keys.some(
      (k, i) =>
        !k ||
        !Number.isFinite(k.x) ||
        !Number.isFinite(k.y) ||
        (i > 0 && keys[i - 1].x >= k.x) ||
        (k.slope !== undefined && !Number.isFinite(k.slope)) ||
        (k.mode !== undefined && !['linear', 'step', 'smooth'].includes(k.mode)),
    )
  )
    throw Error('曲线需要按横坐标递增的有效关键帧');
}
export function applyGrowth(
  stats: import('../core/types').Stats,
  curves: import('./catalog').UnitObject['growth'],
  level: number,
) {
  if (!curves) return stats;
  for (const [id, curve] of Object.entries(curves)) {
    const key = id as keyof typeof stats;
    stats[key] = (stats[key] ?? 0) * Math.max(0, sampleCurve(curve, level));
  }
  return stats;
}
