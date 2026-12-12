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
  createHud: '__m177_hud_js',
  createCameraRig: '__m364_camera_js', CFG:'__m7_config_js',
  createGfx: '__m159_render_js', createPhysics: '__m49_physics_js',
  buildOutpost: '__m325_world_outpost_js', buildCourtyard: '__m326_world_courtyard_js',
  buildMine: '__m316_world_mine_js',
  buildHuangquan: '__m241_world_huangquan_js', buildYanluo: '__m323_world_yanluo_js',
  outpostHeight:'__m325_world_outpost_js', yardHeight:'__m326_world_courtyard_js',
  huangquanHeight:'__m241_world_huangquan_js', yanluoHeight:'__m323_world_yanluo_js',
  buildSkeleton:'__m74_skeleton_def_js', makeCaveEnemyRig:'__m47_goblin_cave_population_js',
  createWitcher: '__m53_character_js', createGoblin: '__m53_character_js',
  createKit: '__m230_world_kit_js', installProps: '__m231_world_props_js',
  ymStoneLantern: '__m234_youming_parts_js', ymStele: '__m234_youming_parts_js', disposeTree: '__m142_world_geo_js',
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
  if (id === '__m164_sky_js') source = replaceOnce(source, 'function environmentFor(name, theme) {',
    'ENVIRONMENTS.ashwind = ashwindSky(ENVIRONMENTS.outpost);\nENVIRONMENTS.crags = cragsDawn(ENVIRONMENTS.courtyard);\nENVIRONMENTS.reliquary = reliquaryLight(ENVIRONMENTS.huangquan);\nfunction environmentFor(name, theme) {');
  if(id===entries.outpostHeight)source=replaceOnce(source,'return { OUTPOST_OUTER_PALISADES,','return { outpostHeight, OUTPOST_OUTER_PALISADES,');
  if(id===entries.yardHeight)source=replaceOnce(source,'return { buildCourtyard };','return { yardHeight, buildCourtyard };');
  if (id === '__m39_theme_js') {
    return replaceOnce(source, "resolveTheme(typeof window === 'undefined' ? null : window)", 'theme');
  }
  if (id === '__m8_skill_descriptions_js') {
    // This is a catalogue key, built entirely from relative path components.
    source = replaceOnce(source, "'class/'+classId+'/skill/'+id", "['class',classId,'skill',id].join('/')");
  }
  if (id === '__m145_tips_catalog_js') {
    // The HUD needs the event keys, variables and text. These two fields
    // describe where a tip was authored for the donor's configuration panel.
    source = source.replace(/^(\s*)\{("id":"[^"\n]+",.*)\}(,?)$/gm, (row, indent, fields, comma) => {
      const tip = JSON.parse(`{${fields}}`);
      if (!Object.hasOwn(tip, 'condition') || !Object.hasOwn(tip, 'source')) return row;
      delete tip.condition;
      delete tip.source;
      return `${indent}${JSON.stringify(tip)}${comma}`;
    });
  }
  if (id === '__m100_class_fabrics_js') {
    source = replaceOnce(source, "scale=gender==='female' ? .96 : 1)", "scale=gender==='female' ? .96 : 1, loadSet)");
    source = replaceOnce(source, 'baker:createBaker(renderer,4)', 'baker:loadSet ? null : createBaker(renderer,4)');
    source = replaceOnce(source, 'const [index,tile,relief,color]=recipes[kind];', `if(loadSet){
      atlas.sets.set(kind,loadSet('fabric-'+kind,512,4));
      return;
    }
    const [index,tile,relief,color]=recipes[kind];`);
    source = replaceOnce(source, 'atlas.baker.dispose();', 'atlas.baker?.dispose();');
  }
  if (source.includes('createClassFabrics(opts.renderer,archetype,gender,s)')) {
    source = replaceOnce(source, 'createClassFabrics(opts.renderer,archetype,gender,s)', 'createClassFabrics(opts.renderer,archetype,gender,s,opts.loadMaterialSet)');
  }
  if (source.includes('portrait:opts.portrait,renderer:gfx.renderer')) {
    source = replaceOnce(source, 'portrait:opts.portrait,renderer:gfx.renderer', 'portrait:opts.portrait,renderer:gfx.renderer,loadMaterialSet:gfx.loadMaterialSet');
  }
  if (id === '__m169_materials_js') {
    source = replaceOnce(source, 'function createMaterials(renderer, shared, quality) {', 'function createMaterials(renderer, shared, quality, loadSet) {');
    source = replaceOnce(source, 's = bakeSet(name, d, size);', 's = loadSet ? loadSet(name, size, aniso) : bakeSet(name, d, size);');
    source = replaceOnce(source, 'for (const [name, s] of sets) bakeSet', 'if (!loadSet) for (const [name, s] of sets) bakeSet');
  }
  if (id === '__m101_texbake_js') {
    source = replaceOnce(source, 'renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1',
      'renderer.getMaxAnisotropy?.() ?? renderer.capabilities?.getMaxAnisotropy?.() ?? 1');
  }
  if(source.includes('buildEnvironment(renderer, size) {')) {
    source = replaceOnce(source,'buildEnvironment(renderer, size) {',
      'buildEnvironment(renderer, size, native) {\n      if (native) return native.environment(envScene, size);');
  }
  if (id === '__m166_post_js') {
    source = replaceOnce(source, 'get sceneTarget() { return R.scene; },', `get sceneTarget() { return R.scene; },
    shaderPasses(keep) {
      const intermediate = materials.filter(m => m !== mFxaa && (post.aoEnabled || (m !== mAO && m !== mBlurAO)));
      const passFor = (material, target) => ({root: new THREE.Mesh(fsGeo, material), scene: fsScene, camera: fsCam, target});
      return [passFor(intermediate.map(keep), () => R.comp), passFor(keep(mFxaa), () => null)];
    },`);
  }
  if (id === '__m165_shadows_js') {
    source = replaceOnce(source, 'function createShadowFit(light) {', 'function createShadowFit(light, pcss) {');
    source = replaceOnce(source, 'light.shadow.radius = span;', 'light.shadow.radius = pcss ? span : 1;');
    source = replaceOnce(source, 'light.shadow.intensity = Math.max(2, depth);', 'light.shadow.intensity = pcss ? Math.max(2, depth) : 1;');
  }
  if (id === entries.createGfx) {
    source = replaceOnce(source, '  function onContextLost(e) {', '  // A browser resize event is not a numeric render scale.\n  function onWindowResize() { gfx.resize(); }\n  function onContextLost(e) {');
    for (const method of ['addEventListener','removeEventListener']) source=replaceOnce(source,`window.${method}('resize', gfx.resize);`,`window.${method}('resize', onWindowResize);`);
    source = replaceOnce(source, 'const fit = createShadowFit(sun);', 'const fit = createShadowFit(sun, softShadows);');
    source = replaceOnce(source, 'const Q = Object.assign({}, QUALITY[opts.quality] || QUALITY.high);', `// Size fixed dungeon fire pools before compiling the lighting shaders.
  const fireLights = Math.min(3, Math.max(0, Math.trunc(opts.native?.fireLightCount ?? 3)));
  const lightLayout = opts.loadMaterialSet ? {fireLights, shadowType:0} : {};
  const Q = Object.assign({}, QUALITY[opts.quality] || QUALITY.high, lightLayout);`);
    source = replaceOnce(source, 'Object.assign(Q, q);', 'Object.assign(Q, q, lightLayout);');
    source = replaceOnce(source, 'render() {\n      if (contextLost) return;\n      if (!post.sceneTarget)', 'render(refreshShadow = true) {\n      if (contextLost) return;\n      if (!post.sceneTarget)');
    source = replaceOnce(source, 'sun.shadow.needsUpdate = true;', 'sun.shadow.needsUpdate = refreshShadow || !sun.shadow.map;');
    source = replaceOnce(source, 'renderer, scene, camera, mats, shared, sunDir,', `renderer, scene, camera, mats, shared, sunDir,
    loadMaterialSet: opts.loadMaterialSet,
    get sceneTarget() { return post.sceneTarget; },
    shaderPasses(keep) {
      const world = {root: scene, scene, camera, target: () => post.sceneTarget};
      // Both colour passes are linear offscreen targets, each with its own camera layers.
      return [{...world, layer: 0}, {...world, layer: FX_LAYER}, ...post.shaderPasses(keep)];
    },`);
    source = replaceOnce(source, 'createMaterials(renderer, shared, Q);', 'createMaterials(renderer, shared, Q, opts.loadMaterialSet);');
    source = replaceOnce(source, 'const renderer = new THREE.WebGLRenderer(', 'const renderer = opts.renderer || new THREE.WebGLRenderer(');
    source = replaceOnce(source, 'renderer.dispose();', 'renderer.shadowMap.render = smRender;\n      if (!opts.renderer) renderer.dispose();');
    source = replaceOnce(source, 'if (!c.visible || c.isLight ||', 'if (c.isScene || !c.visible || c.isLight ||');
    source = replaceOnce(source, 'renderer.toneMapping = THREE.NoToneMapping;', 'if (!opts.native) renderer.toneMapping = THREE.NoToneMapping;');
    source = replaceOnce(source, 'const caps = renderer.capabilities, ext = renderer.extensions;',
      'const caps = opts.native || renderer.capabilities, ext = renderer.extensions;');
    source = replaceOnce(source, "const floatDepth = ext.has(", "const floatDepth = !!opts.native || ext.has(");
    source = replaceOnce(source, 'const softShadows = installSoftShadows();', 'const softShadows = !opts.native && installSoftShadows();');
    source = replaceOnce(source, 'if (hdr && !contextLost) {', `if (opts.native) {
      scene.background = new THREE.Color().fromArray(env.horizon);
      scene.fog = new THREE.FogExp2(scene.background, env.fogSigma);
    }
    if (hdr && !contextLost) {`);
    source = replaceOnce(source,'sky.buildEnvironment(renderer, Q.env)','sky.buildEnvironment(renderer, Q.env, opts.native)');
    source = replaceOnce(source, 'function installShadowPass() {', 'function installShadowPass() {\n    if (opts.native) return;');
    source = replaceOnce(source, 'renderer.shadowMap.render = smRender;', 'if (!opts.native) renderer.shadowMap.render = smRender;');
    source = replaceOnce(source, 'renderer.setRenderTarget(heightRT);', 'if (!opts.native) renderer.setRenderTarget(heightRT);');
    source = replaceOnce(source, 'renderer.render(scene, heightCam);',
      'if (opts.native) opts.native.drawHeight(scene, heightCam, heightRT); else renderer.render(scene, heightCam);');
    source = replaceOnce(source, 'renderer.setRenderTarget(post.sceneTarget);\n      renderer.autoClear = true;',
      `if (!opts.native) renderer.setRenderTarget(post.sceneTarget);
      renderer.autoClear = true;
      const drawWorld = () => {
        if (!opts.native) return renderer.render(scene,camera);
        camera.layers.enable(FX_LAYER);
        try { opts.native.draw(scene,camera); } finally { camera.layers.set(0); }
      };`);
    source = replaceOnce(source, 'renderer.render(scene,camera);\n        }finally', 'drawWorld();\n        }finally');
    source = replaceOnce(source, '}else renderer.render(scene,camera);', '}else drawWorld();');
    source = replaceOnce(source, 'post.render(frame);', 'if (!opts.native) post.render(frame);');
  }
  return source;
}).join('\n\n');
const dir = 'assets/greywolf';
mkdirSync(dir, {recursive:true});
const shared = `const libraries = new Map();
export function sharedLibrary(theme) {
  if (!libraries.has(theme)) libraries.set(theme, createLibrary(theme));
  return libraries.get(theme);
}`;
writeFileSync(`${dir}/library.js`, `// Generated from Grey Wolf Contract SHA-256 ${digest} by scripts/scene-bake/greywolf.mjs.\nimport * as THREE from 'three';\nimport { ashwindSky } from './ashwind.js';\nimport { cragsDawn } from './crags-dawn.js';\nimport { reliquaryLight } from './reliquary-light.js';\nexport function createLibrary(theme) {\n${library}\nreturn {\n${Object.entries(entries).map(([name, id]) => `  ${name}: ${id}.${name},`).join('\n')}\n};\n}\n${shared}\n`);
console.log(`Extracted ${needed.size} modules from ${digest}`);
