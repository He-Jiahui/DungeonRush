import {readFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';

// Spells use the same donor project. Keep its scene-wide clocks, depth input and
// environment separate while sharing the renderer's TSL library and device.
export const nativeRitualPlugin={name:'native-ritual-circle',setup(api){
  const root=resolve('references/VFXPlayground2Gen2ThreeJS/src'),namespace='ritual-source';
  api.onResolve({filter:/^ritual-source\//},({path})=>({path:resolve(root,path.slice(14)),namespace}));
  api.onResolve({filter:/^\./,namespace},({path,importer})=>({path:resolve(dirname(importer),path),namespace}));
  api.onLoad({filter:/.*/,namespace},async({path})=>{
    let contents=await readFile(path,'utf8');
    // Three's Sprite quad is shared by every sprite using the gameplay renderer.
    if(path.endsWith('DustMotes.js'))contents=contents.replace('this.points.geometry.dispose();','');
    if(path.endsWith('Environment.js'))contents=contents.replace('this._envMap = target.texture;',
      'this._envTarget = target;this._envMap = target.texture;').replace('this._envMap?.dispose();','this._envTarget?.dispose();');
    return {contents,loader:'js',resolveDir:dirname(path)};
  });
}};
