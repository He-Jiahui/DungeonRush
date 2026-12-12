import { createHash } from 'node:crypto';
import type { AbilityDef } from '../../src/core/types';

/** Compare all serialized fields, including nested effect order, independent of object insertion order. */
export function summaryDigest(def: AbilityDef) {
  const canonical = JSON.stringify(def, (_, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(k => [k, value[k]])) : value);
  return createHash('sha256').update(canonical).digest('hex');
}
