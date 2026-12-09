// Extract only the presentation, level generators and navigation used by DungeonRush.
// Run from the repository root with node scripts/scene-bake/greywolf.mjs [donor.html].
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const bytes = readFileSync(process.argv[2] || 'references/index.html');
const digest = createHash('sha256').update(bytes).digest('hex');
if (digest !== '3cdc62b300d0e6f6571bbb155a6bdbfff4230f8d21798474b111baa16fff1207') {
  throw new Error(`Unexpected Grey Wolf Contract source revision: ${digest}`);
}
const modules = new Map([...bytes.toString('utf8').matchAll(
  /^const (__m\d+_\w+_js) = \(function\(\)\{[\s\S]*?^\}\)\(\);/gm,
)].map(match => [match[1], match[0]]));
const entries = {
  createGfx: '__m159_render_js', createPhysics: '__m49_physics_js',
  buildOutpost: '__m325_world_outpost_js', buildCourtyard: '__m326_world_courtyard_js',
  buildMine: '__m316_world_mine_js', buildGoblinCaves: '__m327_world_goblin_caves_js',
  buildHuangquan: '__m241_world_huangquan_js', buildYanluo: '__m323_world_yanluo_js',
  createWitcher: '__m53_character_js', createGoblin: '__m53_character_js',
};
const needed = new Set();
function include(id) {
  if (needed.has(id)) return;
  const body = modules.get(id);
  if (!body) throw new Error(`Missing donor module ${id}`);
  needed.add(id);
  for (const [, dep] of body.matchAll(/=\s*(__m\d+_\w+_js)\b/g)) include(dep);
}
Object.values(entries).forEach(include);
function replaceOnce(text, from, to) {
  if (text.split(from).length !== 2) throw new Error(`Cannot adapt donor code at ${from}`);
  return text.replace(from, () => to);
}
const library = [...modules].filter(([id]) => needed.has(id)).map(([id, source]) => {
  if (id === '__m39_theme_js') {
    return replaceOnce(source, "resolveTheme(typeof window === 'undefined' ? null : window)", 'theme');
  }
  if (id === entries.createGfx) {
    source = replaceOnce(source, 'const renderer = new THREE.WebGLRenderer(', 'const renderer = opts.renderer || new THREE.WebGLRenderer(');
    source = replaceOnce(source, 'renderer.dispose();', 'if (!opts.renderer) renderer.dispose();');
    source = replaceOnce(source, '[THREE.BasicShadowMap, THREE.PCFShadowMap, THREE.PCFSoftShadowMap]', '[THREE.BasicShadowMap, THREE.BasicShadowMap, THREE.BasicShadowMap]');
    source = replaceOnce(source, 'softShadows ? shadowTypes[Q.shadowType] : THREE.PCFSoftShadowMap', 'THREE.BasicShadowMap');
  }
  // r187 stores raw light-space depth. Keep the donor's blocker search and
  // four-tap grass filter, using its raw sampler in the Basic shadow branch.
  if (id === '__m165_shadows_js') {
    source = replaceOnce(source, "original.indexOf('float getShadow(')", "original.indexOf('float getShadow(', original.indexOf('#else // SHADOWMAP_TYPE_BASIC'))");
    source = replaceOnce(source, "original.indexOf('vec2 cubeToUV')", "original.indexOf('\\n\\t#endif\\n\\n\\t#if NUM_SUN', a)");
    source = replaceOnce(source, 'unpackRGBAToDepth( textureLod( shadowMap, uv, 0.0 ) )', 'textureLod( shadowMap, uv, 0.0 ).r');
  }
  if (id === '__m173_terrain_shader_js') {
    source = source.replaceAll(/unpackRGBAToDepth\( (texture2D\( shadowMap, sc\.xy [+-] d[01] \)) \)/g, '$1.r');
  }
  if (id === '__m166_post_js') {
    source = replaceOnce(source, 'sun.shadow.map.texture', 'sun.shadow.map.depthTexture');
    source = replaceOnce(source, 'dot(textureLod(tShadow, sc.xy, 0.0), vec4(0.99609375, 0.99609375 / 256.0, 0.99609375 / 65536.0, 1.0 / 16777216.0))', 'textureLod(tShadow, sc.xy, 0.0).r');
  }
  return source;
}).join('\n\n');
const dir = 'assets/greywolf';
mkdirSync(dir, {recursive:true});
writeFileSync(`${dir}/library.js`, `// Generated from Grey Wolf Contract SHA-256 ${digest} by scripts/scene-bake/greywolf.mjs.\nimport * as THREE from 'three';\nexport function createLibrary(theme) {\n${library}\nreturn {\n${Object.entries(entries).map(([name, id]) => `  ${name}: ${id}.${name},`).join('\n')}\n};\n}\n`);
console.log(`Extracted ${needed.size} modules from ${digest}`);
