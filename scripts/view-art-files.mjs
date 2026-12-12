import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import catalog from '../assets/astra-runtime/catalog.json' with { type: 'json' };
import { sceneFiles } from './scene-files.mjs';
import { hdIndex, hdIndexPath, hdFiles } from './hd-packs.mjs';

// View-only harnesses exercise the production shaders without loading the UI art or original PNGs.
const files = new Set(['actors/character-paint.webp', ...sceneFiles, ...Object.entries(catalog).filter(([key]) => key.startsWith('overlay.')).map(([,name]) => 'astra/'+name)]);
const hd = await hdIndex();
const optional = new Set(hdFiles(hd));
const mediaTypes={'.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png'};
export async function stageViewArt(dir) {
  const staged = [...files, ...optional].filter(path => path !== hdIndexPath);
  await Promise.all([...new Set([...staged.map(dirname), 'hd'])].map(folder => mkdir(join(dir,folder),{recursive:true})));
  await Promise.all(staged.map(file => cp(join('public',file),join(dir,file))));
  await writeFile(join(dir, hdIndexPath), JSON.stringify(hd));
}
export function serveViewArt(req, res) {
  const path = req.url?.slice(1).split('?')[0];
  if (path === hdIndexPath) { res.writeHead(200, {'Content-Type':'application/json'}).end(JSON.stringify(hd)); return true; }
  if (!files.has(path) && !optional.has(path)) return false;
  readFile(join('public',path)).then(data => res.writeHead(200,{'Content-Type':mediaTypes[extname(path)]??'application/octet-stream'}).end(data),
    () => res.writeHead(404).end());
  return true;
}
