import combatApps from '../assets/combat-stages/app-files.json' with {type:'json'};
import lanternStream from '../assets/lanterntown/stream-files.json' with {type:'json'};
import valeMaterials from '../public/scenes/vale-materials/index.json' with {type:'json'};
import solsticeSurfaces from '../assets/stonehenge/surfaces.json' with {type:'json'};
// Only a selected standalone dungeon imports its upstream engine and loads this scenery.
export const standaloneFiles = [
  'scenes/lantern-town.mjs','scenes/lite_tc_worker.js',
  ...lanternStream.map(f=>'scenes/lantern-town/'+f.path),
  ...combatApps,
  'scenes/unsung-vale.mjs',
  'scenes/vale-material-worker.js','scenes/vale-materials/index.json',
  ...Object.values(valeMaterials).flatMap(set=>[set.a,set.b].map(asset=>'scenes/vale-materials/'+asset.file)),
  'scenes/vale-core_h.bin',
  'scenes/vale-region_h.bin',
  'scenes/vale-world.json',
  'scenes/lantern-town-best.glb',
  'scenes/draco_decoder.wasm',
  'scenes/draco_wasm_wrapper.js',
  'scenes/solstice-r160.mjs',
  'scenes/'+solsticeSurfaces.file,
];
// Common scenery stays in the base game budget.
export const sceneFiles = [
  'scenes/warmup-worker.js',
  ...Object.values(dungeonPreviews).map(name=>'scenes/'+name),
  ...standaloneFiles,
  'scenes/contact-accents.webp',
  'scenes/golden-ashlar-normal.webp',
  'scenes/golden-ashlar-response.webp',
  'scenes/golden-ashlar.webp',
  'scenes/golden-brick-normal.webp',
  'scenes/golden-brick-response.webp',
  'scenes/golden-brick.webp',
  'scenes/golden-ibl.webp',
  'scenes/golden-sky.webp',
  'scenes/lantern-cobble.webp',
  'scenes/lantern-materials.webp',
  'scenes/lantern-sky.webp',
  'scenes/vale-sky.webp',
];
import dungeonPreviews from '../assets/dungeon-previews.json' with {type:'json'};
