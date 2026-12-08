import { cp, mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import catalog from '../assets/astra-runtime/catalog.json' with { type: 'json' };
import { sceneFiles } from './scene-files.mjs';

// View-only harnesses exercise the production shaders without loading the UI art or original PNGs.
const files = new Set([...sceneFiles, ...Object.entries(catalog).filter(([key]) => key.startsWith('overlay.')).map(([,name]) => 'astra/'+name)]);
export async function stageViewArt(dir) {
  await Promise.all([...new Set([...files].map(dirname))].map(folder => mkdir(join(dir,folder),{recursive:true})));
  await Promise.all([...files].map(file => cp(join('public',file),join(dir,file))));
}
export function serveViewArt(req, res) {
  const path = req.url?.slice(1);
  if (!files.has(path)) return false;
  readFile(join('public',path)).then(data => res.writeHead(200,{'Content-Type':path.endsWith('.webp')?'image/webp':'application/octet-stream'}).end(data),
    () => res.writeHead(404).end());
  return true;
}
