import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as THREE from 'three';
export function referenceModules(entries, file = process.argv[2] || 'index.html') {
const html = readFileSync(file, 'utf8');
const modules = new Map([...html.matchAll(/^const (__m\d+_\w+_js) = \(function\(\)\{[\s\S]*?^\}\)\(\);/gm)].map(m => [m[1], m[0]]));
const needed = new Set();
function include(name) {
  if (needed.has(name)) return;
  needed.add(name);
  const source = modules.get(name);
  if (!source) throw new Error('Missing reference module ' + name);
  for (const dep of source.matchAll(/= (__m\d+_\w+_js)\b/g)) include(dep[1]);
}
entries.forEach(include);
const source = [...modules].filter(([name]) => needed.has(name)).map(([, text]) => text).join('\n');
return runInNewContext(source + '\n[' + entries.join(',') + ']', { THREE, console, URLSearchParams });
}
