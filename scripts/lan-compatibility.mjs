import { tsImport } from 'tsx/esm/api';

/** Fingerprint the authoritative layouts at build time. Large floor grids need not be built in each new browser tab. */
export async function lanCompatibility() {
  const { contentHash, catalogHash } = await tsImport('../src/net/contentHash.ts', import.meta.url);
  return { rules:contentHash(), catalog:catalogHash() };
}

export async function lanDefines() {
  const hashes = process.env.DR_LAN_BUILD_HASHES
    ? JSON.parse(process.env.DR_LAN_BUILD_HASHES) : await lanCompatibility();
  if (![hashes.rules, hashes.catalog].every(hash => typeof hash === 'string' && /^[0-9a-f]{8}$/.test(hash))) {
    throw Error('Invalid LAN build fingerprint');
  }
  return {
    DUNGEONRUSH_RULES_HASH:JSON.stringify(hashes.rules),
    DUNGEONRUSH_CATALOG_HASH:JSON.stringify(hashes.catalog),
  };
}
