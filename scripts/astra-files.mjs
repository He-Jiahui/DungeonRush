import catalog from '../assets/astra-runtime/catalog.json' with { type: 'json' };

// Web builds contain only the processed editions, never the original source library.
export const astraFiles = Object.values(catalog).map(name => {
  if (!/^[a-z0-9-]+-[0-9a-f]{12}\.webp$/.test(name)) throw new Error(`Invalid Astra filename: ${name}`);
  return 'astra/' + name;
});
