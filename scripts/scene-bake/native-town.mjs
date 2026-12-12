import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {townTextureSizes,townTextureUrls} from './lantern-tiers.mjs';

// Build the authored town against the same Three/TSL singletons as the gameplay renderer.
export const nativeTownPlugin = {
  name:'native-lantern-town',
  setup(api) {
    const root=resolve('references/LanternTown/web');
    api.onResolve({filter:/^town-look$/},()=>({path:root+'/town/main.js',namespace:'town-look'}));
    api.onLoad({filter:/.*/,namespace:'town-look'},async({path})=>{
      const main=await readFile(path,'utf8');
      const setup=main.slice(main.indexOf('const LOOK ='),main.indexOf('const town = window.town'));
      if(!setup.includes("eng.setRig( 'night', LOOK )"))throw Error('Unknown town rig');
      return {resolveDir:root,contents:`
        import {THREE,haloCore,lampFalloff,sourceRadius} from './engine/engine.js';
        export function applyLook(eng,Q,T){${setup}
          return LOOK.exposure;
        }`};
    });
    api.onLoad({filter:/LanternTown[/\\]web[/\\]engine[/\\](lite|lite_tc|materials)\.js$/},async({path})=>{
      let source=(await readFile(path,'utf8')).replaceAll('\r\n','\n');
      if(path.endsWith('lite.js')){
        source=townTextureSizes(source);
        const start=source.indexOf('const renderer = new THREE.WebGPURenderer');
        const end=source.indexOf('const isWebGPU',start);
        if(start<0 || end<0)throw Error('Unknown LanternTown renderer setup');
        source=source.slice(0,start)+source.slice(end);
        source=source.replace('createLiteEngine( { canvas,','createLiteEngine( { renderer, canvas,')
          // The shipped bake has the full set of levels and omits the optional lean directory.
          .replace(/const lean = BAKED_TIERS[^;]+;/,'const lean = false;')
          .replace('lite: true, renderer, scene, camera, pipeline','lite: true, scenePass, traaPass, renderer, scene, camera, pipeline')
          .replace('renderer.toneMappingExposure = o.exposure ?? 1.25;', 'eng.exposure = o.exposure ?? 1.25;');
      }else if(path.endsWith('lite_tc.js')){
        source=townTextureUrls(source);
        source=source.replace("new URL( './lite_tc_worker.js', import.meta.url )","new URL('scenes/lite_tc_worker.js',document.baseURI)")
          .replace('.slice( 0, 200 ); } );','.slice( 0, 200 ); }, {signal:town.eng.signal} );');
      }else{
        source=source.replace("import { diffuseContribution, faceDirection } from 'three/tsl';",
          "import { diffuseColor, metalness, faceDirection } from 'three/tsl';\nconst diffuseContribution=diffuseColor.rgb.mul(metalness.oneMinus());");
      }
      return {contents:source,loader:'js'};
    });
  }
};
