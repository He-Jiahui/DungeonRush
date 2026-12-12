import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
export type Assets = Map<string, { body: Buffer; mime: string }>;
const types: Record<string, string> = {
  woff2: 'font/woff2',
  ogg: 'audio/ogg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  css: 'text/css',
  html: 'text/html; charset=utf-8',
  js: 'text/javascript',
  mjs: 'text/javascript',
  json: 'application/json',
  map: 'application/json',
  txt: 'text/plain',
};
export const hostedIndex = (html: string) =>
  Buffer.from(html.replace('<head>', '<head><meta name="dungeonrush-lan" content="1">'));

/** Load trusted package data at boot. HTTP requests only index the resulting map. */
export async function loadAssets(root: string): Promise<Assets> {
  const files: Record<string, string> = JSON.parse(await readFile(resolve(root, 'manifest.json'), 'utf8'));
  const assets: Assets = new Map();
  for (const [path, hash] of Object.entries(files)) {
    if (!/^[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*[.][a-zA-Z0-9.-]+$/.test(path)) throw Error('Invalid manifest entry');
    const body = await readFile(resolve(root, path));
    if (createHash('sha256').update(body).digest('hex') !== hash) throw Error('Damaged package file: ' + path);
    assets.set('/' + path, {
      body: path === 'index.html' ? hostedIndex(body.toString('utf8')) : body,
      mime: types[path.split('.').pop()!] ?? 'application/octet-stream',
    });
  }
  if (!assets.has('/index.html')) throw Error('Missing client index');
  assets.set('/', assets.get('/index.html')!);
  return assets;
}
