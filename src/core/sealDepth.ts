export const MAX_SEAL_DEPTH = 50;
export function sealDepth(value: number): number {
  return Math.min(MAX_SEAL_DEPTH, Math.max(1, Number.isFinite(value) ? Math.floor(value) : 1));
}
