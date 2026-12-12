import * as T from 'three';
import type { Disposer } from '../util';
import { picture } from './assets';
import { cragsSurfaceGLSL } from './crags-ground-glsl.js';

export function cragsGround(d:Disposer,cols:number,rows:number,compact:boolean) {
  const m=d.add(new T.MeshStandardMaterial({roughness:1}));
  const cliff=picture(d,'vale-cliff');cliff.wrapS=cliff.wrapT=T.RepeatWrapping;
  const light=picture(d,'vale-terrain-light',true);light.flipY=false;
  const atlas=(kind:string,data=false)=>picture(d,(compact?'gorge-compact-':'gorge-full-')+kind,data,compact?undefined:'gorge-compact-'+kind);
  const uniforms={siteAtlas:{value:atlas('surface')},siteRelief:{value:atlas('relief',true)},
    siteCliff:{value:cliff},siteLight:{value:light},siteExtent:{value:new T.Vector2(cols,rows)}};
  m.name='Pilgrim gorge terrain';m.userData.cragsTerrain=uniforms;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms);
    s.vertexShader='attribute vec4 cragWear; attribute float cragShade; varying float shelter; varying vec3 siteP,siteN; varying vec4 siteMask;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nsiteP=(modelMatrix*vec4(transformed,1.)).xyz;siteN=mat3(modelMatrix)*objectNormal;siteMask=cragWear;shelter=cragShade;');
    s.fragmentShader='varying float shelter;\n'+cragsSurfaceGLSL+'\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 crag=cragPaint(); diffuseColor.rgb*=crag.rgb;')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=crag.a;')
      .replace('#include <normal_fragment_maps>','vec4 surfaceDetail=cragDetail();normal=normalize(normal+(viewMatrix*vec4(surfaceDetail.xyz,0.)).xyz);')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=surfaceDetail.a*(1.-.48*shelter);');
  };
  return m;
}
