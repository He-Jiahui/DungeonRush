// Both town engines allocate sharpened array textures by key in manifest.texl.
export function townTextureSizes(source) {
  for(const [pattern, replacement] of [
    [/big:\s*\[\s*1024,\s*['"]large['"]\s*\]/g, 'big:[512,"large"]'],
    [/sharp:\s*1024,\s*big:\s*\[\s*2048,\s*['"]top['"]\s*\]/g, 'sharp:512,big:[768,"top"]'],
  ]) {
    if(source.match(pattern)?.length!==1)throw Error('Unknown Lantern Town texture tier');
    source=source.replace(pattern,replacement);
  }
  return townTextureUrls(source);
}

export function townTextureUrls(source) {
  return source.replaceAll('.webp?v=${', '.webp?v=compact1-${');
}
