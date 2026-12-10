import catalog from '../../assets/astra-runtime/catalog.json';
import dungeonPreviews from '../../assets/dungeon-previews.json';

/** Always relative to the document: the Pages loader imports the game from a blob URL. */
export function astraUrl(key: string): string | undefined {
  if(Object.hasOwn(catalog,key))return './astra/'+catalog[key as keyof typeof catalog];
  const match=/^(?:route|loading)\.(.+)$/.exec(key);
  const name=match?.[1] as keyof typeof dungeonPreviews|undefined;
  if(name && Object.hasOwn(dungeonPreviews,name))return './scenes/'+dungeonPreviews[name];
  return undefined;
}
