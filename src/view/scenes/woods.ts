// adapted from StarKnightt/golden-line/src/vegetation/{impostor,trees}.js at 279ad16b35cb5518c3bb581a433df336e0761625
import { withAtmosphere } from '../atmosphere';
import * as T from 'three';
import { picture } from './assets';
import type { Disposer } from '../util';
import {src_view_scenes_woods_frames as frames} from '../../objects/gameplayResources';
export function treeCard(type: number, d: Disposer) {
  const { halfW, halfH, centreY } = frames[type];
  const g = d.add(new T.PlaneGeometry(halfW * 2, halfH * 2));
  g.translate(0, centreY, 0);
  const color = picture(d, 'woods-albedo', true),
    normals = picture(d, 'woods-normal', true);
  color.flipY = normals.flipY = false;
  const m = d.add(new T.MeshStandardMaterial({ map: color, roughness: 0.9, alphaTest: 0.42, side: T.DoubleSide }));
  m.userData.steppe = { kind:'treeline', row:type, normals };
  m.onBeforeCompile = (s) => {
    withAtmosphere(s);
    s.uniforms.treeNormal = { value: normals };
    s.vertexShader =
      'varying vec2 treeUv; varying vec2 treeRot;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    vec3 origin=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec2 dir=normalize(cameraPosition.xz-origin.xz);treeRot=normalize(instanceMatrix[2].zx);float c=treeRot.x,ss=treeRot.y;vec2 local=vec2(dir.x*c-dir.y*ss,dir.x*ss+dir.y*c);float photo=mod(floor(atan(local.x,local.y)*1.2732395+.5),8.);treeUv=vec2((photo+clamp(uv.x,.006,.994))/8.,(${type.toFixed(1)}+clamp(1.-uv.y,.004,.996))/4.);
    transformed=vec3(local.y*position.x,position.y,-local.x*position.x);`,
      );
    s.fragmentShader =
      'uniform sampler2D treeNormal;varying vec2 treeUv;varying vec2 treeRot;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `vec4 tx=texture2D(map,treeUv);diffuseColor=vec4(mix(mix(vec3(.025,.045,.009),vec3(.12,.14,.033),tx.g),vec3(.085,.062,.034),tx.b)*2.*tx.r,tx.a);`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `vec3 tn=texture2D(treeNormal,treeUv).xyz*2.-1.;normal=normalize(mat3(viewMatrix)*vec3(tn.x*treeRot.x+tn.z*treeRot.y,tn.y,-tn.x*treeRot.y+tn.z*treeRot.x));`,
        );
  };
  m.customProgramCacheKey = () => `field-impostor-${type}`;
  return { g, m };
}
