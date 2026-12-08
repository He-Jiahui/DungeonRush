import catalog from '../../assets/astra-runtime/catalog.json';

/** Always relative to the document: the Pages loader imports the game from a blob URL. */
export function astraUrl(key: string): string | undefined {
  return Object.hasOwn(catalog, key) ? './astra/' + catalog[key as keyof typeof catalog] : undefined;
}
