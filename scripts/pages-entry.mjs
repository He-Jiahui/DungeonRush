// GitHub Pages serves static files. The entry can read the gzip file without relying on host headers.
export const pagesEntry = `const response = await fetch('./build/game.js.gz');
if (!response.ok) throw new Error('Could not load the DungeonRush bundle: ' + response.status);
const bytes = await response.blob();
const signature = new Uint8Array(await bytes.slice(0, 2).arrayBuffer());
const decoded = signature[0] === 0x1f && signature[1] === 0x8b
  ? await new Response(bytes.stream().pipeThrough(new DecompressionStream('gzip'))).blob()
  : bytes;
const url = URL.createObjectURL(new Blob([decoded], { type: 'text/javascript' }));
try { await import(url); } finally { URL.revokeObjectURL(url); }
`;
