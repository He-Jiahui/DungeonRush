import manifest from '../assets/icons/manifest.json' with { type: 'json' };

export const atlasFiles = Object.keys(manifest.atlases).map(name => {
  if (!/^atlas_[a-z_]+$/.test(name)) throw new Error(`Invalid icon atlas name: ${name}`);
  return `assets/icons/${name}.webp`;
});
export const iconFiles = ['assets/icons/manifest.json', ...atlasFiles];
